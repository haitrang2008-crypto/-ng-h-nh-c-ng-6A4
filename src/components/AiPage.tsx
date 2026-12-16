import React, { useState } from 'react';
import { getSimulatedAiReply } from '../data/content';
import { RecordItem, Session } from '../types';

interface ChatMessage {
  who: string;
  text: string;
  isAi: boolean;
}

interface AiPageProps {
  session: Session | null;
  isGoogleConnected: boolean;
  onSendToTeacher: (record: Omit<RecordItem, 'id' | 'time' | 'status'>) => void;
  onRequireLogin: () => void;
  onNotify: (type: 'success' | 'error' | 'info', message: string) => void;
}

export const AiPage: React.FC<AiPageProps> = ({
  session,
  isGoogleConnected,
  onSendToTeacher,
  onRequireLogin,
  onNotify,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      who: 'Trợ lý cảm xúc',
      text: 'Chào em! Em có thể hỏi về cảm xúc, tình bạn, mâu thuẫn hoặc cách bình tĩnh.',
      isAi: true,
    },
  ]);
  const [question, setQuestion] = useState('');
  const [lastQuestion, setLastQuestion] = useState('');

  const handleAskAi = (e: React.FormEvent) => {
    e.preventDefault();
    const q = question.trim();
    if (!q) return;
    setLastQuestion(q);
    const aiText = getSimulatedAiReply(q);
    setMessages((prev) => [
      ...prev,
      { who: 'Em', text: q, isAi: false },
      { who: 'Trợ lý AI mô phỏng', text: aiText, isAi: true },
    ]);
    setQuestion('');
  };

  const handleSendToTeacher = () => {
    const q = question.trim() || lastQuestion;
    if (!q) {
      onNotify('info', 'Em hãy nhập câu hỏi trước.');
      return;
    }
    if (!session) {
      onNotify('info', 'Đăng nhập để gửi câu hỏi cho giáo viên.');
      onRequireLogin();
      return;
    }
    onSendToTeacher({
      cls: '6A4',
      student: session.user,
      owner: session.user,
      type: 'Hỏi đáp',
      title: 'Câu hỏi gửi giáo viên',
      content: q,
    });
    if (question.trim()) {
      setLastQuestion(question.trim());
      setQuestion('');
    }
  };

  return (
    <div className="rounded-2xl border border-[#d7e7f5] bg-white p-6 shadow-sm">
      <h3 className="m-0 mb-4 text-2xl font-bold text-[#073b78]">
        🤖 Hỏi – đáp cùng AI
      </h3>

      <div className="mb-4 rounded-xl border border-[#f4dfad] bg-[#fff8e8] p-4 text-[16px] leading-relaxed text-[#17324d]">
        AI trong trang này trả lời gợi ý theo từ khóa. Không nhập mật khẩu hay
        thông tin riêng tư nhạy cảm.{' '}
        {isGoogleConnected
          ? 'Khi bấm "Gửi câu hỏi cho giáo viên", câu hỏi sẽ được lưu vào Google Sheets trên Google Drive của giáo viên.'
          : 'Khi bấm "Gửi câu hỏi cho giáo viên", câu hỏi sẽ được lưu lại để đồng bộ vào Google Sheets trên Google Drive của giáo viên.'}
      </div>

      <div className="mb-5 space-y-3">
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`whitespace-pre-wrap rounded-xl border border-[#d7e7f5] p-4 text-[17px] leading-relaxed ${
              m.isAi ? 'bg-[#eef9f4]' : 'bg-white'
            }`}
          >
            <b>{m.who}:</b> {m.text}
          </div>
        ))}
      </div>

      <form onSubmit={handleAskAi} className="grid gap-4">
        <label className="block text-[16px] font-semibold text-[#17324d]">
          Điều em muốn hỏi
          <textarea
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            required
            maxLength={1500}
            rows={4}
            placeholder="Ví dụ: Em rất tức giận khi bạn trêu chọc, em nên làm gì?"
            className="mt-2 block w-full rounded-xl border border-[#c9d9e7] px-4 py-3 text-[16px] text-[#17324d]"
          />
        </label>

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            className="min-h-[46px] cursor-pointer rounded-xl bg-[#0877d9] px-5 py-3 text-[16px] font-semibold text-white transition hover:bg-[#0663b8]"
          >
            Gửi câu hỏi
          </button>
          <button
            type="button"
            onClick={handleSendToTeacher}
            className="min-h-[46px] cursor-pointer rounded-xl border border-[#d7e7f5] bg-[#e8f3fc] px-5 py-3 text-[16px] font-semibold text-[#073b78] transition hover:bg-[#dcecfb]"
          >
            Gửi câu hỏi cho giáo viên
          </button>
        </div>
      </form>
    </div>
  );
};
