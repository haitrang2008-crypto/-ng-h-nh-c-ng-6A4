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
}

export interface ActivityPost {
  id: string;
  title: string;
  body: string;
  author: string;
  owner: string;
  time: string;
  mediaKind: '' | 'image' | 'video';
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
