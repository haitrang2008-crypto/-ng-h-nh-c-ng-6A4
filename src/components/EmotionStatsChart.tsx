import React, { useState } from 'react';
import { EmotionCheckin } from '../types';
import { MOOD_OPTIONS } from '../utils/urgent';

interface EmotionStatsChartProps {
  checkins: EmotionCheckin[];
}

export const EmotionStatsChart: React.FC<EmotionStatsChartProps> = ({
  checkins,
}) => {
  const [showRecent, setShowRecent] = useState(false);
  const total = checkins.length;

  const countsByMood = MOOD_OPTIONS.map((mood) => {
    const count = checkins.filter((c) => c.mood === mood.key).length;
    const pct = total > 0 ? Math.round((count / total) * 100) : 0;
    return {
      ...mood,
      count,
      pct,
    };
  });

  const positiveCount = checkins.filter(
    (c) => c.mood === 'happy' || c.mood === 'calm'
  ).length;
  const attentionCount = total - positiveCount;

  // Build SVG donut segments
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;
  const segments = countsByMood
    .filter((m) => m.count > 0)
    .map((m) => {
      const length = (m.count / total) * circumference;
      const seg = {
        key: m.key,
        color: m.color,
        dashArray: `${length} ${circumference - length}`,
        dashOffset: -offset,
      };
      offset += length;
      return seg;
    });

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-[#d7e7f5] bg-white p-4">
          <b className="block text-2xl text-[#073b78] tabular-nums">{total}</b>
          <span className="text-[15px] text-[#4f657a]">
            Tổng lượt check-in cảm xúc
          </span>
        </div>
        <div className="rounded-xl border border-[#cce4d8] bg-[#eef9f4] p-4">
          <b className="block text-2xl text-[#0d5f3d] tabular-nums">
            {positiveCount}
          </b>
          <span className="text-[15px] text-[#0d5f3d]">
            Cảm xúc tích cực / ổn định
          </span>
        </div>
        <div className="rounded-xl border border-[#f4dfad] bg-[#fff8e8] p-4">
          <b className="block text-2xl text-[#8a5700] tabular-nums">
            {attentionCount}
          </b>
          <span className="text-[15px] text-[#8a5700]">
            Cảm xúc cần quan tâm thêm
          </span>
        </div>
      </div>

      {total === 0 ? (
        <p className="m-0 rounded-xl border border-[#d7e7f5] bg-white p-4 text-[16px] text-[#4f657a]">
          Chưa có lượt check-in cảm xúc nào. Khi học sinh gửi check-in ở mục Góc
          cảm xúc, biểu đồ thống kê sẽ hiển thị trực quan tại đây.
        </p>
      ) : (
        <div className="grid grid-cols-1 items-center gap-6 rounded-xl border border-[#d7e7f5] bg-white p-5 lg:grid-cols-[240px_1fr]">
          {/* Donut Chart */}
          <div className="flex flex-col items-center justify-center">
            <div className="relative flex h-[170px] w-[170px] items-center justify-center">
              <svg
                viewBox="0 0 160 160"
                className="h-full w-full -rotate-90"
                role="img"
                aria-label="Biểu đồ tròn phân bố cảm xúc lớp 6A4"
              >
                <circle
                  cx="80"
                  cy="80"
                  r={radius}
                  fill="none"
                  stroke="#eef4fa"
                  strokeWidth="24"
                />
                {segments.map((seg) => (
                  <circle
                    key={seg.key}
                    cx="80"
                    cy="80"
                    r={radius}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth="24"
                    strokeDasharray={seg.dashArray}
                    strokeDashoffset={seg.dashOffset}
                  />
                ))}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <b className="text-2xl text-[#073b78] tabular-nums">{total}</b>
                <span className="text-[13px] font-medium text-[#556b82]">
                  lượt
                </span>
              </div>
            </div>
          </div>

          {/* Horizontal Bar Breakdown */}
          <div className="space-y-2.5">
            {countsByMood.map((m) => (
              <div key={m.key} className="space-y-1">
                <div className="flex items-center justify-between text-[15px]">
                  <span className="font-semibold text-[#17324d]">
                    {m.emoji} {m.label}
                  </span>
                  <span className="font-bold text-[#073b78] tabular-nums">
                    {m.count} lượt ({m.pct}%)
                  </span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-[#eef4fa]">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${m.pct}%`,
                      backgroundColor: m.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {total > 0 && (
        <div>
          <button
            type="button"
            onClick={() => setShowRecent((v) => !v)}
            className="min-h-[40px] cursor-pointer rounded-xl border border-[#d7e7f5] bg-white px-4 py-2 text-[15px] font-semibold text-[#073b78] hover:bg-[#e8f3fc]"
          >
            {showRecent
              ? 'Ẩn nhật ký check-in gần đây'
              : `Xem nhật ký check-in gần đây (${Math.min(15, total)} lượt mới nhất)`}
          </button>

          {showRecent && (
            <div className="mt-3 max-h-[300px] space-y-2 overflow-y-auto rounded-xl border border-[#d7e7f5] bg-white p-3">
              {checkins.slice(0, 15).map((item) => {
                const meta = MOOD_OPTIONS.find((m) => m.key === item.mood);
                return (
                  <div
                    key={item.id}
                    className="flex flex-wrap items-start justify-between gap-2 rounded-lg border border-[#e6f0f8] bg-[#fafdff] px-3.5 py-2.5 text-[15px]"
                  >
                    <div>
                      <span className="font-bold text-[#073b78]">
                        {meta?.emoji || '💗'} {item.moodLabel}
                      </span>{' '}
                      <span className="text-[#4f657a]">· {item.student}</span>
                      {item.note && (
                        <div className="mt-1 text-[#17324d]">“{item.note}”</div>
                      )}
                    </div>
                    <span className="text-[13px] text-[#556b82]">
                      {item.time}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
