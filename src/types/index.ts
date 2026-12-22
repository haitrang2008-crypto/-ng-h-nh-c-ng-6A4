export type PageId =
  | 'home'
  | 'activities'
  | 'emotion'
  | 'share'
  | 'ai'
  | 'skills'
  | 'conflict'
  | 'safety'
  | 'situations'
  | 'library'
  | 'kudos'
  | 'admin';

export type UserRole = 'student' | 'admin';

export interface Session {
  role: UserRole;
  user: string;
}

export interface StudentAccount {
  name: string;
  username: string;
  password: string;
}

export interface RecordItem {
  id: string;
  time: string;
  cls: string;
  student: string;
  owner?: string;
  type: 'Chia sẻ' | 'Hỏi đáp';
  title: string;
  content: string;
  status: 'Chưa xử lý' | 'Đã phản hồi';
  sheetSynced?: boolean;
  urgent?: boolean;
  urgentKeywords?: string[];
  teacherNote?: string;
  teacherNoteTime?: string;
}

export interface StudentNote {
  id: string;
  studentKey: string;
  studentName: string;
  note: string;
  author: string;
  time: string;
}

export type CheckinMoodKey =
  | 'happy'
  | 'calm'
  | 'anxiety'
  | 'sad'
  | 'anger'
  | 'shame'
  | 'lonely';

export interface EmotionCheckin {
  id: string;
  mood: CheckinMoodKey;
  moodLabel: string;
  student: string;
  note: string;
  time: string;
}

export interface KudosItem {
  id: string;
  toName: string;
  fromName: string;
  owner: string;
  message: string;
  time: string;
  status: 'Chờ duyệt' | 'Đã duyệt' | 'Không duyệt';
  reason: string;
}

export interface PinnedAnnouncement {
  title: string;
  content: string;
  active: boolean;
  time: string;
  updatedBy: string;
}

export interface ClassTreeStats {
  checkins: number;
  skills: number;
}

export interface RichTextRun {
  text: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
}

export type RichPostBlock =
  | {
      type: 'paragraph' | 'heading' | 'list-item';
      runs: RichTextRun[];
    }
  | {
      type: 'image';
      src: string;
      alt?: string;
    };

export interface RichPostPayload {
  v: 1;
  blocks: RichPostBlock[];
  videoUrl?: string;
}

export interface ActivityPost {
  id: string;
  title: string;
  body: string;
  author: string;
  owner: string;
  time: string;
  mediaKind: '' | 'image' | 'video' | 'rich';
  mediaData: string;
  mediaChunkId?: string;
  mediaChunkCount?: number;
  status: 'Chờ duyệt' | 'Đã duyệt' | 'Không duyệt';
  reason: string;
}

export interface LibraryResource {
  id: string;
  kind: 'video' | 'infographic';
  title: string;
  desc: string;
  data: string;
  mediaChunkId?: string;
  mediaChunkCount?: number;
  owner: string;
  author: string;
  time: string;
  status: 'Chờ duyệt' | 'Đã duyệt' | 'Không duyệt';
  reason: string;
}

export interface SurveyResponse {
  id: string;
  student: string;
  className: string;
  time: string;
  answers: Record<string, string[]>;
  other: string;
}

export type EmotionKey = 'happy' | 'anxiety' | 'anger' | 'sad' | 'shame' | 'lonely';

export interface SituationStat {
  index: number;
  count: number;
  bestCount: number;
}

export interface SheetConfig {
  spreadsheetId: string;
  spreadsheetUrl: string;
  spreadsheetName: string;
  sheetTitle: string;
}

export interface DriveMeta {
  folderId?: string;
  folderUrl?: string;
  bannerFileId?: string;
  backupFileId?: string;
  sheetConfig?: SheetConfig | null;
  lastSyncedAt?: string;
}

export interface ConfirmModalState {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  withInput?: boolean;
  inputLabel?: string;
  inputDefault?: string;
  onConfirm: (inputValue?: string) => void | Promise<void>;
}

export interface ToastState {
  id: number;
  type: 'success' | 'error' | 'info';
  message: string;
}
