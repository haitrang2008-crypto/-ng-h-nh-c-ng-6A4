import React from 'react';

export const SkillsPage: React.FC = () => (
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
  </div>
);

export const ConflictPage: React.FC = () => (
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
  </div>
);

export const SafetyPage: React.FC = () => (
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
  </div>
);
