import React, { useState } from 'react';

interface GuidePageProps {
  onCompleteSkill?: (skillName: string) => Promise<void> | void;
}

const SkillPracticeButton: React.FC<{
  skillName: string;
  onCompleteSkill?: (skillName: string) => Promise<void> | void;
}> = ({ skillName, onCompleteSkill }) => {
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  if (!onCompleteSkill) return null;

  const handleClick = async () => {
    setBusy(true);
    try {
      await onCompleteSkill(skillName);
      setDone(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-5 flex flex-wrap items-center gap-3 rounded-xl border border-[#cce4d8] bg-[#f6fcf8] p-4">
      <button
        type="button"
        disabled={busy || done}
        onClick={handleClick}
        className="min-h-[44px] cursor-pointer rounded-xl bg-[#15803d] px-4 py-2.5 text-[15px] font-semibold text-white transition hover:bg-[#166534] disabled:cursor-default disabled:bg-[#22c55e]/80"
      >
        {done
          ? '✓ Đã ghi nhận (+1 lá cho Cây 6A4)'
          : busy
          ? 'Đang ghi nhận...'
          : '✅ Em đã thực hành kỹ năng này (+1 lá cho Cây 6A4)'}
      </button>
      <span className="text-[14px] text-[#4f657a]">
        Hoàn thành kỹ năng giúp Cây cảm xúc lớp 6A4 mọc thêm 1 lá xanh.
      </span>
    </div>
  );
};

export const SkillsPage: React.FC<GuidePageProps> = ({ onCompleteSkill }) => (
  <div className="rounded-2xl border border-[#d7e7f5] bg-white p-6 shadow-sm">
    <h3 className="m-0 mb-4 text-2xl font-bold text-[#073b78]">
      🧠 Kỹ năng kiểm soát cảm xúc
    </h3>
    <ol className="m-0 list-decimal space-y-3 pl-6 text-[18px] leading-relaxed text-[#17324d]">
      <li>Dừng lại, không phản ứng ngay khi đang nóng giận.</li>
      <li>Hít thở chậm vài lần để cơ thể dịu lại.</li>
      <li>Gọi tên cảm xúc: “Mình đang buồn/tức giận vì...”.</li>
      <li>Suy nghĩ cách ứng xử không làm tổn thương ai.</li>
      <li>Chia sẻ với giáo viên hoặc người thân tin cậy.</li>
    </ol>
    <SkillPracticeButton
      skillName="Kiểm soát cảm xúc"
      onCompleteSkill={onCompleteSkill}
    />
  </div>
);

export const ConflictPage: React.FC<GuidePageProps> = ({ onCompleteSkill }) => (
  <div className="rounded-2xl border border-[#d7e7f5] bg-white p-6 shadow-sm">
    <h3 className="m-0 mb-4 text-2xl font-bold text-[#073b78]">
      🤝 Kỹ năng giải quyết mâu thuẫn
    </h3>
    <ol className="m-0 list-decimal space-y-3 pl-6 text-[18px] leading-relaxed text-[#17324d]">
      <li>Bình tĩnh, không xúc phạm hoặc dùng bạo lực.</li>
      <li>Lắng nghe ý kiến của mỗi người.</li>
      <li>Nói về cảm xúc bằng câu “Mình cảm thấy... khi...”.</li>
      <li>Cùng tìm giải pháp phù hợp.</li>
      <li>Nhờ giáo viên hỗ trợ nếu mâu thuẫn kéo dài.</li>
    </ol>
    <SkillPracticeButton
      skillName="Giải quyết mâu thuẫn"
      onCompleteSkill={onCompleteSkill}
    />
  </div>
);

export const SafetyPage: React.FC<GuidePageProps> = ({ onCompleteSkill }) => (
  <div className="rounded-2xl border border-[#d7e7f5] bg-white p-6 shadow-sm">
    <h3 className="m-0 mb-4 text-2xl font-bold text-[#073b78]">
      🛡️ Phòng tránh bắt nạt và bạo lực học đường
    </h3>
    <ul className="m-0 mb-5 list-disc space-y-3 pl-6 text-[18px] leading-relaxed text-[#17324d]">
      <li>
        Nhận biết hành vi trêu chọc có chủ đích, cô lập, đe dọa, đánh hoặc làm
        nhục.
      </li>
      <li>Không tham gia, cổ vũ hoặc chia sẻ nội dung bắt nạt trên mạng.</li>
      <li>Báo người lớn an toàn; không tự đặt mình vào nguy hiểm.</li>
      <li>Người bị bắt nạt không có lỗi khi tìm kiếm sự giúp đỡ.</li>
    </ul>
    <div className="rounded-xl border border-[#f4dfad] bg-[#fff8e8] p-4 text-[17px] leading-relaxed text-[#17324d]">
      Website và AI không phải kênh cấp cứu. Khi có nguy hiểm tức thời, hãy tìm
      người lớn ở gần và hỗ trợ khẩn cấp phù hợp.
    </div>
    <SkillPracticeButton
      skillName="Phòng tránh bắt nạt"
      onCompleteSkill={onCompleteSkill}
    />
  </div>
);
