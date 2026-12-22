import React, { useRef, useState } from 'react';
import situation1Comic from '../assets/images/situation_1_comic_1797433962210.jpg';
import situation2Comic from '../assets/images/situation_2_comic_1797844040482.jpg';
import situation3Comic from '../assets/images/situation_3_comic_1797844039312.jpg';
import situation4Comic from '../assets/images/situation_4_comic_1797844043440.jpg';
import situation5Comic from '../assets/images/situation_5_comic_1797844041464.jpg';
import situation6Comic from '../assets/images/situation_6_comic_1797844043518.jpg';
import situation7Comic from '../assets/images/situation_7_comic_1797844044634.jpg';
import situation8Comic from '../assets/images/situation_8_comic_1797844136389.jpg';
import situation9Comic from '../assets/images/situation_9_comic_1797844136350.jpg';
import situation10Comic from '../assets/images/situation_10_comic_1797844137385.jpg';
import situation11Comic from '../assets/images/situation_11_comic_1797844137417.jpg';
import situation12Comic from '../assets/images/situation_12_comic_1797844136827.jpg';
import situation13Comic from '../assets/images/situation_13_comic_1797844138380.jpg';
import situation14Comic from '../assets/images/situation_14_comic_1797844344797.jpg';
import situation15Comic from '../assets/images/situation_15_comic_1797844344900.jpg';
import situation16Comic from '../assets/images/situation_16_comic_1797844345260.jpg';
import situation17Comic from '../assets/images/situation_17_comic_1797844345906.jpg';
import situation18Comic from '../assets/images/situation_18_comic_1797844347847.jpg';
import situation19Comic from '../assets/images/situation_19_comic_1797844348595.jpg';
import situation20Comic from '../assets/images/situation_20_comic_6a4_1797844474957.jpg';
import { situationData } from '../data/content';
import { SituationStat } from '../types';
import { SituationStatsChart } from './SituationStatsChart';

const SITUATION_IMAGES: Record<number, string> = {
  0: situation1Comic,
  1: situation2Comic,
  2: situation3Comic,
  3: situation4Comic,
  4: situation5Comic,
  5: situation6Comic,
  6: situation7Comic,
  7: situation8Comic,
  8: situation9Comic,
  9: situation10Comic,
  10: situation11Comic,
  11: situation12Comic,
  12: situation13Comic,
  13: situation14Comic,
  14: situation15Comic,
  15: situation16Comic,
  16: situation17Comic,
  17: situation18Comic,
  18: situation19Comic,
  19: situation20Comic,
};

interface SituationsPageProps {
  situationStats: Record<number, SituationStat>;
  onRecordSituationAttempt?: (
    index: number,
    isBest: boolean
  ) => Promise<void> | void;
  onCompleteSkill?: (skillName: string) => Promise<void> | void;
  onNotify: (type: 'success' | 'error' | 'info', message: string) => void;
}

export const SituationsPage: React.FC<SituationsPageProps> = ({
  situationStats,
  onRecordSituationAttempt,
  onCompleteSkill,
  onNotify,
}) => {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [chosenOption, setChosenOption] = useState<number | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [rewardedIndexes, setRewardedIndexes] = useState<Record<number, boolean>>({});

  const detailRef = useRef<HTMLDivElement>(null);
  const feedbackRef = useRef<HTMLDivElement>(null);

  const selectSituation = (idx: number) => {
    setSelectedIndex(idx);
    setChosenOption(null);
    setShowFeedback(false);
    setTimeout(() => {
      detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (chosenOption === null) {
      onNotify('info', 'Em hãy chọn một phương án.');
      return;
    }
    setShowFeedback(true);
    if (selectedIndex !== null && !rewardedIndexes[selectedIndex]) {
      setRewardedIndexes((prev) => ({ ...prev, [selectedIndex]: true }));
      const sit = situationData[selectedIndex];
      if (onRecordSituationAttempt && sit) {
        void onRecordSituationAttempt(selectedIndex, chosenOption === sit.best);
      }
      if (onCompleteSkill) {
        void onCompleteSkill(`Tình huống ${selectedIndex + 1}`);
      }
    }
    setTimeout(() => {
      feedbackRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      });
    }, 50);
  };

  const currentSituation =
    selectedIndex !== null ? situationData[selectedIndex] : null;

  return (
    <div className="rounded-2xl border border-[#d7e7f5] bg-white p-6 shadow-sm">
      <h3 className="m-0 mb-3 text-2xl font-bold text-[#073b78]">
        🎭 Tình huống thực tế – Em sẽ chọn cách nào?
      </h3>
      <p className="mb-4 text-[17px] leading-relaxed text-[#17324d]">
        Đọc từng tình huống gần gũi trong học tập và cuộc sống ở trường. Chọn
        cách xử lý mà em cho là phù hợp nhất, sau đó xem phản hồi và gợi ý giải
        quyết.
      </p>
      <div className="mb-5 rounded-xl border border-[#d4eafa] bg-[#eff8ff] p-4 text-[16px] leading-relaxed text-[#17324d]">
        Đây là hoạt động học tập, không phải bài kiểm tra đánh giá học sinh.
        Không có câu trả lời nào được dùng để xếp loại hay phê bình cá nhân.
      </div>

      <div className="rounded-2xl border border-[#d7e7f5] bg-white p-5">
        <h4 className="m-0 mb-2 text-xl font-bold text-[#073b78]">
          Danh sách 20 tình huống
        </h4>
        <p className="m-0 mb-4 text-[16px] text-[#4f657a]">
          Em hãy chọn một tình huống để xem nội dung và trả lời khảo sát tình
          huống đó.
        </p>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {situationData.map((_, i) => {
            const count = situationStats[i]?.count || 0;
            return (
              <button
                key={i}
                type="button"
                onClick={() => selectSituation(i)}
                className={`min-h-[46px] w-full cursor-pointer rounded-xl border px-3 py-2.5 text-[16px] font-semibold transition ${
                  selectedIndex === i
                    ? 'border-[#0877d9] bg-[#0877d9] text-white'
                    : 'border-[#d7e7f5] bg-[#e8f3fc] text-[#073b78] hover:bg-[#dcecfb]'
                }`}
              >
                <span className="block">Tình huống {i + 1}</span>
                {count > 0 && (
                  <span
                    className={`mt-0.5 block text-[12px] font-medium tabular-nums ${
                      selectedIndex === i ? 'text-[#e3f2ff]' : 'text-[#4f657a]'
                    }`}
                  >
                    {count} lượt làm
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <SituationStatsChart
        stats={situationStats}
        activeIndex={selectedIndex}
        onSelectSituation={selectSituation}
      />

      {currentSituation && selectedIndex !== null && (
        <div ref={detailRef} className="mt-5">
          <article className="rounded-2xl border border-[#d7e7f5] bg-white p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <h4 className="m-0 text-xl font-bold text-[#073b78]">
                Tình huống {selectedIndex + 1}: {currentSituation.title}
              </h4>
              <button
                type="button"
                onClick={() => {
                  setSelectedIndex(null);
                  setChosenOption(null);
                  setShowFeedback(false);
                }}
                className="min-h-[44px] cursor-pointer rounded-xl border border-[#d7e7f5] bg-[#e8f3fc] px-4 py-2 text-[15px] font-semibold text-[#073b78] transition hover:bg-[#dcecfb]"
              >
                ← Danh sách tình huống
              </button>
            </div>

            {SITUATION_IMAGES[selectedIndex] && (
              <figure className="mx-auto mt-1 mb-4 max-w-[600px] overflow-hidden rounded-2xl border-2 border-[#d7e7f5] bg-[#f8fcff] p-2 shadow-sm">
                <img
                  src={SITUATION_IMAGES[selectedIndex]}
                  alt={`Tranh minh họa Tình huống ${selectedIndex + 1}: ${currentSituation.title}`}
                  referrerPolicy="no-referrer"
                  className="block h-auto w-full rounded-xl object-cover"
                />
                <figcaption className="pt-2 pb-1 text-center text-[14px] font-medium text-[#4f657a]">
                  Tranh minh họa Tình huống {selectedIndex + 1}: {currentSituation.title}
                </figcaption>
              </figure>
            )}

            <p className="mb-4 text-[17px] leading-relaxed text-[#17324d]">
              {currentSituation.story}
            </p>

            <b className="block text-[17px] text-[#073b78]">
              Em sẽ chọn cách xử lý nào?
            </b>

            <form onSubmit={handleSubmit} className="mt-3">
              <div className="grid gap-3">
                {currentSituation.options.map((op, j) => (
                  <label
                    key={j}
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 text-[17px] leading-relaxed transition ${
                      chosenOption === j
                        ? 'border-[#0877d9] bg-[#eef7ff] font-semibold text-[#073b78]'
                        : 'border-[#d8e6f2] bg-[#f9fcff] text-[#17324d] hover:bg-[#eff7fe]'
                    }`}
                  >
                    <input
                      type="radio"
                      name={`situationChoice${selectedIndex}`}
                      value={j}
                      checked={chosenOption === j}
                      onChange={() => setChosenOption(j)}
                      className="mt-1.5 h-5 w-5 shrink-0"
                    />
                    <span>
                      {String.fromCharCode(65 + j)}. {op}
                    </span>
                  </label>
                ))}
              </div>

              <button
                type="submit"
                className="mt-4 min-h-[46px] cursor-pointer rounded-xl bg-[#0877d9] px-5 py-3 text-[16px] font-semibold text-white transition hover:bg-[#0663b8]"
              >
                Gửi lựa chọn và xem gợi ý
              </button>
            </form>

            {showFeedback && chosenOption !== null && (
              <div
                ref={feedbackRef}
                aria-live="polite"
                className="mt-4 rounded-xl border border-[#ccebdc] bg-[#eef9f4] p-5 text-[17px] leading-relaxed text-[#17324d]"
              >
                <strong className="text-[#08784c]">
                  {chosenOption === currentSituation.best
                    ? '🌟 Lựa chọn phù hợp!'
                    : '💡 Mình cùng suy nghĩ thêm nhé.'}
                </strong>
                <br />
                {currentSituation.feedback}
                <br />
                <br />
                <b>Ghi nhớ:</b> Ưu tiên bình tĩnh, tôn trọng, an toàn và tìm
                người lớn hỗ trợ khi cần.
              </div>
            )}
          </article>
        </div>
      )}
    </div>
  );
};
