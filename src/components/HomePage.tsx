import React from 'react';
import { ClassTreeStats, PageId, PinnedAnnouncement } from '../types';
import { ClassEmotionTree } from './ClassEmotionTree';
import {
  AiTileArt,
  EmotionTileArt,
  KudosTileArt,
  SafetyTileArt,
  ShareTileArt,
  SkillsTileArt,
} from './ClassIllustrations';

interface HomePageProps {
  announcement: PinnedAnnouncement | null;
  treeStats: ClassTreeStats;
  approvedKudosCount: number;
  onNavigate: (page: PageId) => void;
}

const HOME_TILES: Array<{
  page: PageId;
  title: string;
  desc: string;
  Art: React.ComponentType<{ className?: string }>;
  artBgClass: string;
}> = [
  {
    page: 'emotion',
    title: 'Góc cảm xúc',
    desc: 'Check-in tâm trạng mỗi ngày và lắng nghe bản thân.',
    Art: EmotionTileArt,
    artBgClass: 'bg-[#fff2f0]',
  },
  {
    page: 'share',
    title: 'Em cần chia sẻ',
    desc: 'Gửi tâm tư riêng tư đến giáo viên chủ nhiệm.',
    Art: ShareTileArt,
    artBgClass: 'bg-[#eef6ff]',
  },
  {
    page: 'ai',
    title: 'Hỏi – đáp cùng AI',
    desc: 'Nhận gợi ý ban đầu cho những băn khoăn thường gặp.',
    Art: AiTileArt,
    artBgClass: 'bg-[#f6f3ff]',
  },
  {
    page: 'kudos',
    title: 'Góc lời khen bạn bè',
    desc: 'Gửi lời khen và cảm ơn tích cực đến bạn cùng lớp.',
    Art: KudosTileArt,
    artBgClass: 'bg-[#fff8ea]',
  },
  {
    page: 'skills',
    title: 'Kiểm soát cảm xúc',
    desc: 'Luyện tập cách bình tĩnh và điều chỉnh cảm xúc.',
    Art: SkillsTileArt,
    artBgClass: 'bg-[#effaf3]',
  },
  {
    page: 'safety',
    title: 'Phòng tránh bắt nạt',
    desc: 'Nhận biết nguy cơ sớm và tìm người lớn hỗ trợ.',
    Art: SafetyTileArt,
    artBgClass: 'bg-[#eef5fc]',
  },
];

export const HomePage: React.FC<HomePageProps> = ({
  announcement,
  treeStats,
  approvedKudosCount,
  onNavigate,
}) => {
  const showAnnouncement =
    Boolean(announcement?.active) &&
    Boolean(announcement?.content.trim() || announcement?.title.trim());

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

      {/* 6 Core Feature Tiles with cohesive storybook illustrations */}
      <section className="rounded-2xl border border-[#e4edf6] bg-white p-5 shadow-[0_2px_12px_rgba(7,59,120,0.04)] sm:p-7">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {HOME_TILES.map(({ page, title, desc, Art, artBgClass }) => (
            <button
              key={page}
              type="button"
              onClick={() => onNavigate(page)}
              className="group flex h-full cursor-pointer flex-col rounded-xl border border-[#e8eff6] bg-[#f8fbff] p-5 text-left transition duration-150 hover:-translate-y-0.5 hover:border-[#bdd7f1] hover:bg-[#f1f7ff] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0877d9] sm:p-6"
            >
              <span
                className={`flex h-16 w-16 items-center justify-center rounded-2xl border border-[#e6eef7] transition-transform duration-150 group-hover:scale-105 ${artBgClass}`}
              >
                <Art className="h-14 w-14" />
              </span>
              <h4 className="m-0 mt-4 text-[17px] font-bold leading-snug text-[#073b78]">
                {title}
              </h4>
              <p className="m-0 mt-2 text-[14.5px] leading-relaxed text-[#556b82]">
                {desc}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* Main Interactive Focal Point */}
      <ClassEmotionTree
        treeStats={treeStats}
        approvedKudosCount={approvedKudosCount}
        onNavigate={onNavigate}
      />
    </div>
  );
};
