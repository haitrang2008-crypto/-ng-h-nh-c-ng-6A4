import { CheckinMoodKey } from '../types';

const URGENT_PHRASES: Array<{ label: string; pattern: RegExp }> = [
  { label: 'bị đánh', pattern: /\bbị đánh\b|bi danh/i },
  { label: 'đánh nhau / hành hung', pattern: /đánh nhau|danh nhau|đánh em|danh em|xô đẩy|hành hung/i },
  { label: 'đe dọa', pattern: /đe dọa|de doa|dọa đánh|doa danh|bị dọa|bi doa/i },
  { label: 'bắt nạt / cô lập', pattern: /bắt nạt|bat nat|cô lập|co lap|tẩy chay|tay chay/i },
  { label: 'sợ đi học', pattern: /sợ đi học|so di hoc|không dám đi học|khong dam di hoc|sợ đến lớp|so den lop/i },
  { label: 'buồn chán / tuyệt vọng', pattern: /buồn chán|buon chan|tuyệt vọng|tuyet vong|chán sống|chan song/i },
  { label: 'bỏ học', pattern: /bỏ học|bo hoc|nghỉ học luôn|nghi hoc luon|muốn nghỉ học|muon nghi hoc/i },
  { label: 'tự làm hại', pattern: /tự làm hại|tu lam hai|tự làm đau|tu lam dau|tự tử|tu tu|không muốn sống|khong muon song|muốn chết|muon chet|rạch tay|rach tay/i },
  { label: 'bị xâm hại / ép buộc', pattern: /xâm hại|xam hai|bị ép|bi ep|ép buộc|ep buoc/i },
  { label: 'khẩn cấp / nguy hiểm', pattern: /khẩn cấp|khan cap|nguy hiểm|nguy hiem|cứu em|cuu em/i },
];

export function detectUrgentAlert(text: string): {
  isUrgent: boolean;
  matchedKeywords: string[];
} {
  const source = text.trim();
  if (!source) return { isUrgent: false, matchedKeywords: [] };

  const matched: string[] = [];
  for (const item of URGENT_PHRASES) {
    if (item.pattern.test(source)) {
      matched.push(item.label);
    }
    if (matched.length >= 10) break;
  }

  return {
    isUrgent: matched.length > 0,
    matchedKeywords: matched,
  };
}

export const MOOD_OPTIONS: Array<{
  key: CheckinMoodKey;
  emoji: string;
  label: string;
  color: string;
  desc: string;
}> = [
  {
    key: 'happy',
    emoji: '😊',
    label: 'Vui vẻ',
    color: '#10b981',
    desc: 'Thoải mái, hào hứng, nhiều năng lượng tích cực.',
  },
  {
    key: 'calm',
    emoji: '😌',
    label: 'Bình thường',
    color: '#0877d9',
    desc: 'Ổn định, nhẹ nhàng, mọi việc diễn ra bình thường.',
  },
  {
    key: 'anxiety',
    emoji: '😟',
    label: 'Lo lắng',
    color: '#f59e0b',
    desc: 'Bồn chồn, hồi hộp về bài vở hoặc chuyện ở lớp.',
  },
  {
    key: 'sad',
    emoji: '😢',
    label: 'Buồn bã',
    color: '#6366f1',
    desc: 'Hụt hẫng, chùng xuống hoặc muốn tâm sự.',
  },
  {
    key: 'anger',
    emoji: '😠',
    label: 'Giận dữ',
    color: '#ef4444',
    desc: 'Khó chịu, bực bội, cần hít thở để bình tĩnh.',
  },
  {
    key: 'shame',
    emoji: '😳',
    label: 'Xấu hổ / Ngại',
    color: '#ec4899',
    desc: 'Ngại ngùng, tự ti hoặc lo bị bạn nhận xét.',
  },
  {
    key: 'lonely',
    emoji: '😔',
    label: 'Cô đơn',
    color: '#64748b',
    desc: 'Thiếu kết nối, muốn có bạn hoặc thầy cô lắng nghe.',
  },
];
