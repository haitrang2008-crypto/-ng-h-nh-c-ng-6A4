import React, { useState } from 'react';
import { ActivityPost, Session } from '../types';

interface ActivitiesPageProps {
  session: Session | null;
  posts: ActivityPost[];
  onAddPost: (post: Omit<ActivityPost, 'id'>) => Promise<void>;
  onRequireLogin: () => void;
  onNotify: (type: 'success' | 'error' | 'info', message: string) => void;
}

function readFileAsDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export const ActivitiesPage: React.FC<ActivitiesPageProps> = ({
  session,
  posts,
  onAddPost,
  onRequireLogin,
  onNotify,
}) => {
  const [formOpen, setFormOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [fileInputKey, setFileInputKey] = useState(0);

  const approvedPosts = posts.filter((p) => p.status === 'Đã duyệt');
  const myPosts =
    session?.role === 'student'
      ? posts.filter((p) => p.owner === session.user)
      : [];

  const handleOpenForm = () => {
    if (!session || session.role !== 'student') {
      onNotify('info', 'Em hãy đăng nhập bằng tài khoản học sinh để đăng bài.');
      onRequireLogin();
      return;
    }
    setFormOpen(true);
  };

  const handleCancel = () => {
    setFormOpen(false);
    setTitle('');
    setBody('');
    setImageFile(null);
    setVideoFile(null);
    setConfirmed(false);
    setFileInputKey((k) => k + 1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session || session.role !== 'student') {
      onNotify('error', 'Chỉ tài khoản học sinh mới gửi bài đăng.');
      return;
    }
    if (imageFile && videoFile) {
      onNotify(
        'error',
        'Trong bản thử nghiệm, mỗi bài chỉ tải một ảnh hoặc một video.'
      );
      return;
    }
    const file = imageFile || videoFile;
    const kind: '' | 'image' | 'video' = imageFile
      ? 'image'
      : videoFile
      ? 'video'
      : '';

    if (file) {
      const isValid =
        kind === 'image'
          ? /^image\/(jpeg|png|webp)$/.test(file.type)
          : /^video\/(mp4|webm)$/.test(file.type);
      if (!isValid) {
        onNotify('error', 'Định dạng tệp chưa được hỗ trợ.');
        return;
      }
      const maxBytes = kind === 'image' ? 800 * 1024 : 1024 * 1024;
      if (file.size > maxBytes) {
        onNotify(
          'error',
          kind === 'image' ? 'Ảnh vượt quá 800 KB.' : 'Video vượt quá 1 MB.'
        );
        return;
      }
    }

    setSubmitting(true);
    try {
      const mediaData = file ? await readFileAsDataURL(file) : '';
      const newPost: Omit<ActivityPost, 'id'> = {
        title: title.trim(),
        body: body.trim(),
        author: session.user,
        owner: session.user,
        time: new Date().toLocaleString('vi-VN'),
        mediaKind: kind,
        mediaData,
        status: 'Chờ duyệt',
        reason: '',
      };
      await onAddPost(newPost);
      handleCancel();
      onNotify(
        'success',
        'Bài đăng đã được gửi lên hệ thống và đang chờ giáo viên duyệt. Bài chưa hiển thị công khai.'
      );
    } catch {
      onNotify(
        'error',
        'Không lưu được bài đăng lên hệ thống. Hãy thử tệp nhỏ hơn hoặc thử lại sau.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-[#d7e7f5] bg-white p-6 shadow-sm">
        <h3 className="m-0 mb-3 text-2xl font-bold text-[#073b78]">
          🎉 Hoạt động lớp 6A4
        </h3>
        <p className="mb-4 text-[17px] leading-relaxed text-[#17324d]">
          Học sinh có thể đăng bài, gửi ảnh hoặc video về hoạt động của lớp. Bài
          đăng sẽ được giáo viên duyệt trước khi hiển thị công khai.
        </p>
        <div className="mb-5 rounded-xl border border-[#d4eafa] bg-[#eff8ff] p-4 text-[16px] leading-relaxed text-[#17324d]">
          Bài viết và tệp tải lên ở trạng thái chờ duyệt sẽ chỉ hiển thị trong
          tài khoản người gửi và khu vực quản trị. Không đăng thông tin riêng tư,
          hình ảnh nhạy cảm hoặc hình ảnh bạn bè khi chưa được đồng ý.
        </div>
        <button
          type="button"
          onClick={handleOpenForm}
          className="min-h-[46px] cursor-pointer rounded-xl bg-[#0877d9] px-5 py-3 text-[16px] font-semibold text-white transition hover:bg-[#0663b8]"
        >
          ✍️ Đăng bài / Tải ảnh / Tải video
        </button>
      </div>

      {formOpen && (
        <div className="rounded-2xl border border-[#d7e7f5] bg-white p-6 shadow-sm">
          <h3 className="m-0 mb-4 text-2xl font-bold text-[#073b78]">
            📝 Tạo bài đăng mới
          </h3>
          <form onSubmit={handleSubmit} className="grid gap-4">
            <label className="block text-[16px] font-semibold text-[#17324d]">
              Tiêu đề bài đăng
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={120}
                required
                placeholder="Ví dụ: Hoạt động trải nghiệm của lớp 6A4"
                className="mt-2 block w-full rounded-xl border border-[#c9d9e7] px-4 py-3 text-[16px] text-[#17324d]"
              />
            </label>

            <label className="block text-[16px] font-semibold text-[#17324d]">
              Nội dung bài đăng
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                maxLength={2000}
                required
                rows={4}
                placeholder="Chia sẻ nội dung hoạt động..."
                className="mt-2 block w-full rounded-xl border border-[#c9d9e7] px-4 py-3 text-[16px] text-[#17324d]"
              />
            </label>

            <label className="block text-[16px] font-semibold text-[#17324d]">
              Tải ảnh lên (JPG, PNG, WEBP – tối đa 800 KB)
              <input
                key={`img-${fileInputKey}`}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => {
                  const chosen = e.target.files?.[0] || null;
                  setImageFile(chosen);
                  if (chosen) setVideoFile(null);
                }}
                className="mt-2 block w-full rounded-xl border border-[#c9d9e7] px-4 py-3 text-[16px] text-[#17324d]"
              />
            </label>

            <label className="block text-[16px] font-semibold text-[#17324d]">
              Tải video lên (MP4, WEBM – tối đa 1 MB)
              <input
                key={`vid-${fileInputKey}`}
                type="file"
                accept="video/mp4,video/webm"
                onChange={(e) => {
                  const chosen = e.target.files?.[0] || null;
                  setVideoFile(chosen);
                  if (chosen) setImageFile(null);
                }}
                className="mt-2 block w-full rounded-xl border border-[#c9d9e7] px-4 py-3 text-[16px] text-[#17324d]"
              />
            </label>

            <label className="flex cursor-pointer items-start gap-3 text-[16px] font-normal text-[#17324d]">
              <input
                type="checkbox"
                checked={confirmed}
                onChange={(e) => setConfirmed(e.target.checked)}
                required
                className="mt-1.5 h-5 w-5 shrink-0"
              />
              <span>
                Em xác nhận nội dung phù hợp và đã được người xuất hiện trong
                ảnh/video đồng ý đăng tải.
              </span>
            </label>

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={submitting}
                className="min-h-[46px] cursor-pointer rounded-xl bg-[#0877d9] px-5 py-3 text-[16px] font-semibold text-white transition hover:bg-[#0663b8] disabled:opacity-60"
              >
                {submitting ? 'Đang gửi...' : '📨 Gửi giáo viên duyệt'}
              </button>
              <button
                type="button"
                onClick={handleCancel}
                className="min-h-[46px] cursor-pointer rounded-xl border border-[#d7e7f5] bg-[#e8f3fc] px-5 py-3 text-[16px] font-semibold text-[#073b78] transition hover:bg-[#dcecfb]"
              >
                Hủy
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="rounded-2xl border border-[#d7e7f5] bg-white p-6 shadow-sm">
        <h3 className="m-0 mb-4 text-2xl font-bold text-[#073b78]">
          📢 Bài đăng hoạt động lớp 6A4
        </h3>
        {approvedPosts.length ? (
          <div className="space-y-4">
            {approvedPosts.map((post) => (
              <article
                key={post.id}
                className="overflow-hidden rounded-xl border border-[#d7e7f5] bg-white p-5"
              >
                <h4 className="m-0 mb-1.5 text-xl font-bold text-[#073b78]">
                  {post.title}
                </h4>
                <div className="mb-3 flex flex-wrap items-center gap-2 text-[15px] text-[#556b82]">
                  <span>{post.author}</span>
                  <span aria-hidden="true">·</span>
                  <span>{post.time}</span>
                </div>
                <p className="m-0 whitespace-pre-wrap text-[17px] leading-relaxed text-[#17324d]">
                  {post.body}
                </p>
                {post.mediaData && post.mediaKind === 'image' && (
                  <img
                    src={post.mediaData}
                    alt={post.title}
                    className="mx-auto mt-4 block max-h-[420px] max-w-full rounded-xl bg-[#eef4f8]"
                  />
                )}
                {post.mediaData && post.mediaKind === 'video' && (
                  <video
                    controls
                    preload="metadata"
                    src={post.mediaData}
                    className="mx-auto mt-4 block max-h-[420px] max-w-full rounded-xl bg-[#eef4f8]"
                  />
                )}
              </article>
            ))}
          </div>
        ) : (
          <p className="m-0 text-[17px] text-[#4f657a]">
            Chưa có bài đăng được giáo viên duyệt.
          </p>
        )}
      </div>

      <div className="rounded-2xl border border-[#d7e7f5] bg-white p-6 shadow-sm">
        <h3 className="m-0 mb-4 text-2xl font-bold text-[#073b78]">
          📋 Bài đăng của em
        </h3>
        {!session || session.role !== 'student' ? (
          <p className="m-0 text-[17px] text-[#4f657a]">
            Đăng nhập bằng tài khoản học sinh để xem bài đăng của em.
          </p>
        ) : myPosts.length ? (
          <div className="space-y-4">
            {myPosts.map((post) => (
              <article
                key={post.id}
                className="rounded-xl border border-[#d7e7f5] bg-white p-5"
              >
                <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-2">
                  <h4 className="m-0 text-xl font-bold text-[#073b78]">
                    {post.title}
                  </h4>
                  <span
                    className={`text-[15px] font-bold ${
                      post.status === 'Đã duyệt'
                        ? 'text-[#167343]'
                        : post.status === 'Không duyệt'
                        ? 'text-[#a12626]'
                        : 'text-[#805500]'
                    }`}
                  >
                    {post.status}
                  </span>
                </div>
                <div className="mb-2 flex flex-wrap items-center gap-2 text-[15px] text-[#556b82]">
                  <span>{post.time}</span>
                  {post.mediaKind === 'image' && <span>· 📷 Đính kèm ảnh</span>}
                  {post.mediaKind === 'video' && <span>· 🎬 Đính kèm video</span>}
                </div>
                <p className="m-0 whitespace-pre-wrap text-[17px] leading-relaxed text-[#17324d]">
                  {post.body}
                </p>
                {post.mediaData && post.mediaKind === 'image' && (
                  <img
                    src={post.mediaData}
                    alt={post.title}
                    className="mx-auto mt-3 block max-h-[260px] max-w-full rounded-xl bg-[#eef4f8]"
                  />
                )}
                {post.status === 'Không duyệt' && post.reason && (
                  <p className="mt-3 mb-0 text-[16px] text-[#17324d]">
                    <b>Ghi chú của giáo viên:</b> {post.reason}
                  </p>
                )}
              </article>
            ))}
          </div>
        ) : (
          <p className="m-0 text-[17px] text-[#4f657a]">
            Em chưa gửi bài đăng nào.
          </p>
        )}
      </div>
    </div>
  );
};
