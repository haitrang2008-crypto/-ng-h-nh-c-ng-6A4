import React, { useEffect, useState } from 'react';
import { KudosItem, Session } from '../types';

interface KudosPageProps {
  session: Session | null;
  kudos: KudosItem[];
  onAddKudos: (item: Omit<KudosItem, 'id'>) => Promise<void>;
  onRequireLogin: () => void;
  onNotify: (type: 'success' | 'error' | 'info', message: string) => void;
}

export const KudosPage: React.FC<KudosPageProps> = ({
  session,
  kudos,
  onAddKudos,
  onRequireLogin,
  onNotify,
}) => {
  const [toName, setToName] = useState('');
  const [fromName, setFromName] = useState('');
  const [message, setMessage] = useState('');
  const [anonymous, setAnonymous] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (session?.user) {
      setFromName(session.user);
    }
  }, [session]);

  const approvedKudos = kudos.filter((k) => k.status === 'Đã duyệt');
  const myKudos = session
    ? kudos.filter((k) => k.owner === session.user)
    : [];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) {
      onNotify('info', 'Em hãy đăng nhập để gửi lời khen cho bạn nhé.');
      onRequireLogin();
      return;
    }
    if (!toName.trim() || !message.trim()) {
      onNotify('error', 'Em hãy nhập tên bạn được khen và lời nhắn tích cực.');
      return;
    }
    setSubmitting(true);
    try {
      const isAdmin = session.role === 'admin';
      const senderLabel = anonymous
        ? 'Một người bạn lớp 6A4'
        : fromName.trim() || session.user;
      await onAddKudos({
        toName: toName.trim(),
        fromName: senderLabel,
        owner: session.user,
        message: message.trim(),
        time: new Date().toLocaleString('vi-VN'),
        status: isAdmin ? 'Đã duyệt' : 'Chờ duyệt',
        reason: '',
      });
      setToName('');
      setMessage('');
      setAnonymous(false);
      onNotify(
        'success',
        isAdmin
          ? 'Đã đăng lời khen lên Bảng lời khen lớp 6A4 (+1 hoa cho Cây 6A4)!'
          : 'Đã gửi lời khen! Giáo viên sẽ duyệt trước khi hiển thị công khai và nở hoa trên Cây lớp 6A4.'
      );
    } catch {
      onNotify('error', 'Không thể gửi lời khen lúc này. Vui lòng thử lại.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Send Kudos Form */}
      <div className="rounded-2xl border border-[#f5d0de] bg-gradient-to-br from-[#fff8fb] via-white to-[#f6fbff] p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="m-0 text-2xl font-bold text-[#073b78]">
            🌸 Góc lời khen bạn bè lớp 6A4
          </h3>
          <span className="rounded-xl border border-[#f5d0de] bg-[#fff1f6] px-3 py-1.5 text-[14px] font-semibold text-[#9d174d]">
            🌸 +1 hoa khi được duyệt
          </span>
        </div>
        <p className="mt-2 mb-4 text-[17px] leading-relaxed text-[#17324d]">
          Gửi một lời khen, lời cảm ơn hoặc động viên chân thành đến bạn cùng lớp
          6A4. Giáo viên sẽ xem duyệt để đảm bảo nội dung tích cực trước khi
          hiển thị công khai.
        </p>

        <form onSubmit={handleSubmit} className="grid gap-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block text-[16px] font-semibold text-[#17324d]">
              Gửi tặng bạn
              <input
                value={toName}
                onChange={(e) => setToName(e.target.value)}
                required
                maxLength={80}
                placeholder="Ví dụ: Bạn Minh Anh / Tổ 2"
                className="mt-2 block w-full rounded-xl border border-[#c9d9e7] bg-white px-4 py-3 text-[16px] text-[#17324d]"
              />
            </label>

            <label className="block text-[16px] font-semibold text-[#17324d]">
              Người gửi
              <input
                value={fromName}
                onChange={(e) => setFromName(e.target.value)}
                disabled={anonymous}
                maxLength={80}
                placeholder="Tên hoặc tài khoản của em"
                className="mt-2 block w-full rounded-xl border border-[#c9d9e7] bg-white px-4 py-3 text-[16px] text-[#17324d] disabled:bg-[#f3f6f9]"
              />
            </label>
          </div>

          <label className="block text-[16px] font-semibold text-[#17324d]">
            Lời khen / Lời cảm ơn
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
              maxLength={600}
              rows={4}
              placeholder="Ví dụ: Cảm ơn bạn đã giảng bài Toán giúp mình và luôn vui vẻ với cả tổ!"
              className="mt-2 block w-full rounded-xl border border-[#c9d9e7] bg-white px-4 py-3 text-[16px] text-[#17324d]"
            />
          </label>

          <label className="flex cursor-pointer items-center gap-3 text-[16px] font-normal text-[#17324d]">
            <input
              type="checkbox"
              checked={anonymous}
              onChange={(e) => setAnonymous(e.target.checked)}
              className="h-5 w-5 shrink-0"
            />
            <span>Gửi dưới tên "Một người bạn lớp 6A4"</span>
          </label>

          <div>
            <button
              type="submit"
              disabled={submitting}
              className="min-h-[46px] cursor-pointer rounded-xl bg-[#0877d9] px-5 py-3 text-[16px] font-semibold text-white transition hover:bg-[#0663b8] disabled:opacity-60"
            >
              {submitting ? 'Đang gửi lời khen...' : '🌸 Gửi lời khen bạn'}
            </button>
          </div>
        </form>
      </div>

      {/* Public Approved Kudos Board */}
      <div className="rounded-2xl border border-[#d7e7f5] bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h3 className="m-0 text-2xl font-bold text-[#073b78]">
            💐 Bảng lời khen lớp 6A4 ({approvedKudos.length})
          </h3>
        </div>
        {approvedKudos.length ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {approvedKudos.map((item) => (
              <article
                key={item.id}
                className="rounded-2xl border border-[#f5d0de] bg-gradient-to-br from-[#fff9fc] to-white p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[17px] font-bold text-[#9d174d]">
                    🌸 Gửi bạn: {item.toName}
                  </span>
                  <span className="text-[13px] text-[#556b82]">
                    {item.time}
                  </span>
                </div>
                <p className="mt-2.5 mb-3 whitespace-pre-wrap text-[17px] leading-relaxed text-[#17324d]">
                  “{item.message}”
                </p>
                <div className="text-[14px] font-semibold text-[#4f657a]">
                  — Từ: {item.fromName}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="m-0 text-[17px] text-[#4f657a]">
            Chưa có lời khen nào được duyệt. Em hãy là người đầu tiên gửi lời
            khen tích cực cho bạn nhé!
          </p>
        )}
      </div>

      {/* My Submitted Kudos */}
      {session && (
        <div className="rounded-2xl border border-[#d7e7f5] bg-white p-6 shadow-sm">
          <h3 className="m-0 mb-4 text-xl font-bold text-[#073b78]">
            📋 Lời khen em đã gửi
          </h3>
          {myKudos.length ? (
            <div className="space-y-3">
              {myKudos.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-[#d7e7f5] p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <b className="text-[17px] text-[#073b78]">
                      Gửi bạn: {item.toName}
                    </b>
                    <span
                      className={`text-[14px] font-bold ${
                        item.status === 'Đã duyệt'
                          ? 'text-[#0d5f3d]'
                          : item.status === 'Không duyệt'
                          ? 'text-[#a12626]'
                          : 'text-[#805500]'
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                  <p className="mt-2 mb-1 whitespace-pre-wrap text-[16px] text-[#17324d]">
                    {item.message}
                  </p>
                  <div className="text-[13px] text-[#556b82]">{item.time}</div>
                  {item.reason && (
                    <div className="mt-2 text-[14px] font-semibold text-[#8a1f1f]">
                      Ghi chú từ giáo viên: {item.reason}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="m-0 text-[16px] text-[#4f657a]">
              Em chưa gửi lời khen nào bằng tài khoản này.
            </p>
          )}
        </div>
      )}
    </div>
  );
};
