import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Camera,
  Check,
  Copy,
  Download,
  LogOut,
  Pencil,
  RotateCcw,
  Save,
  Square,
  Timer,
  User as UserIcon,
  Users,
  Video,
  VideoOff,
} from 'lucide-react';
import type {
  CoupleRoom,
  DuoPhotoboxFrame,
  DuoPhotoboxSession,
  MemoryItem,
  PhotoboxFilterId,
  PhotoboxFrameId,
  PhotoboxLayoutId,
} from '../types';
import type { TranslationDict } from '../i18n/translations';
import { EDITORIAL_IMAGES } from '../data/seed';
import { computeDaysTogether, formatShortDate, todayIso } from '../utils/rules';
import {
  PHOTOBOX_COUNTDOWN_OPTIONS,
  computeRemainingSeconds,
  generateDuoCode,
  isValidDuoCode,
  makeDuoFrameDocId,
  normalizeDuoCode,
  type PhotoboxCountdownSec,
} from '../utils/photobox';
import {
  clearDuoFrames,
  createDuoSession,
  deleteDuoSession,
  joinDuoSession,
  subscribeDuoFrames,
  subscribeDuoSession,
  updateDuoSession,
  uploadDuoFrame,
} from '../lib/firebase';
import { playChime, playShutter, playTone } from '../utils/sound';

interface PhotoboxViewProps {
  room: CoupleRoom;
  userId: string | null;
  myName: string;
  isDemo: boolean;
  t: TranslationDict;
  onSaveToWall: (item: Omit<MemoryItem, 'id'>) => void;
}

type PhotoboxMode = 'solo' | 'duo';
type CameraMsgKey = 'ready' | 'noCam' | 'live' | 'skip' | 'paused';

const STUDIO_ROLL = [
  EDITORIAL_IMAGES.picnic,
  EDITORIAL_IMAGES.cafe,
  EDITORIAL_IMAGES.cooking,
  EDITORIAL_IMAGES.beach,
];

const DEMO_DUO_STORAGE_PREFIX = 'kindred_duo_demo_v1_';
const DEMO_DUO_CHANNEL_PREFIX = 'kindred_duo_chan_v1_';

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Image load failed'));
    img.src = src;
  });
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number
) {
  const ir = img.width / Math.max(1, img.height);
  const dr = dw / Math.max(1, dh);
  let sx = 0;
  let sy = 0;
  let sw = img.width;
  let sh = img.height;
  if (ir > dr) {
    sw = img.height * dr;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / dr;
    sy = (img.height - sh) / 2;
  }
  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
}

export function PhotoboxView({ room, userId, myName, isDemo, t, onSaveToWall }: PhotoboxViewProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const cancelSoloRef = useRef(false);
  const demoChannelRef = useRef<BroadcastChannel | null>(null);
  const handledTriggerRef = useRef<string>('');
  const lastBeepSecRef = useRef<number | null>(null);
  const advanceTimerRef = useRef<number | null>(null);
  const captionDebounceRef = useRef<number | null>(null);
  const captureRef = useRef<(slotIdx: number, w?: number, h?: number, q?: number) => Promise<string>>(
    async () => ''
  );

  const filters: ReadonlyArray<{ id: PhotoboxFilterId; label: string; css: string }> = [
    { id: 'original', label: t.filterOriginal, css: 'none' },
    { id: 'warm', label: t.filterWarm, css: 'contrast(1.06) saturate(1.12) sepia(0.18)' },
    { id: 'bw', label: t.filterBw, css: 'grayscale(1) contrast(1.16)' },
    { id: 'rose', label: t.filterRose, css: 'contrast(1.02) saturate(1.08) hue-rotate(-10deg) sepia(0.12)' },
    { id: 'vintage', label: t.filterVintage, css: 'contrast(0.95) brightness(1.04) sepia(0.32) saturate(0.85)' },
  ];

  const frameStyles: ReadonlyArray<{ id: PhotoboxFrameId; label: string; bg: string; text: string; border: string }> = [
    { id: 'white', label: t.frameWhite, bg: '#ffffff', text: '#1c1c1a', border: '#e4e3dd' },
    { id: 'obsidian', label: t.frameObsidian, bg: '#1c1c1a', text: '#f7f7f5', border: '#33332f' },
    { id: 'blush', label: t.frameBlush, bg: '#fff1f2', text: '#881337', border: '#fecdd3' },
    { id: 'sage', label: t.frameSage, bg: '#f0f5e8', text: '#365314', border: '#d9e6c3' },
  ];

  const defaultCaption = [room.partnerAName, room.partnerBName].filter(Boolean).join(' & ') || 'Kindred';
  const defaultDateText = formatShortDate(todayIso());
  const daysTogetherCount = room.anniversaryDate ? computeDaysTogether(room.anniversaryDate) : 0;
  const effectiveUid = userId || 'demo-local-user';
  const effectiveName = (myName || room.partnerAName || 'Partner').slice(0, 40);

  const [mode, setMode] = useState<PhotoboxMode>('solo');
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraMsgKey, setCameraMsgKey] = useState<CameraMsgKey>('ready');
  const [countdownSec, setCountdownSec] = useState<PhotoboxCountdownSec>(5);
  const [layout, setLayout] = useState<PhotoboxLayoutId>('strip');
  const [filterId, setFilterId] = useState<PhotoboxFilterId>('warm');
  const [frameId, setFrameId] = useState<PhotoboxFrameId>('white');
  const [caption, setCaption] = useState(defaultCaption);
  const [subtext, setSubtext] = useState(defaultDateText);
  const [editingStripText, setEditingStripText] = useState(false);
  const [frames, setFrames] = useState<string[]>([]);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [countdownTotal, setCountdownTotal] = useState<number>(5);
  const [flashing, setFlashing] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  // Duo state
  const [duoSession, setDuoSession] = useState<DuoPhotoboxSession | null>(null);
  const [duoRole, setDuoRole] = useState<'host' | 'guest' | null>(null);
  const [duoFrames, setDuoFrames] = useState<Record<string, string>>({});
  const [duoJoinInput, setDuoJoinInput] = useState('');
  const [duoBusy, setDuoBusy] = useState(false);
  const [duoError, setDuoError] = useState<string | null>(null);
  const [duoNotice, setDuoNotice] = useState<string | null>(null);
  const [codeCopied, setCodeCopied] = useState(false);

  const isCloudDuo = !isDemo && Boolean(userId);
  const isDuoActive = mode === 'duo' && Boolean(duoSession && duoRole);
  const isDuoHost = isDuoActive && duoRole === 'host';
  const duoPartnerConnected = Boolean(duoSession?.guestId);

  const effectiveFilterId = isDuoActive && duoSession ? duoSession.filterId : filterId;
  const effectiveFrameId = isDuoActive && duoSession ? duoSession.frameId : frameId;
  const effectiveLayout = isDuoActive && duoSession ? duoSession.layout : layout;
  const effectiveCountdownSec = isDuoActive && duoSession ? duoSession.countdownSec : countdownSec;
  const effectiveCaption = isDuoActive && duoSession && !isDuoHost ? duoSession.caption : caption;
  const effectiveSubtext =
    isDuoActive && duoSession && !isDuoHost
      ? (duoSession.subtext !== undefined ? duoSession.subtext : defaultDateText)
      : subtext;

  // Build deduplicated quick preset choices for strip title & bottom line
  const captionPresets: string[] = Array.from(
    new Set(
      [
        defaultCaption,
        room.partnerAName?.trim(),
        room.partnerBName?.trim(),
        'Kindred',
      ].filter((v): v is string => Boolean(v && v.length > 0))
    )
  );
  const subtextPresets: Array<{ label: string; value: string }> = [
    { label: t.presetDate, value: defaultDateText },
    ...(daysTogetherCount > 0
      ? [{ label: `${t.presetDayWord} ${daysTogetherCount.toLocaleString()}`, value: `${t.presetDayWord} ${daysTogetherCount.toLocaleString()}` }]
      : []),
    { label: t.presetHide, value: '' },
  ];

  const activeFilter = filters.find((f) => f.id === effectiveFilterId) || filters[0];
  const activeFrame = frameStyles.find((f) => f.id === effectiveFrameId) || frameStyles[0];

  const cameraMessage =
    cameraMsgKey === 'live'
      ? t.photoboxCamLiveMsg
      : cameraMsgKey === 'noCam'
      ? t.photoboxNoCamMsg
      : cameraMsgKey === 'skip'
      ? t.photoboxCamSkipMsg
      : cameraMsgKey === 'paused'
      ? t.photoboxCamPausedMsg
      : t.photoboxReadyMsg;

  // Cleanup camera stream and timers on unmount
  useEffect(() => {
    return () => {
      cancelSoloRef.current = true;
      if (advanceTimerRef.current) window.clearTimeout(advanceTimerRef.current);
      if (captionDebounceRef.current) window.clearTimeout(captionDebounceRef.current);
      if (demoChannelRef.current) {
        demoChannelRef.current.close();
        demoChannelRef.current = null;
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const startCamera = async () => {
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraMsgKey('noCam');
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraActive(true);
      setCameraMsgKey('live');
    } catch {
      setCameraMsgKey('skip');
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
    setCameraMsgKey('paused');
  };

  const captureSingleFrame = useCallback(
    async (slotIdx: number, width = 480, height = 360, quality = 0.8): Promise<string> => {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d')!;
      ctx.filter = activeFilter.css;

      if (cameraActive && videoRef.current && videoRef.current.readyState >= 2) {
        const video = videoRef.current;
        ctx.save();
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
        const vr = video.videoWidth / Math.max(1, video.videoHeight);
        const cr = canvas.width / canvas.height;
        let sx = 0;
        let sy = 0;
        let sw = video.videoWidth;
        let sh = video.videoHeight;
        if (vr > cr) {
          sw = video.videoHeight * cr;
          sx = (video.videoWidth - sw) / 2;
        } else {
          sh = video.videoWidth / cr;
          sy = (video.videoHeight - sh) / 2;
        }
        ctx.drawImage(video, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
        ctx.restore();
      } else {
        const src = STUDIO_ROLL[slotIdx % STUDIO_ROLL.length];
        const img = await loadImage(src);
        drawCoverImage(ctx, img, 0, 0, canvas.width, canvas.height);
      }

      ctx.filter = 'none';
      setFlashing(true);
      playShutter(true);
      window.setTimeout(() => setFlashing(false), 380);
      return canvas.toDataURL('image/jpeg', quality);
    },
    [activeFilter.css, cameraActive]
  );

  useEffect(() => {
    captureRef.current = captureSingleFrame;
  }, [captureSingleFrame]);

  // --- Demo BroadcastChannel helpers (syncs two open tabs in Live Demo without faking a partner) ---
  const persistDemoSession = useCallback((nextSession: DuoPhotoboxSession, nextFrames?: Record<string, string>) => {
    try {
      const payload = {
        session: nextSession,
        frames: nextFrames ?? null,
      };
      const raw = window.localStorage.getItem(`${DEMO_DUO_STORAGE_PREFIX}${nextSession.code}`);
      const prevFrames = raw ? (JSON.parse(raw).frames as Record<string, string> | undefined) : {};
      window.localStorage.setItem(
        `${DEMO_DUO_STORAGE_PREFIX}${nextSession.code}`,
        JSON.stringify({ session: nextSession, frames: payload.frames ?? prevFrames ?? {} })
      );
      demoChannelRef.current?.postMessage({ type: 'session', session: nextSession });
    } catch {
      // ignore storage quota errors
    }
  }, []);

  const broadcastDemoFrame = useCallback((code: string, frameIdKey: string, imageUrl: string) => {
    try {
      const key = `${DEMO_DUO_STORAGE_PREFIX}${code}`;
      const raw = window.localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw) as { session: DuoPhotoboxSession; frames: Record<string, string> };
        parsed.frames = { ...(parsed.frames || {}), [frameIdKey]: imageUrl };
        window.localStorage.setItem(key, JSON.stringify(parsed));
      }
      demoChannelRef.current?.postMessage({ type: 'frame', frameId: frameIdKey, imageUrl });
    } catch {
      // ignore
    }
  }, []);

  // --- Subscribe to active Duo session (Cloud Firestore or Demo BroadcastChannel) ---
  useEffect(() => {
    if (!duoSession?.code) return;
    const code = duoSession.code;

    if (isCloudDuo) {
      const unsubSession = subscribeDuoSession(
        code,
        (next) => {
          if (!next) {
            setDuoNotice(t.duoSessionEnded);
            setDuoSession(null);
            setDuoRole(null);
            setDuoFrames({});
            setCountdown(null);
            return;
          }
          setDuoSession(next);
          if (duoRole === 'host') setCaption(next.caption);
        },
        (err) => {
          setDuoError(err instanceof Error ? err.message : 'Sync error');
        }
      );

      const unsubFrames = subscribeDuoFrames(
        code,
        (list: DuoPhotoboxFrame[]) => {
          const map: Record<string, string> = {};
          list.forEach((f) => {
            map[f.id] = f.imageUrl;
          });
          setDuoFrames(map);
        },
        (err) => {
          setDuoError(err instanceof Error ? err.message : 'Frame sync error');
        }
      );

      return () => {
        unsubSession();
        unsubFrames();
      };
    }

    // Demo mode BroadcastChannel subscription (real tab-to-tab sync!)
    if (typeof BroadcastChannel !== 'undefined') {
      const chan = new BroadcastChannel(`${DEMO_DUO_CHANNEL_PREFIX}${code}`);
      demoChannelRef.current = chan;
      chan.onmessage = (event: MessageEvent) => {
        const msg = event.data as
          | { type: 'session'; session: DuoPhotoboxSession }
          | { type: 'frame'; frameId: string; imageUrl: string }
          | { type: 'clear' }
          | { type: 'end' };
        if (msg.type === 'session') {
          setDuoSession(msg.session);
          if (duoRole === 'host') setCaption(msg.session.caption);
        } else if (msg.type === 'frame') {
          setDuoFrames((prev) => ({ ...prev, [msg.frameId]: msg.imageUrl }));
        } else if (msg.type === 'clear') {
          setDuoFrames({});
        } else if (msg.type === 'end') {
          setDuoNotice(t.duoSessionEnded);
          setDuoSession(null);
          setDuoRole(null);
          setDuoFrames({});
          setCountdown(null);
        }
      };
      return () => {
        chan.close();
        demoChannelRef.current = null;
      };
    }
    return undefined;
  }, [duoSession?.code, isCloudDuo, duoRole, t.duoSessionEnded]);

  // --- Synchronized Duo countdown & shutter loop ---
  useEffect(() => {
    if (!isDuoActive || !duoSession || !duoRole) return;
    if (duoSession.status !== 'counting' || duoSession.captureAtMs <= 0) {
      setCountdown(null);
      lastBeepSecRef.current = null;
      return;
    }

    setCountdownTotal(duoSession.countdownSec);
    const triggerKey = `${duoSession.triggerNonce}:${duoSession.currentSlot}`;
    let fired = false;

    const tick = () => {
      const remaining = computeRemainingSeconds(duoSession.captureAtMs, Date.now());
      if (remaining > 0) {
        setCountdown(remaining);
        if (remaining <= 3 && lastBeepSecRef.current !== remaining) {
          lastBeepSecRef.current = remaining;
          playTone(660, 85, 'sine', 0.045, true);
        }
        return;
      }

      setCountdown(null);
      lastBeepSecRef.current = null;
      if (fired || handledTriggerRef.current === triggerKey) return;
      fired = true;
      handledTriggerRef.current = triggerKey;

      const slot = Math.max(0, Math.min(3, duoSession.currentSlot));
      void (async () => {
        const frameDataUrl = await captureRef.current(slot, 360, 270, 0.68);
        const frameKey = makeDuoFrameDocId(duoRole, slot);
        setDuoFrames((prev) => ({ ...prev, [frameKey]: frameDataUrl }));

        if (isCloudDuo && userId) {
          try {
            await uploadDuoFrame({
              code: duoSession.code,
              role: duoRole,
              slot,
              imageUrl: frameDataUrl,
              authorId: userId,
            });
          } catch (err) {
            setDuoError(err instanceof Error ? err.message : 'Upload failed');
          }
        } else {
          broadcastDemoFrame(duoSession.code, frameKey, frameDataUrl);
        }

        // Only the host drives sequence advancement so there are never duplicate writes
        if (duoRole === 'host') {
          if (duoSession.mode === 'sequence' && slot < 3) {
            const nextSlot = slot + 1;
            if (advanceTimerRef.current) window.clearTimeout(advanceTimerRef.current);
            advanceTimerRef.current = window.setTimeout(() => {
              const nextPatch = {
                status: 'counting' as const,
                currentSlot: nextSlot,
                captureAtMs: Date.now() + duoSession.countdownSec * 1000,
                triggerNonce: duoSession.triggerNonce + 1,
              };
              if (isCloudDuo) {
                void updateDuoSession(duoSession.code, nextPatch);
              } else {
                const updated = { ...duoSession, ...nextPatch };
                setDuoSession(updated);
                persistDemoSession(updated);
              }
            }, 1100);
          } else {
            playChime(true);
            const donePatch = {
              status: 'done' as const,
              captureAtMs: 0,
            };
            if (isCloudDuo) {
              void updateDuoSession(duoSession.code, donePatch);
            } else {
              const updated = { ...duoSession, ...donePatch };
              setDuoSession(updated);
              persistDemoSession(updated);
            }
          }
        } else if (duoSession.mode === 'single' || slot >= 3) {
          playChime(true);
        }
      })();
    };

    tick();
    const timer = window.setInterval(tick, 150);
    return () => window.clearInterval(timer);
  }, [
    isDuoActive,
    duoSession,
    duoRole,
    isCloudDuo,
    userId,
    broadcastDemoFrame,
    persistDemoSession,
  ]);

  // --- Solo capture functions (real 1000ms seconds + cancellable) ---
  const runRealCountdown = async (totalSec: PhotoboxCountdownSec): Promise<boolean> => {
    setCountdownTotal(totalSec);
    const targetMs = Date.now() + totalSec * 1000;
    let lastBeep: number | null = null;
    while (!cancelSoloRef.current) {
      const remaining = computeRemainingSeconds(targetMs, Date.now());
      if (remaining <= 0) {
        setCountdown(null);
        return true;
      }
      setCountdown(remaining);
      if (remaining <= 3 && lastBeep !== remaining) {
        lastBeep = remaining;
        playTone(660, 85, 'sine', 0.045, true);
      }
      await new Promise((r) => window.setTimeout(r, 120));
    }
    setCountdown(null);
    return false;
  };

  const handleStopCountdown = () => {
    if (isDuoActive && duoSession) {
      if (advanceTimerRef.current) window.clearTimeout(advanceTimerRef.current);
      const patch = { status: 'ready' as const, captureAtMs: 0 };
      if (isCloudDuo) {
        void updateDuoSession(duoSession.code, patch);
      } else {
        const updated = { ...duoSession, ...patch };
        setDuoSession(updated);
        persistDemoSession(updated);
      }
      setCountdown(null);
      return;
    }
    cancelSoloRef.current = true;
    setCountdown(null);
  };

  const handleCaptureSingle = async () => {
    if (countdown !== null) return;
    if (isDuoActive && duoSession) {
      const nextSlot = findNextEmptyDuoSlot(duoFrames, duoRole || 'host');
      await triggerDuoShoot('single', nextSlot);
      return;
    }
    if (frames.length >= 4) return;
    cancelSoloRef.current = false;
    const completed = await runRealCountdown(countdownSec);
    if (!completed) return;
    const dataUrl = await captureSingleFrame(frames.length);
    setFrames((prev) => [...prev, dataUrl].slice(0, 4));
  };

  const handleCaptureSequence = async () => {
    if (countdown !== null) return;
    if (isDuoActive && duoSession) {
      await triggerDuoShoot('sequence', 0);
      return;
    }
    cancelSoloRef.current = false;
    setFrames([]);
    const captured: string[] = [];
    for (let slot = 0; slot < 4; slot += 1) {
      const ok = await runRealCountdown(countdownSec);
      if (!ok || cancelSoloRef.current) break;
      const img = await captureSingleFrame(slot);
      captured.push(img);
      setFrames([...captured]);
      if (slot < 3) {
        await new Promise((r) => window.setTimeout(r, 550));
      }
    }
    if (!cancelSoloRef.current && captured.length === 4) {
      playChime(true);
    }
  };

  const handleInstantStrip = async () => {
    if (countdown !== null || isDuoActive) return;
    const next: string[] = [];
    for (let i = 0; i < 4; i += 1) {
      next.push(await captureSingleFrame(i));
    }
    setFrames(next);
    playChime(true);
  };

  // --- Duo host / join / control actions ---
  const triggerDuoShoot = async (shootMode: 'sequence' | 'single', startSlot: number) => {
    if (!duoSession) return;
    setDuoError(null);
    if (shootMode === 'sequence') {
      setDuoFrames({});
      if (isCloudDuo) {
        await clearDuoFrames(duoSession.code);
      } else {
        try {
          const key = `${DEMO_DUO_STORAGE_PREFIX}${duoSession.code}`;
          const raw = window.localStorage.getItem(key);
          if (raw) {
            const parsed = JSON.parse(raw) as { session: DuoPhotoboxSession; frames: Record<string, string> };
            parsed.frames = {};
            window.localStorage.setItem(key, JSON.stringify(parsed));
          }
          demoChannelRef.current?.postMessage({ type: 'clear' });
        } catch {
          // ignore
        }
      }
    }

    const patch = {
      status: 'counting' as const,
      mode: shootMode,
      currentSlot: Math.max(0, Math.min(3, startSlot)),
      captureAtMs: Date.now() + duoSession.countdownSec * 1000,
      triggerNonce: duoSession.triggerNonce + 1,
    };

    if (isCloudDuo) {
      await updateDuoSession(duoSession.code, patch);
    } else {
      const updated = { ...duoSession, ...patch };
      setDuoSession(updated);
      persistDemoSession(updated, shootMode === 'sequence' ? {} : duoFrames);
    }
  };

  const handleHostDuo = async () => {
    setDuoBusy(true);
    setDuoError(null);
    setDuoNotice(null);
    try {
      if (isCloudDuo && userId) {
        const created = await createDuoSession({
          hostId: userId,
          hostName: effectiveName,
          countdownSec,
          filterId,
          layout,
          frameId,
          caption,
          subtext,
        });
        setDuoSession(created);
        setDuoRole('host');
        setDuoFrames({});
      } else {
        const code = generateDuoCode();
        const created: DuoPhotoboxSession = {
          code,
          hostId: effectiveUid,
          hostName: effectiveName,
          guestId: '',
          guestName: '',
          status: 'waiting',
          countdownSec,
          mode: 'sequence',
          currentSlot: 0,
          captureAtMs: 0,
          triggerNonce: 0,
          filterId,
          layout,
          frameId,
          caption,
          subtext,
        };
        setDuoSession(created);
        setDuoRole('host');
        setDuoFrames({});
        persistDemoSession(created, {});
      }
    } catch (err) {
      setDuoError(err instanceof Error ? err.message : 'Unable to create Duo session.');
    } finally {
      setDuoBusy(false);
    }
  };

  const handleJoinDuo = async () => {
    setDuoError(null);
    setDuoNotice(null);
    const normalized = normalizeDuoCode(duoJoinInput);
    if (!isValidDuoCode(normalized)) {
      setDuoError(t.duoErrInvalid);
      return;
    }
    setDuoBusy(true);
    try {
      if (isCloudDuo && userId) {
        const { session, role } = await joinDuoSession({
          rawCode: normalized,
          userId,
          userName: effectiveName,
        });
        setDuoSession(session);
        setDuoRole(role);
        setDuoJoinInput('');
      } else {
        const raw = window.localStorage.getItem(`${DEMO_DUO_STORAGE_PREFIX}${normalized}`);
        if (!raw) {
          setDuoError(t.duoErrNotFound);
          return;
        }
        const parsed = JSON.parse(raw) as { session: DuoPhotoboxSession; frames: Record<string, string> };
        const joined: DuoPhotoboxSession = {
          ...parsed.session,
          guestId: 'demo-guest-tab',
          guestName: room.partnerBName || t.duoGuestRole,
          status: 'ready',
        };
        setDuoSession(joined);
        setDuoRole('guest');
        setDuoFrames(parsed.frames || {});
        persistDemoSession(joined, parsed.frames || {});
        setDuoJoinInput('');
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg === 'INVALID_CODE') setDuoError(t.duoErrInvalid);
      else if (msg === 'NOT_FOUND') setDuoError(t.duoErrNotFound);
      else if (msg === 'SESSION_FULL') setDuoError(t.duoErrFull);
      else setDuoError(msg || 'Could not join Duo session.');
    } finally {
      setDuoBusy(false);
    }
  };

  const handleLeaveOrEndDuo = async () => {
    if (advanceTimerRef.current) window.clearTimeout(advanceTimerRef.current);
    setCountdown(null);
    if (duoSession) {
      if (isCloudDuo && duoRole === 'host') {
        try {
          await deleteDuoSession(duoSession.code);
        } catch {
          // ignore cleanup failure
        }
      } else if (!isCloudDuo && duoRole === 'host') {
        demoChannelRef.current?.postMessage({ type: 'end' });
        try {
          window.localStorage.removeItem(`${DEMO_DUO_STORAGE_PREFIX}${duoSession.code}`);
        } catch {
          // ignore
        }
      }
    }
    setDuoSession(null);
    setDuoRole(null);
    setDuoFrames({});
    setDuoError(null);
  };

  const handleClearFrames = async () => {
    if (isDuoActive && duoSession) {
      setDuoFrames({});
      if (isCloudDuo) {
        await clearDuoFrames(duoSession.code);
        await updateDuoSession(duoSession.code, { status: duoPartnerConnected ? 'ready' : 'waiting', captureAtMs: 0, currentSlot: 0 });
      } else {
        const updated = { ...duoSession, status: duoPartnerConnected ? 'ready' as const : 'waiting' as const, captureAtMs: 0, currentSlot: 0 };
        setDuoSession(updated);
        persistDemoSession(updated, {});
        demoChannelRef.current?.postMessage({ type: 'clear' });
      }
      return;
    }
    setFrames([]);
  };

  const updateControl = (
    patch: Partial<Pick<DuoPhotoboxSession, 'countdownSec' | 'filterId' | 'layout' | 'frameId' | 'caption' | 'subtext'>>
  ) => {
    if (patch.countdownSec !== undefined) setCountdownSec(patch.countdownSec);
    if (patch.filterId !== undefined) setFilterId(patch.filterId);
    if (patch.layout !== undefined) setLayout(patch.layout);
    if (patch.frameId !== undefined) setFrameId(patch.frameId);
    if (patch.caption !== undefined) setCaption(patch.caption);
    if (patch.subtext !== undefined) setSubtext(patch.subtext);

    if (isDuoActive && duoSession && isDuoHost) {
      if (patch.caption !== undefined || patch.subtext !== undefined) {
        const textPatch: { caption?: string; subtext?: string } = {};
        if (patch.caption !== undefined) textPatch.caption = patch.caption.slice(0, 42);
        if (patch.subtext !== undefined) textPatch.subtext = patch.subtext.slice(0, 42);
        if (captionDebounceRef.current) window.clearTimeout(captionDebounceRef.current);
        captionDebounceRef.current = window.setTimeout(() => {
          if (isCloudDuo) {
            void updateDuoSession(duoSession.code, textPatch);
          } else {
            const updated = { ...duoSession, ...textPatch };
            setDuoSession(updated);
            persistDemoSession(updated);
          }
        }, 420);
        return;
      }
      if (isCloudDuo) {
        void updateDuoSession(duoSession.code, patch);
      } else {
        const updated = { ...duoSession, ...patch };
        setDuoSession(updated);
        persistDemoSession(updated);
      }
    }
  };

  const handleCopyCode = async () => {
    if (!duoSession?.code) return;
    try {
      await navigator.clipboard.writeText(duoSession.code);
      setCodeCopied(true);
      window.setTimeout(() => setCodeCopied(false), 1800);
    } catch {
      // clipboard blocked
    }
  };

  // --- Composite Canvas rendering (Solo full frame or Duo left/right split) ---
  const renderCompositeCanvas = async (targetWidth: number, quality: number): Promise<string> => {
    const canvas = document.createElement('canvas');
    const pad = Math.round(targetWidth * 0.06);
    const gap = Math.round(targetWidth * 0.035);
    const footerH = Math.round(targetWidth * 0.19);
    let cellW: number;
    let cellH: number;

    if (effectiveLayout === 'strip') {
      cellW = targetWidth - pad * 2;
      cellH = isDuoActive ? Math.round(cellW * 0.56) : Math.round(cellW * 0.72);
      canvas.width = targetWidth;
      canvas.height = pad + 4 * cellH + 3 * gap + footerH;
    } else {
      cellW = Math.round((targetWidth - pad * 2 - gap) / 2);
      cellH = isDuoActive ? Math.round(cellW * 0.62) : Math.round(cellW * 0.78);
      canvas.width = targetWidth;
      canvas.height = pad + 2 * cellH + gap + footerH;
    }

    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = activeFrame.bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (let i = 0; i < 4; i += 1) {
      const col = effectiveLayout === 'strip' ? 0 : i % 2;
      const row = effectiveLayout === 'strip' ? i : Math.floor(i / 2);
      const x = pad + col * (cellW + gap);
      const y = pad + row * (cellH + gap);

      if (isDuoActive) {
        const halfW = Math.floor(cellW / 2);
        const hostSrc = duoFrames[makeDuoFrameDocId('host', i)];
        const guestSrc = duoFrames[makeDuoFrameDocId('guest', i)];

        if (hostSrc) {
          const img = await loadImage(hostSrc);
          drawCoverImage(ctx, img, x, y, halfW, cellH);
        } else {
          ctx.fillStyle = 'rgba(0,0,0,0.06)';
          ctx.fillRect(x, y, halfW, cellH);
        }

        if (guestSrc) {
          const img = await loadImage(guestSrc);
          drawCoverImage(ctx, img, x + halfW, y, cellW - halfW, cellH);
        } else {
          ctx.fillStyle = 'rgba(0,0,0,0.09)';
          ctx.fillRect(x + halfW, y, cellW - halfW, cellH);
        }

        ctx.fillStyle = activeFrame.bg;
        ctx.fillRect(x + halfW - 1, y, 2, cellH);
      } else {
        const src = frames[i];
        if (src) {
          const img = await loadImage(src);
          drawCoverImage(ctx, img, x, y, cellW, cellH);
        } else {
          ctx.fillStyle = 'rgba(0,0,0,0.06)';
          ctx.fillRect(x, y, cellW, cellH);
        }
      }
    }

    const topText = effectiveCaption.trim().slice(0, 42);
    const botText = effectiveSubtext.trim().slice(0, 42);
    ctx.fillStyle = activeFrame.text;
    ctx.textAlign = 'center';
    const fontSize = Math.max(12, Math.round(targetWidth * 0.045));
    const subSize = Math.max(10, Math.round(targetWidth * 0.028));
    if (topText && botText) {
      ctx.font = `600 ${fontSize}px Georgia, serif`;
      ctx.fillText(topText, canvas.width / 2, canvas.height - footerH * 0.52);
      ctx.font = `400 ${subSize}px sans-serif`;
      ctx.globalAlpha = 0.72;
      ctx.fillText(botText, canvas.width / 2, canvas.height - footerH * 0.22);
      ctx.globalAlpha = 1;
    } else if (topText) {
      ctx.font = `600 ${fontSize}px Georgia, serif`;
      ctx.fillText(topText, canvas.width / 2, canvas.height - footerH * 0.36);
    } else if (botText) {
      ctx.font = `400 ${subSize}px sans-serif`;
      ctx.globalAlpha = 0.8;
      ctx.fillText(botText, canvas.width / 2, canvas.height - footerH * 0.38);
      ctx.globalAlpha = 1;
    }

    return canvas.toDataURL('image/jpeg', quality);
  };

  const hasAnyFrame = isDuoActive ? Object.keys(duoFrames).length > 0 : frames.length > 0;
  const completedDuoSlots = [0, 1, 2, 3].filter(
    (s) => duoFrames[makeDuoFrameDocId('host', s)] || duoFrames[makeDuoFrameDocId('guest', s)]
  ).length;
  const displayedFrameCount = isDuoActive ? completedDuoSlots : frames.length;

  const handleDownload = async () => {
    if (!hasAnyFrame) return;
    const jpg = await renderCompositeCanvas(effectiveLayout === 'strip' ? 560 : 880, 0.92);
    const a = document.createElement('a');
    a.href = jpg;
    a.download = `kindred-${isDuoActive ? 'duo-' : ''}photobox-${todayIso()}.jpg`;
    a.click();
  };

  const handleSaveToWall = async () => {
    if (!hasAnyFrame) return;
    const compact = await renderCompositeCanvas(effectiveLayout === 'strip' ? 340 : 540, 0.62);
    onSaveToWall({
      title: effectiveCaption.trim().slice(0, 100) || t.photoboxTitle,
      caption: `${isDuoActive ? 'Duo ' : ''}${t.photoboxTitle} (${activeFilter.label} · ${activeFrame.label}).`,
      date: todayIso(),
      location: t.photoboxTitle,
      tag: 'photobox',
      imageUrl: compact,
      favorite: true,
      isPhotobox: true,
    });
    setSavedToast(true);
    playChime(true);
    window.setTimeout(() => setSavedToast(false), 2600);
  };

  const controlsLocked = isDuoActive && !isDuoHost;
  const progressPct =
    countdown !== null && countdownTotal > 0
      ? Math.max(0, Math.min(100, ((countdownTotal - countdown) / countdownTotal) * 100))
      : 0;

  return (
    <div className="space-y-6 animate-settle">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl md:text-4xl font-semibold tracking-tight text-[#1c1c1a]">
            {t.photoboxTitle}
          </h1>
          <p className="mt-1.5 text-sm text-[#5c5b57]">
            {mode === 'duo' ? t.duoSubtitle : cameraMessage}
          </p>
        </div>

        <button
          type="button"
          onClick={cameraActive ? stopCamera : () => void startCamera()}
          className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#1c1c1a] bg-white border border-[#e4e3dd] rounded-lg hover:bg-[#f7f7f5] cursor-pointer whitespace-nowrap"
        >
          {cameraActive ? <VideoOff className="w-3.5 h-3.5" /> : <Video className="w-3.5 h-3.5" />}
          {cameraActive ? t.pauseCamera : t.enableWebcam}
        </button>
      </div>

      {/* Accessible Mode (Solo / Duo) & Countdown Selector Bar */}
      <div className="bg-white border border-[#e4e3dd] rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="text-xs font-medium text-[#5c5b57] whitespace-nowrap">{t.photoboxModeLabel}</span>
          <div className="inline-flex p-1 bg-[#f7f7f5] rounded-lg border border-[#e4e3dd]/60">
            <button
              type="button"
              onClick={() => setMode('solo')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-md cursor-pointer transition-colors ${
                mode === 'solo' ? 'bg-[#1c1c1a] text-white' : 'text-[#5c5b57] hover:text-[#1c1c1a]'
              }`}
            >
              <UserIcon className="w-3.5 h-3.5" />
              {t.modeSolo}
            </button>
            <button
              type="button"
              onClick={() => setMode('duo')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-md cursor-pointer transition-colors ${
                mode === 'duo' ? 'bg-[#be123c] text-white' : 'text-[#5c5b57] hover:text-[#1c1c1a]'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              {t.modeDuo}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5c5b57] whitespace-nowrap">
            <Timer className="w-3.5 h-3.5" />
            {t.countdownLabel}
          </span>
          <div className="inline-flex flex-wrap gap-1 p-1 bg-[#f7f7f5] rounded-lg border border-[#e4e3dd]/60">
            {PHOTOBOX_COUNTDOWN_OPTIONS.map((sec) => {
              const selected = effectiveCountdownSec === sec;
              return (
                <button
                  key={sec}
                  type="button"
                  disabled={countdown !== null || controlsLocked}
                  onClick={() => updateControl({ countdownSec: sec })}
                  className={`px-3 py-1 text-xs font-mono font-medium rounded-md tabular-nums transition-colors cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed ${
                    selected ? 'bg-white text-[#1c1c1a] shadow-xs' : 'text-[#5c5b57] hover:text-[#1c1c1a]'
                  }`}
                >
                  {sec}s
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Duo Lobby: Host (auto-generate unique code) OR Join with host code */}
      {mode === 'duo' && !duoSession && (
        <div className="space-y-4">
          {duoNotice && (
            <div className="rounded-xl bg-[#fff1f2] border border-[#fecdd3] px-4 py-3 text-xs text-[#881337]">
              {duoNotice}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="bg-white border border-[#e4e3dd] rounded-2xl p-6 flex flex-col justify-between gap-5">
              <div className="space-y-1.5">
                <h2 className="font-display text-xl font-semibold text-[#1c1c1a]">{t.duoHostHeading}</h2>
                <p className="text-sm text-[#5c5b57] leading-relaxed">{t.duoHostDesc}</p>
              </div>
              <button
                type="button"
                disabled={duoBusy}
                onClick={() => void handleHostDuo()}
                className="self-start inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#be123c] rounded-lg hover:bg-[#9f1239] disabled:opacity-60 cursor-pointer whitespace-nowrap"
              >
                <Users className="w-4 h-4" />
                {t.duoHostBtn}
              </button>
            </div>

            <div className="bg-white border border-[#e4e3dd] rounded-2xl p-6 flex flex-col justify-between gap-5">
              <div className="space-y-1.5">
                <h2 className="font-display text-xl font-semibold text-[#1c1c1a]">{t.duoJoinHeading}</h2>
                <p className="text-sm text-[#5c5b57] leading-relaxed">{t.duoJoinDesc}</p>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void handleJoinDuo();
                }}
                className="flex flex-col sm:flex-row gap-2.5"
              >
                <input
                  type="text"
                  value={duoJoinInput}
                  onChange={(e) => {
                    setDuoJoinInput(normalizeDuoCode(e.target.value));
                    if (duoError) setDuoError(null);
                  }}
                  placeholder={t.duoCodePlaceholder}
                  aria-label={t.duoSessionCode}
                  maxLength={10}
                  className="flex-1 px-3.5 py-2.5 text-sm font-mono uppercase tracking-wider bg-[#f7f7f5] border border-[#e4e3dd] rounded-lg focus:outline-none focus:border-[#1c1c1a]"
                />
                <button
                  type="submit"
                  disabled={duoBusy || !duoJoinInput.trim()}
                  className="px-5 py-2.5 text-sm font-medium text-white bg-[#1c1c1a] rounded-lg hover:bg-[#33332f] disabled:opacity-50 cursor-pointer whitespace-nowrap"
                >
                  {t.duoJoinBtn}
                </button>
              </form>
            </div>
          </div>

          {duoError && <p className="text-xs font-medium text-[#be123c]">{duoError}</p>}
          {isDemo && (
            <p className="text-xs text-[#5c5b57] bg-[#f7f7f5] border border-[#e4e3dd] rounded-xl px-4 py-2.5">
              {t.duoDemoHint}
            </p>
          )}
        </div>
      )}

      {/* Active Duo Session Bar */}
      {isDuoActive && duoSession && (
        <div className="bg-white border border-[#e4e3dd] rounded-2xl p-4 sm:px-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2.5">
              <span className="text-xs text-[#5c5b57]">{t.duoSessionCode}</span>
              <span className="font-mono text-base font-semibold tracking-wider text-[#1c1c1a] px-2.5 py-1 rounded-md bg-[#f7f7f5] border border-[#e4e3dd]">
                {duoSession.code}
              </span>
              <button
                type="button"
                onClick={() => void handleCopyCode()}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#1c1c1a] bg-white border border-[#e4e3dd] rounded-md hover:bg-[#f7f7f5] cursor-pointer"
              >
                {codeCopied ? <Check className="w-3.5 h-3.5 text-[#3f6212]" /> : <Copy className="w-3.5 h-3.5" />}
                {codeCopied ? t.copied : t.copyCode}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span className="inline-flex items-center gap-1.5 text-[#1c1c1a] font-medium">
                <span className="w-2 h-2 rounded-full bg-[#3f6212]" />
                {t.duoHostRole}: {duoSession.hostName}
              </span>
              {duoPartnerConnected ? (
                <span className="inline-flex items-center gap-1.5 text-[#1c1c1a] font-medium">
                  <span className="w-2 h-2 rounded-full bg-[#3f6212]" />
                  {t.duoGuestRole}: {duoSession.guestName || t.duoPartnerConnected}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-[#be123c] font-medium">
                  <span className="w-2 h-2 rounded-full bg-[#be123c] animate-pulse" />
                  {t.duoWaitingPartner}
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => void handleLeaveOrEndDuo()}
            className="self-start lg:self-auto inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#5c5b57] border border-[#e4e3dd] rounded-lg hover:text-[#1c1c1a] hover:bg-[#f7f7f5] cursor-pointer whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5" />
            {isDuoHost ? t.duoEndBtn : t.duoLeaveBtn}
          </button>
        </div>
      )}

      {isDuoActive && duoError && (
        <p className="text-xs font-medium text-[#be123c]">{duoError}</p>
      )}

      {/* Main Camera & Strip Output Grid (visible in Solo mode, or once inside a Duo session) */}
      {(mode === 'solo' || isDuoActive) && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Camera / Studio Stage + Controls */}
          <div className="lg:col-span-7 space-y-5">
            <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-[#1c1c1a] border border-[#e4e3dd]">
              <video
                ref={videoRef}
                muted
                playsInline
                style={{ filter: activeFilter.css }}
                className={`w-full h-full object-cover scale-x-[-1] ${cameraActive ? 'block' : 'hidden'}`}
              />
              {!cameraActive && (
                <img
                  src={STUDIO_ROLL[(isDuoActive ? completedDuoSlots : frames.length) % STUDIO_ROLL.length]}
                  alt={t.studioReelBadge}
                  style={{ filter: activeFilter.css }}
                  className="w-full h-full object-cover"
                />
              )}

              {countdown !== null && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/35">
                  <span className="font-display text-8xl font-semibold text-white drop-shadow-md tabular-nums">
                    {countdown}
                  </span>
                  <div className="w-48 h-1.5 bg-white/30 rounded-full overflow-hidden mt-4">
                    <div
                      className="h-full bg-white transition-all duration-150"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>
              )}
              {flashing && <div className="absolute inset-0 bg-white animate-flash pointer-events-none" />}

              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-5 py-3 flex items-center justify-between text-xs text-white/90">
                <span>
                  {cameraActive ? t.liveWebcamBadge : t.studioReelBadge}
                  {isDuoActive ? ` · ${isDuoHost ? t.duoHostRole : t.duoGuestRole}` : ''}
                </span>
                <span className="font-mono tabular-nums">
                  {t.frameLabel} {displayedFrameCount} / 4
                </span>
              </div>
            </div>

            {/* Primary Booth Actions */}
            <div className="flex flex-wrap items-center gap-3">
              {countdown !== null ? (
                <button
                  type="button"
                  onClick={handleStopCountdown}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#1c1c1a] rounded-lg hover:bg-[#33332f] cursor-pointer whitespace-nowrap"
                >
                  <Square className="w-3.5 h-3.5 fill-current" />
                  {t.cancelTimer} ({countdown}s)
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => void handleCaptureSequence()}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#be123c] rounded-lg hover:bg-[#9f1239] cursor-pointer whitespace-nowrap"
                  >
                    <Camera className="w-4 h-4" />
                    {isDuoActive ? t.duoStart4Shot : t.shoot4Frames} ({effectiveCountdownSec}s)
                  </button>
                  {!isDuoActive && (
                    <button
                      type="button"
                      onClick={() => void handleInstantStrip()}
                      className="px-4 py-2.5 text-sm font-medium text-[#1c1c1a] bg-white border border-[#e4e3dd] rounded-lg hover:bg-[#f7f7f5] cursor-pointer whitespace-nowrap"
                    >
                      {t.instantStrip}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => void handleCaptureSingle()}
                    disabled={!isDuoActive && frames.length >= 4}
                    className="px-4 py-2.5 text-sm font-medium text-[#1c1c1a] bg-white border border-[#e4e3dd] rounded-lg hover:bg-[#f7f7f5] disabled:opacity-50 cursor-pointer whitespace-nowrap"
                  >
                    {isDuoActive ? t.duoSnap1Shot : t.snap1}
                  </button>
                </>
              )}

              {hasAnyFrame && countdown === null && (
                <button
                  type="button"
                  onClick={() => void handleClearFrames()}
                  className="inline-flex items-center gap-1.5 px-3 py-2.5 text-xs font-medium text-[#5c5b57] hover:text-[#1c1c1a] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  {t.clearBtn}
                </button>
              )}
            </div>

            {isDuoActive && (
              <p className="text-xs text-[#5c5b57]">
                {duoPartnerConnected ? t.duoSyncedNotice : t.duoHostControlledNote}
              </p>
            )}

            {/* Filter, Layout, Frame Controls */}
            <div className="bg-white border border-[#e4e3dd] rounded-2xl p-5 space-y-5">
              {controlsLocked && (
                <p className="text-xs text-[#5c5b57]">{t.duoHostControlledNote}</p>
              )}
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="text-xs font-medium text-[#5c5b57]">{t.layoutLabel}</div>
                  <div className="flex gap-1.5 p-1 bg-[#f7f7f5] rounded-lg max-w-xs">
                    {(['strip', 'grid'] as const).map((l) => (
                      <button
                        key={l}
                        type="button"
                        disabled={controlsLocked}
                        onClick={() => updateControl({ layout: l })}
                        className={`flex-1 py-1.5 text-xs font-medium rounded-md cursor-pointer disabled:cursor-not-allowed ${
                          effectiveLayout === l ? 'bg-white text-[#1c1c1a] shadow-xs' : 'text-[#5c5b57]'
                        }`}
                      >
                        {l === 'strip' ? t.layoutStrip : t.layoutGrid}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="block space-y-1.5">
                      <span className="text-xs font-medium text-[#5c5b57]">{t.stripCaptionLabel}</span>
                      <input
                        type="text"
                        disabled={controlsLocked}
                        value={effectiveCaption}
                        placeholder={t.stripCaptionPh}
                        onChange={(e) => updateControl({ caption: e.target.value })}
                        maxLength={42}
                        className="w-full px-3 py-1.5 text-sm bg-[#f7f7f5] border border-[#e4e3dd] rounded-lg focus:outline-none focus:border-[#1c1c1a] disabled:opacity-60"
                      />
                    </label>
                    {!controlsLocked && (
                      <div className="flex flex-wrap gap-1.5">
                        {captionPresets.map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => updateControl({ caption: preset.slice(0, 42) })}
                            className={`px-2 py-0.5 text-[11px] rounded-md border cursor-pointer transition-colors ${
                              effectiveCaption === preset
                                ? 'border-[#1c1c1a] bg-[#1c1c1a] text-white'
                                : 'border-[#e4e3dd] bg-white text-[#5c5b57] hover:text-[#1c1c1a]'
                            }`}
                          >
                            {preset}
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={() => updateControl({ caption: '' })}
                          className={`px-2 py-0.5 text-[11px] rounded-md border cursor-pointer transition-colors ${
                            effectiveCaption === ''
                              ? 'border-[#1c1c1a] bg-[#1c1c1a] text-white'
                              : 'border-[#e4e3dd] bg-white text-[#5c5b57] hover:text-[#1c1c1a]'
                          }`}
                        >
                          {t.presetHide}
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="block space-y-1.5">
                      <span className="text-xs font-medium text-[#5c5b57]">{t.stripSubtextLabel}</span>
                      <input
                        type="text"
                        disabled={controlsLocked}
                        value={effectiveSubtext}
                        placeholder={t.stripSubtextPh}
                        onChange={(e) => updateControl({ subtext: e.target.value })}
                        maxLength={42}
                        className="w-full px-3 py-1.5 text-sm bg-[#f7f7f5] border border-[#e4e3dd] rounded-lg focus:outline-none focus:border-[#1c1c1a] disabled:opacity-60"
                      />
                    </label>
                    {!controlsLocked && (
                      <div className="flex flex-wrap gap-1.5">
                        {subtextPresets.map((preset) => (
                          <button
                            key={preset.label}
                            type="button"
                            onClick={() => updateControl({ subtext: preset.value.slice(0, 42) })}
                            className={`px-2 py-0.5 text-[11px] rounded-md border cursor-pointer transition-colors ${
                              effectiveSubtext === preset.value
                                ? 'border-[#1c1c1a] bg-[#1c1c1a] text-white'
                                : 'border-[#e4e3dd] bg-white text-[#5c5b57] hover:text-[#1c1c1a]'
                            }`}
                          >
                            {preset.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-medium text-[#5c5b57]">{t.filmFilterLabel}</div>
                <div className="flex flex-wrap gap-1.5">
                  {filters.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      disabled={controlsLocked}
                      onClick={() => updateControl({ filterId: f.id })}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer whitespace-nowrap disabled:cursor-not-allowed ${
                        effectiveFilterId === f.id
                          ? 'bg-[#1c1c1a] text-white'
                          : 'bg-[#f7f7f5] text-[#5c5b57] hover:text-[#1c1c1a]'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-medium text-[#5c5b57]">{t.paperFrameLabel}</div>
                <div className="flex flex-wrap gap-2">
                  {frameStyles.map((fr) => (
                    <button
                      key={fr.id}
                      type="button"
                      disabled={controlsLocked}
                      onClick={() => updateControl({ frameId: fr.id })}
                      className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-md border cursor-pointer whitespace-nowrap disabled:cursor-not-allowed ${
                        effectiveFrameId === fr.id
                          ? 'border-[#1c1c1a] bg-[#f7f7f5] text-[#1c1c1a]'
                          : 'border-[#e4e3dd] text-[#5c5b57]'
                      }`}
                    >
                      <span
                        className="w-3 h-3 rounded-sm border"
                        style={{ backgroundColor: fr.bg, borderColor: fr.border }}
                      />
                      {fr.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Live Strip Output Preview */}
          <aside className="lg:col-span-5 flex flex-col items-center gap-4">
            <div className="flex flex-wrap justify-center gap-2.5 w-full">
              <button
                type="button"
                disabled={!hasAnyFrame}
                onClick={() => void handleSaveToWall()}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-[#1c1c1a] rounded-lg hover:bg-[#33332f] disabled:opacity-45 cursor-pointer whitespace-nowrap"
              >
                <Save className="w-3.5 h-3.5" />
                {t.saveToWall}
              </button>
              <button
                type="button"
                disabled={!hasAnyFrame}
                onClick={() => void handleDownload()}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#1c1c1a] bg-white border border-[#e4e3dd] rounded-lg hover:bg-[#f7f7f5] disabled:opacity-45 cursor-pointer whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                {t.downloadJpg}
              </button>
            </div>
            {savedToast && (
              <p className="text-xs font-medium text-[#3f6212]">{t.savedToWallToast}</p>
            )}

            <div
              data-testid="photobox-strip"
              className={`w-full rounded-xl p-3.5 border transition-colors ${
                effectiveLayout === 'strip'
                  ? isDuoActive
                    ? 'max-w-[300px]'
                    : 'max-w-[230px]'
                  : 'max-w-[460px]'
              }`}
              style={{ backgroundColor: activeFrame.bg, borderColor: activeFrame.border, color: activeFrame.text }}
            >
              <div className={effectiveLayout === 'strip' ? 'flex flex-col gap-2' : 'grid grid-cols-2 gap-2.5'}>
                {[0, 1, 2, 3].map((slot) => {
                  if (isDuoActive) {
                    const hostSrc = duoFrames[makeDuoFrameDocId('host', slot)];
                    const guestSrc = duoFrames[makeDuoFrameDocId('guest', slot)];
                    return (
                      <div
                        key={slot}
                        className="aspect-[16/9] w-full rounded overflow-hidden grid grid-cols-2 gap-[2px]"
                        style={{ backgroundColor: activeFrame.bg }}
                      >
                        <div className="w-full h-full bg-black/5 flex items-center justify-center overflow-hidden">
                          {hostSrc ? (
                            <img src={hostSrc} alt={`${t.duoHostRole} ${slot + 1}`} className="w-full h-full object-cover" />
                          ) : (
                            <span className="text-[10px] opacity-45">{t.duoWaitingFrame}</span>
                          )}
                        </div>
                        <div className="w-full h-full bg-black/8 flex items-center justify-center overflow-hidden">
                          {guestSrc ? (
                            <img src={guestSrc} alt={`${t.duoGuestRole} ${slot + 1}`} className="w-full h-full object-cover" />
                          ) : (
                            <span className="text-[10px] opacity-45">{t.duoWaitingFrame}</span>
                          )}
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={slot}
                      className="aspect-[4/3] w-full rounded overflow-hidden bg-black/5 flex items-center justify-center"
                    >
                      {frames[slot] ? (
                        <img src={frames[slot]} alt={`${t.frameLabel} ${slot + 1}`} className="w-full h-full object-cover" />
                      ) : (
                        <span className="font-mono text-xs opacity-45 tabular-nums">0{slot + 1}</span>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="pt-3 pb-0.5 text-center">
                {editingStripText && !controlsLocked ? (
                  <div className="space-y-2 text-left rounded-lg border border-black/15 p-2 bg-black/5">
                    <input
                      type="text"
                      value={effectiveCaption}
                      placeholder={t.stripCaptionPh}
                      onChange={(e) => updateControl({ caption: e.target.value })}
                      maxLength={42}
                      autoFocus
                      className="w-full px-2 py-1 text-xs font-semibold text-center rounded border border-black/15 bg-white text-[#1c1c1a] focus:outline-none focus:border-[#1c1c1a]"
                    />
                    <input
                      type="text"
                      value={effectiveSubtext}
                      placeholder={t.stripSubtextPh}
                      onChange={(e) => updateControl({ subtext: e.target.value })}
                      maxLength={42}
                      className="w-full px-2 py-1 text-[11px] text-center rounded border border-black/15 bg-white text-[#1c1c1a] focus:outline-none focus:border-[#1c1c1a]"
                    />
                    <div className="flex justify-center pt-0.5">
                      <button
                        type="button"
                        onClick={() => setEditingStripText(false)}
                        className="px-3 py-1 text-[11px] font-medium rounded-md bg-[#1c1c1a] text-white cursor-pointer"
                      >
                        {t.doneEditing}
                      </button>
                    </div>
                  </div>
                ) : controlsLocked ? (
                  <div className="py-0.5">
                    {effectiveCaption && (
                      <div className="font-display text-sm font-semibold">{effectiveCaption}</div>
                    )}
                    {effectiveSubtext && (
                      <div className="text-[11px] opacity-70 tabular-nums">{effectiveSubtext}</div>
                    )}
                  </div>
                ) : (
                  <button
                    type="button"
                    data-testid="strip-footer-edit-btn"
                    onClick={() => setEditingStripText(true)}
                    title={t.tapToEditText}
                    className="group w-full rounded-lg px-2 py-1.5 hover:bg-black/5 transition-colors cursor-pointer"
                  >
                    {effectiveCaption ? (
                      <div className="font-display text-sm font-semibold leading-snug">{effectiveCaption}</div>
                    ) : null}
                    {effectiveSubtext ? (
                      <div className="text-[11px] opacity-70 tabular-nums leading-snug">{effectiveSubtext}</div>
                    ) : null}
                    <div className="mt-1 inline-flex items-center gap-1 text-[10px] opacity-55 group-hover:opacity-90 transition-opacity">
                      <Pencil className="w-2.5 h-2.5" />
                      {t.tapToEditText}
                    </div>
                  </button>
                )}
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

function findNextEmptyDuoSlot(duoFrames: Record<string, string>, role: 'host' | 'guest'): number {
  for (let s = 0; s < 4; s += 1) {
    if (!duoFrames[makeDuoFrameDocId(role, s)]) return s;
  }
  return 0;
}
