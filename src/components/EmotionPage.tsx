import React, { useRef, useState } from 'react';
import {
  emotionCardMeta,
  emotionQuizData,
  scaleOptions,
} from '../data/content';
import {
  CheckinMoodKey,
  EmotionCheckin,
  EmotionKey,
  Session,
} from '../types';
import { MOOD_OPTIONS } from '../utils/urgent';

interface EmotionPageProps {
  session: Session | null;
  onCheckinMood: (checkin: Omit<EmotionCheckin, 'id'>) => Promise<void>;
  onNotify: (type: 'success' | 'error' | 'info', message: string) => void;
}

export const EmotionPage: React.FC<EmotionPageProps> = ({
  session,
  onCheckinMood,
  onNotify,
}) => {
  const [selectedMood, setSelectedMood] = useState<CheckinMoodKey>('happy');
  const [checkinName, setCheckinName] = useState('');
  const [checkinNote, setCheckinNote] = useState('');
  const [checkinBusy, setCheckinBusy] = useState(false);
  const [checkedInToday, setCheckedInToday] = useState(false);

  const [activeKey, setActiveKey] = useState<EmotionKey | null>(null);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [resultText, setResultText] = useState<{
    score: number;
    message: string;
  } | null>(null);

  const quizRef = useRef<HTMLDivElement>(null);

  const handleCheckinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const moodMeta = MOOD_OPTIONS.find((m) => m.key === selectedMood);
    if (!moodMeta) return;
    setCheckinBusy(true);
    try {
      const displayStudent =
        checkinName.trim() || session?.user || 'Học sinh 6A4';
      await onCheckinMood({
        mood: moodMeta.key,
        moodLabel: moodMeta.label,
        student: displayStudent,
        note: checkinNote.trim(),
        time: new Date().toLocaleString('vi-VN'),
      });
      setCheckinNote('');
      setCheckedInToday(true);
    } finally {
      setCheckinBusy(false);
    }
  };

  const openQuiz = (key: EmotionKey) => {
    setActiveKey(key);
    setAnswers({});
    setResultText(null);
    setTimeout(() => {
      quizRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  };

  const handleSubmit = () => {
    if (!activeKey) return;
    for (let i = 0; i < 5; i++) {
      if (answers[i] === undefined) {
        onNotify('info', 'Em hãy trả lời đủ 5 câu hỏi nhé.');
        return;
      }
    }
    const score = [0, 1, 2, 3, 4].reduce((sum, idx) => sum + answers[idx], 0);
    let message = '';
    if (activeKey === 'happy') {
      message =
        score >= 11
          ? 'Em đang ghi nhận khá nhiều cảm xúc tích cực. Hãy tiếp tục duy trì những hoạt động lành mạnh và chia sẻ niềm vui.'
          : score >= 6
          ? 'Niềm vui của em có lúc nhiều, có lúc ít. Hãy chú ý những hoạt động giúp em cảm thấy thoải mái.'
          : 'Gần đây em có thể chưa cảm nhận được nhiều niềm vui. Hãy thử trò chuyện với người em tin tưởng và tham gia hoạt động em yêu thích.';
    } else {
      message =
        score <= 4
          ? 'Những biểu hiện này hiện xuất hiện ít. Em vẫn nên quan sát cảm xúc của mình và duy trì cách chăm sóc bản thân tích cực.'
          : score <= 9
          ? 'Một số biểu hiện xuất hiện ở mức thỉnh thoảng. Em hãy thử áp dụng kỹ năng phù hợp và chia sẻ nếu điều đó làm em khó chịu.'
          : 'Nhiều biểu hiện đang xuất hiện thường xuyên. Em nên trao đổi với giáo viên chủ nhiệm, cha mẹ hoặc người lớn em tin tưởng để được hỗ trợ.';
    }
    setResultText({ score, message });
  };

  const activeQuiz = activeKey ? emotionQuizData[activeKey] : null;

  return (
    <div className="space-y-5">
      {/* Daily Mood Check-in */}
      <div className="rounded-2xl border border-[#cce4d8] bg-gradient-to-br from-[#f6fcf8] via-white to-[#eff8ff] p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="m-0 text-2xl font-bold text-[#073b78]">
            🌈 Check-in cảm xúc hôm nay
          </h3>
          <span className="rounded-xl border border-[#b9e6d0] bg-[#eef9f4] px-3 py-1.5 text-[14px] font-semibold text-[#0d5f3d]">
            🍃 +1 lá cho Cây cảm xúc 6A4
          </span>
        </div>
        <p className="mt-2 mb-4 text-[17px] leading-relaxed text-[#17324d]">
          Hôm nay em cảm thấy thế nào? Chọn biểu tượng cảm xúc phù hợp nhất và
          gửi về góc chung của lớp 6A4 nhé.
        </p>

        <form onSubmit={handleCheckinSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-7">
            {MOOD_OPTIONS.map((mood) => {
              const active = selectedMood === mood.key;
              return (
                <button
                  key={mood.key}
                  type="button"
                  onClick={() => setSelectedMood(mood.key)}
                  className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border p-3 text-center transition ${
                    active
                      ? 'border-[#0877d9] bg-[#e8f3fc] shadow-sm ring-2 ring-[#0877d9]/30'
                      : 'border-[#d7e7f5] bg-white hover:bg-[#f4f9fe]'
                  }`}
                >
                  <span className="text-3xl leading-none" aria-hidden="true">
                    {mood.emoji}
                  </span>
                  <span className="mt-2 text-[15px] font-bold text-[#073b78]">
                    {mood.label}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block text-[15px] font-semibold text-[#17324d]">
              Tên hoặc biệt danh (không bắt buộc)
              <input
                value={checkinName}
                onChange={(e) => setCheckinName(e.target.value)}
                maxLength={80}
                placeholder={session?.user || 'Để trống nếu muốn ghi Học sinh 6A4'}
                className="mt-1.5 block w-full rounded-xl border border-[#c9d9e7] bg-white px-4 py-2.5 text-[16px] text-[#17324d]"
              />
            </label>
            <label className="block text-[15px] font-semibold text-[#17324d]">
              Ghi chú ngắn hôm nay (không bắt buộc)
              <input
                value={checkinNote}
                onChange={(e) => setCheckinNote(e.target.value)}
                maxLength={250}
                placeholder="Ví dụ: Hôm nay em vui vì được bạn giúp đỡ..."
                className="mt-1.5 block w-full rounded-xl border border-[#c9d9e7] bg-white px-4 py-2.5 text-[16px] text-[#17324d]"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={checkinBusy}
              className="min-h-[46px] cursor-pointer rounded-xl bg-[#0877d9] px-5 py-2.5 text-[16px] font-semibold text-white transition hover:bg-[#0663b8] disabled:opacity-60"
            >
              {checkinBusy ? 'Đang gửi check-in...' : '🍃 Gửi check-in cảm xúc'}
            </button>
            {checkedInToday && (
              <span className="text-[15px] font-semibold text-[#0d5f3d]">
                ✓ Đã ghi nhận cảm xúc và thêm 1 lá xanh cho Cây lớp 6A4!
              </span>
            )}
          </div>
        </form>
      </div>

      <div className="rounded-2xl border border-[#d7e7f5] bg-white p-6 shadow-sm">
        <h3 className="m-0 mb-3 text-2xl font-bold text-[#073b78]">
          💗 Góc cảm xúc – 5 câu tự nhận biết
        </h3>
        <p className="mb-5 text-[17px] leading-relaxed text-[#17324d]">
          Chọn một trạng thái để làm 5 câu hỏi tự nhận biết. Em hãy trả lời theo
          cảm nhận của mình trong 7 ngày gần đây.
        </p>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {emotionCardMeta.map((card) => (
            <div
              key={card.key}
              className="flex flex-col justify-between rounded-2xl border border-[#d7e7f5] bg-white p-5"
            >
              <div>
                <h4 className="m-0 mb-2 text-[19px] font-bold text-[#07569c]">
                  {card.title}
                </h4>
                <p className="m-0 mb-4 text-[16px] leading-relaxed text-[#4f657a]">
                  {card.desc}
                </p>
              </div>
              <button
                type="button"
                onClick={() => openQuiz(card.key)}
                className="min-h-[44px] w-full cursor-pointer rounded-xl border border-[#d7e7f5] bg-[#e8f3fc] px-4 py-2.5 text-[16px] font-semibold text-[#073b78] transition hover:bg-[#dcecfb]"
              >
                Làm 5 câu nhận biết
              </button>
            </div>
          ))}
        </div>
      </div>

      {activeQuiz && (
        <div
          ref={quizRef}
          className="rounded-2xl border border-[#d7e7f5] bg-white p-6 shadow-sm"
        >
          <h3 className="m-0 mb-3 text-2xl font-bold text-[#073b78]">
            {activeQuiz.title}
          </h3>
          <div className="mb-5 rounded-xl border border-[#d4eafa] bg-[#eff8ff] p-4 text-[16px] leading-relaxed text-[#17324d]">
            Chọn một mức độ phù hợp với em trong 7 ngày gần đây. Đây là phiếu tự
            nhận biết để tham khảo, không phải bài kiểm tra hay chẩn đoán tâm lý.
          </div>

          <div className="space-y-4">
            {activeQuiz.questions.map((question, qIndex) => (
              <fieldset
                key={qIndex}
                className="rounded-xl border border-[#d7e7f5] p-4"
              >
                <legend className="px-1.5 text-[17px] font-bold text-[#073b78]">
                  Câu {qIndex + 1}. {question}
                </legend>
                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {scaleOptions.map(([label, val]) => (
                    <label
                      key={val}
                      className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-[16px] transition ${
                        answers[qIndex] === val
                          ? 'border-[#0877d9] bg-[#eef7ff] font-semibold text-[#073b78]'
                          : 'border-[#d8e6f2] bg-[#f9fcff] text-[#17324d] hover:bg-[#eff7fe]'
                      }`}
                    >
                      <input
                        type="radio"
                        name={`emotionQ${qIndex}`}
                        value={val}
                        checked={answers[qIndex] === val}
                        onChange={() =>
                          setAnswers((prev) => ({ ...prev, [qIndex]: val }))
                        }
                        className="h-5 w-5 shrink-0"
                      />
                      <span>{label}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleSubmit}
              className="min-h-[46px] cursor-pointer rounded-xl bg-[#0877d9] px-5 py-3 text-[16px] font-semibold text-white transition hover:bg-[#0663b8]"
            >
              Xem kết quả
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveKey(null);
                setResultText(null);
              }}
              className="min-h-[46px] cursor-pointer rounded-xl border border-[#d7e7f5] bg-[#e8f3fc] px-5 py-3 text-[16px] font-semibold text-[#073b78] transition hover:bg-[#dcecfb]"
            >
              Đóng câu hỏi
            </button>
          </div>

          {resultText && (
            <div
              className="mt-5 rounded-xl border border-[#ccebdc] bg-[#eef9f4] p-5 text-[17px] leading-relaxed text-[#17324d]"
              aria-live="polite"
            >
              <b>Kết quả tham khảo: {resultText.score}/15 điểm.</b>
              <br />
              {resultText.message}
              <br />
              <br />
              <b>Lưu ý:</b> Điểm số không kết luận em mắc vấn đề tâm lý nào. Nếu
              cảm xúc kéo dài, ảnh hưởng đến học tập/sinh hoạt hoặc em cảm thấy
              không an toàn, hãy tìm người lớn hỗ trợ trực tiếp.
            </div>
          )}
        </div>
      )}
    </div>
  );
};
