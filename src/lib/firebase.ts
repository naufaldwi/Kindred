import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  initializeFirestore,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type {
  CoupleRoom,
  CoupleWorkspaceData,
  DatePlan,
  DuoGameSession,
  DuoPhotoboxFrame,
  DuoPhotoboxSession,
  GameId,
  GameScore,
  MemoryItem,
  Milestone,
  OnlineGameId,
  PartnerPreferences,
  PetCareLogEntry,
  PetSpecies,
  PhotoboxFilterId,
  PhotoboxFrameId,
  PhotoboxLayoutId,
  RelationshipType,
  SharedActivity,
  SharedGoal,
  SharedPet,
} from '../types';
import {
  generateDuoCode,
  isValidDuoCode,
  makeDuoFrameDocId,
  normalizeDuoCode,
  type PhotoboxCountdownSec,
} from '../utils/photobox';
import {
  generatePlayCode,
  isValidPlayCode,
  normalizePlayCode,
} from '../utils/duoGames';
import {
  createEmptyGameScores,
  isLegacyDemoDoc,
  isLegacyDemoGameScore,
  isLegacyDemoLoveNote,
  isLegacyDemoPreference,
} from '../data/seed';
import { sanitizeInviteCode } from '../utils/rules';

const app = initializeApp(firebaseConfig);
export const db = initializeFirestore(
  app,
  { experimentalAutoDetectLongPolling: true },
  firebaseConfig.firestoreDatabaseId
);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

function isOfflineError(error: unknown): boolean {
  const msg = error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();
  return msg.includes('client is offline') || msg.includes('unavailable') || msg.includes('network');
}

async function withOfflineRetry<T>(fn: () => Promise<T>, attempts = 3): Promise<T> {
  let lastErr: unknown;
  for (let i = 0; i < attempts; i += 1) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      if (!isOfflineError(err) || i === attempts - 1) throw err;
      await new Promise((r) => window.setTimeout(r, 500 * (i + 1)));
    }
  }
  throw lastErr;
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();

export async function signInWithGoogle() {
  return signInWithPopup(auth, googleProvider);
}

export async function signOutUser() {
  return signOut(auth);
}

export async function ensureUserRoom(userId: string, email: string, displayName: string): Promise<string> {
  const userPath = `users/${userId}`;
  try {
    const userRef = doc(db, 'users', userId);
    const userSnap = await withOfflineRetry(() => getDoc(userRef));
    const hasUserDoc = userSnap.exists();
    if (hasUserDoc) {
      const existingRoomId = userSnap.data().roomId as string | undefined;
      if (existingRoomId) {
        try {
          const existingRoomSnap = await getDoc(doc(db, 'rooms', existingRoomId));
          if (existingRoomSnap.exists()) {
            const rd = existingRoomSnap.data();
            if (rd.partnerAId === userId || rd.partnerBId === userId) {
              return existingRoomId;
            }
          }
        } catch {
          // Stale or inaccessible roomId — fall through to locate or recreate a valid room
        }
      }
    }

    const qA = query(collection(db, 'rooms'), where('partnerAId', '==', userId), limit(1));
    const roomQueryA = await getDocs(qA);
    if (!roomQueryA.empty) {
      const foundId = roomQueryA.docs[0].id;
      if (hasUserDoc) {
        await updateDoc(userRef, { roomId: foundId, partnerRole: 'a', updatedAt: serverTimestamp() });
      } else {
        await setDoc(userRef, {
          displayName: (displayName || 'Partner').slice(0, 80),
          email: email.slice(0, 120),
          roomId: foundId,
          partnerRole: 'a',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      return foundId;
    }

    const qB = query(collection(db, 'rooms'), where('partnerBId', '==', userId), limit(1));
    const roomQueryB = await getDocs(qB);
    if (!roomQueryB.empty) {
      const foundId = roomQueryB.docs[0].id;
      if (hasUserDoc) {
        await updateDoc(userRef, { roomId: foundId, partnerRole: 'b', updatedAt: serverTimestamp() });
      } else {
        await setDoc(userRef, {
          displayName: (displayName || 'Partner').slice(0, 80),
          email: email.slice(0, 120),
          roomId: foundId,
          partnerRole: 'b',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      return foundId;
    }

    // Create a genuinely blank-slate room (no demo/placeholder data)
    const codeSuffix = userId.slice(0, 6).toUpperCase().replace(/[^A-Z0-9]/g, 'X');
    const inviteCode = `KND-${codeSuffix}`;
    const roomId = inviteCode;
    const firstName = (displayName || '').split(' ')[0].slice(0, 40);

    await setDoc(doc(db, 'rooms', roomId), {
      name: firstName || 'Our Space',
      ownerId: userId,
      partnerAId: userId,
      partnerBId: '',
      partnerAName: firstName,
      partnerBName: '',
      partnerABirthday: '',
      partnerBBirthday: '',
      relationshipType: 'anniversary',
      anniversaryDate: '',
      partnerASetupDone: false,
      partnerBSetupDone: false,
      inviteCode,
      partnerAMood: '',
      partnerBMood: '',
      loveNoteText: '',
      loveNoteAuthor: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    if (hasUserDoc) {
      await updateDoc(userRef, { roomId, partnerRole: 'a', updatedAt: serverTimestamp() });
    } else {
      await setDoc(userRef, {
        displayName: (displayName || firstName || 'Partner').slice(0, 80),
        email: email.slice(0, 120),
        roomId,
        partnerRole: 'a',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    return roomId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

export async function joinCloudRoomByCode(
  rawCode: string,
  userId: string,
  email: string,
  displayName: string
): Promise<string> {
  const code = sanitizeInviteCode(rawCode);
  const path = `rooms/${code}`;
  try {
    const firstName = (displayName || '').split(' ')[0].slice(0, 40);
    await updateDoc(doc(db, 'rooms', code), {
      partnerBId: userId,
      partnerBName: firstName,
      updatedAt: serverTimestamp(),
    });
    const userRef = doc(db, 'users', userId);
    const userSnap = await getDoc(userRef);
    if (userSnap.exists()) {
      await updateDoc(userRef, {
        roomId: code,
        partnerRole: 'b',
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(userRef, {
        displayName: (displayName || firstName || 'Partner').slice(0, 80),
        email: email.slice(0, 120),
        roomId: code,
        partnerRole: 'b',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return code;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function loadCloudWorkspace(roomId: string): Promise<CoupleWorkspaceData> {
  const path = `rooms/${roomId}`;
  try {
    const roomSnap = await getDoc(doc(db, 'rooms', roomId));
    if (!roomSnap.exists()) {
      throw new Error('Couple room not found.');
    }
    const rData = roomSnap.data();
    const relTypeRaw = String(rData.relationshipType || 'anniversary');
    const relationshipType: RelationshipType =
      relTypeRaw === 'dating' || relTypeRaw === 'wedding' || relTypeRaw === 'custom'
        ? relTypeRaw
        : 'anniversary';

    const annivDate = String(rData.anniversaryDate || '');
    const room: CoupleRoom = {
      id: roomSnap.id,
      name: String(rData.name || 'Our Space'),
      ownerId: String(rData.ownerId || ''),
      partnerAId: String(rData.partnerAId || ''),
      partnerBId: String(rData.partnerBId || ''),
      partnerAName: String(rData.partnerAName || ''),
      partnerBName: String(rData.partnerBName || ''),
      partnerABirthday: String(rData.partnerABirthday || ''),
      partnerBBirthday: String(rData.partnerBBirthday || ''),
      relationshipType,
      anniversaryDate: annivDate,
      partnerASetupDone:
        typeof rData.partnerASetupDone === 'boolean' ? rData.partnerASetupDone : Boolean(annivDate && rData.partnerAName),
      partnerBSetupDone:
        typeof rData.partnerBSetupDone === 'boolean' ? rData.partnerBSetupDone : Boolean(rData.partnerBId && rData.partnerBName),
      inviteCode: sanitizeInviteCode(String(rData.inviteCode || roomSnap.id)),
      partnerAMood: String(rData.partnerAMood || ''),
      partnerBMood: String(rData.partnerBMood || ''),
      loveNoteText: String(rData.loveNoteText || ''),
      loveNoteAuthor: String(rData.loveNoteAuthor || ''),
    };

    const [mSnap, dSnap, gSnap, aSnap, memSnap, pSnap, sSnap, petSnap] = await Promise.all([
      getDocs(query(collection(db, 'rooms', roomId, 'milestones'), limit(40))),
      getDocs(query(collection(db, 'rooms', roomId, 'dates'), limit(80))),
      getDocs(query(collection(db, 'rooms', roomId, 'goals'), limit(80))),
      getDocs(query(collection(db, 'rooms', roomId, 'activities'), limit(40))),
      getDocs(query(collection(db, 'rooms', roomId, 'memories'), limit(60))),
      getDocs(query(collection(db, 'rooms', roomId, 'preferences'), limit(4))),
      getDocs(query(collection(db, 'rooms', roomId, 'gameScores'), limit(10))),
      getDoc(doc(db, 'rooms', roomId, 'pet', 'companion')).catch(() => null),
    ]);

    const cleanupTasks: Promise<unknown>[] = [];

    if (isLegacyDemoLoveNote(room.loveNoteText)) {
      room.loveNoteText = '';
      room.loveNoteAuthor = '';
      cleanupTasks.push(
        updateDoc(doc(db, 'rooms', roomId), {
          loveNoteText: '',
          loveNoteAuthor: '',
          updatedAt: serverTimestamp(),
        }).catch(() => {})
      );
    }

    const milestones: Milestone[] = [];
    for (const docSnap of mSnap.docs) {
      const d = docSnap.data();
      const title = String(d.title || '');
      const note = String(d.note || '');
      if (isLegacyDemoDoc('milestones', docSnap.id, title, note)) {
        cleanupTasks.push(deleteDoc(doc(db, 'rooms', roomId, 'milestones', docSnap.id)).catch(() => {}));
        continue;
      }
      milestones.push({
        id: docSnap.id,
        title,
        date: String(d.date),
        category: d.category,
        recurring: Boolean(d.recurring),
        note,
      });
    }

    const dates: DatePlan[] = [];
    for (const docSnap of dSnap.docs) {
      const d = docSnap.data();
      const title = String(d.title || '');
      const notes = String(d.notes || '');
      if (isLegacyDemoDoc('dates', docSnap.id, title, notes)) {
        cleanupTasks.push(deleteDoc(doc(db, 'rooms', roomId, 'dates', docSnap.id)).catch(() => {}));
        continue;
      }
      dates.push({
        id: docSnap.id,
        title,
        vibe: d.vibe,
        budget: d.budget,
        status: d.status,
        plannedDate: String(d.plannedDate || ''),
        location: String(d.location || ''),
        notes,
      });
    }

    const goals: SharedGoal[] = [];
    for (const docSnap of gSnap.docs) {
      const d = docSnap.data();
      const title = String(d.title || '');
      const notes = String(d.notes || '');
      if (isLegacyDemoDoc('goals', docSnap.id, title, notes)) {
        cleanupTasks.push(deleteDoc(doc(db, 'rooms', roomId, 'goals', docSnap.id)).catch(() => {}));
        continue;
      }
      goals.push({
        id: docSnap.id,
        title,
        category: d.category,
        progress: Number(d.progress || 0),
        ownerLabel: d.ownerLabel,
        targetDate: String(d.targetDate || ''),
        completed: Boolean(d.completed),
        notes,
      });
    }

    const activities: SharedActivity[] = [];
    for (const docSnap of aSnap.docs) {
      const d = docSnap.data();
      const title = String(d.title || '');
      if (isLegacyDemoDoc('activities', docSnap.id, title)) {
        cleanupTasks.push(deleteDoc(doc(db, 'rooms', roomId, 'activities', docSnap.id)).catch(() => {}));
        continue;
      }
      activities.push({
        id: docSnap.id,
        title,
        cadence: d.cadence,
        category: d.category,
        partnerADates: Array.isArray(d.partnerADates) ? d.partnerADates : [],
        partnerBDates: Array.isArray(d.partnerBDates) ? d.partnerBDates : [],
      });
    }

    const memories: MemoryItem[] = [];
    for (const docSnap of memSnap.docs) {
      const d = docSnap.data();
      const title = String(d.title || '');
      const caption = String(d.caption || '');
      if (isLegacyDemoDoc('memories', docSnap.id, title, caption)) {
        cleanupTasks.push(deleteDoc(doc(db, 'rooms', roomId, 'memories', docSnap.id)).catch(() => {}));
        continue;
      }
      memories.push({
        id: docSnap.id,
        title,
        caption,
        date: String(d.date),
        location: String(d.location || ''),
        tag: d.tag,
        imageUrl: String(d.imageUrl),
        favorite: Boolean(d.favorite),
        isPhotobox: Boolean(d.isPhotobox),
      });
    }
    memories.sort((a, b) => b.date.localeCompare(a.date));

    let prefA: PartnerPreferences = {
      id: 'partner_a', partnerRole: 'a', coffeeOrder: '', comfortMeal: '', flowersOrScent: '', allergies: '', sizes: '', wishlist: '',
    };
    let prefB: PartnerPreferences = {
      id: 'partner_b', partnerRole: 'b', coffeeOrder: '', comfortMeal: '', flowersOrScent: '', allergies: '', sizes: '', wishlist: '',
    };
    for (const docSnap of pSnap.docs) {
      const p = docSnap.data();
      const mapped: PartnerPreferences = {
        id: docSnap.id,
        partnerRole: p.partnerRole === 'b' ? 'b' : 'a',
        coffeeOrder: String(p.coffeeOrder || ''),
        comfortMeal: String(p.comfortMeal || ''),
        flowersOrScent: String(p.flowersOrScent || ''),
        allergies: String(p.allergies || ''),
        sizes: String(p.sizes || ''),
        wishlist: String(p.wishlist || ''),
      };
      if (isLegacyDemoPreference(mapped)) {
        cleanupTasks.push(
          updateDoc(doc(db, 'rooms', roomId, 'preferences', docSnap.id), {
            coffeeOrder: '',
            comfortMeal: '',
            flowersOrScent: '',
            allergies: '',
            sizes: '',
            wishlist: '',
            updatedAt: serverTimestamp(),
          }).catch(() => {})
        );
        continue;
      }
      if (mapped.partnerRole === 'a') prefA = mapped;
      else prefB = mapped;
    }

    const gameScores: Record<GameId, GameScore> = createEmptyGameScores();
    for (const docSnap of sSnap.docs) {
      const g = docSnap.data();
      const gid = g.gameId as GameId;
      if (gid && gameScores[gid]) {
        const mapped: GameScore = {
          id: gid,
          gameId: gid,
          partnerAWins: Number(g.partnerAWins || 0),
          partnerBWins: Number(g.partnerBWins || 0),
          drawsOrMatches: Number(g.drawsOrMatches || 0),
          bestMoves: Number(g.bestMoves || 0),
          roundsPlayed: Number(g.roundsPlayed || 0),
        };
        if (isLegacyDemoGameScore(mapped)) {
          cleanupTasks.push(
            updateDoc(doc(db, 'rooms', roomId, 'gameScores', docSnap.id), {
              partnerAWins: 0,
              partnerBWins: 0,
              drawsOrMatches: 0,
              bestMoves: 0,
              roundsPlayed: 0,
              updatedAt: serverTimestamp(),
            }).catch(() => {})
          );
          continue;
        }
        gameScores[gid] = mapped;
      }
    }

    if (cleanupTasks.length > 0) {
      await Promise.all(cleanupTasks);
    }

    const pet = petSnap && petSnap.exists() ? mapSharedPetDoc(petSnap.data()) : null;

    return {
      room,
      milestones,
      dates,
      goals,
      activities,
      memories,
      preferences: [prefA, prefB],
      gameScores,
      pet,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function updateCloudRoom(roomId: string, patch: Partial<CoupleRoom>): Promise<void> {
  const path = `rooms/${roomId}`;
  try {
    await updateDoc(doc(db, 'rooms', roomId), {
      ...patch,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function upsertCloudDoc(
  roomId: string,
  subcollection: 'milestones' | 'dates' | 'goals' | 'activities' | 'memories' | 'preferences' | 'gameScores',
  docId: string,
  data: Record<string, unknown>,
  uid: string,
  isCreate: boolean
): Promise<void> {
  const path = `rooms/${roomId}/${subcollection}/${docId}`;
  try {
    const ref = doc(db, 'rooms', roomId, subcollection, docId);
    if (isCreate) {
      const includeCreatedAt = subcollection !== 'preferences' && subcollection !== 'gameScores';
      await setDoc(ref, {
        ...data,
        authorId: uid,
        ...(includeCreatedAt ? { createdAt: serverTimestamp() } : {}),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        ...data,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, isCreate ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function upsertDocEnsureExists(
  roomId: string,
  subcollection: 'milestones' | 'preferences' | 'gameScores',
  docId: string,
  fullData: Record<string, unknown>,
  patchData: Record<string, unknown>,
  uid: string
): Promise<void> {
  const path = `rooms/${roomId}/${subcollection}/${docId}`;
  try {
    const ref = doc(db, 'rooms', roomId, subcollection, docId);
    const snap = await withOfflineRetry(() => getDoc(ref));
    if (snap.exists()) {
      const cleanPatch = { ...patchData };
      delete cleanPatch.id;
      delete cleanPatch.authorId;
      delete cleanPatch.createdAt;
      if (subcollection === 'preferences') delete cleanPatch.partnerRole;
      if (subcollection === 'gameScores') delete cleanPatch.gameId;
      await updateDoc(ref, {
        ...cleanPatch,
        updatedAt: serverTimestamp(),
      });
    } else {
      const cleanFull = { ...fullData };
      delete cleanFull.id;
      const includeCreatedAt = subcollection === 'milestones';
      await setDoc(ref, {
        ...cleanFull,
        authorId: uid,
        ...(includeCreatedAt ? { createdAt: serverTimestamp() } : {}),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteCloudDoc(
  roomId: string,
  subcollection: 'milestones' | 'dates' | 'goals' | 'activities' | 'memories',
  docId: string
): Promise<void> {
  const path = `rooms/${roomId}/${subcollection}/${docId}`;
  try {
    await deleteDoc(doc(db, 'rooms', roomId, subcollection, docId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function resetCloudRoomToBlank(roomId: string, role: 'a' | 'b'): Promise<void> {
  const path = `rooms/${roomId}`;
  try {
    const deletableCollections = ['milestones', 'dates', 'goals', 'activities', 'memories'] as const;
    const tasks: Promise<unknown>[] = [];

    for (const colName of deletableCollections) {
      const snap = await getDocs(query(collection(db, 'rooms', roomId, colName), limit(100)));
      snap.docs.forEach((docSnap) => {
        tasks.push(deleteDoc(doc(db, 'rooms', roomId, colName, docSnap.id)));
      });
    }

    const pSnap = await getDocs(query(collection(db, 'rooms', roomId, 'preferences'), limit(4)));
    pSnap.docs.forEach((docSnap) => {
      tasks.push(
        updateDoc(doc(db, 'rooms', roomId, 'preferences', docSnap.id), {
          coffeeOrder: '',
          comfortMeal: '',
          flowersOrScent: '',
          allergies: '',
          sizes: '',
          wishlist: '',
          updatedAt: serverTimestamp(),
        })
      );
    });

    const sSnap = await getDocs(query(collection(db, 'rooms', roomId, 'gameScores'), limit(10)));
    sSnap.docs.forEach((docSnap) => {
      tasks.push(
        updateDoc(doc(db, 'rooms', roomId, 'gameScores', docSnap.id), {
          partnerAWins: 0,
          partnerBWins: 0,
          drawsOrMatches: 0,
          bestMoves: 0,
          roundsPlayed: 0,
          updatedAt: serverTimestamp(),
        })
      );
    });

    tasks.push(
      updateDoc(doc(db, 'rooms', roomId), {
        ...(role === 'a' ? { partnerAMood: '' } : { partnerBMood: '' }),
        loveNoteText: '',
        loveNoteAuthor: '',
        updatedAt: serverTimestamp(),
      })
    );

    await Promise.all(tasks);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// --- Duo Photobox (Real-Time Multi-Device Sync) ---

export async function createDuoSession(params: {
  hostId: string;
  hostName: string;
  countdownSec: PhotoboxCountdownSec;
  filterId: PhotoboxFilterId;
  layout: PhotoboxLayoutId;
  frameId: PhotoboxFrameId;
  caption: string;
  subtext?: string;
}): Promise<DuoPhotoboxSession> {
  // Retry up to 4 times on the remote chance of a generated code collision
  let code = generateDuoCode();
  let path = `duoPhotobox/${code}`;
  try {
    for (let attempt = 0; attempt < 4; attempt += 1) {
      try {
        const existing = await withOfflineRetry(() => getDoc(doc(db, 'duoPhotobox', code)));
        if (!existing.exists()) break;
      } catch (probeErr) {
        if (isOfflineError(probeErr)) throw probeErr;
        // Occupied/inaccessible random code — retry with a fresh code
      }
      code = generateDuoCode();
      path = `duoPhotobox/${code}`;
    }

    const session: DuoPhotoboxSession = {
      code,
      hostId: params.hostId,
      hostName: (params.hostName.trim() || 'Host').slice(0, 40),
      guestId: '',
      guestName: '',
      status: 'waiting',
      countdownSec: params.countdownSec,
      mode: 'sequence',
      currentSlot: 0,
      captureAtMs: 0,
      triggerNonce: 0,
      filterId: params.filterId,
      layout: params.layout,
      frameId: params.frameId,
      caption: params.caption.slice(0, 42),
      subtext: (params.subtext ?? '').slice(0, 42),
    };

    await setDoc(doc(db, 'duoPhotobox', code), {
      ...session,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return session;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function joinDuoSession(params: {
  rawCode: string;
  userId: string;
  userName: string;
}): Promise<{ session: DuoPhotoboxSession; role: 'host' | 'guest' }> {
  const code = normalizeDuoCode(params.rawCode);
  if (!isValidDuoCode(code)) {
    throw new Error('INVALID_CODE');
  }
  const path = `duoPhotobox/${code}`;
  try {
    const ref = doc(db, 'duoPhotobox', code);
    const snap = await withOfflineRetry(() => getDoc(ref));
    if (!snap.exists()) {
      throw new Error('NOT_FOUND');
    }
    const d = snap.data();
    const mapSession = (raw: Record<string, unknown>, guestId: string, guestName: string, status: DuoPhotoboxSession['status']): DuoPhotoboxSession => ({
      code: String(raw.code || code),
      hostId: String(raw.hostId || ''),
      hostName: String(raw.hostName || 'Host'),
      guestId,
      guestName,
      status,
      countdownSec: ([2, 5, 10, 15, 30].includes(Number(raw.countdownSec)) ? Number(raw.countdownSec) : 5) as PhotoboxCountdownSec,
      mode: raw.mode === 'single' ? 'single' : 'sequence',
      currentSlot: Math.max(0, Math.min(3, Number(raw.currentSlot || 0))),
      captureAtMs: Number(raw.captureAtMs || 0),
      triggerNonce: Number(raw.triggerNonce || 0),
      filterId: (['original', 'warm', 'bw', 'rose', 'vintage'].includes(String(raw.filterId)) ? String(raw.filterId) : 'warm') as PhotoboxFilterId,
      layout: raw.layout === 'grid' ? 'grid' : 'strip',
      frameId: (['white', 'obsidian', 'blush', 'sage'].includes(String(raw.frameId)) ? String(raw.frameId) : 'white') as PhotoboxFrameId,
      caption: String(raw.caption || ''),
      subtext: typeof raw.subtext === 'string' ? raw.subtext : undefined,
    });

    if (d.hostId === params.userId) {
      return { session: mapSession(d, String(d.guestId || ''), String(d.guestName || ''), d.status as DuoPhotoboxSession['status']), role: 'host' };
    }
    if (d.guestId === params.userId) {
      return { session: mapSession(d, String(d.guestId || ''), String(d.guestName || ''), d.status as DuoPhotoboxSession['status']), role: 'guest' };
    }
    if (d.guestId && d.guestId !== '') {
      throw new Error('SESSION_FULL');
    }

    const safeName = (params.userName.trim() || 'Partner').slice(0, 40);
    await updateDoc(ref, {
      guestId: params.userId,
      guestName: safeName,
      status: 'ready',
      updatedAt: serverTimestamp(),
    });
    return { session: mapSession(d, params.userId, safeName, 'ready'), role: 'guest' };
  } catch (error) {
    if (error instanceof Error && ['INVALID_CODE', 'NOT_FOUND', 'SESSION_FULL'].includes(error.message)) {
      throw error;
    }
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function subscribeDuoSession(
  code: string,
  onUpdate: (session: DuoPhotoboxSession | null) => void,
  onError: (err: unknown) => void
): Unsubscribe {
  const ref = doc(db, 'duoPhotobox', code);
  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) {
        onUpdate(null);
        return;
      }
      const raw = snap.data();
      onUpdate({
        code: String(raw.code || code),
        hostId: String(raw.hostId || ''),
        hostName: String(raw.hostName || 'Host'),
        guestId: String(raw.guestId || ''),
        guestName: String(raw.guestName || ''),
        status: (['waiting', 'ready', 'counting', 'done'].includes(String(raw.status)) ? String(raw.status) : 'waiting') as DuoPhotoboxSession['status'],
        countdownSec: ([2, 5, 10, 15, 30].includes(Number(raw.countdownSec)) ? Number(raw.countdownSec) : 5) as PhotoboxCountdownSec,
        mode: raw.mode === 'single' ? 'single' : 'sequence',
        currentSlot: Math.max(0, Math.min(3, Number(raw.currentSlot || 0))),
        captureAtMs: Number(raw.captureAtMs || 0),
        triggerNonce: Number(raw.triggerNonce || 0),
        filterId: (['original', 'warm', 'bw', 'rose', 'vintage'].includes(String(raw.filterId)) ? String(raw.filterId) : 'warm') as PhotoboxFilterId,
        layout: raw.layout === 'grid' ? 'grid' : 'strip',
        frameId: (['white', 'obsidian', 'blush', 'sage'].includes(String(raw.frameId)) ? String(raw.frameId) : 'white') as PhotoboxFrameId,
        caption: String(raw.caption || ''),
        subtext: typeof raw.subtext === 'string' ? raw.subtext : undefined,
      });
    },
    (err) => onError(err)
  );
}

export function subscribeDuoFrames(
  code: string,
  onUpdate: (frames: DuoPhotoboxFrame[]) => void,
  onError: (err: unknown) => void
): Unsubscribe {
  const q = query(collection(db, 'duoPhotobox', code, 'frames'), limit(12));
  return onSnapshot(
    q,
    (snap) => {
      const next: DuoPhotoboxFrame[] = snap.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          role: d.role === 'guest' ? 'guest' : 'host',
          slot: Math.max(0, Math.min(3, Number(d.slot || 0))),
          imageUrl: String(d.imageUrl || ''),
        };
      });
      onUpdate(next);
    },
    (err) => onError(err)
  );
}

export async function updateDuoSession(
  code: string,
  patch: Partial<Pick<DuoPhotoboxSession, 'status' | 'countdownSec' | 'mode' | 'currentSlot' | 'captureAtMs' | 'triggerNonce' | 'filterId' | 'layout' | 'frameId' | 'caption' | 'subtext' | 'guestName'>>
): Promise<void> {
  const path = `duoPhotobox/${code}`;
  try {
    await updateDoc(doc(db, 'duoPhotobox', code), {
      ...patch,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function uploadDuoFrame(params: {
  code: string;
  role: 'host' | 'guest';
  slot: number;
  imageUrl: string;
  authorId: string;
}): Promise<void> {
  const frameId = makeDuoFrameDocId(params.role, params.slot);
  const path = `duoPhotobox/${params.code}/frames/${frameId}`;
  try {
    const ref = doc(db, 'duoPhotobox', params.code, 'frames', frameId);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        imageUrl: params.imageUrl,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        role: params.role,
        slot: Math.max(0, Math.min(3, Math.floor(params.slot))),
        imageUrl: params.imageUrl,
        authorId: params.authorId,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function clearDuoFrames(code: string): Promise<void> {
  const path = `duoPhotobox/${code}/frames`;
  try {
    const snap = await getDocs(query(collection(db, 'duoPhotobox', code, 'frames'), limit(12)));
    await Promise.all(snap.docs.map((d) => deleteDoc(doc(db, 'duoPhotobox', code, 'frames', d.id))));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function deleteDuoSession(code: string): Promise<void> {
  const path = `duoPhotobox/${code}`;
  try {
    await clearDuoFrames(code);
    await deleteDoc(doc(db, 'duoPhotobox', code));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Shared Couple Virtual Pet ---

function mapSharedPetDoc(raw: Record<string, unknown>): SharedPet {
  const speciesRaw = String(raw.species || 'shiba');
  const species: PetSpecies =
    speciesRaw === 'cat' || speciesRaw === 'bunny' || speciesRaw === 'frog' ? speciesRaw : 'shiba';
  const rawLog = Array.isArray(raw.recentLog) ? raw.recentLog : [];
  const recentLog: PetCareLogEntry[] = rawLog
    .slice(0, 8)
    .filter((entry): entry is Record<string, unknown> => Boolean(entry && typeof entry === 'object'))
    .map((entry) => ({
      partnerRole: entry.partnerRole === 'b' ? 'b' : 'a',
      action: (['feed', 'play', 'clean', 'sleep', 'treat'].includes(String(entry.action))
        ? String(entry.action)
        : 'feed') as PetCareLogEntry['action'],
      atMs: Math.max(0, Math.round(Number(entry.atMs || 0))),
    }));

  return {
    adopted: Boolean(raw.adopted),
    name: String(raw.name || 'Mochi').slice(0, 24),
    species,
    adoptedDate: String(raw.adoptedDate || '2026-01-01'),
    hunger: Math.max(0, Math.min(100, Math.round(Number(raw.hunger ?? 75)))),
    happiness: Math.max(0, Math.min(100, Math.round(Number(raw.happiness ?? 75)))),
    cleanliness: Math.max(0, Math.min(100, Math.round(Number(raw.cleanliness ?? 75)))),
    energy: Math.max(0, Math.min(100, Math.round(Number(raw.energy ?? 75)))),
    xp: Math.max(0, Math.min(100000, Math.round(Number(raw.xp || 0)))),
    lastTickMs: Math.max(0, Math.round(Number(raw.lastTickMs || Date.now()))),
    todayDate: String(raw.todayDate || '2026-01-01'),
    partnerACarePoints: Math.max(0, Math.round(Number(raw.partnerACarePoints || 0))),
    partnerBCarePoints: Math.max(0, Math.round(Number(raw.partnerBCarePoints || 0))),
    partnerAActions: Math.max(0, Math.round(Number(raw.partnerAActions || 0))),
    partnerBActions: Math.max(0, Math.round(Number(raw.partnerBActions || 0))),
    partnerATodayActions: Math.max(0, Math.round(Number(raw.partnerATodayActions || 0))),
    partnerBTodayActions: Math.max(0, Math.round(Number(raw.partnerBTodayActions || 0))),
    partnerALastActionAt: Math.max(0, Math.round(Number(raw.partnerALastActionAt || 0))),
    partnerBLastActionAt: Math.max(0, Math.round(Number(raw.partnerBLastActionAt || 0))),
    recentLog,
  };
}

export function subscribeCloudPet(
  roomId: string,
  onUpdate: (pet: SharedPet | null) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const ref = doc(db, 'rooms', roomId, 'pet', 'companion');
  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) {
        onUpdate(null);
        return;
      }
      onUpdate(mapSharedPetDoc(snap.data()));
    },
    (err) => {
      if (onError) onError(err);
    }
  );
}

export async function saveCloudPet(roomId: string, pet: SharedPet, uid: string): Promise<void> {
  const path = `rooms/${roomId}/pet/companion`;
  try {
    const ref = doc(db, 'rooms', roomId, 'pet', 'companion');
    const snap = await withOfflineRetry(() => getDoc(ref));
    const boundedLog = pet.recentLog.slice(0, 8).map((e) => ({
      partnerRole: e.partnerRole,
      action: e.action,
      atMs: Math.max(0, Math.round(e.atMs)),
    }));

    if (snap.exists()) {
      await updateDoc(ref, {
        name: pet.name.slice(0, 24),
        hunger: Math.max(0, Math.min(100, Math.round(pet.hunger))),
        happiness: Math.max(0, Math.min(100, Math.round(pet.happiness))),
        cleanliness: Math.max(0, Math.min(100, Math.round(pet.cleanliness))),
        energy: Math.max(0, Math.min(100, Math.round(pet.energy))),
        xp: Math.max(0, Math.min(100000, Math.round(pet.xp))),
        lastTickMs: Math.max(0, Math.round(pet.lastTickMs)),
        todayDate: pet.todayDate,
        partnerACarePoints: Math.max(0, Math.round(pet.partnerACarePoints)),
        partnerBCarePoints: Math.max(0, Math.round(pet.partnerBCarePoints)),
        partnerAActions: Math.max(0, Math.round(pet.partnerAActions)),
        partnerBActions: Math.max(0, Math.round(pet.partnerBActions)),
        partnerATodayActions: Math.max(0, Math.round(pet.partnerATodayActions)),
        partnerBTodayActions: Math.max(0, Math.round(pet.partnerBTodayActions)),
        partnerALastActionAt: Math.max(0, Math.round(pet.partnerALastActionAt)),
        partnerBLastActionAt: Math.max(0, Math.round(pet.partnerBLastActionAt)),
        recentLog: boundedLog,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        adopted: true,
        name: pet.name.slice(0, 24),
        species: pet.species,
        adoptedDate: pet.adoptedDate,
        hunger: Math.max(0, Math.min(100, Math.round(pet.hunger))),
        happiness: Math.max(0, Math.min(100, Math.round(pet.happiness))),
        cleanliness: Math.max(0, Math.min(100, Math.round(pet.cleanliness))),
        energy: Math.max(0, Math.min(100, Math.round(pet.energy))),
        xp: Math.max(0, Math.min(100000, Math.round(pet.xp))),
        lastTickMs: Math.max(0, Math.round(pet.lastTickMs)),
        todayDate: pet.todayDate,
        partnerACarePoints: Math.max(0, Math.round(pet.partnerACarePoints)),
        partnerBCarePoints: Math.max(0, Math.round(pet.partnerBCarePoints)),
        partnerAActions: Math.max(0, Math.round(pet.partnerAActions)),
        partnerBActions: Math.max(0, Math.round(pet.partnerBActions)),
        partnerATodayActions: Math.max(0, Math.round(pet.partnerATodayActions)),
        partnerBTodayActions: Math.max(0, Math.round(pet.partnerBTodayActions)),
        partnerALastActionAt: Math.max(0, Math.round(pet.partnerALastActionAt)),
        partnerBLastActionAt: Math.max(0, Math.round(pet.partnerBLastActionAt)),
        recentLog: boundedLog,
        authorId: uid,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// --- Long-Distance Online Multiplayer Games (Two-Device Real-Time Sync) ---

function stripUndefinedDeep<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function mapDuoGameDoc<TState>(raw: Record<string, unknown>, fallbackCode: string): DuoGameSession<TState> {
  const winnerRaw = String(raw.winner || '');
  const winner: DuoGameSession<TState>['winner'] =
    winnerRaw === 'A' || winnerRaw === 'B' || winnerRaw === 'draw' ? winnerRaw : null;
  const gameIdRaw = String(raw.gameId || 'uno');
  const gameId: OnlineGameId = ['uno', 'monopoly', 'snakes', 'tic-tac-toe', 'memory-match'].includes(gameIdRaw)
    ? (gameIdRaw as OnlineGameId)
    : 'uno';
  return {
    code: String(raw.code || fallbackCode),
    gameId,
    hostId: String(raw.hostId || ''),
    hostName: String(raw.hostName || 'Host'),
    hostRole: raw.hostRole === 'b' ? 'b' : 'a',
    guestId: String(raw.guestId || ''),
    guestName: String(raw.guestName || ''),
    guestRole: raw.guestRole === 'a' ? 'a' : 'b',
    status: (['waiting', 'playing', 'finished'].includes(String(raw.status))
      ? String(raw.status)
      : 'waiting') as DuoGameSession<TState>['status'],
    turn: raw.turn === 'B' ? 'B' : 'A',
    winner,
    moveNonce: Math.max(0, Math.round(Number(raw.moveNonce || 0))),
    state: (raw.state || {}) as TState,
  };
}

export async function createDuoGameSession<TState extends object>(params: {
  gameId: OnlineGameId;
  hostId: string;
  hostName: string;
  hostRole: 'a' | 'b';
  initialState: TState;
}): Promise<DuoGameSession<TState>> {
  let code = generatePlayCode();
  let path = `duoGames/${code}`;
  try {
    for (let attempt = 0; attempt < 4; attempt += 1) {
      try {
        const existing = await withOfflineRetry(() => getDoc(doc(db, 'duoGames', code)));
        if (!existing.exists()) break;
      } catch (probeErr) {
        if (isOfflineError(probeErr)) throw probeErr;
      }
      code = generatePlayCode();
      path = `duoGames/${code}`;
    }

    const cleanState = stripUndefinedDeep(params.initialState);
    const session: DuoGameSession<TState> = {
      code,
      gameId: params.gameId,
      hostId: params.hostId,
      hostName: (params.hostName.trim() || 'Host').slice(0, 40),
      hostRole: params.hostRole,
      guestId: '',
      guestName: '',
      guestRole: params.hostRole === 'a' ? 'b' : 'a',
      status: 'waiting',
      turn: 'A',
      winner: null,
      moveNonce: 0,
      state: cleanState,
    };

    await setDoc(doc(db, 'duoGames', code), {
      ...session,
      winner: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return session;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function joinDuoGameSession<TState>(params: {
  rawCode: string;
  expectedGameId?: OnlineGameId;
  userId: string;
  userName: string;
  userRole: 'a' | 'b';
}): Promise<{ session: DuoGameSession<TState>; seat: 'A' | 'B' }> {
  const code = normalizePlayCode(params.rawCode);
  if (!isValidPlayCode(code)) {
    throw new Error('INVALID_CODE');
  }
  const path = `duoGames/${code}`;
  try {
    const ref = doc(db, 'duoGames', code);
    const snap = await withOfflineRetry(() => getDoc(ref));
    if (!snap.exists()) {
      throw new Error('NOT_FOUND');
    }
    const raw = snap.data();
    const mapped = mapDuoGameDoc<TState>(raw, code);
    if (params.expectedGameId && mapped.gameId !== params.expectedGameId) {
      throw new Error('WRONG_GAME');
    }
    if (mapped.hostId === params.userId) {
      return { session: mapped, seat: 'A' };
    }
    if (mapped.guestId === params.userId) {
      return { session: mapped, seat: 'B' };
    }
    if (mapped.guestId && mapped.guestId !== '') {
      throw new Error('SESSION_FULL');
    }

    const safeName = (params.userName.trim() || 'Partner').slice(0, 40);
    await updateDoc(ref, {
      guestId: params.userId,
      guestName: safeName,
      guestRole: params.userRole,
      status: 'playing',
      updatedAt: serverTimestamp(),
    });
    return {
      session: {
        ...mapped,
        guestId: params.userId,
        guestName: safeName,
        guestRole: params.userRole,
        status: 'playing',
      },
      seat: 'B',
    };
  } catch (error) {
    if (error instanceof Error && ['INVALID_CODE', 'NOT_FOUND', 'SESSION_FULL', 'WRONG_GAME'].includes(error.message)) {
      throw error;
    }
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function subscribeDuoGameSession<TState>(
  code: string,
  onUpdate: (session: DuoGameSession<TState> | null) => void,
  onError: (err: unknown) => void
): Unsubscribe {
  const ref = doc(db, 'duoGames', code);
  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) {
        onUpdate(null);
        return;
      }
      onUpdate(mapDuoGameDoc<TState>(snap.data(), code));
    },
    (err) => onError(err)
  );
}

export async function updateDuoGameSession<TState extends object>(
  code: string,
  patch: {
    status: DuoGameSession<TState>['status'];
    turn: 'A' | 'B';
    winner: 'A' | 'B' | 'draw' | null;
    moveNonce: number;
    state: TState;
  }
): Promise<void> {
  const path = `duoGames/${code}`;
  try {
    await updateDoc(doc(db, 'duoGames', code), {
      status: patch.status,
      turn: patch.turn,
      winner: patch.winner ?? '',
      moveNonce: Math.max(0, Math.round(patch.moveNonce)),
      state: stripUndefinedDeep(patch.state),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteDuoGameSession(code: string): Promise<void> {
  const path = `duoGames/${code}`;
  try {
    await deleteDoc(doc(db, 'duoGames', code));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}


