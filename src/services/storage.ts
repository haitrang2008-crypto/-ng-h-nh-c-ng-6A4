import {
  ActivityPost,
  LibraryResource,
  RecordItem,
  Session,
  SheetConfig,
  StudentAccount,
  SurveyResponse,
} from '../types';

const KEYS = {
  RECORDS: 'goc6a4_demo',
  ACCOUNTS: 'goc6a4_student_accounts_v1',
  POSTS: 'goc6a4_activity_posts_v1',
  RESOURCES: 'goc6a4_library_resources_v1',
  SURVEY: 'goc6a4_survey_responses_v1',
  BANNER: 'goc6a4_home_banner_v1',
  VISITS: 'goc6a4_local_visits_v1',
  SHEET_CONFIG: 'goc6a4_sheet_config_v1',
  SESSION: 'goc6a4_session_v1',
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function loadRecords(): RecordItem[] {
  return readJson<RecordItem[]>(KEYS.RECORDS, []).map((item) => ({
    ...item,
    id: String(item.id),
  }));
}

export function saveRecords(items: RecordItem[]): void {
  localStorage.setItem(KEYS.RECORDS, JSON.stringify(items));
}

export function loadAccounts(): StudentAccount[] {
  return readJson<StudentAccount[]>(KEYS.ACCOUNTS, []);
}

export function saveAccounts(accounts: StudentAccount[]): void {
  localStorage.setItem(KEYS.ACCOUNTS, JSON.stringify(accounts));
}

export function loadPosts(): ActivityPost[] {
  return readJson<ActivityPost[]>(KEYS.POSTS, []).map((item) => ({
    ...item,
    id: String(item.id),
  }));
}

export function savePosts(posts: ActivityPost[]): void {
  localStorage.setItem(KEYS.POSTS, JSON.stringify(posts));
}

export function loadResources(): LibraryResource[] {
  return readJson<LibraryResource[]>(KEYS.RESOURCES, []).map((item) => ({
    ...item,
    id: String(item.id),
  }));
}

export function saveResources(items: LibraryResource[]): void {
  localStorage.setItem(KEYS.RESOURCES, JSON.stringify(items));
}

export function loadSurveys(): SurveyResponse[] {
  return readJson<SurveyResponse[]>(KEYS.SURVEY, []);
}

export function saveSurveys(items: SurveyResponse[]): void {
  localStorage.setItem(KEYS.SURVEY, JSON.stringify(items));
}

export function loadBanner(): string {
  try {
    return localStorage.getItem(KEYS.BANNER) || '';
  } catch {
    return '';
  }
}

export function saveBanner(data: string): void {
  if (data) {
    localStorage.setItem(KEYS.BANNER, data);
  } else {
    localStorage.removeItem(KEYS.BANNER);
  }
}

export function incrementVisitCount(): number {
  try {
    const next = Number(localStorage.getItem(KEYS.VISITS) || 0) + 1;
    localStorage.setItem(KEYS.VISITS, String(next));
    return next;
  } catch {
    return 1;
  }
}

export function loadSheetConfig(): SheetConfig | null {
  return readJson<SheetConfig | null>(KEYS.SHEET_CONFIG, null);
}

export function saveSheetConfig(config: SheetConfig | null): void {
  if (config) {
    localStorage.setItem(KEYS.SHEET_CONFIG, JSON.stringify(config));
  } else {
    localStorage.removeItem(KEYS.SHEET_CONFIG);
  }
}

export function loadSession(): Session | null {
  try {
    const raw = localStorage.getItem(KEYS.SESSION);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<Session>;
    if (
      (parsed.role === 'student' || parsed.role === 'admin') &&
      typeof parsed.user === 'string' &&
      parsed.user.trim().length > 0
    ) {
      return { role: parsed.role, user: parsed.user.trim() };
    }
    return null;
  } catch {
    return null;
  }
}

export function saveSession(session: Session | null): void {
  try {
    if (session) {
      localStorage.setItem(KEYS.SESSION, JSON.stringify(session));
    } else {
      localStorage.removeItem(KEYS.SESSION);
    }
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}
