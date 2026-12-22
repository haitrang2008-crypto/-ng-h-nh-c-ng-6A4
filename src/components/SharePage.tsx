import React, { useEffect, useState } from 'react';
import { RecordItem, Session } from '../types';
import { detectUrgentAlert } from '../utils/urgent';

interface SharePageProps {
  session: Session | null;
  records: RecordItem[];
  isGoogleConnected: boolean;
  onSubmitRecord: (record: Omit<RecordItem, 'id' | 'time' | 'status'>) => void;
  onRequireLogin: () => void;
  onNotify: (type: 'success' | 'error' | 'info', message: string) => void;
}

export const SharePage: React.FC<SharePageProps> = ({
  session,
  records,
  isGoogleConnected,
  onSubmitRecord,
  onRequireLogin,
  onNotify,
}) => {
  const [cls, setCls] = useState('6A4');
  const [student, setStudent] = useState('');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [anon, setAnon] = useState(false);
  const [consent, setConsent] = useState(false);
  const [urgentReminder, setUrgentReminder] = useState(false);

  useEffect(() => {
    if (session?.user) {
      setStudent(session.user);
    }
  }, [session]);

  const myShares = session
    ? records.filter((x) => (x.owner || x.student) === session.user)
    : [];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) {
      onNotify('info', 'Em hãy đăng nhập trước.');
      onRequireLogin();
      return;
    }
    if (!title.trim() || !content.trim()) {
      onNotify('error', 'Em hãy nhập đầy đủ tiêu đề và nội dung chia sẻ.');
      return;
    }
    const urgentCheck = detectUrgentAlert(`${title.trim()} ${content.trim()}`);
    setUrgentReminder(urgentCheck.isUrgent);
    onSubmitRecord({
      cls,
      student: anon ? 'Ẩn danh' : student.trim() || session.user,
      owner: session.user,
      type: 'Chia sẻ',
      title: title.trim(),
      content: content.trim(),
      urgent: urgentCheck.isUrgent,
      urgentKeywords: urgentCheck.matchedKeywords,
    });
    setTitle('');
    setContent('');
    setAnon(false);
    setConsent(false);
    setStudent(session.user);
  };

  const handleReset = () => {
    setTitle('');
    setContent('');
    setAnon(false);
    setConsent(false);
    setStudent(session?.user || '');
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-[#d7e7f5] bg-white p-6 shadow-sm">
        <h3 className="m-0 mb-4 text-2xl font-bold text-[#073b78]">
          💬 Em cần chia sẻ – nội dung riêng tư
        </h3>
        <div className="mb-5 rounded-xl border border-[#d4eafa] bg-[#eff8ff] p-4 text-[16px] leading-relaxed text-[#17324d]">
          Nội dung không hiển thị công khai.{' '}
          {isGoogleConnected
            ? 'Khi gửi, chia sẻ của em sẽ được lưu và đồng bộ vào Google Sheets của giáo viên.'
            : 'Nội dung được lưu an toàn và sẵn sàng đồng bộ lên Google Sheets khi giáo viên kết nối Google Drive.'}
        </div>

        {urgentReminder && (
          <div
            role="alert"
            className="mb-5 rounded-xl border-2 border-[#ef4444] bg-[#fef2f2] p-4 text-[16px] leading-relaxed text-[#7f1d1d]"
          >
            <b>⚠️ Lưu ý an toàn ưu tiên:</b> Chia sẻ của em đã được đánh dấu{' '}
            <b>Khẩn cấp</b> để giáo viên chủ nhiệm xem sớm nhất. Nếu em đang bị
            đe dọa, bị đánh hoặc không an toàn ngay lúc này, hãy tìm gặp ngay
            thầy cô, cha mẹ hoặc người lớn đáng tin cậy gần em nhất nhé!
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid gap-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block text-[16px] font-semibold text-[#17324d]">
              Tên lớp
              <select
                value={cls}
                onChange={(e) => setCls(e.target.value)}
                className="mt-2 block w-full rounded-xl border border-[#c9d9e7] bg-white px-4 py-3 text-[16px] text-[#17324d]"
              >
                <option value="6A4">6A4</option>
              </select>
            </label>

            <label className="block text-[16px] font-semibold text-[#17324d]">
              Họ tên hoặc mã học sinh
              <input
                value={student}
                onChange={(e) => setStudent(e.target.value)}
                required
                maxLength={60}
                placeholder="Ví dụ: Nguyễn A / HS001"
                className="mt-2 block w-full rounded-xl border border-[#c9d9e7] px-4 py-3 text-[16px] text-[#17324d]"
              />
            </label>
          </div>

          <label className="block text-[16px] font-semibold text-[#17324d]">
            Tiêu đề
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              maxLength={120}
              placeholder="Ví dụ: Em đang có chuyện buồn..."
              className="mt-2 block w-full rounded-xl border border-[#c9d9e7] px-4 py-3 text-[16px] text-[#17324d]"
            />
          </label>

          <label className="block text-[16px] font-semibold text-[#17324d]">
            Nội dung chia sẻ
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
              maxLength={3000}
              rows={5}
              placeholder="Viết điều em đang suy nghĩ, cảm thấy hoặc muốn được hỗ trợ..."
              className="mt-2 block w-full rounded-xl border border-[#c9d9e7] px-4 py-3 text-[16px] text-[#17324d]"
            />
          </label>

          <label className="flex cursor-pointer items-center gap-3 text-[16px] font-normal text-[#17324d]">
            <input
              type="checkbox"
              checked={anon}
              onChange={(e) => setAnon(e.target.checked)}
              className="h-5 w-5 shrink-0"
            />
            <span>Gửi ẩn danh</span>
          </label>

          <label className="flex cursor-pointer items-start gap-3 text-[16px] font-normal text-[#17324d]">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              required
              className="mt-1.5 h-5 w-5 shrink-0"
            />
            <span>
              Em đồng ý để giáo viên phụ trách xem nhằm hỗ trợ khi cần.
            </span>
          </label>

          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="submit"
              className="min-h-[46px] cursor-pointer rounded-xl bg-[#0877d9] px-5 py-3 text-[16px] font-semibold text-white transition hover:bg-[#0663b8]"
            >
              📨 Gửi chia sẻ
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="min-h-[46px] cursor-pointer rounded-xl border border-[#d7e7f5] bg-[#e8f3fc] px-5 py-3 text-[16px] font-semibold text-[#073b78] transition hover:bg-[#dcecfb]"
            >
              Xóa nội dung
            </button>
          </div>
        </form>
      </div>

      <div className="rounded-2xl border border-[#d7e7f5] bg-white p-6 shadow-sm">
        <h3 className="m-0 mb-4 text-2xl font-bold text-[#073b78]">
          Những chia sẻ của em
        </h3>
        {!session ? (
          <p className="m-0 text-[17px] text-[#4f657a]">
            Đăng nhập và gửi chia sẻ để xem nội dung của em.
          </p>
        ) : myShares.length ? (
          <div className="space-y-4">
            {myShares.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-[#d7e7f5] p-4"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <b className="text-[18px] text-[#073b78]">{item.title}</b>
                  <span className="text-[15px] font-semibold text-[#075da8]">
                    {item.status}
                  </span>
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-[15px] text-[#556b82]">
                  <span>{item.time}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {item.sheetSynced
                      ? 'Đã lưu vào Google Sheets'
                      : 'Đang chờ đồng bộ Google Sheets'}
                  </span>
                </div>
                <p className="mt-2.5 mb-0 whitespace-pre-wrap text-[17px] leading-relaxed text-[#17324d]">
                  {item.content}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="m-0 text-[17px] text-[#4f657a]">
            Chưa có nội dung nào được gửi bằng tài khoản này.
          </p>
        )}
      </div>
    </div>
  );
};
