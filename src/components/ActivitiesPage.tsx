import React, { useRef, useState } from 'react';
import {
  FEATURED_CLASS_ACTIVITIES,
  isRemovedActivityPost,
} from '../data/classActivities';
import { ActivityPost, RichPostBlock, Session } from '../types';
import {
  blocksHaveContent,
  compressRichBlocks,
  extractPlainTextFromBlocks,
  hasRichFeatures,
  serializeRichPostPayload,
} from '../utils/richPost';
import { normalizeExternalVideoUrl } from '../utils/videoLink';
import { MediaVideo } from './MediaVideo';
import { PostImageReplaceControls } from './PostImageReplaceControls';
import { RichPostContent } from './RichPostContent';
import { RichPostEditor } from './RichPostEditor';

interface ActivitiesPageProps {
  session: Session | null;
  posts: ActivityPost[];
  postImages: Record<string, string>;
  onReplacePostImage: (postKey: string, dataUrl: string) => Promise<void>;
  onResetPostImage: (postKey: string) => Promise<void>;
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
  postImages,
  onReplacePostImage,
  onResetPostImage,
  onAddPost,
  onRequireLogin,
  onNotify,
}) => {
  const isAdmin = session?.role === 'admin';
  const [formOpen, setFormOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [richBlocks, setRichBlocks] = useState<RichPostBlock[]>([]);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoLink, setVideoLink] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [fileInputKey, setFileInputKey] = useState(0);
  const videoLinkRef = useRef<HTMLInputElement>(null);

  const approvedPosts = posts.filter(
    (p) => p.status === 'Đã duyệt' && !isRemovedActivityPost(p)
  );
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
    setRichBlocks([]);
    setImageFile(null);
    setVideoFile(null);
    setVideoLink('');
    setConfirmed(false);
    setFileInputKey((k) => k + 1);
  };

  const handlePasteVideoLink = async () => {
    try {
      if (navigator.clipboard?.readText) {
        const text = (await navigator.clipboard.readText()).trim();
        if (text) {
          setVideoLink(text);
          setImageFile(null);
          setVideoFile(null);
          setFileInputKey((k) => k + 1);
          if (!normalizeExternalVideoUrl(text)) {
            onNotify(
              'info',
              'Đã dán nội dung. Hãy chắc chắn đây là link video Google Drive, YouTube hoặc Facebook hợp lệ.'
            );
          } else {
            onNotify('success', 'Đã dán link video thành công.');
          }
          return;
        }
      }
    } catch {
      // Clipboard read denied by browser; fall back to focusing input
    }
    videoLinkRef.current?.focus();
    onNotify(
      'info',
      'Hãy nhấn giữ (trên điện thoại) hoặc Ctrl+V vào ô link để dán đường dẫn Google Drive / YouTube / Facebook.'
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session || session.role !== 'student') {
      onNotify('error', 'Chỉ tài khoản học sinh mới gửi bài đăng.');
      return;
    }
    const combinedBlocks: RichPostBlock[] = richBlocks;

    if (!title.trim() || !blocksHaveContent(combinedBlocks)) {
      onNotify('error', 'Em hãy nhập đầy đủ tiêu đề và nội dung bài đăng.');
      return;
    }

    const useRichMode = hasRichFeatures(combinedBlocks);
    const trimmedLink = videoLink.trim();
    if ((imageFile && videoFile) || ((imageFile || videoFile) && trimmedLink)) {
      onNotify(
        'error',
        'Mỗi bài đăng chỉ đính kèm 1 ảnh bìa, 1 video tải lên hoặc 1 link video.'
      );
      return;
    }

    let normalizedLink = '';
    if (trimmedLink) {
      const validUrl = normalizeExternalVideoUrl(trimmedLink);
      if (!validUrl) {
        onNotify(
          'error',
          'Link video chưa đúng định dạng. Hãy dán link video Google Drive, YouTube hoặc Facebook.'
        );
        return;
      }
      normalizedLink = validUrl;
    }

    const file = imageFile || videoFile;
    if (useRichMode && file) {
      onNotify(
        'info',
        'Bài viết đã có ảnh/định dạng bên trong nội dung. Nếu muốn thêm ảnh nữa, hãy dán (Ctrl+V) trực tiếp hoặc bấm "📷 Chèn ảnh" ở thanh công cụ phía trên (hoặc gỡ tệp ảnh/video đính kèm ở dưới).'
      );
      return;
    }

    const kind: '' | 'image' | 'video' | 'rich' = useRichMode
      ? 'rich'
      : imageFile
      ? 'image'
      : videoFile || normalizedLink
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
      const maxBytes = kind === 'image' ? 800 * 1024 : 2 * 1024 * 1024;
      if (file.size > maxBytes) {
        onNotify(
          'error',
          kind === 'image' ? 'Ảnh vượt quá 800 KB.' : 'Video vượt quá 2 MB.'
        );
        return;
      }
    }

    setSubmitting(true);
    try {
      const plainSummary = extractPlainTextFromBlocks(combinedBlocks) || title.trim();
      let mediaData = '';

      if (useRichMode) {
        const compressedBlocks = await compressRichBlocks(combinedBlocks);
        mediaData = serializeRichPostPayload(
          compressedBlocks,
          normalizedLink || undefined
        );
      } else {
        mediaData = normalizedLink
          ? normalizedLink
          : file
          ? await readFileAsDataURL(file)
          : '';
      }

      const newPost: Omit<ActivityPost, 'id'> = {
        title: title.trim(),
        body: plainSummary,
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
    } catch (err) {
      onNotify(
        'error',
        err instanceof Error && err.message.includes('ảnh quá nặng')
          ? err.message
          : 'Không lưu được bài đăng lên hệ thống. Hãy thử giảm số lượng/dung lượng ảnh hoặc thử lại sau.'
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
          Bài viết, ảnh và video gửi lên được lưu trữ trên cơ sở dữ liệu đám
          mây dùng chung (Firebase Firestore) để giáo viên xem và duyệt. Ở trạng
          thái chờ duyệt, bài chỉ hiển thị trong tài khoản người gửi và trang
          quản trị. Không đăng thông tin riêng tư, hình ảnh nhạy cảm hoặc hình
          ảnh bạn bè khi chưa được đồng ý.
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

            <RichPostEditor
              blocks={richBlocks}
              onChange={setRichBlocks}
              onNotify={onNotify}
            />

            <label className="block text-[16px] font-semibold text-[#17324d]">
              Hoặc tải 1 ảnh bìa rời (JPG, PNG, WEBP – tối đa 800 KB)
              <input
                key={`img-${fileInputKey}`}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => {
                  const chosen = e.target.files?.[0] || null;
                  setImageFile(chosen);
                  if (chosen) {
                    setVideoFile(null);
                    setVideoLink('');
                  }
                }}
                className="mt-2 block w-full rounded-xl border border-[#c9d9e7] px-4 py-3 text-[16px] text-[#17324d]"
              />
            </label>

            <label className="block text-[16px] font-semibold text-[#17324d]">
              Tải video từ máy (MP4, WEBM – tối đa 2 MB)
              <input
                key={`vid-${fileInputKey}`}
                type="file"
                accept="video/mp4,video/webm"
                onChange={(e) => {
                  const chosen = e.target.files?.[0] || null;
                  setVideoFile(chosen);
                  if (chosen) {
                    setImageFile(null);
                    setVideoLink('');
                  }
                }}
                className="mt-2 block w-full rounded-xl border border-[#c9d9e7] px-4 py-3 text-[16px] text-[#17324d]"
              />
            </label>

            <div className="rounded-xl border border-[#d7e7f5] bg-[#f8fcff] p-4">
              <label className="block text-[16px] font-semibold text-[#17324d]">
                Hoặc dán link video Google Drive / YouTube / Facebook (không giới hạn dung lượng)
                <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                  <input
                    ref={videoLinkRef}
                    type="url"
                    value={videoLink}
                    onChange={(e) => {
                      const val = e.target.value;
                      setVideoLink(val);
                      if (val.trim() && (imageFile || videoFile)) {
                        setImageFile(null);
                        setVideoFile(null);
                        setFileInputKey((k) => k + 1);
                      }
                    }}
                    placeholder="https://drive.google.com/... hoặc https://youtu.be/... hoặc https://fb.watch/..."
                    className="block flex-1 rounded-xl border border-[#c9d9e7] bg-white px-4 py-3 text-[16px] text-[#17324d]"
                  />
                  <button
                    type="button"
                    onClick={handlePasteVideoLink}
                    className="min-h-[46px] shrink-0 cursor-pointer rounded-xl border border-[#d7e7f5] bg-[#e8f3fc] px-4 py-2.5 text-[15px] font-semibold text-[#073b78] transition hover:bg-[#dcecfb]"
                  >
                    📋 Dán link Drive / YT / FB
                  </button>
                  {videoLink && (
                    <button
                      type="button"
                      onClick={() => setVideoLink('')}
                      className="min-h-[46px] shrink-0 cursor-pointer rounded-xl border border-[#f1c0c0] bg-[#fdeaea] px-3.5 py-2.5 text-[15px] font-semibold text-[#8a1f1f] hover:bg-[#fad8d8]"
                    >
                      Xóa link
                    </button>
                  )}
                </div>
              </label>
              <p className="mt-2 mb-0 text-[14px] text-[#4f657a]">
                Với Google Drive hoặc Facebook, hãy đặt chế độ chia sẻ công khai
                (&ldquo;Bất kỳ ai có đường liên kết&rdquo; / &ldquo;Công
                khai&rdquo;) để cả lớp xem được.
              </p>
            </div>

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
        <div className="space-y-5">
          {approvedPosts.map((post) => {
            const customImg = postImages[post.id];
            return (
              <article
                key={post.id}
                className="overflow-hidden rounded-xl border border-[#d7e7f5] bg-white p-5"
              >
                <div className="mb-1.5 flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h4 className="m-0 mb-1 text-xl font-bold text-[#073b78]">
                      {post.title}
                    </h4>
                    <div className="flex flex-wrap items-center gap-2 text-[15px] text-[#556b82]">
                      <span>{post.author}</span>
                      <span aria-hidden="true">·</span>
                      <span>{post.time}</span>
                    </div>
                  </div>
                  {isAdmin && (
                    <PostImageReplaceControls
                      postKey={post.id}
                      hasCustomImage={Boolean(customImg)}
                      onReplaceImage={onReplacePostImage}
                      onResetImage={onResetPostImage}
                      onNotify={onNotify}
                      variant="inline"
                    />
                  )}
                </div>
                {customImg && (
                  <img
                    src={customImg}
                    alt={post.title}
                    referrerPolicy="no-referrer"
                    className="mx-auto mt-3 mb-3 block max-h-[420px] max-w-full rounded-xl bg-[#eef4f8]"
                  />
                )}
                {post.mediaKind === 'rich' && post.mediaData ? (
                  <RichPostContent
                    data={post.mediaData}
                    fallbackBody={post.body}
                    maxImageHeightClass="max-h-[460px]"
                  />
                ) : (
                  <>
                    <p className="m-0 mt-2 whitespace-pre-wrap text-[17px] leading-relaxed text-[#17324d]">
                      {post.body}
                    </p>
                    {!customImg && post.mediaData && post.mediaKind === 'image' && (
                      <img
                        src={post.mediaData}
                        alt={post.title}
                        referrerPolicy="no-referrer"
                        className="mx-auto mt-4 block max-h-[420px] max-w-full rounded-xl bg-[#eef4f8]"
                      />
                    )}
                    {post.mediaData && post.mediaKind === 'video' && (
                      <MediaVideo
                        src={post.mediaData}
                        className="mx-auto mt-4 block max-h-[420px] max-w-full rounded-xl bg-[#eef4f8]"
                      />
                    )}
                  </>
                )}
              </article>
            );
          })}

          {FEATURED_CLASS_ACTIVITIES.map((article) => {
            const customImg = postImages[article.id];
            const displayImg = customImg || article.image;
            return (
              <article
                key={article.id}
                className="overflow-hidden rounded-xl border border-[#e4edf6] bg-[#f8fbff]"
              >
                <div className="grid grid-cols-1 md:grid-cols-[minmax(260px,360px)_1fr]">
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#eaf3fb] md:h-full">
                    <img
                      src={displayImg}
                      alt={article.imageAlt}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="block h-full w-full object-cover"
                    />
                    {isAdmin && (
                      <PostImageReplaceControls
                        postKey={article.id}
                        hasCustomImage={Boolean(customImg)}
                        onReplaceImage={onReplacePostImage}
                        onResetImage={onResetPostImage}
                        onNotify={onNotify}
                        variant="overlay-top-right"
                      />
                    )}
                  </div>
                  <div className="flex flex-col justify-center p-5 sm:p-6">
                    <div className="mb-1.5 flex flex-wrap items-center gap-2 text-[14px] font-medium text-[#556b82]">
                      <span>{article.author}</span>
                      <span aria-hidden="true">·</span>
                      <span>{article.time}</span>
                    </div>
                    <h4 className="m-0 mb-2.5 text-xl font-bold leading-snug text-[#073b78]">
                      {article.title}
                    </h4>
                    <div className="space-y-2.5 text-[16px] leading-relaxed text-[#23415c]">
                      {article.paragraphs.map((p, idx) => (
                        <p key={idx} className="m-0">
                          {p}
                        </p>
                      ))}
                    </div>
                    <div className="mt-4 rounded-xl bg-white/85 p-3.5">
                      <div className="mb-1 text-[14px] font-bold text-[#073b78]">
                        Điểm nổi bật
                      </div>
                      <ul className="m-0 list-disc space-y-1 pl-5 text-[14.5px] leading-relaxed text-[#35536d]">
                        {article.highlights.map((item, idx) => (
                          <li key={idx}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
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
                  {post.mediaKind === 'rich' && <span>· 📝 Bài viết định dạng / ảnh</span>}
                </div>
                {post.mediaKind === 'rich' && post.mediaData ? (
                  <RichPostContent
                    data={post.mediaData}
                    fallbackBody={post.body}
                    maxImageHeightClass="max-h-[280px]"
                  />
                ) : (
                  <>
                    <p className="m-0 whitespace-pre-wrap text-[17px] leading-relaxed text-[#17324d]">
                      {post.body}
                    </p>
                    {post.mediaData && post.mediaKind === 'image' && (
                      <img
                        src={post.mediaData}
                        alt={post.title}
                        referrerPolicy="no-referrer"
                        className="mx-auto mt-3 block max-h-[260px] max-w-full rounded-xl bg-[#eef4f8]"
                      />
                    )}
                    {post.mediaData && post.mediaKind === 'video' && (
                      <MediaVideo
                        src={post.mediaData}
                        className="mx-auto mt-3 block max-h-[260px] max-w-full rounded-xl bg-[#eef4f8]"
                      />
                    )}
                  </>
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
