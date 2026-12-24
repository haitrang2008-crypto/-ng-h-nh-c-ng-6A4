import {
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import {
  ActivityPost,
  ClassTreeStats,
  EmotionCheckin,
  KudosItem,
  LibraryResource,
  PinnedAnnouncement,
  RecordItem,
  SituationStat,
  StudentNote,
  SurveyResponse,
} from '../types';
import { detectUrgentAlert } from '../utils/urgent';
import { app, auth } from './googleWorkspace';
import {
  compressImageDataUrl,
  generateSafeId,
  splitIntoChunks,
} from './mediaUtils';

export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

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

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid ?? null,
      email: auth.currentUser?.email ?? null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
      tenantId: auth.currentUser?.tenantId ?? null,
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

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes('the client is offline')
    ) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

// ---------- Crypto & ID Helpers ----------

function sha256Fallback(message: string): string {
  const bytes = new TextEncoder().encode(message);
  const K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ]);
  const H = new Uint32Array([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ]);
  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(paddedLen - 4, bitLen >>> 0, false);

  const w = new Uint32Array(64);
  const rotr = (x: number, n: number) => (x >>> n) | (x << (32 - n));

  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) {
      w[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }
    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + K[i] + w[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;
      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }
    H[0] = (H[0] + a) >>> 0;
    H[1] = (H[1] + b) >>> 0;
    H[2] = (H[2] + c) >>> 0;
    H[3] = (H[3] + d) >>> 0;
    H[4] = (H[4] + e) >>> 0;
    H[5] = (H[5] + f) >>> 0;
    H[6] = (H[6] + g) >>> 0;
    H[7] = (H[7] + h) >>> 0;
  }

  return Array.from(H)
    .map((x) => x.toString(16).padStart(8, '0'))
    .join('');
}

export async function hashPassword(password: string): Promise<string> {
  try {
    if (typeof window !== 'undefined' && window.crypto?.subtle) {
      const data = new TextEncoder().encode(password);
      const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
      return Array.from(new Uint8Array(hashBuffer))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
  } catch {
    // Fall through to pure-JS SHA-256 in restricted contexts
  }
  return sha256Fallback(password);
}

export function toAccountDocId(username: string): string {
  const bytes = new TextEncoder().encode(username.trim().toLowerCase());
  const hex = Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return `acc_${hex.slice(0, 110)}`;
}

function logSubscriptionError(
  error: unknown,
  operationType: OperationType,
  path: string,
  onError?: (error: unknown) => void
): void {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid ?? null,
      email: auth.currentUser?.email ?? null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
      tenantId: auth.currentUser?.tenantId ?? null,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Subscription Error: ', JSON.stringify(errInfo));
  onError?.(error);
}

// ---------- Banner ----------

export function subscribeBanner(
  onData: (bannerData: string) => void,
  onError?: (error: unknown) => void
): () => void {
  const path = 'settings/banner';
  return onSnapshot(
    doc(db, 'settings', 'banner'),
    (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        onData(typeof data.bannerData === 'string' ? data.bannerData : '');
      } else {
        onData('');
      }
    },
    (error) => {
      logSubscriptionError(error, OperationType.GET, path, onError);
    }
  );
}

export async function saveBannerCloud(
  bannerData: string,
  updatedBy: string
): Promise<string> {
  const path = 'settings/banner';
  try {
    const readyData = bannerData
      ? await compressImageDataUrl(bannerData, 1400, 750000)
      : '';
    await setDoc(doc(db, 'settings', 'banner'), {
      bannerData: readyData,
      updatedBy: updatedBy.slice(0, 120),
      updatedAt: serverTimestamp(),
    });
    return readyData;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// ---------- Visits ----------

const VISIT_COUNT_OFFSET = 1160;

export function subscribeVisits(
  onData: (count: number) => void
): () => void {
  const path = 'settings/visits';
  return onSnapshot(
    doc(db, 'settings', 'visits'),
    (snap) => {
      if (snap.exists()) {
        const next = Number(snap.data().count || 1);
        if (next >= 1) onData(next + VISIT_COUNT_OFFSET);
      }
    },
    (error) => {
      logSubscriptionError(error, OperationType.GET, path);
    }
  );
}

export async function incrementGlobalVisitCount(): Promise<number> {
  const path = 'settings/visits';
  const ref = doc(db, 'settings', 'visits');
  try {
    const nextCount = await runTransaction(db, async (tx) => {
      const snap = await tx.get(ref);
      const current = snap.exists() ? Number(snap.data().count || 0) : 0;
      const next = current + 1;
      tx.set(ref, {
        count: next,
        updatedAt: serverTimestamp(),
      });
      return next;
    });
    return nextCount + VISIT_COUNT_OFFSET;
  } catch (error) {
    console.warn('Visit counter fallback:', error, path);
    try {
      const snap = await getDoc(ref);
      const raw = snap.exists() ? Number(snap.data().count || 1) : 1;
      return raw + VISIT_COUNT_OFFSET;
    } catch {
      return 1200;
    }
  }
}

// ---------- Student Accounts ----------

export async function registerStudentAccountCloud(
  name: string,
  username: string,
  password: string
): Promise<{ ok: boolean; error?: string; username?: string }> {
  const cleanName = name.trim().slice(0, 80);
  const cleanUser = username.trim().slice(0, 40);
  const cleanUserLower = cleanUser.toLowerCase().slice(0, 40);
  if (!cleanName || cleanUser.length < 4 || cleanUserLower.length < 4) {
    return {
      ok: false,
      error: 'Họ tên không được để trống và tên tài khoản phải từ 4 ký tự trở lên.',
    };
  }
  const docId = toAccountDocId(cleanUser);
  const path = `student_accounts/${docId}`;
  try {
    const ref = doc(db, 'student_accounts', docId);
    const existing = await getDoc(ref);
    if (existing.exists()) {
      return { ok: false, error: 'Tên tài khoản này đã được sử dụng.' };
    }
    const passwordHash = await hashPassword(password);
    await setDoc(ref, {
      name: cleanName,
      username: cleanUser,
      usernameLower: cleanUserLower,
      passwordHash,
      createdAt: serverTimestamp(),
    });
    return { ok: true, username: cleanUser };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export type VerifyStudentResult =
  | { status: 'ok'; account: { name: string; username: string } }
  | { status: 'not_found' }
  | { status: 'wrong_password' };

export async function verifyStudentAccountDetailed(
  username: string,
  password: string
): Promise<VerifyStudentResult> {
  const cleanUser = username.trim().slice(0, 40);
  if (!cleanUser) return { status: 'not_found' };
  const docId = toAccountDocId(cleanUser);
  const path = `student_accounts/${docId}`;
  try {
    const snap = await getDoc(doc(db, 'student_accounts', docId));
    if (!snap.exists()) return { status: 'not_found' };
    const data = snap.data();
    const hash = await hashPassword(password);
    if (data.passwordHash !== hash) return { status: 'wrong_password' };
    return {
      status: 'ok',
      account: {
        name: String(data.name || ''),
        username: String(data.username || cleanUser),
      },
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function verifyStudentAccountCloud(
  username: string,
  password: string
): Promise<{ name: string; username: string } | null> {
  const res = await verifyStudentAccountDetailed(username, password);
  return res.status === 'ok' ? res.account : null;
}

// ---------- Media Chunk Helpers ----------

const mediaChunkCache = new Map<string, string>();

async function saveMediaChunks(mediaId: string, dataUrl: string): Promise<number> {
  const chunks = splitIntoChunks(dataUrl, 550000);
  if (chunks.length > 10) {
    throw new Error('Tệp quá lớn để lưu trữ.');
  }
  for (let i = 0; i < chunks.length; i++) {
    const chunkId = `${mediaId}_chunk_${i}`;
    const path = `media_chunks/${chunkId}`;
    try {
      await setDoc(doc(db, 'media_chunks', chunkId), {
        mediaId,
        index: i,
        data: chunks[i],
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }
  mediaChunkCache.set(mediaId, dataUrl);
  return chunks.length;
}

async function loadMediaFromChunks(mediaId: string): Promise<string> {
  const cached = mediaChunkCache.get(mediaId);
  if (cached) return cached;
  const path = 'media_chunks';
  try {
    const q = query(
      collection(db, 'media_chunks'),
      where('mediaId', '==', mediaId),
      limit(15)
    );
    const snap = await getDocs(q);
    const ordered = snap.docs
      .map((d) => d.data() as { index: number; data: string })
      .sort((a, b) => a.index - b.index);
    const joined = ordered.map((c) => c.data).join('');
    if (joined) {
      mediaChunkCache.set(mediaId, joined);
    }
    return joined;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

// ---------- Activity Posts ----------

export function subscribeActivityPosts(
  onData: (posts: ActivityPost[]) => void,
  onError?: (error: unknown) => void
): () => void {
  const path = 'activity_posts';
  const q = query(
    collection(db, 'activity_posts'),
    orderBy('createdAt', 'desc'),
    limit(50)
  );
  return onSnapshot(
    q,
    async (snap) => {
      const items = await Promise.all(
        snap.docs.map(async (d) => {
          const raw = d.data() as ActivityPost;
          let mediaData = raw.mediaData || '';
          if (!mediaData && raw.mediaChunkId) {
            try {
              mediaData = await loadMediaFromChunks(raw.mediaChunkId);
            } catch {
              mediaData = '';
            }
          }
          return {
            id: d.id,
            title: raw.title,
            body: raw.body,
            author: raw.author,
            owner: raw.owner,
            time: raw.time,
            mediaKind: raw.mediaKind,
            mediaData,
            mediaChunkId: raw.mediaChunkId,
            mediaChunkCount: raw.mediaChunkCount,
            status: raw.status,
            reason: raw.reason || '',
          } satisfies ActivityPost;
        })
      );
      onData(items);
    },
    (error) => {
      logSubscriptionError(error, OperationType.LIST, path, onError);
    }
  );
}

export async function createActivityPostCloud(
  post: Omit<ActivityPost, 'id'>
): Promise<ActivityPost> {
  const id = generateSafeId('post');
  const path = `activity_posts/${id}`;
  let finalMediaData = post.mediaData || '';
  let mediaChunkId: string | undefined;
  let mediaChunkCount: number | undefined;

  if (finalMediaData && post.mediaKind === 'image') {
    finalMediaData = await compressImageDataUrl(finalMediaData, 1200, 750000);
  } else if (finalMediaData && finalMediaData.length > 650000) {
    mediaChunkId = generateSafeId('media');
    mediaChunkCount = await saveMediaChunks(mediaChunkId, finalMediaData);
    finalMediaData = '';
  }

  const payload: Record<string, unknown> = {
    id,
    title: post.title.slice(0, 120),
    body: post.body.slice(0, 2000),
    author: post.author.slice(0, 60),
    owner: post.owner.slice(0, 60),
    time: post.time.slice(0, 60),
    mediaKind: post.mediaKind,
    mediaData: finalMediaData,
    status: 'Chờ duyệt',
    reason: '',
    createdAt: serverTimestamp(),
  };

  if (mediaChunkId !== undefined && mediaChunkCount !== undefined) {
    payload.mediaChunkId = mediaChunkId;
    payload.mediaChunkCount = mediaChunkCount;
  }

  try {
    await setDoc(doc(db, 'activity_posts', id), payload);
    return {
      ...post,
      id,
      mediaData: post.mediaData,
      mediaChunkId,
      mediaChunkCount,
      status: 'Chờ duyệt',
      reason: '',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function moderateActivityPostCloud(
  id: string,
  status: 'Đã duyệt' | 'Không duyệt',
  reason: string
): Promise<void> {
  const path = `activity_posts/${id}`;
  try {
    await updateDoc(doc(db, 'activity_posts', id), {
      status,
      reason: reason.slice(0, 500),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// ---------- Library Resources ----------

export function subscribeLibraryResources(
  onData: (resources: LibraryResource[]) => void,
  onError?: (error: unknown) => void
): () => void {
  const path = 'library_resources';
  const q = query(
    collection(db, 'library_resources'),
    orderBy('createdAt', 'desc'),
    limit(50)
  );
  return onSnapshot(
    q,
    async (snap) => {
      const items = await Promise.all(
        snap.docs.map(async (d) => {
          const raw = d.data() as LibraryResource;
          let mediaData = raw.data || '';
          if (!mediaData && raw.mediaChunkId) {
            try {
              mediaData = await loadMediaFromChunks(raw.mediaChunkId);
            } catch {
              mediaData = '';
            }
          }
          return {
            id: d.id,
            kind: raw.kind,
            title: raw.title,
            desc: raw.desc || '',
            data: mediaData,
            mediaChunkId: raw.mediaChunkId,
            mediaChunkCount: raw.mediaChunkCount,
            owner: raw.owner,
            author: raw.author,
            time: raw.time,
            status: raw.status,
            reason: raw.reason || '',
          } satisfies LibraryResource;
        })
      );
      onData(items);
    },
    (error) => {
      logSubscriptionError(error, OperationType.LIST, path, onError);
    }
  );
}

export async function createLibraryResourceCloud(
  resource: Omit<LibraryResource, 'id'>
): Promise<LibraryResource> {
  const id = generateSafeId('res');
  const path = `library_resources/${id}`;
  let finalData = resource.data || '';
  let mediaChunkId: string | undefined;
  let mediaChunkCount: number | undefined;

  if (finalData && resource.kind === 'infographic') {
    finalData = await compressImageDataUrl(finalData, 1400, 750000);
  } else if (finalData && finalData.length > 650000) {
    mediaChunkId = generateSafeId('media');
    mediaChunkCount = await saveMediaChunks(mediaChunkId, finalData);
    finalData = '';
  }

  const payload: Record<string, unknown> = {
    id,
    kind: resource.kind,
    title: resource.title.slice(0, 120),
    desc: (resource.desc || '').slice(0, 1000),
    data: finalData,
    owner: resource.owner.slice(0, 120),
    author: resource.author.slice(0, 120),
    time: resource.time.slice(0, 60),
    status: resource.status,
    reason: '',
    createdAt: serverTimestamp(),
  };

  if (mediaChunkId !== undefined && mediaChunkCount !== undefined) {
    payload.mediaChunkId = mediaChunkId;
    payload.mediaChunkCount = mediaChunkCount;
  }

  try {
    await setDoc(doc(db, 'library_resources', id), payload);
    return {
      ...resource,
      id,
      data: resource.data,
      mediaChunkId,
      mediaChunkCount,
      reason: '',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function moderateLibraryResourceCloud(
  id: string,
  status: 'Đã duyệt' | 'Không duyệt',
  reason: string
): Promise<void> {
  const path = `library_resources/${id}`;
  try {
    await updateDoc(doc(db, 'library_resources', id), {
      status,
      reason: reason.slice(0, 500),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// ---------- Records (Shares & Questions) ----------

export function subscribeRecords(
  onData: (records: RecordItem[]) => void,
  onError?: (error: unknown) => void
): () => void {
  const path = 'records';
  const q = query(
    collection(db, 'records'),
    orderBy('createdAt', 'desc'),
    limit(150)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items: RecordItem[] = snap.docs.map((d) => {
        const raw = d.data() as RecordItem;
        const detected = detectUrgentAlert(`${raw.title || ''} ${raw.content || ''}`);
        const isUrgent = Boolean(raw.urgent) || detected.isUrgent;
        const keywords =
          Array.isArray(raw.urgentKeywords) && raw.urgentKeywords.length > 0
            ? raw.urgentKeywords
            : detected.matchedKeywords;
        return {
          id: d.id,
          time: raw.time,
          cls: raw.cls,
          student: raw.student,
          owner: raw.owner,
          type: raw.type,
          title: raw.title,
          content: raw.content,
          status: raw.status,
          sheetSynced: Boolean(raw.sheetSynced),
          urgent: isUrgent,
          urgentKeywords: keywords,
          teacherNote: raw.teacherNote || '',
          teacherNoteTime: raw.teacherNoteTime || '',
        };
      });
      onData(items);
    },
    (error) => {
      logSubscriptionError(error, OperationType.LIST, path, onError);
    }
  );
}

export async function createRecordCloud(
  record: Omit<RecordItem, 'id'>
): Promise<RecordItem> {
  const id = generateSafeId('rec');
  const path = `records/${id}`;
  const owner = (record.owner || record.student).slice(0, 120);
  const detected = detectUrgentAlert(`${record.title} ${record.content}`);
  const urgent = Boolean(record.urgent) || detected.isUrgent;
  const urgentKeywords = (
    record.urgentKeywords?.length
      ? record.urgentKeywords
      : detected.matchedKeywords
  )
    .slice(0, 10)
    .map((k) => k.slice(0, 40));

  try {
    await setDoc(doc(db, 'records', id), {
      id,
      time: record.time.slice(0, 60),
      cls: record.cls.slice(0, 20),
      student: record.student.slice(0, 120),
      owner,
      type: record.type,
      title: record.title.slice(0, 120),
      content: record.content.slice(0, 3000),
      status: record.status,
      sheetSynced: Boolean(record.sheetSynced),
      urgent,
      urgentKeywords,
      teacherNote: '',
      teacherNoteTime: '',
      createdAt: serverTimestamp(),
    });
    return {
      ...record,
      id,
      owner,
      urgent,
      urgentKeywords,
      teacherNote: '',
      teacherNoteTime: '',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateRecordCloud(
  id: string,
  patch: Partial<
    Pick<RecordItem, 'status' | 'sheetSynced' | 'teacherNote' | 'teacherNoteTime'>
  >
): Promise<void> {
  const path = `records/${id}`;
  const cleanPatch: Record<string, unknown> = {};
  if (patch.status !== undefined) cleanPatch.status = patch.status;
  if (patch.sheetSynced !== undefined) cleanPatch.sheetSynced = patch.sheetSynced;
  if (patch.teacherNote !== undefined) {
    cleanPatch.teacherNote = patch.teacherNote.slice(0, 2000);
  }
  if (patch.teacherNoteTime !== undefined) {
    cleanPatch.teacherNoteTime = patch.teacherNoteTime.slice(0, 60);
  }
  try {
    await updateDoc(doc(db, 'records', id), cleanPatch);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// ---------- Pinned Announcement ----------

export function subscribeAnnouncement(
  onData: (announcement: PinnedAnnouncement | null) => void,
  onError?: (error: unknown) => void
): () => void {
  const path = 'settings/announcement';
  return onSnapshot(
    doc(db, 'settings', 'announcement'),
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      const raw = snap.data();
      onData({
        title: String(raw.title || ''),
        content: String(raw.content || ''),
        active: Boolean(raw.active),
        time: String(raw.time || ''),
        updatedBy: String(raw.updatedBy || ''),
      });
    },
    (error) => {
      logSubscriptionError(error, OperationType.GET, path, onError);
    }
  );
}

export async function saveAnnouncementCloud(
  announcement: Omit<PinnedAnnouncement, 'time'> & { time?: string }
): Promise<PinnedAnnouncement> {
  const path = 'settings/announcement';
  const payload: PinnedAnnouncement = {
    title: announcement.title.trim().slice(0, 120),
    content: announcement.content.trim().slice(0, 1000),
    active: Boolean(announcement.active),
    time: (announcement.time || new Date().toLocaleString('vi-VN')).slice(0, 60),
    updatedBy: announcement.updatedBy.slice(0, 120),
  };
  try {
    await setDoc(doc(db, 'settings', 'announcement'), {
      ...payload,
      updatedAt: serverTimestamp(),
    });
    return payload;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// ---------- Class Emotion Tree ----------

export function subscribeTreeStats(
  onData: (stats: ClassTreeStats) => void
): () => void {
  const path = 'settings/tree';
  return onSnapshot(
    doc(db, 'settings', 'tree'),
    (snap) => {
      if (!snap.exists()) {
        onData({ checkins: 0, skills: 0 });
        return;
      }
      const raw = snap.data();
      onData({
        checkins: Math.max(0, Number(raw.checkins || 0)),
        skills: Math.max(0, Number(raw.skills || 0)),
      });
    },
    (error) => {
      logSubscriptionError(error, OperationType.GET, path);
    }
  );
}

export async function incrementTreeCounterCloud(
  field: 'checkins' | 'skills'
): Promise<ClassTreeStats> {
  const path = 'settings/tree';
  const ref = doc(db, 'settings', 'tree');
  try {
    return await runTransaction(db, async (tx) => {
      const snap = await tx.get(ref);
      const current = snap.exists()
        ? {
            checkins: Math.max(0, Number(snap.data().checkins || 0)),
            skills: Math.max(0, Number(snap.data().skills || 0)),
          }
        : { checkins: 0, skills: 0 };
      const next: ClassTreeStats = {
        checkins: field === 'checkins' ? current.checkins + 1 : current.checkins,
        skills: field === 'skills' ? current.skills + 1 : current.skills,
      };
      tx.set(ref, {
        ...next,
        updatedAt: serverTimestamp(),
      });
      return next;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// ---------- Student Notes (GVCN Private History) ----------

export function subscribeStudentNotes(
  onData: (notes: StudentNote[]) => void,
  onError?: (error: unknown) => void
): () => void {
  const path = 'student_notes';
  const q = query(
    collection(db, 'student_notes'),
    orderBy('createdAt', 'desc'),
    limit(150)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items: StudentNote[] = snap.docs.map((d) => {
        const raw = d.data() as StudentNote;
        return {
          id: d.id,
          studentKey: String(raw.studentKey || ''),
          studentName: String(raw.studentName || ''),
          note: String(raw.note || ''),
          author: String(raw.author || ''),
          time: String(raw.time || ''),
        };
      });
      onData(items);
    },
    (error) => {
      logSubscriptionError(error, OperationType.LIST, path, onError);
    }
  );
}

export async function createStudentNoteCloud(
  input: Omit<StudentNote, 'id'>
): Promise<StudentNote> {
  const id = generateSafeId('snote');
  const path = `student_notes/${id}`;
  const clean: Omit<StudentNote, 'id'> = {
    studentKey: input.studentKey.trim().toLowerCase().slice(0, 120),
    studentName: input.studentName.trim().slice(0, 120),
    note: input.note.trim().slice(0, 2000),
    author: input.author.slice(0, 120),
    time: input.time.slice(0, 60),
  };
  try {
    await setDoc(doc(db, 'student_notes', id), {
      id,
      ...clean,
      createdAt: serverTimestamp(),
    });
    return { id, ...clean };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// ---------- Emotion Check-ins ----------

export function subscribeEmotionCheckins(
  onData: (items: EmotionCheckin[]) => void,
  onError?: (error: unknown) => void
): () => void {
  const path = 'emotion_checkins';
  const q = query(
    collection(db, 'emotion_checkins'),
    orderBy('createdAt', 'desc'),
    limit(200)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items: EmotionCheckin[] = snap.docs.map((d) => {
        const raw = d.data() as EmotionCheckin;
        return {
          id: d.id,
          mood: raw.mood,
          moodLabel: String(raw.moodLabel || ''),
          student: String(raw.student || 'Học sinh 6A4'),
          note: String(raw.note || ''),
          time: String(raw.time || ''),
        };
      });
      onData(items);
    },
    (error) => {
      logSubscriptionError(error, OperationType.LIST, path, onError);
    }
  );
}

export async function createEmotionCheckinCloud(
  checkin: Omit<EmotionCheckin, 'id'>
): Promise<EmotionCheckin> {
  const id = generateSafeId('emo');
  const path = `emotion_checkins/${id}`;
  const payload = {
    id,
    mood: checkin.mood,
    moodLabel: checkin.moodLabel.slice(0, 60),
    student: (checkin.student.trim() || 'Học sinh 6A4').slice(0, 120),
    note: checkin.note.trim().slice(0, 300),
    time: checkin.time.slice(0, 60),
  };
  try {
    await setDoc(doc(db, 'emotion_checkins', id), {
      ...payload,
      createdAt: serverTimestamp(),
    });
    await incrementTreeCounterCloud('checkins').catch(() => {
      // Non-fatal if tree counter lags
    });
    return payload;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// ---------- Peer Praise (Kudos) ----------

export function subscribeKudos(
  onData: (items: KudosItem[]) => void,
  onError?: (error: unknown) => void
): () => void {
  const path = 'kudos';
  const q = query(
    collection(db, 'kudos'),
    orderBy('createdAt', 'desc'),
    limit(150)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items: KudosItem[] = snap.docs.map((d) => {
        const raw = d.data() as KudosItem;
        return {
          id: d.id,
          toName: String(raw.toName || ''),
          fromName: String(raw.fromName || ''),
          owner: String(raw.owner || ''),
          message: String(raw.message || ''),
          time: String(raw.time || ''),
          status: raw.status,
          reason: String(raw.reason || ''),
        };
      });
      onData(items);
    },
    (error) => {
      logSubscriptionError(error, OperationType.LIST, path, onError);
    }
  );
}

export async function createKudosCloud(
  item: Omit<KudosItem, 'id'>
): Promise<KudosItem> {
  const id = generateSafeId('kudos');
  const path = `kudos/${id}`;
  const clean: Omit<KudosItem, 'id'> = {
    toName: item.toName.trim().slice(0, 80),
    fromName: item.fromName.trim().slice(0, 80),
    owner: item.owner.trim().slice(0, 120),
    message: item.message.trim().slice(0, 600),
    time: item.time.slice(0, 60),
    status: item.status,
    reason: '',
  };
  try {
    await setDoc(doc(db, 'kudos', id), {
      id,
      ...clean,
      createdAt: serverTimestamp(),
    });
    return { id, ...clean };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function moderateKudosCloud(
  id: string,
  status: 'Đã duyệt' | 'Không duyệt',
  reason: string
): Promise<void> {
  const path = `kudos/${id}`;
  try {
    await updateDoc(doc(db, 'kudos', id), {
      status,
      reason: reason.slice(0, 500),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// ---------- Surveys ----------

export function subscribeSurveys(
  onData: (surveys: SurveyResponse[]) => void,
  onError?: (error: unknown) => void
): () => void {
  const path = 'surveys';
  const q = query(
    collection(db, 'surveys'),
    orderBy('createdAt', 'desc'),
    limit(200)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items: SurveyResponse[] = snap.docs.map((d) => {
        const raw = d.data() as SurveyResponse;
        return {
          id: d.id,
          student: raw.student,
          className: raw.className,
          time: raw.time,
          answers: raw.answers || {},
          other: raw.other || '',
        };
      });
      onData(items);
    },
    (error) => {
      logSubscriptionError(error, OperationType.LIST, path, onError);
    }
  );
}

export async function createSurveyCloud(
  survey: Omit<SurveyResponse, 'id'>
): Promise<SurveyResponse> {
  const id = generateSafeId('survey');
  const path = `surveys/${id}`;
  try {
    await setDoc(doc(db, 'surveys', id), {
      id,
      student: survey.student.slice(0, 60),
      className: survey.className.slice(0, 20),
      time: survey.time.slice(0, 60),
      answers: survey.answers,
      other: (survey.other || '').slice(0, 1000),
      createdAt: serverTimestamp(),
    });
    return { ...survey, id };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// ---------- Situation Stats ----------

export function subscribeSituationStats(
  onData: (stats: Record<number, SituationStat>) => void,
  onError?: (error: unknown) => void
): () => void {
  const path = 'situation_stats';
  const q = query(collection(db, 'situation_stats'), limit(30));
  return onSnapshot(
    q,
    (snap) => {
      const next: Record<number, SituationStat> = {};
      snap.docs.forEach((d) => {
        const raw = d.data();
        const idx = Number(raw.index);
        const count = Number(raw.count || 0);
        const bestCount = Number(raw.bestCount || 0);
        if (Number.isInteger(idx) && idx >= 0 && idx <= 19) {
          next[idx] = {
            index: idx,
            count: Math.max(0, count),
            bestCount: Math.max(0, Math.min(count, bestCount)),
          };
        }
      });
      onData(next);
    },
    (error) => {
      logSubscriptionError(error, OperationType.LIST, path, onError);
    }
  );
}

export async function incrementSituationStatCloud(
  index: number,
  isBest: boolean
): Promise<void> {
  if (!Number.isInteger(index) || index < 0 || index > 19) return;
  const docId = `sit_${index}`;
  const path = `situation_stats/${docId}`;
  const ref = doc(db, 'situation_stats', docId);
  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(ref);
      const currentCount = snap.exists() ? Number(snap.data().count || 0) : 0;
      const currentBest = snap.exists() ? Number(snap.data().bestCount || 0) : 0;
      const nextCount = currentCount + 1;
      const nextBest = currentBest + (isBest ? 1 : 0);
      tx.set(ref, {
        index,
        count: nextCount,
        bestCount: Math.min(nextCount, nextBest),
        updatedAt: serverTimestamp(),
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// ---------- Situation Images ----------

const situationImageCache = new Map<number, string>();

export async function getSituationImageCloud(index: number): Promise<string> {
  if (!Number.isInteger(index) || index < 0 || index > 19) return '';
  if (situationImageCache.has(index)) {
    return situationImageCache.get(index) || '';
  }
  const docId = `sit_${index}`;
  const path = `situation_images/${docId}`;
  try {
    const snap = await getDoc(doc(db, 'situation_images', docId));
    const data = snap.exists() ? String(snap.data().imageData || '') : '';
    if (data) {
      situationImageCache.set(index, data);
    }
    return data;
  } catch (error) {
    logSubscriptionError(error, OperationType.GET, path);
    return '';
  }
}

export async function saveSituationImageCloud(
  index: number,
  imageData: string,
  updatedBy: string
): Promise<string> {
  if (!Number.isInteger(index) || index < 0 || index > 19) {
    throw new Error('Chỉ số tình huống không hợp lệ.');
  }
  const docId = `sit_${index}`;
  const path = `situation_images/${docId}`;
  try {
    const readyData = imageData
      ? await compressImageDataUrl(imageData, 1050, 750000)
      : '';
    await setDoc(doc(db, 'situation_images', docId), {
      index,
      imageData: readyData,
      updatedBy: updatedBy.slice(0, 120),
      updatedAt: serverTimestamp(),
    });
    if (readyData) {
      situationImageCache.set(index, readyData);
    } else {
      situationImageCache.delete(index);
    }
    return readyData;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// ---------- Post Cover Images (Admin Replaceable) ----------

const SAFE_POST_KEY_RE = /^[a-zA-Z0-9_-]{1,120}$/;

export async function loadAllPostImagesCloud(): Promise<Record<string, string>> {
  const path = 'post_images';
  try {
    const q = query(collection(db, 'post_images'), limit(100));
    const snap = await getDocs(q);
    const map: Record<string, string> = {};
    snap.forEach((d) => {
      const data = String(d.data().imageData || '');
      if (data) {
        map[d.id] = data;
      }
    });
    return map;
  } catch (error) {
    logSubscriptionError(error, OperationType.LIST, path);
    return {};
  }
}

export async function savePostImageCloud(
  postKey: string,
  imageData: string,
  updatedBy: string
): Promise<string> {
  if (!SAFE_POST_KEY_RE.test(postKey)) {
    throw new Error('Mã bài viết không hợp lệ.');
  }
  const path = `post_images/${postKey}`;
  try {
    const readyData = imageData
      ? await compressImageDataUrl(imageData, 960, 240000)
      : '';
    await setDoc(doc(db, 'post_images', postKey), {
      postKey,
      imageData: readyData,
      updatedBy: (updatedBy || 'GVCN 6A4').slice(0, 120),
      updatedAt: serverTimestamp(),
    });
    return readyData;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

