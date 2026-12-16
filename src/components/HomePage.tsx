import React from 'react';
import { PageId } from '../types';

interface HomePageProps {
  onNavigate: (page: PageId) => void;
}

const HOME_TILES: Array<{ page: PageId; title: string; desc: string }> = [
  {
    page: 'emotion',
    title: '💗 Góc cảm xúc',
    desc: 'Nhận diện, gọi tên và hiểu cảm xúc.',
  },
  {
    page: 'share',
    title: '💬 Em cần chia sẻ',
    desc: 'Gửi tâm tư riêng tư đến giáo viên phụ trách.',
  },
  {
    page: 'ai',
    title: '🤖 Hỏi – đáp cùng AI',
    desc: 'Nhận gợi ý ban đầu cho băn khoăn thường gặp.',
  },
  {
    page: 'skills',
    title: '🧘 Kiểm soát cảm xúc',
    desc: 'Học cách bình tĩnh và điều chỉnh cảm xúc.',
  },
  {
    page: 'conflict',
    title: '🤝 Giải quyết mâu thuẫn',
    desc: 'Lắng nghe, trao đổi và tìm cách hòa giải.',
  },
  {
    page: 'safety',
    title: '🛡️ Phòng tránh bắt nạt',
    desc: 'Nhận biết nguy cơ và tìm người lớn hỗ trợ.',
  },
];

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-[#d7e7f5] bg-white p-6 shadow-sm">
        <h3 className="m-0 mb-5 text-2xl font-bold text-[#073b78]">
          Chào mừng em đến với Góc đồng hành 6A4
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {HOME_TILES.map((tile) => (
            <button
              key={tile.page}
              type="button"
              onClick={() => onNavigate(tile.page)}
              className="cursor-pointer rounded-2xl border border-[#d7e7f5] bg-white p-5 text-left transition duration-150 hover:-translate-y-0.5 hover:border-[#8dc3ee] hover:bg-[#f6fbff] focus:outline-none focus:ring-2 focus:ring-[#0877d9]"
            >
              <h4 className="m-0 mb-2 text-[19px] font-bold text-[#07569c]">
                {tile.title}
              </h4>
              <p className="m-0 text-[16px] leading-relaxed text-[#4f657a]">
                {tile.desc}
              </p>
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-[#f4dfad] bg-[#fff8e8] p-5 text-[16px] leading-relaxed text-[#17324d]">
        <b>Cần giúp đỡ ngay?</b> Nếu em bị đe dọa, bị đánh hoặc cảm thấy không
        an toàn, hãy tìm gặp ngay giáo viên, cha mẹ hoặc người lớn đáng tin cậy.
        Đừng chỉ chờ AI trả lời.
      </div>
    </div>
  );
};
