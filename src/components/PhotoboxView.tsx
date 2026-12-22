import { useEffect, useRef, useState } from 'react';
import { Camera, Download, RotateCcw, Save, Video, VideoOff } from 'lucide-react';
import type { CoupleRoom, MemoryItem } from '../types';
import type { TranslationDict } from '../i18n/translations';
import { EDITORIAL_IMAGES } from '../data/seed';
import { formatShortDate, todayIso } from '../utils/rules';
import { playChime, playShutter, playTone } from '../utils/sound';

interface PhotoboxViewProps {
  room: CoupleRoom;
  t: TranslationDict;
  onSaveToWall: (item: Omit<MemoryItem, 'id'>) => void;
}

type FilterId = 'original' | 'warm' | 'bw' | 'rose' | 'vintage';
type FrameId = 'white' | 'obsidian' | 'blush' | 'sage';
type LayoutId = 'strip' | 'grid';
type CameraMsgKey = 'ready' | 'noCam' | 'live' | 'skip' | 'paused';

const STUDIO_ROLL = [
  EDITORIAL_IMAGES.picnic,
  EDITORIAL_IMAGES.cafe,
  EDITORIAL_IMAGES.cooking,
  EDITORIAL_IMAGES.beach,
];

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Image load failed'));
    img.src = src;
  });
}

export function PhotoboxView({ room, t, onSaveToWall }: PhotoboxViewProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const filters: ReadonlyArray<{ id: FilterId; label: string; css: string }> = [
    { id: 'original', label: t.filterOriginal, css: 'none' },
    { id: 'warm', label: t.filterWarm, css: 'contrast(1.06) saturate(1.12) sepia(0.18)' },
    { id: 'bw', label: t.filterBw, css: 'grayscale(1) contrast(1.16)' },
    { id: 'rose', label: t.filterRose, css: 'contrast(1.02) saturate(1.08) hue-rotate(-10deg) sepia(0.12)' },
    { id: 'vintage', label: t.filterVintage, css: 'contrast(0.95) brightness(1.04) sepia(0.32) saturate(0.85)' },
  ];

  const frameStyles: ReadonlyArray<{ id: FrameId; label: string; bg: string; text: string; border: string }> = [
    { id: 'white', label: t.frameWhite, bg: '#ffffff', text: '#1c1c1a', border: '#e4e3dd' },
    { id: 'obsidian', label: t.frameObsidian, bg: '#1c1c1a', text: '#f7f7f5', border: '#33332f' },
    { id: 'blush', label: t.frameBlush, bg: '#fff1f2', text: '#881337', border: '#fecdd3' },
    { id: 'sage', label: t.frameSage, bg: '#f0f5e8', text: '#365314', border: '#d9e6c3' },
  ];

  const defaultCaption = [room.partnerAName, room.partnerBName].filter(Boolean).join(' & ') || 'Kindred';

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraMsgKey, setCameraMsgKey] = useState<CameraMsgKey>('ready');
  const [layout, setLayout] = useState<LayoutId>('strip');
  const [filterId, setFilterId] = useState<FilterId>('warm');
  const [frameId, setFrameId] = useState<FrameId>('white');
  const [caption, setCaption] = useState(defaultCaption);
  const [frames, setFrames] = useState<string[]>([]);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [flashing, setFlashing] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  const activeFilter = filters.find((f) => f.id === filterId)!;
  const activeFrame = frameStyles.find((f) => f.id === frameId)!;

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

  useEffect(() => {
    return () => {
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

  const captureSingleFrame = async (slotIdx: number): Promise<string> => {
    const canvas = document.createElement('canvas');
    canvas.width = 480;
    canvas.height = 360;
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
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    }

    ctx.filter = 'none';
    setFlashing(true);
    playShutter(true);
    window.setTimeout(() => setFlashing(false), 380);
    return canvas.toDataURL('image/jpeg', 0.8);
  };

  const handleCaptureSingle = async () => {
    if (frames.length >= 4 || countdown !== null) return;
    const dataUrl = await captureSingleFrame(frames.length);
    setFrames((prev) => [...prev, dataUrl].slice(0, 4));
  };

  const handleCaptureSequence = async () => {
    if (countdown !== null) return;
    setFrames([]);
    const captured: string[] = [];
    for (let slot = 0; slot < 4; slot += 1) {
      for (let cnt = 2; cnt >= 1; cnt -= 1) {
        setCountdown(cnt);
        playTone(660, 75, 'sine', 0.04, true);
        await new Promise((r) => window.setTimeout(r, 360));
      }
      setCountdown(null);
      const img = await captureSingleFrame(slot);
      captured.push(img);
      setFrames([...captured]);
      await new Promise((r) => window.setTimeout(r, 220));
    }
    playChime(true);
  };

  const handleInstantStrip = async () => {
    if (countdown !== null) return;
    const next: string[] = [];
    for (let i = 0; i < 4; i += 1) {
      next.push(await captureSingleFrame(i));
    }
    setFrames(next);
    playChime(true);
  };

  const renderCompositeCanvas = async (targetWidth: number, quality: number): Promise<string> => {
    const canvas = document.createElement('canvas');
    const pad = Math.round(targetWidth * 0.06);
    const gap = Math.round(targetWidth * 0.035);
    const footerH = Math.round(targetWidth * 0.19);
    let cellW: number;
    let cellH: number;

    if (layout === 'strip') {
      cellW = targetWidth - pad * 2;
      cellH = Math.round(cellW * 0.72);
      canvas.width = targetWidth;
      canvas.height = pad + 4 * cellH + 3 * gap + footerH;
    } else {
      cellW = Math.round((targetWidth - pad * 2 - gap) / 2);
      cellH = Math.round(cellW * 0.78);
      canvas.width = targetWidth;
      canvas.height = pad + 2 * cellH + gap + footerH;
    }

    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = activeFrame.bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (let i = 0; i < 4; i += 1) {
      const col = layout === 'strip' ? 0 : i % 2;
      const row = layout === 'strip' ? i : Math.floor(i / 2);
      const x = pad + col * (cellW + gap);
      const y = pad + row * (cellH + gap);

      const src = frames[i];
      if (src) {
        const img = await loadImage(src);
        ctx.drawImage(img, x, y, cellW, cellH);
      } else {
        ctx.fillStyle = 'rgba(0,0,0,0.06)';
        ctx.fillRect(x, y, cellW, cellH);
      }
    }

    ctx.fillStyle = activeFrame.text;
    ctx.textAlign = 'center';
    const fontSize = Math.max(12, Math.round(targetWidth * 0.045));
    ctx.font = `600 ${fontSize}px Georgia, serif`;
    ctx.fillText(caption.slice(0, 42) || t.photoboxTitle, canvas.width / 2, canvas.height - footerH * 0.52);
    ctx.font = `400 ${Math.max(10, Math.round(targetWidth * 0.028))}px sans-serif`;
    ctx.globalAlpha = 0.72;
    ctx.fillText(formatShortDate(todayIso()), canvas.width / 2, canvas.height - footerH * 0.22);
    ctx.globalAlpha = 1;

    return canvas.toDataURL('image/jpeg', quality);
  };

  useEffect(() => {
    if (!previewCanvasRef.current) return;
  }, [frames, layout, frameId, caption]);

  const handleDownload = async () => {
    if (frames.length === 0) return;
    const png = await renderCompositeCanvas(layout === 'strip' ? 520 : 840, 0.92);
    const a = document.createElement('a');
    a.href = png;
    a.download = `kindred-photobox-${todayIso()}.jpg`;
    a.click();
  };

  const handleSaveToWall = async () => {
    if (frames.length === 0) return;
    const compact = await renderCompositeCanvas(layout === 'strip' ? 320 : 520, 0.62);
    onSaveToWall({
      title: caption.trim().slice(0, 100) || t.photoboxTitle,
      caption: `${t.photoboxTitle} (${activeFilter.label} · ${activeFrame.label}).`,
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

  return (
    <div className="space-y-8 animate-settle">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl md:text-4xl font-semibold tracking-tight text-[#1c1c1a]">
            {t.photoboxTitle}
          </h1>
          <p className="mt-1.5 text-sm text-[#5c5b57]">{cameraMessage}</p>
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
                src={STUDIO_ROLL[frames.length % STUDIO_ROLL.length]}
                alt={t.studioReelBadge}
                style={{ filter: activeFilter.css }}
                className="w-full h-full object-cover"
              />
            )}

            {countdown !== null && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/25">
                <span className="font-display text-8xl font-semibold text-white drop-shadow-md tabular-nums">
                  {countdown}
                </span>
              </div>
            )}
            {flashing && <div className="absolute inset-0 bg-white animate-flash pointer-events-none" />}

            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-5 py-3 flex items-center justify-between text-xs text-white/90">
              <span>{cameraActive ? t.liveWebcamBadge : t.studioReelBadge}</span>
              <span className="font-mono tabular-nums">{t.frameLabel} {frames.length} / 4</span>
            </div>
          </div>

          {/* Primary Booth Actions */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => void handleCaptureSequence()}
              disabled={countdown !== null}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#be123c] rounded-lg hover:bg-[#9f1239] disabled:opacity-60 cursor-pointer whitespace-nowrap"
            >
              <Camera className="w-4 h-4" />
              {t.shoot4Frames}
            </button>
            <button
              type="button"
              onClick={() => void handleInstantStrip()}
              disabled={countdown !== null}
              className="px-4 py-2.5 text-sm font-medium text-[#1c1c1a] bg-white border border-[#e4e3dd] rounded-lg hover:bg-[#f7f7f5] disabled:opacity-60 cursor-pointer whitespace-nowrap"
            >
              {t.instantStrip}
            </button>
            <button
              type="button"
              onClick={() => void handleCaptureSingle()}
              disabled={frames.length >= 4 || countdown !== null}
              className="px-4 py-2.5 text-sm font-medium text-[#1c1c1a] bg-white border border-[#e4e3dd] rounded-lg hover:bg-[#f7f7f5] disabled:opacity-50 cursor-pointer whitespace-nowrap"
            >
              {t.snap1}
            </button>
            {frames.length > 0 && (
              <button
                type="button"
                onClick={() => setFrames([])}
                className="inline-flex items-center gap-1.5 px-3 py-2.5 text-xs font-medium text-[#5c5b57] hover:text-[#1c1c1a] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {t.clearBtn}
              </button>
            )}
          </div>

          {/* Filter, Layout, Frame Controls */}
          <div className="bg-white border border-[#e4e3dd] rounded-2xl p-5 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="text-xs font-medium text-[#5c5b57]">{t.layoutLabel}</div>
                <div className="flex gap-1.5 p-1 bg-[#f7f7f5] rounded-lg">
                  {(['strip', 'grid'] as const).map((l) => (
                    <button
                      key={l}
                      type="button"
                      onClick={() => setLayout(l)}
                      className={`flex-1 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                        layout === l ? 'bg-white text-[#1c1c1a] shadow-xs' : 'text-[#5c5b57]'
                      }`}
                    >
                      {l === 'strip' ? t.layoutStrip : t.layoutGrid}
                    </button>
                  ))}
                </div>
              </div>

              <label className="block space-y-2">
                <span className="text-xs font-medium text-[#5c5b57]">{t.stripCaptionLabel}</span>
                <input
                  type="text"
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  maxLength={42}
                  className="w-full px-3 py-1.5 text-sm bg-[#f7f7f5] border border-[#e4e3dd] rounded-lg focus:outline-none focus:border-[#1c1c1a]"
                />
              </label>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-medium text-[#5c5b57]">{t.filmFilterLabel}</div>
              <div className="flex flex-wrap gap-1.5">
                {filters.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFilterId(f.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer whitespace-nowrap ${
                      filterId === f.id ? 'bg-[#1c1c1a] text-white' : 'bg-[#f7f7f5] text-[#5c5b57] hover:text-[#1c1c1a]'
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
                    onClick={() => setFrameId(fr.id)}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-md border cursor-pointer whitespace-nowrap ${
                      frameId === fr.id ? 'border-[#1c1c1a] bg-[#f7f7f5] text-[#1c1c1a]' : 'border-[#e4e3dd] text-[#5c5b57]'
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
              disabled={frames.length === 0}
              onClick={() => void handleSaveToWall()}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-[#1c1c1a] rounded-lg hover:bg-[#33332f] disabled:opacity-45 cursor-pointer whitespace-nowrap"
            >
              <Save className="w-3.5 h-3.5" />
              {t.saveToWall}
            </button>
            <button
              type="button"
              disabled={frames.length === 0}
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
              layout === 'strip' ? 'max-w-[230px]' : 'max-w-[440px]'
            }`}
            style={{ backgroundColor: activeFrame.bg, borderColor: activeFrame.border, color: activeFrame.text }}
          >
            <div className={layout === 'strip' ? 'flex flex-col gap-2' : 'grid grid-cols-2 gap-2.5'}>
              {[0, 1, 2, 3].map((slot) => (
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
              ))}
            </div>

            <div className="pt-3 pb-0.5 text-center">
              <div className="font-display text-sm font-semibold">{caption || t.photoboxTitle}</div>
              <div className="text-[11px] opacity-70 tabular-nums">{formatShortDate(todayIso())}</div>
            </div>
          </div>

          <canvas ref={previewCanvasRef} className="hidden" />
        </aside>
      </div>
    </div>
  );
}
