import calmExamImg from '../assets/images/article_calm_exam_1798014764005.jpg';
import confidenceVoiceImg from '../assets/images/article_confidence_voice_1798026418563.jpg';
import familyShareImg from '../assets/images/article_family_share_1798026418372.jpg';
import grade6BalanceImg from '../assets/images/article_grade6_balance_1798014763967.jpg';
import kindKudosImg from '../assets/images/article_kind_kudos_1798014764386.jpg';
import listeningFriendImg from '../assets/images/article_listening_friend_1798026416823.jpg';
import onlineKindnessImg from '../assets/images/article_online_kindness_1798026417436.jpg';
import safeSupportImg from '../assets/images/article_safe_support_1798014765789.jpg';
import sleepEnergyImg from '../assets/images/article_sleep_energy_1798026419107.jpg';
import sorryCourageImg from '../assets/images/article_sorry_courage_1798026417010.jpg';
import pauseMessageImg from '../assets/images/situation_3_comic_1797844039312.jpg';
import groupDisagreeImg from '../assets/images/situation_5_comic_1797844041464.jpg';
import calmAngerImg from '../assets/images/situation_12_comic_1797844136827.jpg';
import lonelyBreakImg from '../assets/images/situation_20_comic_6a4_1797844474957.jpg';
import { PageId } from '../types';

export interface HomeArticle {
  id: string;
  title: string;
  category: string;
  readTime: string;
  summary: string;
  image: string;
  imageAlt: string;
  paragraphs: string[];
  takeaways: string[];
  ctaLabel: string;
  ctaPage: PageId;
}

export const HOME_ARTICLES: HomeArticle[] = [
  {
    id: 'calm-before-exam',
    title: '5 phút bình tĩnh trước giờ kiểm tra',
    category: 'Kỹ năng',
    readTime: '2 phút đọc',
    summary:
      'Mẹo thở đều và thả lỏng vai giúp em bớt hồi hộp, nhớ bài rõ ràng hơn mỗi khi bước vào giờ kiểm tra.',
    image: calmExamImg,
    imageAlt: 'Học sinh lớp 6A4 hít thở bình tĩnh bên cửa sổ lớp học buổi sáng',
    paragraphs: [
      'Cảm giác tim đập nhanh, tay hơi lạnh trước giờ kiểm tra là điều rất bình thường. Đó chỉ là tín hiệu cho thấy cơ thể em đang cố gắng tập trung thật tốt thôi.',
      'Thay vì vội vàng mở vở xem lại từng dòng, em hãy ngồi thẳng lưng, đặt hai bàn chân chạm đất rồi nhắm nhẹ mắt hoặc nhìn ra một mảng cây xanh ngoài cửa sổ.',
      'Thực hiện 4 nhịp thở chậm: hít vào bằng mũi đếm 1–2–3–4, giữ nhẹ 1–2 giây, rồi thở ra thật êm bằng miệng đếm 1–2–3–4. Chỉ sau khoảng 1 phút, đầu óc em sẽ nhẹ nhàng và sáng rõ hơn rất nhiều.',
    ],
    takeaways: [
      'Đọc lướt toàn bộ đề một lượt để chọn câu dễ làm trước.',
      'Uống vài ngụm nước mát trước giờ vào lớp.',
      'Tự nhủ: “Mình cứ làm tốt nhất phần mình đã ôn là được.”',
    ],
    ctaLabel: 'Thử bài tập Kiểm soát cảm xúc',
    ctaPage: 'skills',
  },
  {
    id: 'kind-words-daily',
    title: 'Một lời khen nhỏ, cả ngày vui',
    category: 'Tình bạn',
    readTime: '2 phút đọc',
    summary:
      'Đôi khi chỉ một câu cảm ơn hay lời khen chân thành cũng đủ giúp bạn cùng lớp thấy ấm lòng và gắn kết hơn.',
    image: kindKudosImg,
    imageAlt:
      'Hai bạn học sinh lớp 6A4 mỉm cười trao nhau mẩu giấy cảm ơn dưới tán cây sân trường',
    paragraphs: [
      'Trong một ngày đi học, ai cũng dễ chú ý đến lỗi sai hay điểm chưa tốt, nhưng lại quên nói lời cảm ơn khi bạn giúp mình nhặt chiếc bút, giảng lại một bài toán hay mỉm cười chào buổi sáng.',
      'Một lời khen hay không cần dài hay hoa mỹ — điều quý nhất là sự chân thành và cụ thể. Ví dụ: “Cảm ơn cậu hôm nay đã chờ tớ về cùng nhé” hoặc “Cậu trình bày bài bảng rất sạch, dễ nhìn quá”.',
      'Mỗi lời khen được gửi đi trên Góc lời khen lớp 6A4 sau khi cô giáo duyệt sẽ làm Cây cảm xúc của lớp nở thêm một bông hoa rực rỡ đấy!',
    ],
    takeaways: [
      'Khen cụ thể hành động hoặc nỗ lực của bạn, không chỉ khen chung chung.',
      'Nói lời cảm ơn ngay khi bạn vừa giúp mình một việc nhỏ.',
      'Dùng từ ngữ nhẹ nhàng, tôn trọng để cả lớp đều vui.',
    ],
    ctaLabel: 'Gửi lời khen đến bạn ngay',
    ctaPage: 'kudos',
  },
  {
    id: 'when-to-tell-adults',
    title: 'Khi nào em cần kể với người lớn?',
    category: 'An toàn',
    readTime: '3 phút đọc',
    summary:
      'Nhận biết ranh giới giữa trêu đùa vui vẻ và hành vi gây tổn thương để chủ động tìm sự hỗ trợ đúng lúc.',
    image: safeSupportImg,
    imageAlt:
      'Cô giáo chủ nhiệm lắng nghe ân cần học sinh trò chuyện trên hành lang trường học',
    paragraphs: [
      'Trêu đùa vui là khi cả hai bên đều cười thoải mái và dừng lại ngay khi có người nói “Mình không thích đâu”. Nếu việc đó lặp lại nhiều lần khiến em buồn, sợ, bị cô lập hoặc đau thân thể, đó không còn là đùa vui nữa.',
      'Nhiều bạn ngại kể vì sợ bị gọi là “mách lẻo”. Thật ra, kể với cô giáo chủ nhiệm, cha mẹ hoặc người lớn em tin tưởng để bảo vệ mình và bạn bè chính là hành động dũng cảm và đúng đắn.',
      'Em có thể gặp cô trực tiếp giờ ra chơi, hoặc gửi lời nhắn riêng tư qua mục Em cần chia sẻ bất cứ lúc nào.',
    ],
    takeaways: [
      'Giữ bình tĩnh và tránh đứng một mình ở khu vực vắng nếu cảm thấy không an toàn.',
      'Lưu lại tin nhắn hoặc chi tiết sự việc nếu xảy ra trên mạng xã hội.',
      'Chia sẻ sớm với cô giáo chủ nhiệm, cha mẹ hoặc người thân đáng tin cậy.',
    ],
    ctaLabel: 'Gửi chia sẻ riêng đến GVCN',
    ctaPage: 'share',
  },
  {
    id: 'grade6-gentle-rhythm',
    title: 'Làm quen nhịp học lớp 6 thật nhẹ nhàng',
    category: 'Học đường',
    readTime: '2 phút đọc',
    summary:
      'Gợi ý nhỏ giúp em sắp xếp bài vở, nghỉ ngơi hợp lý và giữ tinh thần thoải mái suốt năm đầu cấp hai.',
    image: grade6BalanceImg,
    imageAlt: 'Góc học tập gọn gàng bên cửa sổ nhìn ra đồi núi buổi sáng yên bình',
    paragraphs: [
      'Lên lớp 6 có nhiều môn học và thầy cô mới hơn so với tiểu học nên đôi lúc em sẽ thấy hơi bỡ ngỡ hoặc mệt mỏi. Đó là bước chuyển rất tự nhiên mà bạn nào cũng trải qua.',
      'Mỗi tối trước khi đi ngủ, em chỉ cần dành 5 phút sắp lại cặp sách theo thời khóa biểu ngày mai và chọn ra 1–2 việc ưu tiên nhất. Khi mọi thứ gọn gàng, buổi sáng đi học sẽ vui vẻ hơn hẳn.',
      'Đừng quên nghỉ giải lao 5–10 phút sau mỗi 35 phút học bài, uống đủ nước và trò chuyện với gia đình về một điều vui trong ngày nhé!',
    ],
    takeaways: [
      'Ghi chú ngắn gọn bài tập và hạn nộp ngay trong giờ học.',
      'Ngủ đủ giấc để sáng hôm sau luôn tỉnh táo và vui vẻ.',
      'Lắng nghe cảm xúc mỗi ngày qua mục Góc cảm xúc lớp 6A4.',
    ],
    ctaLabel: 'Check-in Góc cảm xúc hôm nay',
    ctaPage: 'emotion',
  },
  {
    id: 'listen-before-advice',
    title: 'Học cách lắng nghe bạn trước khi vội khuyên',
    category: 'Tình bạn',
    readTime: '2 phút đọc',
    summary:
      'Khi bạn đang buồn, đôi lúc điều bạn cần nhất không phải lời khuyên dài mà là một người chịu ngồi yên lắng nghe.',
    image: listeningFriendImg,
    imageAlt:
      'Hai bạn học sinh ngồi trò chuyện và chăm chú lắng nghe nhau trên ghế gỗ sân trường',
    paragraphs: [
      'Khi thấy bạn kể chuyện buồn, nhiều khi chúng ta hay vội nói: “Thôi có gì đâu”, “Cậu phải làm thế này này”. Dù có ý tốt, câu nói vội vàng đôi khi lại khiến bạn thấy mình chưa được hiểu.',
      'Lắng nghe thật sự rất giản dị: em nhìn về phía bạn, gật đầu nhẹ, không ngắt lời và để bạn nói hết suy nghĩ của mình. Một câu đơn giản như “Chắc lúc đó cậu buồn lắm nhỉ” đã có sức an ủi rất lớn.',
      'Sau khi bạn nhẹ lòng hơn, em mới hỏi nhẹ: “Cậu muốn tớ chỉ ngồi nghe thôi hay cùng cậu nghĩ cách nhé?”',
    ],
    takeaways: [
      'Cất điện thoại hoặc ngừng làm việc khác khi bạn đang tâm sự.',
      'Không chê trách hay vội so sánh chuyện của bạn với người khác.',
      'Giữ kín những tâm sự riêng tư mà bạn đã tin tưởng kể cho em.',
    ],
    ctaLabel: 'Gửi lời động viên ở Góc lời khen',
    ctaPage: 'kudos',
  },
  {
    id: 'sincere-apology',
    title: 'Nói lời xin lỗi sao cho thật lòng?',
    category: 'Tình bạn',
    readTime: '2 phút đọc',
    summary:
      'Ba bước đơn giản giúp em sửa lỗi nhẹ nhàng và làm lành với bạn mà không cần phải ngại ngùng.',
    image: sorryCourageImg,
    imageAlt:
      'Hai bạn học sinh lớp 6A4 mỉm cười bắt tay làm lành trên hành lang trường học',
    paragraphs: [
      'Ai trong chúng ta cũng từng lỡ lời, lỡ tay làm rơi đồ của bạn hoặc hiểu nhầm khiến bạn buồn. Điều làm nên một tình bạn đẹp không phải là chưa bao giờ sai, mà là biết nhận lỗi và sửa lỗi.',
      'Một lời xin lỗi chân thành có 3 phần ngắn gọn: nói rõ mình xin lỗi vì điều gì, thừa nhận cảm giác của bạn, và hứa cách sửa ở lần sau. Ví dụ: “Tớ xin lỗi vì lúc nãy nói hơi nặng lời làm cậu buồn. Lần sau tớ sẽ bình tĩnh hơn.”',
      'Khi em nói thật lòng và không đổ lỗi cho lý do khác, bạn sẽ dễ dàng mở lòng và cả hai lại vui vẻ như trước.',
    ],
    takeaways: [
      'Tránh câu “Xin lỗi nhưng mà...” vì nghe như đang biện minh.',
      'Chọn lúc hai bạn đã nguôi giận để nói chuyện riêng nhẹ nhàng.',
      'Thể hiện sự thay đổi bằng hành động tử tế sau đó.',
    ],
    ctaLabel: 'Xem thêm cách Giải quyết mâu thuẫn',
    ctaPage: 'conflict',
  },
  {
    id: 'online-kindness',
    title: 'Cư xử đẹp khi nhắn tin và dùng mạng xã hội',
    category: 'An toàn',
    readTime: '2 phút đọc',
    summary:
      'Một dòng bình luận trên màn hình cũng có thể làm người đọc vui cả ngày hoặc buồn suốt cả tuần.',
    image: onlineKindnessImg,
    imageAlt:
      'Học sinh mỉm cười dùng máy tính bảng an toàn bên bàn học sáng thoáng gần cửa sổ',
    paragraphs: [
      'Khi nhắn tin qua điện thoại hay bình luận trên mạng, ta không nhìn thấy ánh mắt và khuôn mặt của người kia nên đôi khi dễ nói những câu sắc hơn ngoài đời.',
      'Trước khi nhấn nút Gửi, em hãy tự hỏi 3 câu nhỏ: Điều này có đúng sự thật không? Có lịch sự không? Và nếu mình là người đọc thì mình sẽ cảm thấy thế nào?',
      'Không chia sẻ ảnh hay tin nhắn riêng tư của bạn khi chưa xin phép. Một môi trường mạng tử tế bắt đầu từ chính cách mỗi học sinh lớp 6A4 gõ từng chữ.',
    ],
    takeaways: [
      'Không gửi hoặc hùa theo những bình luận trêu chọc, chế giễu bạn.',
      'Kiểm tra lại câu chữ trước khi gửi vì tin nhắn thiếu giọng điệu dễ gây hiểu lầm.',
      'Nhờ bố mẹ hoặc cô giáo hỗ trợ nếu thấy nội dung xấu trên mạng.',
    ],
    ctaLabel: 'Ôn lại kỹ năng Phòng tránh bắt nạt',
    ctaPage: 'safety',
  },
  {
    id: 'confident-hand-raise',
    title: 'Tự tin giơ tay phát biểu dù tim còn đập nhanh',
    category: 'Học đường',
    readTime: '2 phút đọc',
    summary:
      'Không ai cần trả lời hoàn hảo ngay từ lần đầu — mỗi lần giơ tay là một bước giúp em mạnh dạn hơn.',
    image: confidenceVoiceImg,
    imageAlt:
      'Học sinh lớp 6A4 tươi cười giơ tay phát biểu trước cô giáo và bạn bè trong lớp học sáng',
    paragraphs: [
      'Nhiều bạn biết đáp án trong đầu nhưng vẫn ngồi im vì sợ nói nhầm sẽ bị cả lớp nhìn. Sự hồi hộp đó rất tự nhiên, ngay cả những bạn giỏi nhất lớp cũng từng thấy tim đập nhanh khi đứng lên.',
      'Hãy bắt đầu thật nhỏ: chọn 1 câu hỏi em chắc chắn nhất trong ngày, hít vào một hơi nhẹ rồi giơ tay. Em cũng có thể nói rõ: “Thưa cô, theo cách hiểu của em là…” — dù đúng hay cần bổ sung, cô giáo đều rất trân trọng tinh thần chủ động.',
      'Càng thử nhiều lần, em sẽ càng thấy giọng nói của mình rõ ràng và tự tin hơn.',
    ],
    takeaways: [
      'Viết nhanh ý chính ra nháp trước khi giơ tay nếu em hay bị quên.',
      'Tập nói to rõ hơn một chút và giữ ánh mắt thoải mái.',
      'Vỗ tay khích lệ khi bạn khác mạnh dạn phát biểu.',
    ],
    ctaLabel: 'Luyện Tình huống thực tế lớp 6A4',
    ctaPage: 'situations',
  },
  {
    id: 'evening-family-chat',
    title: 'Mỗi tối kể cho bố mẹ nghe một điều nhỏ',
    category: 'Gia đình',
    readTime: '2 phút đọc',
    summary:
      'Chỉ 5 phút trò chuyện bên mâm cơm hay tách trà ấm cũng giúp bố mẹ hiểu em hơn và em thấy vững tâm hơn.',
    image: familyShareImg,
    imageAlt:
      'Học sinh trò chuyện vui vẻ cùng bố mẹ dưới ánh đèn vàng ấm áp bên bàn trà buổi tối',
    paragraphs: [
      'Đôi khi đi học về mệt, chúng ta chỉ muốn vào phòng nghỉ hoặc xem điện thoại ngay, nên cả nhà ít có lúc nghe nhau kể chuyện trong ngày.',
      'Em thử chọn một câu chuyện thật nhỏ để mở lời vào bữa tối: một trò chơi vui giờ ra chơi, một bài học em thích, hoặc một việc khiến em hơi băn khoăn. Không cần chuyện gì to tát cả.',
      'Khi bố mẹ quen lắng nghe những điều nhỏ, đến lúc em gặp chuyện khó lớn hơn, em sẽ thấy việc mở lời dễ dàng hơn rất nhiều.',
    ],
    takeaways: [
      'Chia sẻ cả điều vui lẫn điều khiến em hơi lo lắng trong ngày.',
      'Hỏi thăm lại bố mẹ xem hôm nay bố mẹ đi làm có mệt không.',
      'Dành ít phút không dùng điện thoại khi cả nhà quây quần.',
    ],
    ctaLabel: 'Ghi lại cảm xúc của em hôm nay',
    ctaPage: 'emotion',
  },
  {
    id: 'good-sleep-habit',
    title: 'Ngủ đủ giấc – bí quyết giúp cả ngày nhẹ nhàng',
    category: 'Sức khỏe',
    readTime: '2 phút đọc',
    summary:
      'Khi ngủ đủ, em không chỉ nhớ bài tốt hơn mà còn ít cáu gắt, dễ vui vẻ và khỏe khoắn hơn vào sáng hôm sau.',
    image: sleepEnergyImg,
    imageAlt:
      'Căn phòng ngủ gọn gàng yên bình dưới ánh đèn ấm và trăng lưỡi liềm qua khung cửa sổ',
    paragraphs: [
      'Ở tuổi lớp 6, cơ thể và trí não đang phát triển rất nhanh nên mỗi đêm em cần khoảng 8–9 tiếng ngủ ngon. Thức khuya xem video hay học dồn dễ làm sáng hôm sau đầu óc nặng trĩu và rất dễ bực mình.',
      'Hãy thử đặt giờ đi ngủ cố định hơn và cất điện thoại ra xa giường khoảng 30 phút trước khi ngủ. Thay vào đó, em có thể đọc vài trang sách, nghe nhạc nhẹ hoặc sắp xếp lại bàn học cho ngày mai.',
      'Một giấc ngủ ngon là món quà miễn phí nhưng lại giúp tinh thần tươi tắn cả ngày dài.',
    ],
    takeaways: [
      'Giảm ánh sáng màn hình điện thoại ít nhất 30 phút trước giờ ngủ.',
      'Không uống trà đặc hoặc nước ngọt có ga vào buổi tối.',
      'Chuẩn bị sẵn cặp sách và quần áo từ tối để sáng khỏi vội vàng.',
    ],
    ctaLabel: 'Thử bài tập thư giãn Kiểm soát cảm xúc',
    ctaPage: 'skills',
  },
  {
    id: 'disagree-calmly',
    title: 'Giữ bình tĩnh khi không đồng ý với bạn',
    category: 'Kỹ năng',
    readTime: '2 phút đọc',
    summary:
      'Làm bài nhóm mỗi người một ý là chuyện rất bình thường; biết trao đổi mềm mỏng giúp cả nhóm về đích nhanh hơn.',
    image: groupDisagreeImg,
    imageAlt:
      'Nhóm học sinh lớp 6A4 trao đổi sôi nổi khi cùng làm áp phích nhóm trên bàn học',
    paragraphs: [
      'Trong giờ làm việc nhóm, việc hai bạn có hai cách trình bày khác nhau không có nghĩa là ai đúng ai sai hoàn toàn. Đôi khi kết hợp cả hai ý tưởng lại tạo ra sản phẩm hay nhất lớp.',
      'Thay vì lớn tiếng bảo vệ ý mình, em có thể nói: “Ý của cậu cũng hay đấy! Mình góp thêm cách này, cả nhóm xem ghép lại thế nào nhé?”',
      'Khi không khí dịu lại, mọi người đều thấy được tôn trọng và sẵn sàng lắng nghe em hơn.',
    ],
    takeaways: [
      'Tập trung bàn về công việc chung, không công kích cá nhân bạn.',
      'Cho mỗi thành viên trong nhóm cơ hội nói hết ý kiến của mình.',
      'Nhờ cô giáo gợi ý nếu cả nhóm vẫn chưa thống nhất được.',
    ],
    ctaLabel: 'Thực hành ở Giải quyết mâu thuẫn',
    ctaPage: 'conflict',
  },
  {
    id: 'feeling-lonely-break',
    title: 'Khi cảm thấy cô đơn giữa giờ ra chơi',
    category: 'Cảm xúc',
    readTime: '2 phút đọc',
    summary:
      'Có những ngày dù xung quanh rất đông bạn bè, ta vẫn thấy lạc lõng — em không hề một mình đâu.',
    image: lonelyBreakImg,
    imageAlt:
      'Một bạn nữ lớp 6A4 mỉm cười chủ động bước tới rủ bạn đang ngồi buồn bên cửa sổ cùng chơi',
    paragraphs: [
      'Cảm giác ngồi yên một góc nhìn các nhóm bạn cười đùa có thể khiến lòng chùng xuống. Đừng vội nghĩ rằng “không ai thích mình” — đôi khi các bạn chỉ đang mải trò chuyện và chưa nhận ra em muốn tham gia thôi.',
      'Em có thể bắt đầu bằng một bước rất nhỏ: mỉm cười với một bạn ngồi gần, hỏi mượn chiếc bút hoặc nói “Cho tớ ngồi cùng nhé?”. Và ngược lại, khi thấy một bạn khác ngồi một mình, một lời rủ của em có thể làm bạn vui cả tuần.',
      'Nếu cảm giác buồn kéo dài nhiều ngày, em đừng ngại nhắn cho cô giáo chủ nhiệm qua mục Em cần chia sẻ nhé.',
    ],
    takeaways: [
      'Chủ động mỉm cười và chào một bạn cùng bàn trước.',
      'Quan sát và mở lời rủ những bạn đang đứng một mình.',
      'Chia sẻ với cô giáo nếu em cảm thấy bị cố ý xa lánh.',
    ],
    ctaLabel: 'Gửi tâm sự ở Em cần chia sẻ',
    ctaPage: 'share',
  },
  {
    id: 'cool-down-60s',
    title: 'Quản lý cơn giận trong 60 giây',
    category: 'Kỹ năng',
    readTime: '2 phút đọc',
    summary:
      'Cơn giận giống như cơn sóng nhỏ — dừng lại 60 giây trước khi nói sẽ giúp em không phải hối tiếc về sau.',
    image: calmAngerImg,
    imageAlt:
      'Hai bạn học sinh cùng học cách bình tĩnh lại bên bàn học trong lớp',
    paragraphs: [
      'Khi ai đó làm em bực mình, mặt dễ nóng bừng và lời nói dễ vọt ra thật nhanh. Những câu nói lúc đang giận thường nặng nề hơn điều ta thật sự muốn nói.',
      'Hãy áp dụng quy tắc 60 giây: đếm chậm từ 1 đến 10 trong đầu, thả lỏng hai bàn tay đang nắm chặt, và nếu cần thì uống một ngụm nước hoặc tạm bước sang chỗ khác vài phút.',
      'Khi cơn nóng lắng xuống, em sẽ biết rõ mình cần nói gì để vừa bảo vệ bản thân, vừa giữ được sự lịch sự.',
    ],
    takeaways: [
      'Nhận diện sớm dấu hiệu giận: tim nhanh, giọng cao, vai căng cứng.',
      'Dừng lại 10 nhịp đếm trước khi trả lời câu khiến mình bực.',
      'Dùng câu bắt đầu bằng “Mình cảm thấy…” thay vì trách móc gay gắt.',
    ],
    ctaLabel: 'Tập bài tập ở Kiểm soát cảm xúc',
    ctaPage: 'skills',
  },
  {
    id: 'pause-before-reply',
    title: 'Tạm dừng trước khi trả lời tin nhắn làm em buồn',
    category: 'An toàn',
    readTime: '2 phút đọc',
    summary:
      'Đọc thấy một tin nhắn khó chịu chưa chắc phải trả lời ngay; cho mình vài phút bình tĩnh luôn là lựa chọn thông minh.',
    image: pauseMessageImg,
    imageAlt:
      'Học sinh lớp 6 ngồi bên bàn học tạm dừng suy nghĩ bình tĩnh khi đọc tin nhắn gây băn khoăn',
    paragraphs: [
      'Tin nhắn trong nhóm lớp đôi khi truyền đi rất nhanh và dễ khiến ta hiểu nhầm ý nhau hoặc thấy chạnh lòng ngay lập tức.',
      'Thay vì trả lời ngay khi đang bối rối, em hãy úp điện thoại xuống bàn khoảng 5–10 phút, hít thở sâu và đọc lại lần nữa. Rất nhiều lần em sẽ nhận ra câu chuyện không căng thẳng như cảm giác ban đầu.',
      'Nếu đó là tin nhắn trêu chọc, đe dọa hoặc khiến em sợ hãi, em đừng cãi lại — hãy chụp màn hình lưu lại và đưa cho bố mẹ hoặc cô giáo xem nhé.',
    ],
    takeaways: [
      'Không tranh cãi gay gắt trong nhóm chat đông người.',
      'Chụp lại bằng chứng nếu gặp tin nhắn quấy rối hay bắt nạt.',
      'Chủ động hỏi lại trực tiếp ở lớp khi thấy có hiểu lầm nhỏ.',
    ],
    ctaLabel: 'Hỏi thêm gợi ý cùng AI',
    ctaPage: 'ai',
  },
];
