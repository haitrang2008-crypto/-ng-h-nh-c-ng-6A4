import { ChevronLeft, ChevronRight, Shuffle } from 'lucide-react';
import React, { useState } from 'react';
import {
  ActivityPost,
  ClassTreeStats,
  PageId,
  PinnedAnnouncement,
} from '../types';
import { ClassEmotionTree } from './ClassEmotionTree';
import {
  HomeLatestActivities,
  HomeReadingCorner,
} from './HomeArticlesSection';

interface HomePageProps {
  announcement: PinnedAnnouncement | null;
  treeStats: ClassTreeStats;
  approvedKudosCount: number;
  posts: ActivityPost[];
  isAdmin: boolean;
  postImages: Record<string, string>;
  onReplacePostImage: (postKey: string, dataUrl: string) => Promise<void>;
  onResetPostImage: (postKey: string) => Promise<void>;
  onNotify: (type: 'success' | 'error' | 'info', message: string) => void;
  onNavigate: (page: PageId) => void;
}

interface MeaningfulQuote {
  id: number;
  topic: string;
  text: string;
}

const MEANINGFUL_QUOTES: MeaningfulQuote[] = [
  {
    id: 1,
    topic: 'Cảm xúc',
    text: 'Mọi cảm xúc đều đáng được lắng nghe — buồn, giận hay lo lắng đều không làm em kém đi.',
  },
  {
    id: 2,
    topic: 'Chia sẻ',
    text: 'Nói ra điều khiến mình nặng lòng không phải là yếu đuối, mà là bước đầu để em thấy nhẹ nhõm hơn.',
  },
  {
    id: 3,
    topic: 'Bình tĩnh',
    text: 'Một nhịp thở sâu vài giây có thể giữ lại cả một tình bạn quý giá.',
  },
  {
    id: 4,
    topic: 'Tử tế',
    text: 'Một lời khen chân thành tuy nhỏ thôi, nhưng có thể làm sáng cả một ngày đi học của bạn.',
  },
  {
    id: 5,
    topic: 'Tôn trọng',
    text: 'Mỗi bạn lớp 6A4 đều mang một sắc màu riêng — biết tôn trọng là cách chúng ta cùng nhau tỏa sáng.',
  },
  {
    id: 6,
    topic: 'An toàn',
    text: 'Trêu đùa chỉ vui khi cả hai đều cười; nếu thấy tổn thương hay bất an, em luôn có quyền nói dừng lại.',
  },
  {
    id: 7,
    topic: 'Đồng hành',
    text: 'Khi gặp chuyện khó, kể với cô giáo hay cha mẹ không phải là mách lẻo — đó là cách em tự bảo vệ mình.',
  },
  {
    id: 8,
    topic: 'Trưởng thành',
    text: 'Sai một câu hỏi hay lỡ một lời nói đều không định nghĩa em; điều đẹp nhất là em dám sửa và cố gắng lại.',
  },
  {
    id: 9,
    topic: 'Kiên nhẫn',
    text: 'Em không cần giỏi nhất lớp ngay hôm nay, chỉ cần mỗi ngày tốt hơn mình của hôm qua một chút.',
  },
  {
    id: 10,
    topic: 'Yêu thương',
    text: 'Nụ cười, sự lắng nghe và một lời chào buổi sáng là những món quà giản dị nhất ta tặng được cho nhau.',
  },
];

export const HomePage: React.FC<HomePageProps> = ({
  announcement,
  treeStats,
  approvedKudosCount,
  posts,
  isAdmin,
  postImages,
  onReplacePostImage,
  onResetPostImage,
  onNotify,
  onNavigate,
}) => {
  const [selectedIdx, setSelectedIdx] = useState<number>(
    () => new Date().getDate() % MEANINGFUL_QUOTES.length
  );

  const activeQuote = MEANINGFUL_QUOTES[selectedIdx] ?? MEANINGFUL_QUOTES[0];

  const showAnnouncement =
    Boolean(announcement?.active) &&
    Boolean(announcement?.content.trim() || announcement?.title.trim());

  const handlePrevQuote = () => {
    setSelectedIdx(
      (prev) => (prev - 1 + MEANINGFUL_QUOTES.length) % MEANINGFUL_QUOTES.length
    );
  };

  const handleNextQuote = () => {
    setSelectedIdx((prev) => (prev + 1) % MEANINGFUL_QUOTES.length);
  };

  const handleRandomQuote = () => {
    setSelectedIdx((prev) => {
      if (MEANINGFUL_QUOTES.length <= 1) return 0;
      let next = prev;
      while (next === prev) {
        next = Math.floor(Math.random() * MEANINGFUL_QUOTES.length);
      }
      return next;
    });
  };

  return (
    <div className="space-y-6 sm:space-y-7">
      {showAnnouncement && announcement && (
        <section
          aria-label="Thông báo ghim của giáo viên chủ nhiệm"
          className="rounded-2xl border border-[#cfe4f8] bg-[#f2f8ff] p-5 shadow-[0_2px_12px_rgba(7,59,120,0.04)] sm:p-6"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h3 className="m-0 text-[18px] font-bold tracking-tight text-[#073b78] sm:text-[20px]">
              {announcement.title || 'Thông báo từ Giáo viên chủ nhiệm'}
            </h3>
            {announcement.time && (
              <span className="text-[13px] font-medium text-[#5f7489]">
                Cập nhật {announcement.time}
              </span>
            )}
          </div>
          <p className="mt-2.5 mb-0 whitespace-pre-wrap text-[15px] leading-relaxed text-[#23415c] sm:text-[15.5px]">
            {announcement.content}
          </p>
        </section>
      )}

      {/* Top spotlight: Latest approved posts from Hoạt động lớp 6A4 */}
      <HomeLatestActivities
        posts={posts}
        isAdmin={isAdmin}
        postImages={postImages}
        onReplacePostImage={onReplacePostImage}
        onResetPostImage={onResetPostImage}
        onNotify={onNotify}
        onNavigate={onNavigate}
      />

      {/* 14 illustrated mini-articles */}
      <HomeReadingCorner
        isAdmin={isAdmin}
        postImages={postImages}
        onReplacePostImage={onReplacePostImage}
        onResetPostImage={onResetPostImage}
        onNotify={onNotify}
        onNavigate={onNavigate}
      />

      {/* Main Interactive Focal Point */}
      <ClassEmotionTree
        treeStats={treeStats}
        approvedKudosCount={approvedKudosCount}
        onNavigate={onNavigate}
      />

      {/* 10 Meaningful Quotes & Takeaways Panel */}
      <section
        aria-label="10 câu chốt ý nghĩa dành cho lớp 6A4"
        className="rounded-2xl border border-[#e4edf6] bg-white p-5 shadow-[0_2px_12px_rgba(7,59,120,0.04)] sm:p-7"
      >
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h3 className="m-0 text-[20px] font-bold tracking-tight text-[#073b78] sm:text-[22px]">
              10 điều nhắn nhủ ý nghĩa cùng 6A4
            </h3>
            <p className="mt-1 mb-0 text-[14.5px] text-[#5f7489]">
              Mỗi ngày giữ trong lòng một câu ngắn gọn để thêm vững vàng và yêu
              thương nhau hơn.
            </p>
          </div>
          <span className="text-[13px] font-semibold text-[#0877d9] tabular-nums">
            {String(selectedIdx + 1).padStart(2, '0')} /{' '}
            {String(MEANINGFUL_QUOTES.length).padStart(2, '0')}
          </span>
        </div>

        {/* Highlighted quote of the moment */}
        <div className="rounded-xl border border-[#d5e7f8] bg-gradient-to-br from-[#f2f8ff] via-[#f8fbff] to-[#fffaf2] p-5 sm:p-6">
          <div className="text-[12.5px] font-semibold text-[#0877d9]">
            {activeQuote.topic}
            <span aria-hidden="true"> · </span>
            Câu số {activeQuote.id}
          </div>
          <blockquote className="m-0 mt-2 text-[18px] font-semibold leading-relaxed text-[#073b78] sm:text-[20px]">
            &ldquo;{activeQuote.text}&rdquo;
          </blockquote>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handlePrevQuote}
              aria-label="Xem câu trước"
              className="flex min-h-[38px] cursor-pointer items-center gap-1 rounded-lg border border-[#d5e7f8] bg-white px-3 py-1.5 text-[13.5px] font-semibold text-[#073b78] transition hover:bg-[#edf5ff]"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Trước</span>
            </button>
            <button
              type="button"
              onClick={handleNextQuote}
              aria-label="Xem câu tiếp theo"
              className="flex min-h-[38px] cursor-pointer items-center gap-1 rounded-lg border border-[#d5e7f8] bg-white px-3 py-1.5 text-[13.5px] font-semibold text-[#073b78] transition hover:bg-[#edf5ff]"
            >
              <span>Tiếp</span>
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleRandomQuote}
              className="flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg bg-[#0877d9] px-3.5 py-1.5 text-[13.5px] font-semibold text-white transition hover:bg-[#0663b8]"
            >
              <Shuffle className="h-3.5 w-3.5" />
              <span>Chọn ngẫu nhiên</span>
            </button>
          </div>
        </div>

        {/* All 10 meaningful takeaways listed cleanly */}
        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3">
          {MEANINGFUL_QUOTES.map((quote, idx) => {
            const isSelected = idx === selectedIdx;
            return (
              <button
                key={quote.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedIdx(idx)}
                className={`flex h-full cursor-pointer items-start gap-3 rounded-xl border px-4 py-3 text-left transition duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0877d9] ${
                  isSelected
                    ? 'border-[#8bc2f0] bg-[#eef6ff]'
                    : 'border-[#eaf1f7] bg-[#f9fcff] hover:border-[#c8dff3] hover:bg-[#f2f8ff]'
                }`}
              >
                <span
                  className={`mt-0.5 shrink-0 text-[13.5px] font-bold tabular-nums ${
                    isSelected ? 'text-[#0877d9]' : 'text-[#71889f]'
                  }`}
                >
                  {String(quote.id).padStart(2, '0')}
                </span>
                <div className="min-w-0 flex-1">
                  <div
                    className={`text-[12px] font-semibold ${
                      isSelected ? 'text-[#0877d9]' : 'text-[#5f7489]'
                    }`}
                  >
                    {quote.topic}
                  </div>
                  <p className="m-0 mt-0.5 text-[14px] leading-relaxed text-[#23415c]">
                    {quote.text}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
