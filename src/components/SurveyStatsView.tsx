import React, { useState } from 'react';
import { surveyQuestions } from '../data/content';
import { SurveyResponse } from '../types';

interface SurveyStatsViewProps {
  surveys: SurveyResponse[];
}

const PIE_COLORS = [
  '#0877d9',
  '#10b981',
  '#f59e0b',
  '#ef4444',
  '#8b5cf6',
  '#06b6d4',
  '#ec4899',
  '#64748b',
];

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describePieSlice(
  cx: number,
  cy: number,
  r: number,
  startAngle: number,
  endAngle: number
) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
  return [
    'M',
    cx,
    cy,
    'L',
    start.x,
    start.y,
    'A',
    r,
    r,
    0,
    largeArcFlag,
    0,
    end.x,
    end.y,
    'Z',
  ].join(' ');
}

interface QuestionPieCardProps {
  questionId: string;
  text: string;
  multi?: boolean;
  options: string[];
  surveys: SurveyResponse[];
}

const QuestionPieCard: React.FC<QuestionPieCardProps> = ({
  questionId,
  text,
  multi,
  options,
  surveys,
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const totalForQ = surveys.filter(
    (x) => (x.answers[questionId] || []).length > 0
  ).length;

  const items = options.map((op, idx) => {
    const count = surveys.filter((x) =>
      (x.answers[questionId] || []).includes(op)
    ).length;
    const respondentPct = totalForQ ? Math.round((count / totalForQ) * 100) : 0;
    return {
      label: op,
      count,
      respondentPct,
      color: PIE_COLORS[idx % PIE_COLORS.length],
    };
  });

  const totalVotes = items.reduce((sum, item) => sum + item.count, 0);

  let currentAngle = 0;
  const slices = items.map((item, idx) => {
    const share = totalVotes > 0 ? item.count / totalVotes : 0;
    const sweep = share * 360;
    const startAngle = currentAngle;
    const endAngle = currentAngle + sweep;
    const midAngle = startAngle + sweep / 2;
    currentAngle = endAngle;
    return {
      ...item,
      idx,
      sharePct: Math.round(share * 100),
      startAngle,
      endAngle,
      midAngle,
      sweep,
    };
  });

  const cx = 100;
  const cy = 100;
  const radius = 88;

  return (
    <div className="rounded-xl border border-[#d7e7f5] bg-white p-5">
      <b className="block text-[17px] leading-snug text-[#17324d]">{text}</b>
      <div className="mt-1 text-[15px] text-[#556b82]">
        {totalForQ} lượt trả lời câu này
        {multi ? ' · có thể chọn nhiều phương án' : ''}
      </div>

      <div className="mt-4 grid grid-cols-1 items-center gap-6 md:grid-cols-[210px_1fr]">
        {/* SVG Pie Chart */}
        <div className="flex justify-center">
          <svg
            width="200"
            height="200"
            viewBox="0 0 200 200"
            role="img"
            aria-label={`Biểu đồ tròn thống kê: ${text}`}
            className="overflow-visible"
          >
            {totalVotes === 0 ? (
              <g>
                <circle
                  cx={cx}
                  cy={cy}
                  r={radius}
                  fill="#edf3f8"
                  stroke="#d7e7f5"
                  strokeWidth="2"
                />
                <text
                  x={cx}
                  y={cy}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill="#64748b"
                  fontSize="14"
                  fontWeight="600"
                >
                  Chưa có dữ liệu
                </text>
              </g>
            ) : (
              slices.map((slice) => {
                if (slice.count === 0) return null;
                const isHovered = hoveredIdx === slice.idx;
                const labelPos = polarToCartesian(
                  cx,
                  cy,
                  radius * 0.62,
                  slice.midAngle
                );

                if (slice.sweep >= 359.99) {
                  return (
                    <g
                      key={slice.label}
                      onMouseEnter={() => setHoveredIdx(slice.idx)}
                      onMouseLeave={() => setHoveredIdx(null)}
                      className="cursor-pointer"
                    >
                      <circle
                        cx={cx}
                        cy={cy}
                        r={isHovered ? radius + 3 : radius}
                        fill={slice.color}
                        stroke="#ffffff"
                        strokeWidth="2"
                      />
                      <text
                        x={cx}
                        y={cy}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fill="#ffffff"
                        fontSize="15"
                        fontWeight="700"
                      >
                        {slice.sharePct}%
                      </text>
                    </g>
                  );
                }

                return (
                  <g
                    key={slice.label}
                    onMouseEnter={() => setHoveredIdx(slice.idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    className="cursor-pointer"
                    style={{
                      transform: isHovered ? 'scale(1.03)' : 'scale(1)',
                      transformOrigin: '100px 100px',
                      transition: 'transform 150ms ease',
                    }}
                  >
                    <path
                      d={describePieSlice(
                        cx,
                        cy,
                        radius,
                        slice.startAngle,
                        slice.endAngle
                      )}
                      fill={slice.color}
                      stroke="#ffffff"
                      strokeWidth="2"
                    />
                    {slice.sharePct >= 8 && (
                      <text
                        x={labelPos.x}
                        y={labelPos.y}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fill="#ffffff"
                        fontSize="13"
                        fontWeight="700"
                        className="pointer-events-none"
                      >
                        {slice.sharePct}%
                      </text>
                    )}
                  </g>
                );
              })
            )}
          </svg>
        </div>

        {/* Legend & exact counts */}
        <div className="space-y-2">
          {slices.map((item) => {
            const isHovered = hoveredIdx === item.idx;
            return (
              <div
                key={item.label}
                onMouseEnter={() => setHoveredIdx(item.idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className={`flex items-center justify-between gap-3 rounded-lg px-3 py-2 text-[16px] transition ${
                  isHovered ? 'bg-[#eff8ff]' : 'bg-transparent'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className="h-4 w-4 shrink-0 rounded-sm"
                    style={{ backgroundColor: item.color }}
                    aria-hidden="true"
                  />
                  <span className="text-[#17324d]">{item.label}</span>
                </div>
                <b className="shrink-0 text-[#073b78] tabular-nums">
                  {item.count} ({item.respondentPct}%)
                </b>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const SurveyStatsView: React.FC<SurveyStatsViewProps> = ({ surveys }) => {
  if (!surveys.length) {
    return (
      <p className="m-0 text-[17px] text-[#4f657a]">
        Chưa có lượt khảo sát.
      </p>
    );
  }

  const totalSelections = surveys.reduce(
    (sum, s) => sum + Object.values(s.answers).flat().length,
    0
  );

  let lastGroup = '';

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-[#d7e7f5] bg-[#f2f8ff] p-4">
          <b className="block text-2xl text-[#073b78] tabular-nums">
            {surveys.length}
          </b>
          <span className="text-[15px] text-[#4f657a]">Lượt khảo sát</span>
        </div>
        <div className="rounded-xl border border-[#d7e7f5] bg-[#f2f8ff] p-4">
          <b className="block text-2xl text-[#073b78] tabular-nums">
            {new Set(surveys.map((x) => x.className)).size}
          </b>
          <span className="text-[15px] text-[#4f657a]">Lớp tham gia</span>
        </div>
        <div className="rounded-xl border border-[#d7e7f5] bg-[#f2f8ff] p-4">
          <b className="block text-2xl text-[#073b78] tabular-nums">
            {new Set(surveys.map((x) => x.student)).size}
          </b>
          <span className="text-[15px] text-[#4f657a]">Người tham gia</span>
        </div>
        <div className="rounded-xl border border-[#d7e7f5] bg-[#f2f8ff] p-4">
          <b className="block text-2xl text-[#073b78] tabular-nums">
            {totalSelections}
          </b>
          <span className="text-[15px] text-[#4f657a]">Lượt lựa chọn</span>
        </div>
      </div>

      {surveyQuestions.map((q) => {
        const showHeading = q.group !== lastGroup;
        lastGroup = q.group;

        return (
          <React.Fragment key={q.id}>
            {showHeading && (
              <h4 className="mt-6 mb-2 text-xl font-bold text-[#073b78]">
                {q.group}
              </h4>
            )}
            <QuestionPieCard
              questionId={q.id}
              text={q.text}
              multi={q.multi}
              options={q.opts}
              surveys={surveys}
            />
          </React.Fragment>
        );
      })}
    </div>
  );
};
