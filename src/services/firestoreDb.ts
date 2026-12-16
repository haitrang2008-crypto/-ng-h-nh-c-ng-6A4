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
  LibraryResource,
  RecordItem,
  SurveyResponse,
} from '../types';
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

export async function hashPassword(password: string): Promise<string> {
  const data = new TextEncoder().encode(password);
  const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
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

export function subscribeVisits(
  onData: (count: number) => void
): () => void {
  const path = 'settings/visits';
  return onSnapshot(
    doc(db, 'settings', 'visits'),
    (snap) => {
      if (snap.exists()) {
        const next = Number(snap.data().count || 1);
        if (next >= 1) onData(next);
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
    return nextCount;
  } catch (error) {
    console.warn('Visit counter fallback:', error, path);
    try {
      const snap = await getDoc(ref);
      return snap.exists() ? Number(snap.data().count || 1) : 1;
    } catch {
      return 1;
    }
  }
}

// ---------- Student Accounts ----------

export async function registerStudentAccountCloud(
  name: string,
  username: string,
  password: string
): Promise<{ ok: boolean; error?: string }> {
  const docId = toAccountDocId(username);
  const path = `student_accounts/${docId}`;
  try {
    const ref = doc(db, 'student_accounts', docId);
    const existing = await getDoc(ref);
    if (existing.exists()) {
      return { ok: false, error: 'Tên tài khoản này đã được sử dụng.' };
    }
    const passwordHash = await hashPassword(password);
    await setDoc(ref, {
      name: name.trim().slice(0, 80),
      username: username.trim().slice(0, 40),
      usernameLower: username.trim().toLowerCase().slice(0, 40),
      passwordHash,
      createdAt: serverTimestamp(),
    });
    return { ok: true };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function verifyStudentAccountCloud(
  username: string,
  password: string
): Promise<{ name: string; username: string } | null> {
  const docId = toAccountDocId(username);
  const path = `student_accounts/${docId}`;
  try {
    const snap = await getDoc(doc(db, 'student_accounts', docId));
    if (!snap.exists()) return null;
    const data = snap.data();
    const hash = await hashPassword(password);
    if (data.passwordHash !== hash) return null;
    return {
      name: String(data.name || ''),
      username: String(data.username || username),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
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
      createdAt: serverTimestamp(),
    });
    return { ...record, id, owner };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateRecordCloud(
  id: string,
  patch: Partial<Pick<RecordItem, 'status' | 'sheetSynced'>>
): Promise<void> {
  const path = `records/${id}`;
  try {
    await updateDoc(doc(db, 'records', id), patch);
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
