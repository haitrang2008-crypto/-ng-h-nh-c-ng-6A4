import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ADMIN_EMAIL } from '../data/content';
import { TARGET_DRIVE_FOLDER_URL } from '../services/googleWorkspace';
import {
  ActivityPost,
  EmotionCheckin,
  KudosItem,
  LibraryResource,
  PinnedAnnouncement,
  RecordItem,
  SheetConfig,
  StudentNote,
  SurveyResponse,
} from '../types';
import { exportRecordsCsv, exportSurveyCsv } from '../utils/csv';
import { EmotionStatsChart } from './EmotionStatsChart';
import { GoogleSignInButton } from './GoogleSignInButton';
import { MediaVideo } from './MediaVideo';
import { RichPostContent } from './RichPostContent';
import { SurveyStatsView } from './SurveyStatsView';

interface AdminPageProps {
  records: RecordItem[];
  posts: ActivityPost[];
  resources: LibraryResource[];
  surveys: SurveyResponse[];
  announcement: PinnedAnnouncement | null;
  emotionCheckins: EmotionCheckin[];
  kudos: KudosItem[];
  studentNotes: StudentNote[];
  googleEmail: string | null;
  isGoogleConnected: boolean;
  isLoggingInGoogle: boolean;
  sheetConfig: SheetConfig | null;
  sheetBusy: boolean;
  onGoogleLogin: () => void;
  onGoogleLogout: () => void;
  onConnectExistingSheet: (idOrUrl: string) => void;
  onCreateNewSheet: () => void;
  onSyncPendingToSheet: () => void;
  onLoadFromSheet: () => void;
  onSaveBanner: (data: string) => Promise<void> | void;
  onRemoveBanner: () => Promise<void> | void;
  onSaveAnnouncement: (payload: {
    title: string;
    content: string;
    active: boolean;
  }) => Promise<void>;
  onApprovePost: (id: string) => void;
  onRejectPost: (id: string) => void;
  onApproveResource: (id: string) => void;
  onRejectResource: (id: string) => void;
  onApproveKudos: (id: string) => void;
  onRejectKudos: (id: string) => void;
  onMarkRecordDone: (id: string) => void;
  onSaveRecordTeacherNote: (id: string, note: string) => Promise<void>;
  onAddStudentNote: (input: {
    studentName: string;
    note: string;
  }) => Promise<void>;
  onRefresh: () => void;
  onNotify: (type: 'success' | 'error' | 'info', message: string) => void;
}

export const AdminPage: React.FC<AdminPageProps> = ({
  records,
  posts,
  resources,
  surveys,
  announcement,
  emotionCheckins,
  kudos,
  studentNotes,
  googleEmail,
  isGoogleConnected,
  isLoggingInGoogle,
  sheetConfig,
  sheetBusy,
  onGoogleLogin,
  onGoogleLogout,
  onConnectExistingSheet,
  onCreateNewSheet,
  onSyncPendingToSheet,
  onLoadFromSheet,
  onSaveBanner,
  onRemoveBanner,
  onSaveAnnouncement,
  onApprovePost,
  onRejectPost,
  onApproveResource,
  onRejectResource,
  onApproveKudos,
  onRejectKudos,
  onMarkRecordDone,
  onSaveRecordTeacherNote,
  onAddStudentNote,
  onRefresh,
  onNotify,
}) => {
  const [pendingBannerData, setPendingBannerData] = useState('');
  const [bannerBusy, setBannerBusy] = useState(false);
  const [bannerInputKey, setBannerInputKey] = useState(0);
  const [sheetInput, setSheetInput] = useState('');
  const [showApproved, setShowApproved] = useState(false);
  const [recordFilter, setRecordFilter] = useState<
    'all' | 'urgent' | 'pending' | 'Chia sẻ' | 'Hỏi đáp'
  >('all');

  // Pinned announcement editor state
  const [annTitle, setAnnTitle] = useState('');
  const [annContent, setAnnContent] = useState('');
  const [annActive, setAnnActive] = useState(true);
  const [annBusy, setAnnBusy] = useState(false);

  // Per-record GVCN private note drafts
  const [recordNoteDrafts, setRecordNoteDrafts] = useState<
    Record<string, string>
  >({});
  const [savingRecordNoteId, setSavingRecordNoteId] = useState<string | null>(
    null
  );

  // Student support profile GVCN notes
  const [selectedStudentName, setSelectedStudentName] = useState('');
  const [customStudentName, setCustomStudentName] = useState('');
  const [newStudentNote, setNewStudentNote] = useState('');
  const [studentNoteBusy, setStudentNoteBusy] = useState(false);

  const recordsSectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (announcement) {
      setAnnTitle(announcement.title || '');
      setAnnContent(announcement.content || '');
      setAnnActive(Boolean(announcement.active));
    }
  }, [announcement]);

  useEffect(() => {
    setRecordNoteDrafts((prev) => {
      const next = { ...prev };
      for (const r of records) {
        if (next[r.id] === undefined) {
          next[r.id] = r.teacherNote || '';
        }
      }
      return next;
    });
  }, [records]);

  const pendingPosts = posts.filter((x) => x.status === 'Chờ duyệt');
  const approvedPosts = posts.filter((x) => x.status === 'Đã duyệt');
  const pendingResources = resources.filter((x) => x.status === 'Chờ duyệt');
  const approvedResources = resources.filter((x) => x.status === 'Đã duyệt');
  const pendingKudos = kudos.filter((x) => x.status === 'Chờ duyệt');
  const approvedKudos = kudos.filter((x) => x.status === 'Đã duyệt');
  const unsyncedCount = records.filter((x) => !x.sheetSynced).length;

  const sharesCount = records.filter((x) => x.type === 'Chia sẻ').length;
  const qsCount = records.filter((x) => x.type === 'Hỏi đáp').length;
  const pendingCount = records.filter((x) => x.status === 'Chưa xử lý').length;
  const urgentTotalCount = records.filter((x) => x.urgent).length;
  const urgentPendingCount = records.filter(
    (x) => x.urgent && x.status === 'Chưa xử lý'
  ).length;

  const sortedAndFilteredRecords = useMemo(() => {
    const filtered = records.filter((r) => {
      if (recordFilter === 'urgent') return Boolean(r.urgent);
      if (recordFilter === 'pending') return r.status === 'Chưa xử lý';
      if (recordFilter === 'Chia sẻ') return r.type === 'Chia sẻ';
      if (recordFilter === 'Hỏi đáp') return r.type === 'Hỏi đáp';
      return true;
    });

    const priorityRank = (r: RecordItem) => {
      if (r.urgent && r.status === 'Chưa xử lý') return 0;
      if (r.urgent) return 1;
      if (r.status === 'Chưa xử lý') return 2;
      return 3;
    };

    return [...filtered].sort((a, b) => priorityRank(a) - priorityRank(b));
  }, [records, recordFilter]);

  const studentDirectory = useMemo(() => {
    const map = new Map<string, string>();
    const registerName = (raw?: string) => {
      const clean = (raw || '').trim();
      if (!clean || clean === 'Ẩn danh' || clean === 'Học sinh 6A4') return;
      const key = clean.toLowerCase();
      if (!map.has(key)) map.set(key, clean);
    };
    records.forEach((r) => {
      registerName(r.owner);
      registerName(r.student);
    });
    emotionCheckins.forEach((c) => registerName(c.student));
    surveys.forEach((s) => registerName(s.student));
    kudos.forEach((k) => {
      registerName(k.owner);
      registerName(k.toName);
    });
    studentNotes.forEach((n) => registerName(n.studentName));
    return Array.from(map.values()).sort((a, b) => a.localeCompare(b, 'vi'));
  }, [records, emotionCheckins, surveys, kudos, studentNotes]);

  const activeStudentProfile =
    customStudentName.trim() || selectedStudentName.trim();
  const activeStudentKey = activeStudentProfile.toLowerCase();

  const activeStudentStats = useMemo(() => {
    if (!activeStudentKey) {
      return {
        recordsCount: 0,
        urgentCount: 0,
        checkinsCount: 0,
        kudosCount: 0,
        notes: [] as StudentNote[],
      };
    }
    const stuRecords = records.filter(
      (r) =>
        (r.owner || '').trim().toLowerCase() === activeStudentKey ||
        r.student.trim().toLowerCase() === activeStudentKey
    );
    const stuCheckins = emotionCheckins.filter(
      (c) => c.student.trim().toLowerCase() === activeStudentKey
    );
    const stuKudos = kudos.filter(
      (k) =>
        k.owner.trim().toLowerCase() === activeStudentKey ||
        k.toName.trim().toLowerCase() === activeStudentKey
    );
    const stuNotes = studentNotes.filter(
      (n) =>
        n.studentKey.trim().toLowerCase() === activeStudentKey ||
        n.studentName.trim().toLowerCase() === activeStudentKey
    );
    return {
      recordsCount: stuRecords.length,
      urgentCount: stuRecords.filter((r) => r.urgent).length,
      checkinsCount: stuCheckins.length,
      kudosCount: stuKudos.length,
      notes: stuNotes,
    };
  }, [activeStudentKey, records, emotionCheckins, kudos, studentNotes]);

  const handleBannerFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!/^image\/(png|jpeg|webp)$/.test(file.type)) {
      onNotify('error', 'Vui lòng chọn ảnh PNG, JPG hoặc WEBP.');
      e.target.value = '';
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      onNotify('error', 'Ảnh vượt quá 3 MB. Vui lòng chọn ảnh nhẹ hơn.');
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setPendingBannerData(String(reader.result));
    reader.onerror = () =>
      onNotify('error', 'Không đọc được ảnh. Vui lòng thử lại.');
    reader.readAsDataURL(file);
  };

  const handleExportCsv = () => {
    if (!records.length) {
      onNotify('info', 'Chưa có dữ liệu chia sẻ/câu hỏi để xuất.');
      return;
    }
    exportRecordsCsv(sortedAndFilteredRecords);
  };

  const handleExportSurveyCsv = () => {
    if (!surveys.length) {
      onNotify('info', 'Chưa có dữ liệu khảo sát để xuất.');
      return;
    }
    exportSurveyCsv(surveys);
  };

  const handleAnnouncementSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (annActive && !annContent.trim() && !annTitle.trim()) {
      onNotify('info', 'Thầy/Cô hãy nhập tiêu đề hoặc nội dung thông báo.');
      return;
    }
    setAnnBusy(true);
    try {
      await onSaveAnnouncement({
        title: annTitle.trim() || 'Thông báo từ Giáo viên chủ nhiệm',
        content: annContent.trim(),
        active: annActive,
      });
    } finally {
      setAnnBusy(false);
    }
  };

  const handleUnpinAnnouncement = async () => {
    setAnnBusy(true);
    try {
      setAnnActive(false);
      await onSaveAnnouncement({
        title: annTitle.trim(),
        content: annContent.trim(),
        active: false,
      });
    } finally {
      setAnnBusy(false);
    }
  };

  const handleSaveNoteForRecord = async (recordId: string) => {
    const draft = (recordNoteDrafts[recordId] ?? '').trim();
    setSavingRecordNoteId(recordId);
    try {
      await onSaveRecordTeacherNote(recordId, draft);
    } finally {
      setSavingRecordNoteId(null);
    }
  };

  const handleSubmitStudentNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeStudentProfile) {
      onNotify('info', 'Thầy/Cô hãy chọn hoặc nhập tên/mã học sinh trước.');
      return;
    }
    if (!newStudentNote.trim()) {
      onNotify('info', 'Thầy/Cô hãy nhập nội dung ghi chú hỗ trợ.');
      return;
    }
    setStudentNoteBusy(true);
    try {
      await onAddStudentNote({
        studentName: activeStudentProfile,
        note: newStudentNote.trim(),
      });
      setNewStudentNote('');
    } finally {
      setStudentNoteBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-[#d7e7f5] bg-white p-6 shadow-sm">
        <h3 className="m-0 mb-4 text-2xl font-bold text-[#073b78]">
          ⚙️ Trang quản trị lớp 6A4
        </h3>

        {/* Urgent Alert Priority Banner */}
        {urgentPendingCount > 0 && (
          <div
            role="alert"
            className="mb-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border-2 border-[#ef4444] bg-[#fef2f2] p-5 text-[#7f1d1d]"
          >
            <div>
              <div className="text-[19px] font-bold">
                🚨 Cảnh báo khẩn cấp: Có {urgentPendingCount} mục chưa xử lý
                chứa từ khóa nhạy cảm!
              </div>
              <p className="mt-1 mb-0 text-[15px]">
                Hệ thống tự động phát hiện từ khóa như bị đánh, đe dọa, bắt
                nạt, sợ đi học, bỏ học, tự làm hại... và đưa lên đầu danh sách
                để GVCN kịp thời hỗ trợ học sinh.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setRecordFilter('urgent');
                recordsSectionRef.current?.scrollIntoView({
                  behavior: 'smooth',
                  block: 'start',
                });
              }}
              className="min-h-[44px] cursor-pointer rounded-xl bg-[#dc2626] px-4 py-2.5 text-[15px] font-bold text-white transition hover:bg-[#b91c1c]"
            >
              Xem ngay mục Khẩn cấp ({urgentTotalCount})
            </button>
          </div>
        )}

        {/* Pinned Announcement Management */}
        <div className="mb-5 rounded-2xl border border-[#8dc3ee] bg-[#f4faff] p-5">
          <h4 className="m-0 mb-2 text-xl font-bold text-[#073b78]">
            📌 Bảng thông báo ghim của GVCN (Hiển thị đầu Trang chủ)
          </h4>
          <p className="mb-4 text-[15px] text-[#4f657a]">
            Thông báo ghim giúp học sinh lớp 6A4 nhìn thấy dặn dò quan trọng của
            giáo viên ngay khi mở trang chủ.
          </p>
          <form onSubmit={handleAnnouncementSubmit} className="space-y-3">
            <label className="block text-[15px] font-semibold text-[#17324d]">
              Tiêu đề thông báo
              <input
                value={annTitle}
                onChange={(e) => setAnnTitle(e.target.value)}
                maxLength={120}
                placeholder="Ví dụ: Dặn dò tuần mới lớp 6A4"
                className="mt-1.5 block w-full rounded-xl border border-[#c9d9e7] bg-white px-4 py-2.5 text-[16px] text-[#17324d]"
              />
            </label>
            <label className="block text-[15px] font-semibold text-[#17324d]">
              Nội dung thông báo ghim
              <textarea
                value={annContent}
                onChange={(e) => setAnnContent(e.target.value)}
                maxLength={1000}
                rows={3}
                placeholder="Nhập lời dặn dò, lịch sinh hoạt lớp, hoặc lời nhắn khích lệ học sinh..."
                className="mt-1.5 block w-full rounded-xl border border-[#c9d9e7] bg-white px-4 py-2.5 text-[16px] text-[#17324d]"
              />
            </label>
            <label className="flex cursor-pointer items-center gap-2.5 text-[15px] font-medium text-[#17324d]">
              <input
                type="checkbox"
                checked={annActive}
                onChange={(e) => setAnnActive(e.target.checked)}
                className="h-5 w-5 shrink-0"
              />
              <span>Hiển thị nổi bật trên Trang chủ</span>
            </label>
            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={annBusy}
                className="min-h-[44px] cursor-pointer rounded-xl bg-[#0877d9] px-5 py-2.5 text-[15px] font-semibold text-white transition hover:bg-[#0663b8] disabled:opacity-60"
              >
                {annBusy ? 'Đang lưu...' : '📌 Lưu & ghim thông báo'}
              </button>
              {announcement?.active && (
                <button
                  type="button"
                  disabled={annBusy}
                  onClick={handleUnpinAnnouncement}
                  className="min-h-[44px] cursor-pointer rounded-xl border border-[#d7e7f5] bg-white px-4 py-2.5 text-[15px] font-semibold text-[#073b78] hover:bg-[#e8f3fc] disabled:opacity-60"
                >
                  Ẩn / Bỏ ghim
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Google Drive & Google Sheets Sync Panel */}
        <div className="mb-5 rounded-2xl border border-[#d7e7f5] bg-[#f8fcff] p-5">
          <h4 className="m-0 mb-2 text-xl font-bold text-[#073b78]">
            📊 Kết nối Google Sheets trên Google Drive ({ADMIN_EMAIL})
          </h4>
          <p className="mb-4 text-[16px] leading-relaxed text-[#17324d]">
            Đăng nhập bằng tài khoản Google <b>{ADMIN_EMAIL}</b> để tự động lưu
            câu hỏi và chia sẻ của học sinh vào bảng tính Google Sheets trong{' '}
            <a
              href={TARGET_DRIVE_FOLDER_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#0877d9] underline"
            >
              thư mục Google Drive đã chỉ định ↗
            </a>
            .
          </p>

          {!isGoogleConnected ? (
            <div className="flex flex-wrap items-center gap-3">
              <GoogleSignInButton
                onClick={onGoogleLogin}
                disabled={isLoggingInGoogle}
                label={
                  isLoggingInGoogle
                    ? 'Đang kết nối Google...'
                    : `Đăng nhập Google (${ADMIN_EMAIL})`
                }
              />
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#ccebdc] bg-[#eef9f4] p-4 text-[16px]">
                <div>
                  <b>Đã kết nối Google:</b> {googleEmail || ADMIN_EMAIL}
                  {googleEmail &&
                    googleEmail.toLowerCase() !== ADMIN_EMAIL.toLowerCase() && (
                      <div className="mt-1 text-[15px] text-[#a12626]">
                        Lưu ý: Tài khoản Google hiện tại khác {ADMIN_EMAIL}. Hãy
                        đăng nhập đúng {ADMIN_EMAIL} để lưu lên Drive của tài
                        khoản quản trị.
                      </div>
                    )}
                </div>
                <button
                  type="button"
                  onClick={onGoogleLogout}
                  className="min-h-[44px] cursor-pointer rounded-xl border border-[#d7e7f5] bg-white px-4 py-2 text-[15px] font-semibold text-[#073b78] hover:bg-[#e8f3fc]"
                >
                  Ngắt kết nối Google
                </button>
              </div>

              {sheetConfig ? (
                <div className="rounded-xl border border-[#d7e7f5] bg-white p-4 text-[16px]">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <b className="text-[#073b78]">
                        Bảng tính đang liên kết:
                      </b>{' '}
                      {sheetConfig.spreadsheetName}
                      <div className="mt-1 text-[15px] text-[#556b82]">
                        Trang tính: {sheetConfig.sheetTitle}
                        <span aria-hidden="true"> · </span>
                        <span className="tabular-nums">
                          {unsyncedCount > 0
                            ? `${unsyncedCount} mục chưa đồng bộ`
                            : 'Tất cả đã đồng bộ'}
                        </span>
                      </div>
                    </div>
                    <a
                      href={sheetConfig.spreadsheetUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center rounded-xl border border-[#d7e7f5] bg-[#e8f3fc] px-4 py-2 text-[15px] font-semibold text-[#073b78] no-underline hover:bg-[#dcecfb]"
                    >
                      Mở Google Sheet ↗
                    </a>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-3">
                    <button
                      type="button"
                      disabled={sheetBusy}
                      onClick={onSyncPendingToSheet}
                      className="min-h-[44px] cursor-pointer rounded-xl bg-[#0877d9] px-5 py-2.5 text-[16px] font-semibold text-white transition hover:bg-[#0663b8] disabled:opacity-60"
                    >
                      {sheetBusy
                        ? 'Đang đồng bộ...'
                        : `Đồng bộ lên Google Sheets (${unsyncedCount})`}
                    </button>
                    <button
                      type="button"
                      disabled={sheetBusy}
                      onClick={onLoadFromSheet}
                      className="min-h-[44px] cursor-pointer rounded-xl border border-[#d7e7f5] bg-[#e8f3fc] px-4 py-2.5 text-[16px] font-semibold text-[#073b78] transition hover:bg-[#dcecfb] disabled:opacity-60"
                    >
                      Tải dữ liệu từ Google Sheets
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3 rounded-xl border border-[#d7e7f5] bg-white p-4">
                  <p className="m-0 text-[16px] text-[#17324d]">
                    Chưa tìm thấy bảng tính liên kết. Thầy/Cô có thể tạo bảng
                    tính mới trên Google Drive hoặc dán đường dẫn / ID bảng tính
                    có sẵn.
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      disabled={sheetBusy}
                      onClick={onCreateNewSheet}
                      className="min-h-[44px] cursor-pointer rounded-xl bg-[#0877d9] px-5 py-2.5 text-[16px] font-semibold text-white transition hover:bg-[#0663b8] disabled:opacity-60"
                    >
                      Tạo bảng tính mới trên Google Drive
                    </button>
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
                <label className="block flex-1 text-[15px] font-semibold text-[#17324d]">
                  Hoặc nhập ID / Link Google Sheet có sẵn
                  <input
                    value={sheetInput}
                    onChange={(e) => setSheetInput(e.target.value)}
                    placeholder="Dán link hoặc Spreadsheet ID"
                    className="mt-1.5 block w-full rounded-xl border border-[#c9d9e7] bg-white px-4 py-2.5 text-[15px] text-[#17324d]"
                  />
                </label>
                <button
                  type="button"
                  disabled={sheetBusy || !sheetInput.trim()}
                  onClick={() => {
                    onConnectExistingSheet(sheetInput);
                    setSheetInput('');
                  }}
                  className="min-h-[44px] cursor-pointer rounded-xl border border-[#d7e7f5] bg-[#e8f3fc] px-4 py-2.5 text-[15px] font-semibold text-[#073b78] hover:bg-[#dcecfb] disabled:opacity-50"
                >
                  Kết nối Sheet này
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Banner Management */}
        <div className="mb-5 rounded-2xl border border-[#d7e7f5] bg-[#f8fcff] p-5">
          <h4 className="m-0 mb-2 text-xl font-bold text-[#073b78]">
            🖼️ Quản lý Banner trang chủ
          </h4>
          <p className="mb-3 text-[16px] text-[#4f657a]">
            Tải ảnh banner của lớp 6A4 lên. Ảnh được lưu trên hệ thống dùng
            chung để mọi học sinh và tài khoản khác đều nhìn thấy ở phần đầu
            trang chủ.
          </p>
          <label className="block text-[16px] font-semibold text-[#17324d]">
            Chọn ảnh banner (PNG, JPG, WEBP)
            <input
              key={bannerInputKey}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleBannerFile}
              className="mt-2 block w-full rounded-xl border border-[#c9d9e7] bg-white px-4 py-3 text-[16px]"
            />
          </label>
          {pendingBannerData && (
            <div className="my-4">
              <img
                src={pendingBannerData}
                alt="Xem trước banner"
                className="block max-h-[230px] w-full rounded-xl border border-[#d7e7f5] bg-white object-contain"
              />
            </div>
          )}
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              disabled={bannerBusy}
              onClick={async () => {
                if (!pendingBannerData) {
                  onNotify('info', 'Em/Thầy cô hãy chọn ảnh banner trước.');
                  return;
                }
                setBannerBusy(true);
                try {
                  await onSaveBanner(pendingBannerData);
                  setPendingBannerData('');
                  setBannerInputKey((k) => k + 1);
                } finally {
                  setBannerBusy(false);
                }
              }}
              className="min-h-[44px] cursor-pointer rounded-xl bg-[#0877d9] px-5 py-2.5 text-[16px] font-semibold text-white transition hover:bg-[#0663b8] disabled:opacity-60"
            >
              {bannerBusy ? 'Đang lưu banner...' : 'Lưu và hiển thị banner'}
            </button>
            <button
              type="button"
              disabled={bannerBusy}
              onClick={async () => {
                setBannerBusy(true);
                try {
                  setPendingBannerData('');
                  setBannerInputKey((k) => k + 1);
                  await onRemoveBanner();
                } finally {
                  setBannerBusy(false);
                }
              }}
              className="min-h-[44px] cursor-pointer rounded-xl border border-[#d7e7f5] bg-[#e8f3fc] px-5 py-2.5 text-[16px] font-semibold text-[#073b78] transition hover:bg-[#dcecfb] disabled:opacity-60"
            >
              Gỡ banner
            </button>
          </div>
          <p className="mt-3 mb-0 text-[15px] text-[#556b82]">
            Khuyến nghị ảnh ngang độ phân giải cao (tỷ lệ 16:5 hoặc 16:9), dung
            lượng tối đa 3 MB.
          </p>
        </div>

        {/* Emotion Check-in Visual Chart */}
        <div className="mb-5 rounded-2xl border border-[#d7e7f5] bg-[#f8fcff] p-5">
          <h4 className="m-0 mb-3 text-xl font-bold text-[#073b78]">
            📈 Biểu đồ thống kê cảm xúc học sinh lớp 6A4
          </h4>
          <EmotionStatsChart checkins={emotionCheckins} />
        </div>

        {/* Pending Kudos Moderation */}
        <div className="mb-5 rounded-2xl border border-[#f5d0de] bg-[#fff9fc] p-5">
          <h4 className="m-0 mb-2 text-xl font-bold text-[#073b78]">
            🌸 Lời khen bạn bè chờ duyệt ({pendingKudos.length})
          </h4>
          <p className="mb-4 text-[15px] text-[#4f657a]">
            Lời khen sau khi duyệt sẽ hiển thị công khai tại mục Góc lời khen và
            nở thêm 1 bông hoa trên Cây cảm xúc lớp 6A4.
          </p>
          {pendingKudos.length ? (
            <div className="space-y-3">
              {pendingKudos.map((k) => (
                <article
                  key={k.id}
                  className="rounded-xl border border-[#f5d0de] bg-white p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <b className="text-[17px] text-[#9d174d]">
                      Gửi bạn: {k.toName}
                    </b>
                    <span className="text-[14px] text-[#556b82]">
                      Từ: {k.fromName} (tài khoản: {k.owner}) · {k.time}
                    </span>
                  </div>
                  <p className="mt-2 mb-3 whitespace-pre-wrap text-[16px] text-[#17324d]">
                    “{k.message}”
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => onApproveKudos(k.id)}
                      className="min-h-[42px] cursor-pointer rounded-xl bg-[#0877d9] px-4 py-2 text-[15px] font-semibold text-white"
                    >
                      Duyệt & đăng (+1 hoa)
                    </button>
                    <button
                      type="button"
                      onClick={() => onRejectKudos(k.id)}
                      className="min-h-[42px] cursor-pointer rounded-xl border border-[#d7e7f5] bg-[#e8f3fc] px-4 py-2 text-[15px] font-semibold text-[#073b78]"
                    >
                      Không duyệt
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <p className="m-0 text-[16px] text-[#4f657a]">
              Chưa có lời khen nào đang chờ duyệt.
            </p>
          )}
        </div>

        {/* Pending Activity Posts */}
        <div className="mb-5 rounded-2xl border border-[#d7e7f5] bg-[#f8fcff] p-5">
          <h4 className="m-0 mb-2 text-xl font-bold text-[#073b78]">
            📨 Bài đăng học sinh chờ duyệt
          </h4>
          <p className="mb-4 text-[16px] text-[#4f657a]">
            Chỉ bài được giáo viên duyệt mới xuất hiện tại mục Hoạt động lớp
            6A4. Ảnh và video đính kèm được lưu trực tiếp trên cơ sở dữ liệu đám
            mây Firebase Firestore của ứng dụng (còn thư mục Google Drive dùng
            để lưu bảng tính Chia sẻ &amp; Hỏi đáp).
          </p>
          {pendingPosts.length ? (
            <div className="space-y-4">
              {pendingPosts.map((x) => (
                <article
                  key={x.id}
                  className="rounded-xl border border-[#d7e7f5] bg-white p-4"
                >
                  <h5 className="m-0 mb-1 text-[18px] font-bold text-[#073b78]">
                    {x.title}
                  </h5>
                  <div className="mb-2 text-[15px] text-[#556b82]">
                    {x.author} · {x.time}
                  </div>
                  {x.mediaKind === 'rich' && x.mediaData ? (
                    <RichPostContent
                      data={x.mediaData}
                      fallbackBody={x.body}
                      maxImageHeightClass="max-h-[420px]"
                    />
                  ) : (
                    <>
                      <p className="m-0 whitespace-pre-wrap text-[17px] leading-relaxed text-[#17324d]">
                        {x.body}
                      </p>
                      {x.mediaData && x.mediaKind === 'image' && (
                        <img
                          src={x.mediaData}
                          alt={x.title}
                          referrerPolicy="no-referrer"
                          className="mx-auto mt-3 block max-h-[360px] max-w-full rounded-xl"
                        />
                      )}
                      {x.mediaData && x.mediaKind === 'video' && (
                        <MediaVideo
                          src={x.mediaData}
                          className="mx-auto mt-3 block max-h-[360px] max-w-full rounded-xl"
                        />
                      )}
                    </>
                  )}
                  <div className="mt-4 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => onApprovePost(x.id)}
                      className="min-h-[44px] cursor-pointer rounded-xl bg-[#0877d9] px-4 py-2 text-[15px] font-semibold text-white"
                    >
                      Duyệt và đăng
                    </button>
                    <button
                      type="button"
                      onClick={() => onRejectPost(x.id)}
                      className="min-h-[44px] cursor-pointer rounded-xl border border-[#d7e7f5] bg-[#e8f3fc] px-4 py-2 text-[15px] font-semibold text-[#073b78]"
                    >
                      Không duyệt
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <p className="m-0 text-[16px] text-[#4f657a]">
              Chưa có bài đăng chờ duyệt.
            </p>
          )}
        </div>

        {/* Pending Library Resources */}
        <div className="mb-5 rounded-2xl border border-[#d7e7f5] bg-[#f8fcff] p-5">
          <h4 className="m-0 mb-3 text-xl font-bold text-[#073b78]">
            📚 Tài liệu học sinh gửi chờ duyệt
          </h4>
          {pendingResources.length ? (
            <div className="space-y-4">
              {pendingResources.map((r) => (
                <article
                  key={r.id}
                  className="rounded-xl border border-[#d7e7f5] bg-white p-4"
                >
                  <h5 className="m-0 mb-1 text-[18px] font-bold text-[#073b78]">
                    {r.title}
                  </h5>
                  <div className="mb-2 text-[15px] text-[#556b82]">
                    {r.author} · {r.kind === 'video' ? 'Video' : 'Infographic'}
                  </div>
                  {r.desc && (
                    <p className="m-0 text-[16px] leading-relaxed text-[#17324d]">
                      {r.desc}
                    </p>
                  )}
                  {r.data &&
                    (r.kind === 'video' ? (
                      <MediaVideo
                        src={r.data}
                        className="mx-auto mt-3 block max-h-[320px] max-w-full rounded-xl"
                      />
                    ) : (
                      <img
                        src={r.data}
                        alt={r.title}
                        className="mx-auto mt-3 block max-h-[320px] max-w-full rounded-xl"
                      />
                    ))}
                  <div className="mt-4 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => onApproveResource(r.id)}
                      className="min-h-[44px] cursor-pointer rounded-xl bg-[#0877d9] px-4 py-2 text-[15px] font-semibold text-white"
                    >
                      Duyệt và đăng
                    </button>
                    <button
                      type="button"
                      onClick={() => onRejectResource(r.id)}
                      className="min-h-[44px] cursor-pointer rounded-xl border border-[#d7e7f5] bg-[#e8f3fc] px-4 py-2 text-[15px] font-semibold text-[#073b78]"
                    >
                      Không duyệt
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <p className="m-0 text-[16px] text-[#4f657a]">
              Chưa có tài liệu chờ duyệt.
            </p>
          )}
        </div>

        {/* Approved Posts, Resources & Kudos Management */}
        {(approvedPosts.length > 0 ||
          approvedResources.length > 0 ||
          approvedKudos.length > 0) && (
          <div className="mb-5 rounded-2xl border border-[#d7e7f5] bg-[#f8fcff] p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h4 className="m-0 text-xl font-bold text-[#073b78]">
                ✅ Nội dung đang hiển thị công khai (
                {approvedPosts.length +
                  approvedResources.length +
                  approvedKudos.length}
                )
              </h4>
              <button
                type="button"
                onClick={() => setShowApproved((v) => !v)}
                className="min-h-[44px] cursor-pointer rounded-xl border border-[#d7e7f5] bg-white px-4 py-2 text-[15px] font-semibold text-[#073b78] hover:bg-[#e8f3fc]"
              >
                {showApproved
                  ? 'Thu gọn danh sách'
                  : 'Xem & quản lý nội dung đã duyệt'}
              </button>
            </div>
            {showApproved && (
              <div className="mt-4 space-y-3">
                {approvedPosts.map((p) => (
                  <div
                    key={p.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#d7e7f5] bg-white p-4"
                  >
                    <div>
                      <b className="text-[16px] text-[#073b78]">{p.title}</b>
                      <div className="text-[14px] text-[#556b82]">
                        Hoạt động lớp · {p.author} · {p.time}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRejectPost(p.id)}
                      className="min-h-[40px] cursor-pointer rounded-xl border border-[#f1c0c0] bg-[#fdeaea] px-3.5 py-2 text-[14px] font-semibold text-[#8a1f1f] hover:bg-[#fad8d8]"
                    >
                      Ẩn bài đăng
                    </button>
                  </div>
                ))}
                {approvedResources.map((r) => (
                  <div
                    key={r.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#d7e7f5] bg-white p-4"
                  >
                    <div>
                      <b className="text-[16px] text-[#073b78]">{r.title}</b>
                      <div className="text-[14px] text-[#556b82]">
                        Thư viện ({r.kind === 'video' ? 'Video' : 'Infographic'}
                        ) · {r.author} · {r.time}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRejectResource(r.id)}
                      className="min-h-[40px] cursor-pointer rounded-xl border border-[#f1c0c0] bg-[#fdeaea] px-3.5 py-2 text-[14px] font-semibold text-[#8a1f1f] hover:bg-[#fad8d8]"
                    >
                      Ẩn tài liệu
                    </button>
                  </div>
                ))}
                {approvedKudos.map((k) => (
                  <div
                    key={k.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#f5d0de] bg-white p-4"
                  >
                    <div>
                      <b className="text-[16px] text-[#9d174d]">
                        🌸 Lời khen gửi {k.toName}
                      </b>
                      <div className="text-[14px] text-[#556b82]">
                        Từ: {k.fromName} · “{k.message.slice(0, 90)}
                        {k.message.length > 90 ? '...' : ''}”
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRejectKudos(k.id)}
                      className="min-h-[40px] cursor-pointer rounded-xl border border-[#f1c0c0] bg-[#fdeaea] px-3.5 py-2 text-[14px] font-semibold text-[#8a1f1f] hover:bg-[#fad8d8]"
                    >
                      Ẩn lời khen
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Survey Stats */}
        <div className="mb-5 rounded-2xl border border-[#d7e7f5] bg-[#f8fcff] p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <h4 className="m-0 text-xl font-bold text-[#073b78]">
              📊 Thống kê khảo sát học sinh
            </h4>
            {surveys.length > 0 && (
              <button
                type="button"
                onClick={handleExportSurveyCsv}
                className="min-h-[44px] cursor-pointer rounded-xl border border-[#d7e7f5] bg-white px-4 py-2 text-[15px] font-semibold text-[#073b78] transition hover:bg-[#e8f3fc]"
              >
                ⬇ Xuất CSV khảo sát
              </button>
            )}
          </div>
          <SurveyStatsView surveys={surveys} />
        </div>

        {/* GVCN Student Support Profile & History Notes */}
        <div className="mb-5 rounded-2xl border border-[#d7e7f5] bg-[#f8fcff] p-5">
          <h4 className="m-0 mb-2 text-xl font-bold text-[#073b78]">
            🗂️ Hồ sơ hỗ trợ học sinh &amp; Ghi chú của GVCN (Chỉ giáo viên xem)
          </h4>
          <p className="mb-4 text-[15px] text-[#4f657a]">
            Lưu lịch sử trao đổi, hỗ trợ riêng theo từng học sinh. Dữ liệu này
            chỉ hiển thị trong Trang quản trị của giáo viên chủ nhiệm.
          </p>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block text-[15px] font-semibold text-[#17324d]">
              Chọn nhanh học sinh từ dữ liệu lớp
              <select
                value={selectedStudentName}
                onChange={(e) => {
                  setSelectedStudentName(e.target.value);
                  setCustomStudentName('');
                }}
                className="mt-1.5 block w-full rounded-xl border border-[#c9d9e7] bg-white px-4 py-2.5 text-[16px] text-[#17324d]"
              >
                <option value="">-- Chọn học sinh --</option>
                {studentDirectory.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-[15px] font-semibold text-[#17324d]">
              Hoặc nhập tên / mã học sinh
              <input
                value={customStudentName}
                onChange={(e) => setCustomStudentName(e.target.value)}
                maxLength={80}
                placeholder="Ví dụ: Nguyễn Văn A / hs001"
                className="mt-1.5 block w-full rounded-xl border border-[#c9d9e7] bg-white px-4 py-2.5 text-[16px] text-[#17324d]"
              />
            </label>
          </div>

          {activeStudentProfile && (
            <div className="mt-4 space-y-4 rounded-xl border border-[#d7e7f5] bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e6f0f8] pb-3">
                <b className="text-[18px] text-[#073b78]">
                  Hồ sơ: {activeStudentProfile}
                </b>
                <div className="flex flex-wrap gap-2 text-[14px]">
                  <span className="rounded-lg bg-[#eef7ff] px-2.5 py-1 font-semibold text-[#073b78]">
                    Chia sẻ/Hỏi đáp: {activeStudentStats.recordsCount}
                  </span>
                  {activeStudentStats.urgentCount > 0 && (
                    <span className="rounded-lg bg-[#fee2e2] px-2.5 py-1 font-bold text-[#991b1b]">
                      Khẩn cấp: {activeStudentStats.urgentCount}
                    </span>
                  )}
                  <span className="rounded-lg bg-[#eef9f4] px-2.5 py-1 font-semibold text-[#0d5f3d]">
                    Check-in: {activeStudentStats.checkinsCount}
                  </span>
                  <span className="rounded-lg bg-[#fff1f6] px-2.5 py-1 font-semibold text-[#9d174d]">
                    Lời khen: {activeStudentStats.kudosCount}
                  </span>
                </div>
              </div>

              <form onSubmit={handleSubmitStudentNote} className="space-y-2.5">
                <label className="block text-[15px] font-semibold text-[#17324d]">
                  Ghi chú của GVCN cho {activeStudentProfile}
                  <textarea
                    value={newStudentNote}
                    onChange={(e) => setNewStudentNote(e.target.value)}
                    maxLength={2000}
                    rows={3}
                    placeholder="Ghi lại nội dung đã trao đổi với học sinh, phụ huynh, hướng hỗ trợ tiếp theo..."
                    className="mt-1.5 block w-full rounded-xl border border-[#c9d9e7] bg-white px-3.5 py-2.5 text-[15px] text-[#17324d]"
                  />
                </label>
                <button
                  type="submit"
                  disabled={studentNoteBusy}
                  className="min-h-[42px] cursor-pointer rounded-xl bg-[#0877d9] px-4 py-2 text-[15px] font-semibold text-white transition hover:bg-[#0663b8] disabled:opacity-60"
                >
                  {studentNoteBusy
                    ? 'Đang lưu ghi chú...'
                    : '💾 Lưu ghi chú vào hồ sơ học sinh'}
                </button>
              </form>

              <div>
                <div className="mb-2 text-[15px] font-bold text-[#073b78]">
                  Lịch sử hỗ trợ &amp; trao đổi (
                  {activeStudentStats.notes.length})
                </div>
                {activeStudentStats.notes.length ? (
                  <div className="space-y-2.5">
                    {activeStudentStats.notes.map((n) => (
                      <div
                        key={n.id}
                        className="rounded-xl border border-[#d7e7f5] bg-[#f8fcff] p-3 text-[15px]"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] text-[#556b82]">
                          <b>{n.author}</b>
                          <span>{n.time}</span>
                        </div>
                        <p className="mt-1 mb-0 whitespace-pre-wrap text-[#17324d]">
                          {n.note}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="m-0 text-[15px] text-[#556b82]">
                    Chưa có ghi chú riêng nào cho học sinh này.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Student Questions & Shares Stats + Table */}
        <div ref={recordsSectionRef} className="pt-1">
          <h4 className="m-0 mb-3 text-xl font-bold text-[#073b78]">
            💬 Danh sách Chia sẻ &amp; Hỏi đáp từ học sinh
          </h4>
          <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
            <div className="rounded-xl border border-[#d7e7f5] bg-[#f2f8ff] p-4">
              <b className="block text-2xl text-[#073b78] tabular-nums">
                {records.length}
              </b>
              <span className="text-[15px] text-[#4f657a]">Tổng nội dung</span>
            </div>
            <div className="rounded-xl border border-[#fecaca] bg-[#fef2f2] p-4">
              <b className="block text-2xl text-[#b91c1c] tabular-nums">
                {urgentTotalCount}
              </b>
              <span className="text-[15px] text-[#991b1b]">🚨 Khẩn cấp</span>
            </div>
            <div className="rounded-xl border border-[#d7e7f5] bg-[#f2f8ff] p-4">
              <b className="block text-2xl text-[#073b78] tabular-nums">
                {sharesCount}
              </b>
              <span className="text-[15px] text-[#4f657a]">Chia sẻ</span>
            </div>
            <div className="rounded-xl border border-[#d7e7f5] bg-[#f2f8ff] p-4">
              <b className="block text-2xl text-[#073b78] tabular-nums">
                {qsCount}
              </b>
              <span className="text-[15px] text-[#4f657a]">Câu hỏi</span>
            </div>
            <div className="rounded-xl border border-[#d7e7f5] bg-[#f2f8ff] p-4">
              <b className="block text-2xl text-[#073b78] tabular-nums">
                {pendingCount}
              </b>
              <span className="text-[15px] text-[#4f657a]">Chưa xử lý</span>
            </div>
          </div>

          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleExportCsv}
                className="min-h-[44px] cursor-pointer rounded-xl bg-[#0877d9] px-5 py-2.5 text-[16px] font-semibold text-white transition hover:bg-[#0663b8]"
              >
                ⬇ Xuất CSV mở bằng Google Sheets
              </button>
              <button
                type="button"
                onClick={onRefresh}
                className="min-h-[44px] cursor-pointer rounded-xl border border-[#d7e7f5] bg-[#e8f3fc] px-5 py-2.5 text-[16px] font-semibold text-[#073b78] transition hover:bg-[#dcecfb]"
              >
                Làm mới
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {(
                [
                  ['all', 'Tất cả'],
                  ['urgent', `🚨 Khẩn cấp (${urgentTotalCount})`],
                  ['pending', 'Chưa xử lý'],
                  ['Chia sẻ', 'Chia sẻ'],
                  ['Hỏi đáp', 'Câu hỏi'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setRecordFilter(key)}
                  className={`min-h-[40px] cursor-pointer rounded-xl border px-3.5 py-1.5 text-[14px] font-semibold transition ${
                    recordFilter === key
                      ? key === 'urgent'
                        ? 'border-[#dc2626] bg-[#dc2626] text-white'
                        : 'border-[#0877d9] bg-[#0877d9] text-white'
                      : key === 'urgent' && urgentPendingCount > 0
                      ? 'border-[#fca5a5] bg-[#fef2f2] text-[#b91c1c] hover:bg-[#fee2e2]'
                      : 'border-[#d7e7f5] bg-white text-[#073b78] hover:bg-[#e8f3fc]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse text-left text-[15px] tabular-nums">
              <thead>
                <tr className="bg-[#f1f7fc]">
                  <th className="border-b border-[#d7e7f5] p-3 font-bold">
                    Thời gian
                  </th>
                  <th className="border-b border-[#d7e7f5] p-3 font-bold">
                    Người gửi
                  </th>
                  <th className="border-b border-[#d7e7f5] p-3 font-bold">
                    Loại
                  </th>
                  <th className="border-b border-[#d7e7f5] p-3 font-bold">
                    Nội dung &amp; Ghi chú của GVCN
                  </th>
                  <th className="border-b border-[#d7e7f5] p-3 font-bold">
                    Trạng thái
                  </th>
                  <th className="border-b border-[#d7e7f5] p-3 font-bold">
                    Google Sheets
                  </th>
                  <th className="border-b border-[#d7e7f5] p-3" />
                </tr>
              </thead>
              <tbody>
                {sortedAndFilteredRecords.length ? (
                  sortedAndFilteredRecords.map((x) => (
                    <tr
                      key={x.id}
                      className={`align-top ${
                        x.urgent ? 'bg-[#fff5f5]' : ''
                      }`}
                    >
                      <td className="border-b border-[#d7e7f5] p-3 whitespace-nowrap">
                        <div>{x.time}</div>
                        <div className="text-[13px] text-[#556b82]">
                          Lớp {x.cls}
                        </div>
                      </td>
                      <td className="border-b border-[#d7e7f5] p-3">
                        <div className="font-semibold text-[#073b78]">
                          {x.student}
                        </div>
                        {x.owner && x.owner !== x.student && (
                          <div className="text-[13px] text-[#556b82]">
                            TK: {x.owner}
                          </div>
                        )}
                      </td>
                      <td className="border-b border-[#d7e7f5] p-3 whitespace-nowrap">
                        <div>{x.type}</div>
                        {x.urgent && (
                          <span className="mt-1 inline-block rounded-lg bg-[#dc2626] px-2.5 py-0.5 text-[12px] font-bold text-white">
                            🚨 Khẩn cấp
                          </span>
                        )}
                      </td>
                      <td className="border-b border-[#d7e7f5] p-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <b className="text-[#073b78]">{x.title}</b>
                          {x.urgent &&
                            x.urgentKeywords &&
                            x.urgentKeywords.length > 0 && (
                              <span className="text-[13px] font-semibold text-[#b91c1c]">
                                (Từ khóa: {x.urgentKeywords.join(', ')})
                              </span>
                            )}
                        </div>
                        <div className="mt-1 whitespace-pre-wrap text-[#17324d]">
                          {x.content}
                        </div>

                        {/* GVCN Private Note per record */}
                        <div className="mt-3 rounded-xl border border-[#d7e7f5] bg-white p-3">
                          <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-[13px] font-bold text-[#073b78]">
                            <span>📝 Ghi chú của GVCN (chỉ giáo viên xem)</span>
                            {x.teacherNoteTime && (
                              <span className="font-normal text-[#556b82]">
                                Đã lưu: {x.teacherNoteTime}
                              </span>
                            )}
                          </div>
                          <div className="flex flex-col gap-2 sm:flex-row">
                            <textarea
                              value={recordNoteDrafts[x.id] ?? ''}
                              onChange={(e) =>
                                setRecordNoteDrafts((prev) => ({
                                  ...prev,
                                  [x.id]: e.target.value,
                                }))
                              }
                              maxLength={2000}
                              rows={2}
                              placeholder="Nhập ghi chú xử lý, trao đổi với học sinh/phụ huynh..."
                              className="w-full flex-1 rounded-lg border border-[#c9d9e7] px-3 py-2 text-[14px] text-[#17324d]"
                            />
                            <button
                              type="button"
                              disabled={savingRecordNoteId === x.id}
                              onClick={() => handleSaveNoteForRecord(x.id)}
                              className="min-h-[40px] shrink-0 cursor-pointer self-end rounded-lg bg-[#0877d9] px-3.5 py-2 text-[14px] font-semibold text-white hover:bg-[#0663b8] disabled:opacity-60"
                            >
                              {savingRecordNoteId === x.id
                                ? 'Đang lưu...'
                                : 'Lưu ghi chú'}
                            </button>
                          </div>
                        </div>
                      </td>
                      <td className="border-b border-[#d7e7f5] p-3 whitespace-nowrap">
                        <span
                          className={`font-semibold ${
                            x.status === 'Đã phản hồi'
                              ? 'text-[#167343]'
                              : 'text-[#805500]'
                          }`}
                        >
                          {x.status}
                        </span>
                      </td>
                      <td className="border-b border-[#d7e7f5] p-3 whitespace-nowrap">
                        {x.sheetSynced ? 'Đã lưu' : 'Chờ đồng bộ'}
                      </td>
                      <td className="border-b border-[#d7e7f5] p-3">
                        <button
                          type="button"
                          disabled={x.status === 'Đã phản hồi'}
                          onClick={() => onMarkRecordDone(x.id)}
                          className="min-h-[40px] cursor-pointer whitespace-nowrap rounded-xl border border-[#d7e7f5] bg-[#e8f3fc] px-3.5 py-2 text-[14px] font-semibold text-[#073b78] hover:bg-[#dcecfb] disabled:cursor-default disabled:border-[#ccebdc] disabled:bg-[#eef9f4] disabled:text-[#167343]"
                        >
                          {x.status === 'Đã phản hồi'
                            ? '✓ Đã xử lý'
                            : 'Đã xử lý'}
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={7}
                      className="border-b border-[#d7e7f5] p-4 text-center text-[#556b82]"
                    >
                      Chưa có dữ liệu phù hợp.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
