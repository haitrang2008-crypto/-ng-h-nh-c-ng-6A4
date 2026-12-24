import { ArrowRight, BookOpen, Image as ImageIcon, Video, X } from 'lucide-react';
import React, { useEffect, useMemo, useState } from 'react';
import {
  FEATURED_CLASS_ACTIVITIES,
  FeaturedClassActivity,
  isRemovedActivityPost,
} from '../data/classActivities';
import { HOME_ARTICLES, HomeArticle } from '../data/homeArticles';
import { ActivityPost, PageId } from '../types';
import { isSafeImageSrc, parseRichPostPayload } from '../utils/richPost';
import { MediaVideo } from './MediaVideo';
import { PostImageReplaceControls } from './PostImageReplaceControls';
import { RichPostContent } from './RichPostContent';

function getPostCoverImage(post: ActivityPost): string | null {
  if (
    post.mediaKind === 'image' &&
    post.mediaData &&
    isSafeImageSrc(post.mediaData)
  ) {
    return post.mediaData;
  }
  if (post.mediaKind === 'rich' && post.mediaData) {
    const parsed = parseRichPostPayload(post.mediaData);
    const firstImg = parsed?.blocks.find((b) => b.type === 'image');
    if (firstImg && firstImg.type === 'image' && isSafeImageSrc(firstImg.src)) {
      return firstImg.src;
    }
  }
  return null;
}

function getPostSnippet(post: ActivityPost): string {
  const clean = (post.body || '').replace(/\s+/g, ' ').trim();
  if (!clean) {
    return 'Xem chi tiết bài viết và hình ảnh hoạt động của lớp 6A4.';
  }
  return clean.length > 120 ? `${clean.slice(0, 118)}…` : clean;
}

interface HomeReadingCornerProps {
  isAdmin: boolean;
  postImages: Record<string, string>;
  onReplacePostImage: (postKey: string, dataUrl: string) => Promise<void>;
  onResetPostImage: (postKey: string) => Promise<void>;
  onNotify: (type: 'success' | 'error' | 'info', message: string) => void;
  onNavigate: (page: PageId) => void;
}

export const HomeReadingCorner: React.FC<HomeReadingCornerProps> = ({
  isAdmin,
  postImages,
  onReplacePostImage,
  onResetPostImage,
  onNotify,
  onNavigate,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('Tất cả');
  const [activeArticle, setActiveArticle] = useState<HomeArticle | null>(null);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(HOME_ARTICLES.map((a) => a.category)));
    return ['Tất cả', ...unique];
  }, []);

  const filteredArticles = useMemo(() => {
    if (selectedCategory === 'Tất cả') return HOME_ARTICLES;
    return HOME_ARTICLES.filter((a) => a.category === selectedCategory);
  }, [selectedCategory]);

  useEffect(() => {
    if (!activeArticle) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveArticle(null);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeArticle]);

  return (
    <section
      aria-label="Góc đọc nhanh cùng 6A4"
      className="rounded-2xl border border-[#e4edf6] bg-white p-5 shadow-[0_2px_12px_rgba(7,59,120,0.04)] sm:p-7"
    >
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h3 className="m-0 text-[21px] font-bold tracking-tight text-[#073b78] sm:text-[23px]">
            Góc đọc nhanh cùng 6A4
          </h3>
          <p className="mt-1 mb-0 text-[14.5px] text-[#5f7489]">
            {HOME_ARTICLES.length} bài viết ngắn gọn, ý nghĩa có tranh minh họa
            giúp em tự tin và vui hơn mỗi ngày tới trường.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('library')}
          className="flex cursor-pointer items-center gap-1 border-0 bg-transparent p-0 text-[14px] font-semibold text-[#0877d9] transition hover:text-[#0558a5]"
        >
          <span>Thư viện tài liệu</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      {/* Category filter bar (interactive buttons) */}
      <div
        role="tablist"
        aria-label="Lọc chủ đề bài viết"
        className="mb-5 flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {categories.map((cat) => {
          const active = selectedCategory === cat;
          const count =
            cat === 'Tất cả'
              ? HOME_ARTICLES.length
              : HOME_ARTICLES.filter((a) => a.category === cat).length;
          return (
            <button
              key={cat}
              role="tab"
              type="button"
              aria-selected={active}
              onClick={() => setSelectedCategory(cat)}
              className={`min-h-[36px] shrink-0 cursor-pointer whitespace-nowrap rounded-lg px-3 py-1.5 text-[13.5px] font-semibold transition ${
                active
                  ? 'bg-[#0877d9] text-white'
                  : 'bg-[#f2f7fc] text-[#3a5672] hover:bg-[#e5f1fc] hover:text-[#073b78]'
              }`}
            >
              {cat} ({count})
            </button>
          );
        })}
      </div>

      {/* Complete illustrated article grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
        {filteredArticles.map((article) => {
          const customImg = postImages[article.id];
          const displayImg = customImg || article.image;
          return (
            <article
              key={article.id}
              className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-[#e8eff6] bg-[#f8fbff] text-left transition duration-150 hover:-translate-y-0.5 hover:border-[#bdd7f1] hover:bg-[#f1f7ff]"
            >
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
              <button
                type="button"
                onClick={() => setActiveArticle(article)}
                className="flex h-full w-full cursor-pointer flex-col border-0 bg-transparent p-0 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0877d9]"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#eaf3fb]">
                  <img
                    src={displayImg}
                    alt={article.imageAlt}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="block h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                  />
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <div className="text-[12.5px] font-medium text-[#5f7489]">
                    <span>{article.category}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{article.readTime}</span>
                  </div>
                  <h4 className="m-0 mt-1.5 text-[16px] font-bold leading-snug text-[#073b78]">
                    {article.title}
                  </h4>
                  <p className="m-0 mt-1.5 line-clamp-2 flex-1 text-[14px] leading-relaxed text-[#556b82]">
                    {article.summary}
                  </p>
                  <span className="mt-3 inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#0877d9]">
                    <BookOpen className="h-3.5 w-3.5 shrink-0" />
                    <span>Đọc bài viết</span>
                  </span>
                </div>
              </button>
            </article>
          );
        })}
      </div>

      {/* Mini-article Reader Modal */}
      {activeArticle && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="home-article-modal-title"
          onClick={() => setActiveArticle(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#062b57]/45 p-4 backdrop-blur-xs"
        >
          <article
            onClick={(e) => e.stopPropagation()}
            className="max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#e4edf6] bg-white shadow-xl"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#eaf3fb] sm:aspect-[16/10]">
              <img
                src={postImages[activeArticle.id] || activeArticle.image}
                alt={activeArticle.imageAlt}
                referrerPolicy="no-referrer"
                className="block h-full w-full object-cover"
              />
              {isAdmin && (
                <PostImageReplaceControls
                  postKey={activeArticle.id}
                  hasCustomImage={Boolean(postImages[activeArticle.id])}
                  onReplaceImage={onReplacePostImage}
                  onResetImage={onResetPostImage}
                  onNotify={onNotify}
                  variant="overlay-top-left"
                />
              )}
              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                aria-label="Đóng bài viết"
                className="absolute top-3 right-3 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/92 text-[#073b78] shadow-sm transition hover:bg-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 sm:p-7">
              <div className="text-[13px] font-medium text-[#5f7489]">
                <span>{activeArticle.category}</span>
                <span aria-hidden="true"> · </span>
                <span>{activeArticle.readTime}</span>
              </div>
              <h3
                id="home-article-modal-title"
                className="m-0 mt-1.5 text-[22px] font-bold leading-snug tracking-tight text-[#073b78] sm:text-[24px]"
              >
                {activeArticle.title}
              </h3>

              <div className="mt-4 space-y-3.5 text-[15.5px] leading-relaxed text-[#23415c]">
                {activeArticle.paragraphs.map((p, idx) => (
                  <p key={idx} className="m-0">
                    {p}
                  </p>
                ))}
              </div>

              <div className="mt-5 rounded-xl bg-[#f4f9ff] p-4 sm:p-5">
                <div className="mb-2 text-[14.5px] font-bold text-[#073b78]">
                  Ghi nhớ nhanh
                </div>
                <ul className="m-0 list-disc space-y-1.5 pl-5 text-[14.5px] leading-relaxed text-[#35536d]">
                  {activeArticle.takeaways.map((tip, idx) => (
                    <li key={idx}>{tip}</li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    const target = activeArticle.ctaPage;
                    setActiveArticle(null);
                    onNavigate(target);
                  }}
                  className="flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl bg-[#0877d9] px-5 py-2.5 text-[14.5px] font-semibold text-white transition hover:bg-[#0663b8]"
                >
                  <span>{activeArticle.ctaLabel}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveArticle(null)}
                  className="min-h-[44px] cursor-pointer rounded-xl border border-[#e4edf6] bg-[#f4f8fc] px-4 py-2.5 text-[14.5px] font-semibold text-[#073b78] transition hover:bg-[#e8f2fc]"
                >
                  Đóng
                </button>
              </div>
            </div>
          </article>
        </div>
      )}
    </section>
  );
};

interface HomeLatestActivitiesProps {
  posts: ActivityPost[];
  isAdmin: boolean;
  postImages: Record<string, string>;
  onReplacePostImage: (postKey: string, dataUrl: string) => Promise<void>;
  onResetPostImage: (postKey: string) => Promise<void>;
  onNotify: (type: 'success' | 'error' | 'info', message: string) => void;
  onNavigate: (page: PageId) => void;
}

export const HomeLatestActivities: React.FC<HomeLatestActivitiesProps> = ({
  posts,
  isAdmin,
  postImages,
  onReplacePostImage,
  onResetPostImage,
  onNotify,
  onNavigate,
}) => {
  const [activePost, setActivePost] = useState<ActivityPost | null>(null);
  const [activeFeatured, setActiveFeatured] =
    useState<FeaturedClassActivity | null>(null);

  const latestApprovedPosts = useMemo(
    () =>
      posts.filter(
        (p) => p.status === 'Đã duyệt' && !isRemovedActivityPost(p)
      ),
    [posts]
  );

  const combinedItems = useMemo(() => {
    const live = latestApprovedPosts.map((post) => ({
      kind: 'live' as const,
      key: `live-${post.id}`,
      post,
    }));
    const featured = FEATURED_CLASS_ACTIVITIES.map((article) => ({
      kind: 'featured' as const,
      key: article.id,
      article,
    }));
    return [...live, ...featured].slice(0, 6);
  }, [latestApprovedPosts]);

  useEffect(() => {
    if (!activePost && !activeFeatured) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActivePost(null);
        setActiveFeatured(null);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activePost, activeFeatured]);

  if (combinedItems.length === 0) return null;

  return (
    <section
      aria-label="Hoạt động mới của lớp 6A4"
      className="rounded-2xl border border-[#e4edf6] bg-white p-5 shadow-[0_2px_12px_rgba(7,59,120,0.04)] sm:p-7"
    >
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h3 className="m-0 text-[20px] font-bold tracking-tight text-[#073b78] sm:text-[22px]">
            Hoạt động mới của lớp 6A4
          </h3>
          <p className="mt-1 mb-0 text-[14.5px] text-[#5f7489]">
            Những hoạt động, khoảnh khắc ý nghĩa và bài viết nổi bật của tập thể
            6A4.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('activities')}
          className="flex cursor-pointer items-center gap-1 border-0 bg-transparent p-0 text-[14px] font-semibold text-[#0877d9] transition hover:text-[#0558a5]"
        >
          <span>Xem tất cả</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {combinedItems.map((item) => {
          if (item.kind === 'featured') {
            const { article } = item;
            const customImg = postImages[article.id];
            const displayImg = customImg || article.image;
            return (
              <article
                key={item.key}
                className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-[#e8eff6] bg-[#f8fbff] text-left transition duration-150 hover:-translate-y-0.5 hover:border-[#bdd7f1] hover:bg-[#f1f7ff]"
              >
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
                <button
                  type="button"
                  onClick={() => setActiveFeatured(article)}
                  className="flex h-full w-full cursor-pointer flex-col border-0 bg-transparent p-0 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0877d9]"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#eaf3fb]">
                    <img
                      src={displayImg}
                      alt={article.imageAlt}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="block h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <div className="text-[12.5px] font-medium text-[#5f7489]">
                      {article.author}
                      <span aria-hidden="true"> · </span>
                      {article.time}
                    </div>
                    <h4 className="m-0 mt-1.5 line-clamp-2 text-[16px] font-bold leading-snug text-[#073b78]">
                      {article.title}
                    </h4>
                    <p className="m-0 mt-1.5 line-clamp-2 flex-1 text-[14px] leading-relaxed text-[#556b82]">
                      {article.summary}
                    </p>
                    <span className="mt-3 inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#0877d9]">
                      <BookOpen className="h-3.5 w-3.5 shrink-0" />
                      <span>Xem chi tiết</span>
                    </span>
                  </div>
                </button>
              </article>
            );
          }

          const { post } = item;
          const customImg = postImages[post.id];
          const cover = customImg || getPostCoverImage(post);
          return (
            <article
              key={item.key}
              className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-[#e8eff6] bg-[#f8fbff] text-left transition duration-150 hover:-translate-y-0.5 hover:border-[#bdd7f1] hover:bg-[#f1f7ff]"
            >
              {isAdmin && (
                <PostImageReplaceControls
                  postKey={post.id}
                  hasCustomImage={Boolean(customImg)}
                  onReplaceImage={onReplacePostImage}
                  onResetImage={onResetPostImage}
                  onNotify={onNotify}
                  variant="overlay-top-right"
                />
              )}
              <button
                type="button"
                onClick={() => setActivePost(post)}
                className="flex h-full w-full cursor-pointer flex-col border-0 bg-transparent p-0 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0877d9]"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#eaf3fb]">
                  {cover ? (
                    <img
                      src={cover}
                      alt={post.title}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="block h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#eaf4ff] to-[#f4f9ff] text-[#4c78a3]">
                      {post.mediaKind === 'video' ? (
                        <Video className="h-8 w-8 opacity-80" />
                      ) : (
                        <ImageIcon className="h-8 w-8 opacity-75" />
                      )}
                      <span className="px-3 text-center text-[13px] font-medium">
                        {post.mediaKind === 'video'
                          ? 'Video hoạt động lớp'
                          : 'Bài viết lớp 6A4'}
                      </span>
                    </div>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <div className="text-[12.5px] font-medium text-[#5f7489]">
                    {post.author}
                    <span aria-hidden="true"> · </span>
                    {post.time}
                  </div>
                  <h4 className="m-0 mt-1.5 line-clamp-2 text-[16px] font-bold leading-snug text-[#073b78]">
                    {post.title}
                  </h4>
                  <p className="m-0 mt-1.5 line-clamp-2 flex-1 text-[14px] leading-relaxed text-[#556b82]">
                    {getPostSnippet(post)}
                  </p>
                  <span className="mt-3 inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#0877d9]">
                    <BookOpen className="h-3.5 w-3.5 shrink-0" />
                    <span>Xem chi tiết</span>
                  </span>
                </div>
              </button>
            </article>
          );
        })}
      </div>

      {/* Featured Class Activity Reader Modal */}
      {activeFeatured && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="home-featured-activity-modal-title"
          onClick={() => setActiveFeatured(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#062b57]/45 p-4 backdrop-blur-xs"
        >
          <article
            onClick={(e) => e.stopPropagation()}
            className="max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#e4edf6] bg-white shadow-xl"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#eaf3fb] sm:aspect-[16/10]">
              <img
                src={postImages[activeFeatured.id] || activeFeatured.image}
                alt={activeFeatured.imageAlt}
                referrerPolicy="no-referrer"
                className="block h-full w-full object-cover"
              />
              {isAdmin && (
                <PostImageReplaceControls
                  postKey={activeFeatured.id}
                  hasCustomImage={Boolean(postImages[activeFeatured.id])}
                  onReplaceImage={onReplacePostImage}
                  onResetImage={onResetPostImage}
                  onNotify={onNotify}
                  variant="overlay-top-left"
                />
              )}
              <button
                type="button"
                onClick={() => setActiveFeatured(null)}
                aria-label="Đóng bài viết hoạt động"
                className="absolute top-3 right-3 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/92 text-[#073b78] shadow-sm transition hover:bg-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 sm:p-7">
              <div className="text-[13px] font-medium text-[#5f7489]">
                <span>{activeFeatured.author}</span>
                <span aria-hidden="true"> · </span>
                <span>{activeFeatured.time}</span>
              </div>
              <h3
                id="home-featured-activity-modal-title"
                className="m-0 mt-1.5 text-[22px] font-bold leading-snug tracking-tight text-[#073b78] sm:text-[24px]"
              >
                {activeFeatured.title}
              </h3>

              <div className="mt-4 space-y-3.5 text-[15.5px] leading-relaxed text-[#23415c]">
                {activeFeatured.paragraphs.map((p, idx) => (
                  <p key={idx} className="m-0">
                    {p}
                  </p>
                ))}
              </div>

              <div className="mt-5 rounded-xl bg-[#f4f9ff] p-4 sm:p-5">
                <div className="mb-2 text-[14.5px] font-bold text-[#073b78]">
                  Điểm nổi bật
                </div>
                <ul className="m-0 list-disc space-y-1.5 pl-5 text-[14.5px] leading-relaxed text-[#35536d]">
                  {activeFeatured.highlights.map((tip, idx) => (
                    <li key={idx}>{tip}</li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    const target = activeFeatured.ctaPage;
                    setActiveFeatured(null);
                    onNavigate(target);
                  }}
                  className="flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl bg-[#0877d9] px-5 py-2.5 text-[14.5px] font-semibold text-white transition hover:bg-[#0663b8]"
                >
                  <span>{activeFeatured.ctaLabel}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveFeatured(null)}
                  className="min-h-[44px] cursor-pointer rounded-xl border border-[#e4edf6] bg-[#f4f8fc] px-4 py-2.5 text-[14.5px] font-semibold text-[#073b78] transition hover:bg-[#e8f2fc]"
                >
                  Đóng
                </button>
              </div>
            </div>
          </article>
        </div>
      )}

      {/* Live Activity Post Reader Modal */}
      {activePost && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="home-post-modal-title"
          onClick={() => setActivePost(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#062b57]/45 p-4 backdrop-blur-xs"
        >
          <article
            onClick={(e) => e.stopPropagation()}
            className="max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#e4edf6] bg-white p-6 shadow-xl sm:p-7"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="text-[13px] font-medium text-[#5f7489]">
                  {activePost.author}
                  <span aria-hidden="true"> · </span>
                  {activePost.time}
                </div>
                <h3
                  id="home-post-modal-title"
                  className="m-0 mt-1 text-[21px] font-bold leading-snug text-[#073b78] sm:text-[23px]"
                >
                  {activePost.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActivePost(null)}
                aria-label="Đóng bài đăng"
                className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-[#f4f8fc] text-[#4f657a] transition hover:bg-[#e8f2fc] hover:text-[#073b78]"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            {isAdmin && (
              <div className="mt-3">
                <PostImageReplaceControls
                  postKey={activePost.id}
                  hasCustomImage={Boolean(postImages[activePost.id])}
                  onReplaceImage={onReplacePostImage}
                  onResetImage={onResetPostImage}
                  onNotify={onNotify}
                  variant="inline"
                />
              </div>
            )}

            <div className="mt-4">
              {postImages[activePost.id] && (
                <img
                  src={postImages[activePost.id]}
                  alt={activePost.title}
                  referrerPolicy="no-referrer"
                  className="mx-auto mb-4 block max-h-[420px] max-w-full rounded-xl bg-[#eef4f8]"
                />
              )}
              {activePost.mediaKind === 'rich' && activePost.mediaData ? (
                <RichPostContent
                  data={activePost.mediaData}
                  fallbackBody={activePost.body}
                  maxImageHeightClass="max-h-[460px]"
                />
              ) : (
                <>
                  <p className="m-0 whitespace-pre-wrap text-[15.5px] leading-relaxed text-[#23415c]">
                    {activePost.body}
                  </p>
                  {!postImages[activePost.id] &&
                    activePost.mediaData &&
                    activePost.mediaKind === 'image' && (
                      <img
                        src={activePost.mediaData}
                        alt={activePost.title}
                        referrerPolicy="no-referrer"
                        className="mx-auto mt-4 block max-h-[420px] max-w-full rounded-xl bg-[#eef4f8]"
                      />
                    )}
                  {activePost.mediaData && activePost.mediaKind === 'video' && (
                    <MediaVideo
                      src={activePost.mediaData}
                      className="mx-auto mt-4 block max-h-[420px] max-w-full rounded-xl bg-[#eef4f8]"
                    />
                  )}
                </>
              )}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#e8eff6] pt-4">
              <button
                type="button"
                onClick={() => {
                  setActivePost(null);
                  onNavigate('activities');
                }}
                className="flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl bg-[#0877d9] px-4 py-2.5 text-[14.5px] font-semibold text-white transition hover:bg-[#0663b8]"
              >
                <span>Mở mục Hoạt động lớp 6A4</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setActivePost(null)}
                className="min-h-[44px] cursor-pointer rounded-xl border border-[#e4edf6] bg-[#f4f8fc] px-4 py-2.5 text-[14.5px] font-semibold text-[#073b78] transition hover:bg-[#e8f2fc]"
              >
                Đóng
              </button>
            </div>
          </article>
        </div>
      )}
    </section>
  );
};
