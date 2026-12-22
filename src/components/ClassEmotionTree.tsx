import React from 'react';
import { ClassTreeStats, PageId } from '../types';

interface ClassEmotionTreeProps {
  treeStats: ClassTreeStats;
  approvedKudosCount: number;
  onNavigate: (page: PageId) => void;
}

const LEAF_POSITIONS: Array<[number, number, number]> = [
  [125, 118, -28],
  [158, 92, 18],
  [192, 106, -15],
  [105, 138, -42],
  [215, 132, 35],
  [138, 74, 12],
  [178, 70, -18],
  [148, 132, 24],
  [175, 126, -22],
  [92, 118, -50],
  [226, 114, 48],
  [118, 92, -32],
  [202, 86, 26],
  [160, 56, 5],
  [132, 106, 14],
  [188, 114, -30],
  [112, 152, -16],
  [208, 148, 22],
  [160, 108, 8],
  [144, 88, -12],
  [174, 88, 20],
  [152, 146, -10],
  [184, 140, 16],
  [122, 66, -24],
];

const FLOWER_POSITIONS: Array<[number, number, string]> = [
  [132, 98, '#fb7185'],
  [186, 94, '#f472b6'],
  [158, 78, '#fbbf24'],
  [114, 128, '#f43f5e'],
  [204, 122, '#fb7185'],
  [146, 116, '#fbbf24'],
  [172, 108, '#f472b6'],
  [126, 78, '#fbbf24'],
  [194, 76, '#fb7185'],
  [160, 134, '#f472b6'],
  [98, 132, '#fbbf24'],
  [218, 136, '#f43f5e'],
];

export const ClassEmotionTree: React.FC<ClassEmotionTreeProps> = ({
  treeStats,
  approvedKudosCount,
  onNavigate,
}) => {
  const leafCount = treeStats.checkins + treeStats.skills;
  const flowerCount = approvedKudosCount;
  const totalPoints = leafCount + flowerCount;

  const visibleLeaves = Math.min(LEAF_POSITIONS.length, Math.max(3, leafCount + 3));
  const visibleFlowers = Math.min(FLOWER_POSITIONS.length, flowerCount);

  const stageLabel =
    totalPoints >= 40
      ? 'Cây đại thụ rực rỡ lớp 6A4'
      : totalPoints >= 20
      ? 'Cây xanh tốt nở hoa'
      : totalPoints >= 8
      ? 'Cây đang vươn cành xanh mát'
      : 'Mầm xanh 6A4 đang lớn lên';

  return (
    <section className="rounded-2xl border border-[#cce4d8] bg-gradient-to-br from-[#f6fcf8] via-white to-[#eff8ff] p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="m-0 text-2xl font-bold text-[#073b78]">
            🌳 Cây cảm xúc lớp 6A4
          </h3>
          <p className="mt-1 mb-0 text-[16px] text-[#4f657a]">
            Mỗi lượt check-in cảm xúc, hoàn thành kỹ năng (+1 lá) hoặc gửi lời
            khen bạn bè được duyệt (+1 hoa) sẽ giúp cây của lớp thêm xanh tốt.
          </p>
        </div>
        <span className="rounded-xl border border-[#b9e6d0] bg-[#eef9f4] px-3.5 py-2 text-[15px] font-bold text-[#0d5f3d]">
          ✨ {stageLabel}
        </span>
      </div>

      <div className="mt-5 grid grid-cols-1 items-center gap-6 md:grid-cols-[290px_1fr]">
        {/* Illustrated SVG Tree */}
        <div className="flex justify-center rounded-2xl border border-[#d7e7f5] bg-white p-4">
          <svg
            viewBox="0 0 320 260"
            className="h-[220px] w-full max-w-[280px]"
            role="img"
            aria-label={`Cây cảm xúc lớp 6A4 với ${leafCount} lá và ${flowerCount} hoa`}
          >
            {/* Soft sky & ground */}
            <ellipse cx="160" cy="236" rx="118" ry="14" fill="#d9efe0" />
            <ellipse cx="160" cy="234" rx="86" ry="8" fill="#bce0c9" />

            {/* Trunk and branches */}
            <path
              d="M148 232 Q152 185 148 152 Q130 132 108 122 L114 114 Q136 125 152 140 L154 96 L166 96 L168 140 Q186 124 210 112 L216 120 Q192 132 172 152 Q168 185 174 232 Z"
              fill="#8b5a3c"
            />
            <path
              d="M158 146 Q142 114 128 90 L135 86 Q150 110 162 136 Z"
              fill="#7a4e33"
            />
            <path
              d="M162 146 Q178 114 194 90 L187 86 Q172 110 158 136 Z"
              fill="#7a4e33"
            />

            {/* Canopy backdrop */}
            <circle cx="160" cy="108" r="64" fill="#c9edd6" opacity="0.65" />
            <circle cx="118" cy="122" r="44" fill="#b7e5c8" opacity="0.65" />
            <circle cx="202" cy="122" r="44" fill="#b7e5c8" opacity="0.65" />
            <circle cx="160" cy="76" r="42" fill="#d7f3e0" opacity="0.7" />

            {/* Dynamic Leaves */}
            {LEAF_POSITIONS.slice(0, visibleLeaves).map(([x, y, rot], idx) => (
              <g
                key={`leaf-${idx}`}
                transform={`translate(${x}, ${y}) rotate(${rot})`}
              >
                <path
                  d="M0,-11 C7,-7 9,3 0,11 C-9,3 -7,-7 0,-11 Z"
                  fill={idx % 2 === 0 ? '#22c55e' : '#16a34a'}
                  stroke="#ffffff"
                  strokeWidth="1"
                />
              </g>
            ))}

            {/* Dynamic Flowers */}
            {FLOWER_POSITIONS.slice(0, visibleFlowers).map(
              ([x, y, color], idx) => (
                <g key={`flower-${idx}`} transform={`translate(${x}, ${y})`}>
                  <circle cx="0" cy="-6" r="4.5" fill={color} />
                  <circle cx="6" cy="-2" r="4.5" fill={color} />
                  <circle cx="4" cy="5" r="4.5" fill={color} />
                  <circle cx="-4" cy="5" r="4.5" fill={color} />
                  <circle cx="-6" cy="-2" r="4.5" fill={color} />
                  <circle cx="0" cy="0" r="3.5" fill="#fef08a" />
                </g>
              )
            )}
          </svg>
        </div>

        {/* Stats & Actions */}
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-[#cce4d8] bg-white p-3.5 text-center">
              <b className="block text-2xl text-[#15803d] tabular-nums">
                {leafCount}
              </b>
              <span className="text-[14px] font-medium text-[#4f657a]">
                🍃 Lá xanh
              </span>
            </div>
            <div className="rounded-xl border border-[#f5d0de] bg-white p-3.5 text-center">
              <b className="block text-2xl text-[#be185d] tabular-nums">
                {flowerCount}
              </b>
              <span className="text-[14px] font-medium text-[#4f657a]">
                🌸 Bông hoa
              </span>
            </div>
            <div className="rounded-xl border border-[#d7e7f5] bg-white p-3.5 text-center">
              <b className="block text-2xl text-[#073b78] tabular-nums">
                {treeStats.skills}
              </b>
              <span className="text-[14px] font-medium text-[#4f657a]">
                🧠 Kỹ năng
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-[#d7e7f5] bg-white p-4 text-[15px] leading-relaxed text-[#17324d]">
            Lớp 6A4 đã có <b>{treeStats.checkins} lượt check-in cảm xúc</b>,{' '}
            <b>{treeStats.skills} lượt thực hành kỹ năng</b> và{' '}
            <b>{approvedKudosCount} lời khen bạn bè</b>. Hãy tiếp tục nuôi cây
            mỗi ngày nhé!
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('emotion')}
              className="min-h-[44px] cursor-pointer rounded-xl bg-[#0877d9] px-4 py-2.5 text-[15px] font-semibold text-white transition hover:bg-[#0663b8]"
            >
              💗 Check-in cảm xúc (+1 lá)
            </button>
            <button
              type="button"
              onClick={() => onNavigate('kudos')}
              className="min-h-[44px] cursor-pointer rounded-xl border border-[#f5d0de] bg-[#fff1f6] px-4 py-2.5 text-[15px] font-semibold text-[#9d174d] transition hover:bg-[#ffe4ee]"
            >
              🌸 Gửi lời khen bạn (+1 hoa)
            </button>
            <button
              type="button"
              onClick={() => onNavigate('skills')}
              className="min-h-[44px] cursor-pointer rounded-xl border border-[#cce4d8] bg-[#eef9f4] px-4 py-2.5 text-[15px] font-semibold text-[#0d5f3d] transition hover:bg-[#dff4e8]"
            >
              🧠 Học kỹ năng (+1 lá)
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
