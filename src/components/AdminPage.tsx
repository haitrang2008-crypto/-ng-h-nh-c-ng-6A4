import React, { useState } from 'react';
import { ADMIN_EMAIL } from '../data/content';
import { TARGET_DRIVE_FOLDER_URL } from '../services/googleWorkspace';
import {
  ActivityPost,
  LibraryResource,
  RecordItem,
  SheetConfig,
  SurveyResponse,
} from '../types';
import { exportRecordsCsv, exportSurveyCsv } from '../utils/csv';
import { GoogleSignInButton } from './GoogleSignInButton';
import { SurveyStatsView } from './SurveyStatsView';

interface AdminPageProps {
  records: RecordItem[];
  posts: ActivityPost[];
  resources: LibraryResource[];
  surveys: SurveyResponse[];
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
  onApprovePost: (id: string) => void;
  onRejectPost: (id: string) => void;
  onApproveResource: (id: string) => void;
  onRejectResource: (id: string) => void;
  onMarkRecordDone: (id: string) => void;
  onRefresh: () => void;
  onNotify: (type: 'success' | 'error' | 'info', message: string) => void;
}

export const AdminPage: React.FC<AdminPageProps> = ({
  records,
  posts,
  resources,
  surveys,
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
  onApprovePost,
  onRejectPost,
  onApproveResource,
  onRejectResource,
  onMarkRecordDone,
  onRefresh,
  onNotify,
}) => {
  const [pendingBannerData, setPendingBannerData] = useState('');
  const [bannerBusy, setBannerBusy] = useState(false);
  const [bannerInputKey, setBannerInputKey] = useState(0);
  const [sheetInput, setSheetInput] = useState('');
  const [showApproved, setShowApproved] = useState(false);
  const [recordFilter, setRecordFilter] = useState<
    'all' | 'pending' | 'Chia sẻ' | 'Hỏi đáp'
  >('all');

  const pendingPosts = posts.filter((x) => x.status === 'Chờ duyệt');
  const approvedPosts = posts.filter((x) => x.status === 'Đã duyệt');
  const pendingResources = resources.filter((x) => x.status === 'Chờ duyệt');
  const approvedResources = resources.filter((x) => x.status === 'Đã duyệt');
  const unsyncedCount = records.filter((x) => !x.sheetSynced).length;

  const sharesCount = records.filter((x) => x.type === 'Chia sẻ').length;
  const qsCount = records.filter((x) => x.type === 'Hỏi đáp').length;
  const pendingCount = records.filter((x) => x.status === 'Chưa xử lý').length;

  const filteredRecords = records.filter((r) => {
    if (recordFilter === 'pending') return r.status === 'Chưa xử lý';
    if (recordFilter === 'Chia sẻ') return r.type === 'Chia sẻ';
    if (recordFilter === 'Hỏi đáp') return r.type === 'Hỏi đáp';
    return true;
  });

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
    exportRecordsCsv(records);
  };

  const handleExportSurveyCsv = () => {
    if (!surveys.length) {
      onNotify('info', 'Chưa có dữ liệu khảo sát để xuất.');
      return;
    }
    exportSurveyCsv(surveys);
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-[#d7e7f5] bg-white p-6 shadow-sm">
        <h3 className="m-0 mb-4 text-2xl font-bold text-[#073b78]">
          ⚙️ Trang quản trị
        </h3>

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
            Khuyến nghị ảnh ngang độ phân giải cao (tỷ lệ 16:5 hoặc 16:9), dung lượng tối đa 3 MB.
          </p>
        </div>

        {/* Pending Activity Posts */}
        <div className="mb-5 rounded-2xl border border-[#d7e7f5] bg-[#f8fcff] p-5">
          <h4 className="m-0 mb-2 text-xl font-bold text-[#073b78]">
            📨 Bài đăng học sinh chờ duyệt
          </h4>
          <p className="mb-4 text-[16px] text-[#4f657a]">
            Chỉ bài được giáo viên duyệt mới xuất hiện tại mục Hoạt động lớp
            6A4.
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
                  <p className="m-0 whitespace-pre-wrap text-[17px] leading-relaxed text-[#17324d]">
                    {x.body}
                  </p>
                  {x.mediaData && x.mediaKind === 'image' && (
                    <img
                      src={x.mediaData}
                      alt={x.title}
                      className="mx-auto mt-3 block max-h-[360px] max-w-full rounded-xl"
                    />
                  )}
                  {x.mediaData && x.mediaKind === 'video' && (
                    <video
                      controls
                      preload="metadata"
                      src={x.mediaData}
                      className="mx-auto mt-3 block max-h-[360px] max-w-full rounded-xl"
                    />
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
                      <video
                        controls
                        preload="metadata"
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

        {/* Approved Posts & Resources Management */}
        {(approvedPosts.length > 0 || approvedResources.length > 0) && (
          <div className="mb-5 rounded-2xl border border-[#d7e7f5] bg-[#f8fcff] p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h4 className="m-0 text-xl font-bold text-[#073b78]">
                ✅ Nội dung đang hiển thị công khai ({approvedPosts.length + approvedResources.length})
              </h4>
              <button
                type="button"
                onClick={() => setShowApproved((v) => !v)}
                className="min-h-[44px] cursor-pointer rounded-xl border border-[#d7e7f5] bg-white px-4 py-2 text-[15px] font-semibold text-[#073b78] hover:bg-[#e8f3fc]"
              >
                {showApproved ? 'Thu gọn danh sách' : 'Xem & quản lý bài đã duyệt'}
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
                        Thư viện ({r.kind === 'video' ? 'Video' : 'Infographic'}) ·{' '}
                        {r.author} · {r.time}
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

        {/* Student Questions & Shares Stats + Table */}
        <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-[#d7e7f5] bg-[#f2f8ff] p-4">
            <b className="block text-2xl text-[#073b78] tabular-nums">
              {records.length}
            </b>
            <span className="text-[15px] text-[#4f657a]">Tổng nội dung</span>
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
                    ? 'border-[#0877d9] bg-[#0877d9] text-white'
                    : 'border-[#d7e7f5] bg-white text-[#073b78] hover:bg-[#e8f3fc]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-[15px] tabular-nums">
            <thead>
              <tr className="bg-[#f1f7fc]">
                <th className="border-b border-[#d7e7f5] p-3 font-bold">
                  Thời gian
                </th>
                <th className="border-b border-[#d7e7f5] p-3 font-bold">Lớp</th>
                <th className="border-b border-[#d7e7f5] p-3 font-bold">
                  Người gửi
                </th>
                <th className="border-b border-[#d7e7f5] p-3 font-bold">
                  Loại
                </th>
                <th className="border-b border-[#d7e7f5] p-3 font-bold">
                  Nội dung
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
              {filteredRecords.length ? (
                filteredRecords.map((x) => (
                  <tr key={x.id} className="align-top">
                    <td className="border-b border-[#d7e7f5] p-3">{x.time}</td>
                    <td className="border-b border-[#d7e7f5] p-3">{x.cls}</td>
                    <td className="border-b border-[#d7e7f5] p-3">
                      {x.student}
                    </td>
                    <td className="border-b border-[#d7e7f5] p-3">{x.type}</td>
                    <td className="border-b border-[#d7e7f5] p-3">
                      <b>{x.title}</b>
                      <div className="mt-1 whitespace-pre-wrap">
                        {x.content}
                      </div>
                    </td>
                    <td className="border-b border-[#d7e7f5] p-3">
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
                    <td className="border-b border-[#d7e7f5] p-3">
                      {x.sheetSynced ? 'Đã lưu' : 'Chờ đồng bộ'}
                    </td>
                    <td className="border-b border-[#d7e7f5] p-3">
                      <button
                        type="button"
                        disabled={x.status === 'Đã phản hồi'}
                        onClick={() => onMarkRecordDone(x.id)}
                        className="min-h-[40px] cursor-pointer whitespace-nowrap rounded-xl border border-[#d7e7f5] bg-[#e8f3fc] px-3.5 py-2 text-[14px] font-semibold text-[#073b78] hover:bg-[#dcecfb] disabled:cursor-default disabled:border-[#ccebdc] disabled:bg-[#eef9f4] disabled:text-[#167343]"
                      >
                        {x.status === 'Đã phản hồi' ? '✓ Đã xử lý' : 'Đã xử lý'}
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={8}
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
  );
};
