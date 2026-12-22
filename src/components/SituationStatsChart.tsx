import React, { useMemo, useState } from 'react';
import { situationData } from '../data/content';
import { SituationStat } from '../types';

interface SituationStatsChartProps {
  stats: Record<number, SituationStat>;
  activeIndex: number | null;
  onSelectSituation: (idx: number) => void;
}

export const SituationStatsChart: React.FC<SituationStatsChartProps> = ({
  stats,
  activeIndex,
  onSelectSituation,
}) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const items = useMemo(
    () =>
      situationData.map((sit, idx) => {
        const entry = stats[idx];
        const count = entry?.count || 0;
        const bestCount = entry?.bestCount || 0;
        const bestPct = count > 0 ? Math.round((bestCount / count) * 100) : 0;
        return {
          idx,
          title: sit.title,
          count,
          bestCount,
          bestPct,
        };
      }),
    [stats]
  );

  const totalAttempts = useMemo(
    () => items.reduce((sum, item) => sum + item.count, 0),
    [items]
  );

  const completedSituationsCount = useMemo(
    () => items.filter((item) => item.count > 0).length,
    [items]
  );

  const topSituation = useMemo(() => {
    let top = items[0];
    for (const item of items) {
      if (item.count > (top?.count || 0)) top = item;
    }
    return top && top.count > 0 ? top : null;
  }, [items]);

  const maxCount = useMemo(
    () => Math.max(4, ...items.map((item) => item.count)),
    [items]
  );
  // Nice rounded Y-axis ceiling (multiple of 4)
  const yAxisMax = useMemo(() => Math.ceil(maxCount / 4) * 4, [maxCount]);
  const yTicks = [yAxisMax, Math.round(yAxisMax * 0.75), Math.round(yAxisMax * 0.5), Math.round(yAxisMax * 0.25), 0];

  const focusedIdx = hoveredIndex ?? activeIndex ?? topSituation?.idx ?? null;
  const focusedItem = focusedIdx !== null ? items[focusedIdx] : null;

  return (
    <section className="mt-5 rounded-2xl border border-[#d7e7f5] bg-[#f8fcff] p-5">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h4 className="m-0 text-xl font-bold text-[#073b78]">
            📊 Thống kê lượt học sinh làm tình huống
          </h4>
          <p className="m-0 mt-1 text-[15px] text-[#4f657a]">
            Biểu đồ cột cập nhật trực tiếp mỗi khi học sinh hoàn thành một tình
            huống. Chạm hoặc bấm vào từng cột để xem chi tiết.
          </p>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-[#d7e7f5] bg-white p-4">
          <b className="block text-2xl text-[#073b78] tabular-nums">
            {totalAttempts}
          </b>
          <span className="text-[15px] text-[#4f657a]">
            Tổng lượt làm tình huống
          </span>
        </div>
        <div className="rounded-xl border border-[#cce4d8] bg-[#eef9f4] p-4">
          <b className="block text-2xl text-[#0d5f3d] tabular-nums">
            {completedSituationsCount} / {situationData.length}
          </b>
          <span className="text-[15px] text-[#0d5f3d]">
            Số tình huống đã có lượt làm
          </span>
        </div>
        <div className="rounded-xl border border-[#f4dfad] bg-[#fff8e8] p-4">
          <b className="block truncate text-xl leading-8 text-[#8a5700] tabular-nums">
            {topSituation
              ? `TH ${topSituation.idx + 1} (${topSituation.count} lượt)`
              : 'Chưa có dữ liệu'}
          </b>
          <span className="text-[15px] text-[#8a5700]">
            Tình huống làm nhiều nhất
          </span>
        </div>
      </div>

      {/* Vertical Column Bar Chart */}
      <div className="rounded-2xl border border-[#d7e7f5] bg-white p-4 sm:p-5">
        <div className="overflow-x-auto pb-2">
          <div className="min-w-[680px]">
            <div className="flex">
              {/* Y-Axis Labels */}
              <div className="flex h-[220px] w-10 shrink-0 flex-col justify-between pr-2 pb-1 text-right text-[12px] font-semibold text-[#556b82] tabular-nums">
                {yTicks.map((tick) => (
                  <span key={tick} className="leading-none">
                    {tick}
                  </span>
                ))}
              </div>

              {/* Plot Area */}
              <div className="relative h-[220px] flex-1">
                {/* Horizontal gridlines */}
                <div className="pointer-events-none absolute inset-0 flex flex-col justify-between pb-1">
                  {yTicks.map((tick) => (
                    <div
                      key={tick}
                      className={`w-full border-t ${
                        tick === 0 ? 'border-[#9ab7d1]' : 'border-dashed border-[#dce8f3]'
                      }`}
                    />
                  ))}
                </div>

                {/* Columns */}
                <div className="relative z-10 grid h-full grid-cols-[repeat(20,minmax(0,1fr))] items-end gap-1.5 px-1 pb-1">
                  {items.map((item) => {
                    const heightPct =
                      item.count > 0
                        ? Math.max(6, Math.round((item.count / yAxisMax) * 100))
                        : 0;
                    const isHighlighted =
                      hoveredIndex === item.idx || activeIndex === item.idx;
                    const hasData = item.count > 0;

                    return (
                      <button
                        key={item.idx}
                        type="button"
                        onMouseEnter={() => setHoveredIndex(item.idx)}
                        onMouseLeave={() => setHoveredIndex(null)}
                        onFocus={() => setHoveredIndex(item.idx)}
                        onBlur={() => setHoveredIndex(null)}
                        onClick={() => onSelectSituation(item.idx)}
                        title={`Tình huống ${item.idx + 1}: ${item.title} (${item.count} lượt làm)`}
                        aria-label={`Tình huống ${item.idx + 1}: ${item.count} lượt làm`}
                        className="group flex h-full cursor-pointer flex-col items-center justify-end border-0 bg-transparent p-0 focus:outline-none"
                      >
                        <span
                          className={`mb-1 text-[11px] font-bold leading-none tabular-nums transition ${
                            isHighlighted
                              ? 'text-[#073b78]'
                              : hasData
                              ? 'text-[#075da8]'
                              : 'text-[#9bb0c3]'
                          }`}
                        >
                          {item.count > 0 ? item.count : ''}
                        </span>
                        <div className="flex h-[calc(100%-22px)] w-full items-end justify-center">
                          <div
                            className={`w-full max-w-[28px] rounded-t-md transition-all duration-300 ${
                              isHighlighted
                                ? 'bg-[#073b78] shadow-sm'
                                : hasData
                                ? 'bg-[#0877d9] group-hover:bg-[#075da8]'
                                : 'bg-[#e6eff7] group-hover:bg-[#cfe1f2]'
                            }`}
                            style={{
                              height: hasData ? `${heightPct}%` : '4px',
                            }}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* X-Axis Labels */}
            <div className="flex pl-10">
              <div className="grid flex-1 grid-cols-[repeat(20,minmax(0,1fr))] gap-1.5 px-1 pt-2">
                {items.map((item) => {
                  const isHighlighted =
                    hoveredIndex === item.idx || activeIndex === item.idx;
                  return (
                    <button
                      key={`x-${item.idx}`}
                      type="button"
                      onMouseEnter={() => setHoveredIndex(item.idx)}
                      onMouseLeave={() => setHoveredIndex(null)}
                      onClick={() => onSelectSituation(item.idx)}
                      className={`cursor-pointer rounded border-0 bg-transparent px-0 py-0.5 text-center text-[11px] font-semibold tabular-nums transition ${
                        isHighlighted
                          ? 'bg-[#e8f3fc] text-[#073b78]'
                          : 'text-[#4f657a] hover:text-[#073b78]'
                      }`}
                    >
                      TH{item.idx + 1}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Focused situation detail strip */}
        {focusedItem ? (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#d7e7f5] bg-[#f4faff] px-4 py-3 text-[15px]">
            <div className="min-w-0 flex-1">
              <b className="text-[#073b78]">
                Tình huống {focusedItem.idx + 1}: {focusedItem.title}
              </b>
              <div className="mt-0.5 text-[14px] text-[#4f657a] tabular-nums">
                Đã có <b className="text-[#075da8]">{focusedItem.count} lượt</b>{' '}
                học sinh thực hành
                {focusedItem.count > 0 && (
                  <>
                    {' '}
                    ·{' '}
                    <span className="text-[#0d5f3d] font-semibold">
                      {focusedItem.bestPct}% chọn phương án phù hợp (
                      {focusedItem.bestCount}/{focusedItem.count})
                    </span>
                  </>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => onSelectSituation(focusedItem.idx)}
              className="min-h-[38px] shrink-0 cursor-pointer rounded-lg bg-[#0877d9] px-3.5 py-1.5 text-[14px] font-semibold text-white transition hover:bg-[#0663b8]"
            >
              Mở tình huống →
            </button>
          </div>
        ) : (
          <p className="m-0 mt-3 rounded-xl bg-[#f4faff] px-4 py-3 text-center text-[15px] text-[#4f657a]">
            Chưa có lượt làm tình huống nào. Khi học sinh chọn phương án và bấm
            &ldquo;Gửi lựa chọn và xem gợi ý&rdquo;, cột thống kê sẽ tự động tăng
            ngay tại đây!
          </p>
        )}
      </div>
    </section>
  );
};
