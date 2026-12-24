import greenSchoolyardImg from '../assets/images/activity_green_schoolyard_1798036879872.jpg';
import happyClassImg from '../assets/images/activity_happy_class_1798036881240.jpg';
import kudosBoardImg from '../assets/images/activity_kudos_board_1798036883657.jpg';
import readingCornerImg from '../assets/images/activity_reading_corner_1798036883865.jpg';
import recessPlayImg from '../assets/images/activity_recess_play_1798036884134.jpg';
import { ActivityPost, PageId } from '../types';

export interface FeaturedClassActivity {
  id: string;
  title: string;
  author: string;
  time: string;
  summary: string;
  image: string;
  imageAlt: string;
  paragraphs: string[];
  highlights: string[];
  ctaLabel: string;
  ctaPage: PageId;
}

/**
 * Exclude the specific post requested for removal from public views
 * until the homeroom teacher also hides it in Quản trị -> Nội dung đã duyệt.
 */
export function isRemovedActivityPost(post: ActivityPost): boolean {
  const author = (post.author || '').trim().toLowerCase();
  const title = (post.title || '').trim().toLowerCase();
  const time = (post.time || '').trim();
  return (
    author === 'hoaian12' &&
    time === '21:50:36 21/12/2026' &&
    title === 'lớp học hạnh phúc'
  );
}

export const FEATURED_CLASS_ACTIVITIES: FeaturedClassActivity[] = [
  {
    id: 'featured-happy-class-meeting',
    title: 'Giờ sinh hoạt lớp: Cùng nhau xây dựng “Lớp học hạnh phúc”',
    author: 'GVCN 6A4',
    time: 'Tháng 12/2026',
    summary:
      'Buổi sinh hoạt ấm áp giúp các em lắng nghe nhau nhiều hơn, cùng thống nhất 5 nguyên tắc tôn trọng và yêu thương trong lớp 6A4.',
    image: happyClassImg,
    imageAlt:
      'Cô giáo chủ nhiệm và học sinh lớp 6A4 ngồi vòng tròn thảo luận sôi nổi trong giờ sinh hoạt lớp',
    paragraphs: [
      'Trong giờ sinh hoạt cuối tuần, tập thể lớp 6A4 đã ngồi thành vòng tròn nhỏ để cùng nhau trò chuyện về chủ đề “Một lớp học khiến em muốn đến mỗi ngày”. Không khí rất gần gũi, bạn nào cũng mạnh dạn chia sẻ cảm nghĩ của mình.',
      'Nhiều ý kiến rất giản dị nhưng đầy ý nghĩa đã được các em ghi lại: chào nhau bằng nụ cười buổi sáng, không trêu chọc ngoại hình của bạn, sẵn sàng nhường nhau khi làm việc nhóm và biết nói lời cảm ơn – xin lỗi kịp thời.',
      'Khi mỗi thành viên đều cảm thấy an toàn và được lắng nghe, lớp học không chỉ là nơi học chữ mà còn trở thành mái nhà thứ hai đầy tiếng cười của cả tập thể 6A4.',
    ],
    highlights: [
      'Tôn trọng sự khác biệt của từng bạn trong lớp.',
      'Lắng nghe trọn vẹn trước khi nhận xét hay góp ý.',
      'Chủ động hỏi thăm khi thấy bạn ngồi buồn hoặc gặp khó khăn.',
    ],
    ctaLabel: 'Ghi cảm xúc hôm nay',
    ctaPage: 'emotion',
  },
  {
    id: 'featured-kudos-tree-board',
    title: 'Sôi nổi ngày hội gắn lời khen lên bảng Cây cảm xúc 6A4',
    author: 'GVCN 6A4',
    time: 'Tháng 12/2026',
    summary:
      'Những mẩu giấy hình trái tim và chiếc lá mang theo lời cảm ơn mộc mạc đã phủ kín góc bảng tin lớp học.',
    image: kudosBoardImg,
    imageAlt:
      'Học sinh lớp 6A4 tươi cười gắn những mẩu giấy hình trái tim lên bảng Cây cảm xúc trong lớp học',
    paragraphs: [
      'Cuối tuần vừa qua, các bạn tổ văn nghệ và ban cán sự lớp 6A4 đã cùng trang trí một Cây cảm xúc bằng giấy màu ngay góc lớp. Mỗi chiếc lá, bông hoa là một lời cảm ơn chân thành gửi đến người bạn ngồi cạnh.',
      'Những dòng chữ ngắn như “Cảm ơn cậu đã giảng lại bài toán hôm qua”, “Cậu trực nhật rất sạch” hay “Chúc cậu tuần mới nhiều điểm tốt” khiến ai đọc cũng mỉm cười thật lâu.',
      'Hoạt động này cũng được kết nối trực tiếp với Góc lời khen bạn bè trên trang web của lớp để các em có thể lan tỏa năng lượng tích cực mỗi ngày.',
    ],
    highlights: [
      'Mỗi lời khen cụ thể giúp bạn thêm tự tin và vui vẻ.',
      'Lớp cùng duy trì thói quen nói lời hay, cư xử đẹp mỗi ngày.',
      'Bông hoa trên Cây cảm xúc trực tuyến cũng lớn lên theo từng lời khen được duyệt.',
    ],
    ctaLabel: 'Gửi lời khen cho bạn',
    ctaPage: 'kudos',
  },
  {
    id: 'featured-green-schoolyard',
    title: 'Thứ Bảy xanh: Chăm sóc vườn hoa và sân trường THCS Nậm Tăm',
    author: 'Ban cán sự 6A4',
    time: 'Tháng 12/2026',
    summary:
      'Các bạn lớp 6A4 hăng say tưới cây, quét lá và giữ góc hành lang luôn xanh – sạch – đẹp mỗi buổi sáng.',
    image: greenSchoolyardImg,
    imageAlt:
      'Học sinh lớp 6A4 vui vẻ tưới hoa và quét lá trên sân trường rợp bóng cây xanh',
    paragraphs: [
      'Dưới nắng sớm se lạnh vùng cao Nậm Tăm, tập thể lớp 6A4 đã chia thành từng nhóm nhỏ để chăm sóc những chậu hoa dọc lối đi và dọn sạch lá khô quanh sân trường.',
      'Không ai bảo ai, bạn cầm bình tưới, bạn nhặt giấy vụn, bạn quét sân — chỉ một buổi sáng ngắn ngủi mà góc sân nhỏ đã rực rỡ và gọn gàng hơn hẳn.',
      'Hoạt động lao động nhẹ nhàng không chỉ giúp cảnh quan trường thêm đẹp mà còn rèn cho các em tinh thần tự giác, biết yêu thiên nhiên và phối hợp ăn ý cùng bạn bè.',
    ],
    highlights: [
      'Mỗi tổ phụ trách chăm sóc 3–4 chậu hoa theo lịch trực tuần.',
      'Bỏ rác đúng nơi quy định và tiết kiệm nước khi tưới cây.',
      'Giữ không gian lớp học luôn thoáng mát, trong lành.',
    ],
    ctaLabel: 'Khám phá Góc đọc nhanh',
    ctaPage: 'home',
  },
  {
    id: 'featured-reading-corner',
    title: 'Góc đọc sách giờ ra chơi – nuôi dưỡng thói quen đọc mỗi ngày',
    author: 'Tổ thư viện 6A4',
    time: 'Tháng 12/2026',
    summary:
      'Góc nhỏ cạnh cửa sổ lớp học trở thành điểm hẹn yên bình để các em cùng chia sẻ truyện ngắn và sách kỹ năng sống.',
    image: readingCornerImg,
    imageAlt:
      'Nhóm học sinh lớp 6A4 ngồi quây quần đọc sách bên cửa sổ đầy nắng trong góc thư viện lớp',
    paragraphs: [
      'Tận dụng khoảng trống thoáng sáng cạnh cửa sổ, lớp 6A4 đã sắp xếp lại giá sách nhỏ với nhiều đầu sách truyện thiếu nhi, sách khoa học vui và sách kỹ năng giao tiếp tuổi học trò.',
      'Cứ vào giờ ra chơi giữa buổi, nhiều nhóm bạn lại rủ nhau ngồi đọc chung một cuốn truyện hay, trao đổi cảm nhận về nhân vật mình yêu thích và giữ gìn sách rất cẩn thận.',
      'Chỉ cần 10 phút đọc sách mỗi ngày cũng giúp vốn từ phong phú hơn, tâm trí dịu lại sau giờ học căng thẳng và gắn kết tình bạn theo cách thật nhẹ nhàng.',
    ],
    highlights: [
      'Giữ trật tự nhẹ nhàng để bạn xung quanh thoải mái đọc sách.',
      'Xếp sách ngay ngắn đúng ngăn sau khi đọc xong.',
      'Khuyến khích mỗi bạn giới thiệu một cuốn sách hay mỗi tháng.',
    ],
    ctaLabel: 'Mở Thư viện tài liệu',
    ctaPage: 'library',
  },
  {
    id: 'featured-recess-jump-rope',
    title: 'Rộn ràng giờ ra chơi với trò chơi nhảy dây tập thể của 6A4',
    author: 'Lớp phó đời sống 6A4',
    time: 'Tháng 12/2026',
    summary:
      'Rời xa màn hình điện thoại, những phút vận động ngoài sân trường giúp cả lớp thêm khỏe khoắn và thân thiết.',
    image: recessPlayImg,
    imageAlt:
      'Học sinh lớp 6A4 vui vẻ cùng nhau chơi nhảy dây tập thể giữa sân trường đầy nắng',
    paragraphs: [
      'Tiếng trống báo giờ ra chơi vừa vang lên, góc sân trước lớp 6A4 đã rộn rã tiếng cười và tiếng đếm nhịp. Các bạn cùng nhau thay phiên quay dây, vào nhịp nhảy và cổ vũ nhiệt tình cho từng lượt.',
      'Điều đáng yêu nhất là những bạn còn rụt rè ban đầu cũng được bạn bè kéo tay vào chơi cùng, không ai bị đứng riêng lẻ bên lề.',
      'Sau 15 phút vận động ngoài trời, hít thở không khí trong lành giữa núi đồi Nậm Tăm, cả lớp quay trở vào tiết học tiếp theo với tinh thần tỉnh táo và phấn khởi hơn rất nhiều.',
    ],
    highlights: [
      'Vận động nhẹ giúp giảm căng thẳng và tăng sự tập trung.',
      'Chủ động rủ các bạn đang đứng một mình cùng tham gia.',
      'Luôn giữ an toàn, nhường lượt và cổ vũ văn minh khi chơi.',
    ],
    ctaLabel: 'Thử Kiểm soát cảm xúc',
    ctaPage: 'skills',
  },
];
