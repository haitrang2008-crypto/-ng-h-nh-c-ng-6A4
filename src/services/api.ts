import {
  ActivityPost,
  DriveMeta,
  LibraryResource,
  RecordItem,
  Session,
  SurveyResponse,
} from '../types';

// Session Bearer token held strictly in memory (never in localStorage/sessionStorage).
let authBearerToken: string | null = null;

export function getAuthToken(): string | null {
  return authBearerToken;
}

export function clearAuthToken(): void {
  authBearerToken = null;
}

async function apiFetch<T>(
  url: string,
  options: RequestInit = {},
  requireToken = false
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (authBearerToken) {
    headers.Authorization = `Bearer ${authBearerToken}`;
  } else if (requireToken) {
    throw new Error('Vui lòng đăng nhập lại để thực hiện thao tác này.');
  }

  const res = await fetch(url, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Lỗi máy chủ (${res.status})`);
  }
  return data as T;
}

export interface PublicStateResponse {
  visitCount: number;
  bannerData: string;
  approvedPosts: ActivityPost[];
  approvedResources: LibraryResource[];
  surveys: SurveyResponse[];
  driveMeta: {
    folderUrl?: string;
    lastSyncedAt?: string;
  };
}

export async function fetchPublicState(): Promise<PublicStateResponse> {
  return apiFetch<PublicStateResponse>('/api/public');
}

export async function recordVisit(): Promise<number> {
  const data = await apiFetch<{ visitCount: number }>('/api/visits', {
    method: 'POST',
  });
  return data.visitCount;
}

export async function fetchAdminStatus(): Promise<{
  configured: boolean;
  adminEmail: string;
}> {
  return apiFetch<{ configured: boolean; adminEmail: string }>(
    '/api/auth/admin-status'
  );
}

export async function claimAdminAccount(
  username: string,
  password: string
): Promise<Session> {
  const data = await apiFetch<{ token: string; role: 'admin'; user: string }>(
    '/api/auth/claim-admin',
    {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }
  );
  authBearerToken = data.token;
  return { role: data.role, user: data.user };
}

export async function registerStudent(
  name: string,
  username: string,
  password: string
): Promise<void> {
  await apiFetch<{ username: string }>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, username, password }),
  });
}

export async function loginAccount(
  role: 'student' | 'admin',
  username: string,
  password: string
): Promise<Session> {
  const data = await apiFetch<{
    token: string;
    role: 'student' | 'admin';
    user: string;
  }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ role, username, password }),
  });
  authBearerToken = data.token;
  return { role: data.role, user: data.user };
}

export async function fetchMyPosts(): Promise<ActivityPost[]> {
  const data = await apiFetch<{ posts: ActivityPost[] }>(
    '/api/posts/mine',
    {},
    true
  );
  return data.posts;
}

export async function createPost(payload: {
  title: string;
  body: string;
  mediaKind: '' | 'image' | 'video';
  mediaData: string;
}): Promise<ActivityPost> {
  const data = await apiFetch<{ post: ActivityPost }>(
    '/api/posts',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    true
  );
  return data.post;
}

export async function fetchMyResources(): Promise<LibraryResource[]> {
  const data = await apiFetch<{ resources: LibraryResource[] }>(
    '/api/resources/mine',
    {},
    true
  );
  return data.resources;
}

export async function createResource(payload: {
  kind: 'video' | 'infographic';
  title: string;
  desc: string;
  data: string;
}): Promise<LibraryResource> {
  const data = await apiFetch<{ resource: LibraryResource }>(
    '/api/resources',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    true
  );
  return data.resource;
}

export async function fetchMyRecords(): Promise<RecordItem[]> {
  const data = await apiFetch<{ records: RecordItem[] }>(
    '/api/records/mine',
    {},
    true
  );
  return data.records;
}

export async function createRecord(payload: {
  cls: string;
  student: string;
  type: 'Chia sẻ' | 'Hỏi đáp';
  title: string;
  content: string;
}): Promise<RecordItem> {
  const data = await apiFetch<{ record: RecordItem }>(
    '/api/records',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    true
  );
  return data.record;
}

export async function createSurvey(payload: {
  student: string;
  className: string;
  answers: Record<string, string[]>;
  other: string;
}): Promise<SurveyResponse> {
  const data = await apiFetch<{ survey: SurveyResponse }>('/api/surveys', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return data.survey;
}

export interface AdminDataResponse {
  bannerData: string;
  records: RecordItem[];
  posts: ActivityPost[];
  resources: LibraryResource[];
  surveys: SurveyResponse[];
  visitCount: number;
  driveMeta: DriveMeta;
}

export async function fetchAdminData(): Promise<AdminDataResponse> {
  return apiFetch<AdminDataResponse>('/api/admin/data', {}, true);
}

export async function updateBannerServer(
  bannerData: string,
  bannerFileId?: string
): Promise<string> {
  const data = await apiFetch<{ bannerData: string }>(
    '/api/admin/banner',
    {
      method: 'POST',
      body: JSON.stringify({ bannerData, bannerFileId }),
    },
    true
  );
  return data.bannerData;
}

export async function updatePostStatusServer(
  id: string,
  status: 'Đã duyệt' | 'Không duyệt',
  reason = ''
): Promise<ActivityPost> {
  const data = await apiFetch<{ post: ActivityPost }>(
    `/api/admin/posts/${encodeURIComponent(id)}/status`,
    {
      method: 'POST',
      body: JSON.stringify({ status, reason }),
    },
    true
  );
  return data.post;
}

export async function updateResourceStatusServer(
  id: string,
  status: 'Đã duyệt' | 'Không duyệt',
  reason = ''
): Promise<LibraryResource> {
  const data = await apiFetch<{ resource: LibraryResource }>(
    `/api/admin/resources/${encodeURIComponent(id)}/status`,
    {
      method: 'POST',
      body: JSON.stringify({ status, reason }),
    },
    true
  );
  return data.resource;
}

export async function updateRecordStatusServer(
  id: string,
  payload: { status?: 'Chưa xử lý' | 'Đã phản hồi'; sheetSynced?: boolean }
): Promise<RecordItem> {
  const data = await apiFetch<{ record: RecordItem }>(
    `/api/admin/records/${encodeURIComponent(id)}/status`,
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    true
  );
  return data.record;
}

export async function markRecordsSyncedServer(ids: string[]): Promise<void> {
  await apiFetch(
    '/api/admin/records/mark-synced',
    {
      method: 'POST',
      body: JSON.stringify({ ids }),
    },
    true
  );
}

export async function saveDriveMetaServer(driveMeta: DriveMeta): Promise<DriveMeta> {
  const data = await apiFetch<{ driveMeta: DriveMeta }>(
    '/api/admin/drive-meta',
    {
      method: 'POST',
      body: JSON.stringify({ driveMeta }),
    },
    true
  );
  return data.driveMeta;
}

export async function restoreFromDriveServer(
  backup: Record<string, unknown>
): Promise<AdminDataResponse> {
  return apiFetch<AdminDataResponse>(
    '/api/admin/restore-from-drive',
    {
      method: 'POST',
      body: JSON.stringify({ backup }),
    },
    true
  );
}
