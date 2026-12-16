import { EmotionKey } from '../types';

export const ADMIN_EMAIL = 'trangnt110984@gmail.com';
export const ADMIN_PASS = '110984';

export interface EmotionQuizSection {
  title: string;
  questions: string[];
}

export const emotionCardMeta: Array<{
  key: EmotionKey;
  title: string;
  desc: string;
}> = [
  { key: 'happy', title: '😊 Vui vẻ', desc: 'Nhận biết những điều đem lại niềm vui và sự hài lòng.' },
  { key: 'anxiety', title: '😟 Lo lắng', desc: 'Nhận biết suy nghĩ bồn chồn, bất an hoặc căng thẳng.' },
  { key: 'anger', title: '😠 Tức giận', desc: 'Nhận biết dấu hiệu khó chịu, bực bội và mất bình tĩnh.' },
  { key: 'sad', title: '😢 Buồn bã', desc: 'Nhận biết cảm giác buồn, hụt hẫng hoặc mất hứng thú.' },
  { key: 'shame', title: '😳 Xấu hổ', desc: 'Nhận biết cảm giác ngại ngùng, tự ti hoặc sợ bị đánh giá.' },
  { key: 'lonely', title: '😔 Cô đơn', desc: 'Nhận biết cảm giác thiếu kết nối hoặc không có người chia sẻ.' },
];

export const emotionQuizData: Record<EmotionKey, EmotionQuizSection> = {
  happy: {
    title: '😊 Tự nhận biết trạng thái vui vẻ',
    questions: [
      'Trong 7 ngày qua, em có cảm thấy vui khi đến trường hoặc tham gia hoạt động ở lớp không?',
      'Em có tìm thấy niềm vui từ những việc nhỏ hằng ngày không?',
      'Em có cảm thấy hào hứng khi học tập, vui chơi hoặc trò chuyện với bạn bè không?',
      'Em có dễ nhận ra và trân trọng những điều tích cực xảy ra với mình không?',
      'Em có muốn chia sẻ niềm vui của mình với người khác không?',
    ],
  },
  anxiety: {
    title: '😟 Tự nhận biết trạng thái lo lắng',
    questions: [
      'Em có thường suy nghĩ nhiều về một việc sắp xảy ra và khó yên tâm không?',
      'Em có cảm thấy bồn chồn khi nghĩ đến bài kiểm tra, nhiệm vụ hoặc việc ở trường không?',
      'Em có khó tập trung vì trong đầu có nhiều điều khiến em lo lắng không?',
      'Khi gặp việc chưa biết cách giải quyết, em có cảm thấy căng thẳng hoặc bất an không?',
      'Em có khó thư giãn hoặc khó ngủ vì cứ nghĩ về điều làm mình lo không?',
    ],
  },
  anger: {
    title: '😠 Tự nhận biết trạng thái tức giận',
    questions: [
      'Em có dễ bực bội khi bị trêu chọc hoặc không được như ý không?',
      'Khi tức giận, em có thấy tim đập nhanh, nóng mặt hoặc căng người không?',
      'Em có muốn quát to, nói lời làm bạn buồn hoặc đập phá đồ vật khi tức giận không?',
      'Sau một bất đồng, em có khó bình tĩnh trở lại không?',
      'Em có thường nghĩ lại chuyện khiến mình tức giận trong thời gian dài không?',
    ],
  },
  sad: {
    title: '😢 Tự nhận biết trạng thái buồn bã',
    questions: [
      'Trong 7 ngày qua, em có thường cảm thấy buồn hoặc hụt hẫng không?',
      'Em có ít hứng thú với những hoạt động trước đây em từng yêu thích không?',
      'Em có muốn ở một mình vì cảm thấy không vui không?',
      'Em có dễ xúc động hoặc muốn khóc khi nghĩ về một chuyện đã xảy ra không?',
      'Em có cảm thấy khó chia sẻ nỗi buồn với người khác không?',
    ],
  },
  shame: {
    title: '😳 Tự nhận biết trạng thái xấu hổ',
    questions: [
      'Em có ngại phát biểu vì sợ trả lời sai trước lớp không?',
      'Em có lo lắng người khác sẽ chê cười khi em mắc lỗi không?',
      'Sau khi làm điều chưa tốt, em có thường tự trách mình quá nhiều không?',
      'Em có tránh tham gia hoạt động vì sợ mọi người chú ý đến mình không?',
      'Em có khó nói ra suy nghĩ của mình vì sợ bị đánh giá không?',
    ],
  },
  lonely: {
    title: '😔 Tự nhận biết trạng thái cô đơn',
    questions: [
      'Em có cảm thấy mình ít có người để trò chuyện khi gặp chuyện buồn không?',
      'Ở lớp hoặc trong giờ ra chơi, em có lúc cảm thấy mình đứng ngoài nhóm bạn không?',
      'Em có mong muốn được bạn bè quan tâm nhưng chưa biết cách bắt chuyện không?',
      'Em có cảm thấy không ai hiểu điều mình đang nghĩ hoặc cảm nhận không?',
      'Em có thường giữ chuyện buồn trong lòng vì nghĩ rằng không có ai lắng nghe không?',
    ],
  },
};

export const scaleOptions: Array<[string, number]> = [
  ['Không bao giờ', 0],
  ['Hiếm khi', 1],
  ['Thỉnh thoảng', 2],
  ['Thường xuyên', 3],
];

export interface SituationItem {
  title: string;
  story: string;
  options: string[];
  best: number;
  feedback: string;
}

export const situationData: SituationItem[] = [
  {
    title: 'Bị bạn trêu chọc về ngoại hình',
    story: 'Trong giờ ra chơi, một bạn nhiều lần trêu chọc ngoại hình của em. Em cảm thấy xấu hổ và tức giận.',
    options: [
      'Bình tĩnh nói rõ rằng lời trêu chọc làm em khó chịu; nếu tiếp diễn, báo giáo viên.',
      'Chửi lại bạn trước mặt cả lớp để bạn xấu hổ.',
      'Im lặng chịu đựng dù việc trêu chọc lặp lại.',
    ],
    best: 0,
    feedback:
      'Em nên nói rõ cảm xúc bằng lời bình tĩnh, đặt giới hạn và tìm giáo viên hỗ trợ nếu hành vi tiếp diễn. Em không cần tự giải quyết một mình.',
  },
  {
    title: 'Bạn tự ý lấy đồ dùng học tập',
    story: 'Em phát hiện bạn cùng bàn tự ý lấy bút hoặc thước của em mà chưa hỏi. Khi em hỏi, bạn tỏ vẻ khó chịu.',
    options: [
      'Giật lại đồ và xô bạn.',
      'Bình tĩnh hỏi bạn, nói rằng em không đồng ý việc lấy đồ khi chưa xin phép và đề nghị bạn trả lại.',
      'Đăng chuyện này lên mạng để mọi người phê phán bạn.',
    ],
    best: 1,
    feedback:
      'Hãy trao đổi trực tiếp, rõ ràng và tôn trọng. Nếu đồ chưa được trả hoặc sự việc lặp lại, nhờ giáo viên chủ nhiệm hỗ trợ.',
  },
  {
    title: 'Hiểu lầm từ tin nhắn trong nhóm lớp',
    story: 'Một tin nhắn của em bị bạn hiểu sai. Một số bạn trong nhóm chat bắt đầu tranh cãi và trách móc em.',
    options: [
      'Nhắn thật nhiều lời tức giận để bảo vệ mình.',
      'Chụp màn hình rồi đăng lên mạng xã hội để mọi người đứng về phía em.',
      'Tạm dừng, giải thích ngắn gọn ý định của mình và trao đổi riêng nếu cần.',
    ],
    best: 2,
    feedback:
      'Tin nhắn dễ bị hiểu sai vì thiếu giọng điệu và nét mặt. Em nên bình tĩnh làm rõ ý, tránh tranh cãi công khai và nhờ giáo viên hỗ trợ nếu xung đột lan rộng.',
  },
  {
    title: 'Không được các bạn chọn vào nhóm',
    story: 'Khi làm việc nhóm, các bạn nhanh chóng chia nhóm mà không ai rủ em tham gia. Em cảm thấy bị bỏ rơi.',
    options: [
      'Chủ động hỏi nhóm còn vị trí hoặc đề nghị được nhận một nhiệm vụ cụ thể; nếu bị loại trừ nhiều lần, chia sẻ với giáo viên.',
      'Bỏ về và không tham gia hoạt động nữa.',
      'Nói xấu các bạn với nhóm khác.',
    ],
    best: 0,
    feedback:
      'Em có thể chủ động đề nghị tham gia bằng một nhiệm vụ cụ thể. Giáo viên cần biết nếu việc cô lập lặp lại để tổ chức nhóm công bằng và hỗ trợ em.',
  },
  {
    title: 'Bất đồng khi làm bài tập nhóm',
    story: 'Em và một bạn có hai ý kiến khác nhau về cách trình bày sản phẩm. Cả hai đều cho rằng mình đúng.',
    options: [
      'Không nghe bạn nói và tự làm theo ý mình.',
      'Lần lượt trình bày lý do, cùng so sánh ưu điểm của mỗi cách và thống nhất phương án.',
      'Bỏ mặc nhiệm vụ để nhóm tự giải quyết.',
    ],
    best: 1,
    feedback:
      'Mâu thuẫn ý kiến là bình thường. Hãy lắng nghe, dùng tiêu chí của nhiệm vụ để so sánh và thống nhất. Có thể hỏi giáo viên nếu nhóm vẫn chưa tìm được phương án.',
  },
  {
    title: 'Bị chê bai vì điểm kiểm tra thấp',
    story: 'Em nhận điểm kiểm tra chưa tốt. Một vài bạn cười và nói rằng em học kém.',
    options: [
      'Tự kết luận mình không có khả năng học tập.',
      'Tức giận, xé bài kiểm tra.',
      'Nhắc bạn không nên chê bai, sau đó xem lại lỗi sai và hỏi thầy cô cách cải thiện.',
    ],
    best: 2,
    feedback:
      'Một bài kiểm tra chưa phản ánh toàn bộ khả năng của em. Em có thể yêu cầu bạn dừng lời chê bai, xem lại phần chưa hiểu và nhờ thầy cô hướng dẫn.',
  },
  {
    title: 'Bị đổ lỗi khi đồ dùng chung bị hỏng',
    story: 'Một đồ dùng của lớp bị hỏng. Dù em không làm, một số bạn nghi ngờ và đổ lỗi cho em.',
    options: [
      'Giữ bình tĩnh, trình bày trung thực điều em biết và đề nghị cùng tìm hiểu sự việc.',
      'Đổ lỗi ngược lại cho một bạn khác.',
      'Đe dọa bạn để họ không nhắc đến chuyện này.',
    ],
    best: 0,
    feedback:
      'Hãy nói đúng sự thật, không suy đoán hoặc đổ lỗi ngược. Nếu chưa rõ nguyên nhân, đề nghị cả nhóm cùng kiểm tra và nhờ giáo viên xác minh công bằng.',
  },
  {
    title: 'Ảnh của em bị đăng khi chưa xin phép',
    story: 'Một bạn chụp ảnh em trong lúc không thoải mái rồi đăng vào nhóm chat khiến em xấu hổ.',
    options: [
      'Chia sẻ lại ảnh riêng tư của bạn để trả đũa.',
      'Yêu cầu bạn gỡ ảnh, lưu lại bằng chứng nếu an toàn và báo giáo viên hoặc cha mẹ.',
      'Tự gặp và đe dọa bạn.',
    ],
    best: 1,
    feedback:
      'Em có quyền được tôn trọng hình ảnh cá nhân. Hãy yêu cầu gỡ ảnh, không phát tán tiếp; lưu lại thông tin cần thiết và báo người lớn tin cậy để được hỗ trợ.',
  },
  {
    title: 'Chứng kiến một bạn bị bắt nạt',
    story: 'Em nhìn thấy một nhóm bạn vây quanh, chế giễu và xô đẩy một học sinh khác ở sân trường.',
    options: [
      'Đứng xem hoặc quay video để gửi cho bạn bè.',
      'Một mình lao vào đánh trả nhóm bạn kia.',
      'Không cổ vũ hay quay phát tán; tìm giáo viên/người lớn gần nhất và hỗ trợ bạn đến nơi an toàn nếu có thể.',
    ],
    best: 2,
    feedback:
      'Ưu tiên an toàn. Không đứng xem, cổ vũ hoặc tự đối đầu với nhóm gây bạo lực. Hãy báo ngay giáo viên hoặc người lớn gần nhất để can thiệp.',
  },
  {
    title: 'Rất tức giận và muốn đánh bạn',
    story: 'Sau một cuộc tranh cãi, em cảm thấy nóng giận, nắm chặt tay và muốn đánh bạn ngay lúc đó.',
    options: [
      'Tạm rời khỏi tình huống, hít thở chậm, không tiếp xúc khi đang mất bình tĩnh và nhờ người lớn hỗ trợ.',
      'Đánh bạn để giải tỏa tức giận.',
      'Rủ thêm bạn đến để gây áp lực.',
    ],
    best: 0,
    feedback:
      'Em hãy dừng hành động, tạo khoảng cách an toàn và tìm giáo viên/người lớn hỗ trợ. Khi bình tĩnh mới trao đổi về nguyên nhân. Không dùng bạo lực để giải quyết mâu thuẫn.',
  },
  {
    title: 'Bạn không cho em tham gia trò chơi',
    story: 'Trong giờ ra chơi, một nhóm bạn nói em không được tham gia trò chơi dù em muốn chơi cùng. Em thấy buồn và bị gạt ra ngoài.',
    options: [
      'Bình tĩnh hỏi xem em có thể tham gia ở lượt tiếp theo không; nếu thường xuyên bị loại trừ, chia sẻ với giáo viên.',
      'Giành đồ chơi hoặc phá trò chơi của các bạn.',
      'Rủ người khác tẩy chay lại nhóm bạn đó.',
    ],
    best: 0,
    feedback:
      'Em có thể trao đổi lịch sự và đề nghị được tham gia. Nếu việc loại trừ lặp lại, hãy nói với giáo viên để được hỗ trợ xây dựng hoạt động hòa nhập.',
  },
  {
    title: 'Bạn hiểu nhầm khi em góp ý',
    story: 'Em góp ý để nhóm làm bài tốt hơn nhưng bạn cho rằng em chê bai và giận dỗi.',
    options: [
      'Nói rằng bạn quá nhạy cảm và không cần tham gia nữa.',
      'Giải thích rằng em muốn góp ý cho công việc, lắng nghe cảm nhận của bạn và chọn lời nói nhẹ nhàng hơn.',
      'Kể với các bạn khác rằng bạn không biết tiếp thu.',
    ],
    best: 1,
    feedback:
      'Hãy làm rõ mục đích góp ý, dùng lời nói tôn trọng và lắng nghe cảm xúc của bạn. Có thể thống nhất cách góp ý cụ thể, tập trung vào nhiệm vụ thay vì đánh giá con người.',
  },
  {
    title: 'Em bị so sánh với anh chị hoặc bạn bè',
    story: 'Người lớn hoặc bạn bè thường so sánh kết quả học tập của em với người khác khiến em thấy áp lực và tự ti.',
    options: [
      'Cho rằng mình không thể tiến bộ.',
      'Tức giận và tranh cãi gay gắt ngay lập tức.',
      'Nói rõ cảm giác của mình, đề nghị được ghi nhận sự tiến bộ của bản thân và đặt mục tiêu vừa sức.',
    ],
    best: 2,
    feedback:
      'Mỗi người có điểm mạnh và tốc độ tiến bộ riêng. Em hãy chia sẻ cảm xúc với người lớn, tập trung vào mục tiêu cá nhân và ghi nhận những cố gắng của mình.',
  },
  {
    title: 'Em mắc lỗi trong giờ học',
    story: 'Em trả lời sai trước lớp và nghe thấy vài tiếng cười. Em rất ngượng và không muốn phát biểu nữa.',
    options: [
      'Tự nhắc rằng sai sót là cơ hội học tập, lắng nghe lời giải thích và thử phát biểu lại khi sẵn sàng.',
      'Bỏ học hoặc không làm bài nữa.',
      'Mắng những bạn đã cười mình.',
    ],
    best: 0,
    feedback:
      'Ai cũng có thể trả lời sai. Em hãy xem mình chưa hiểu ở đâu, hỏi thầy cô khi cần và từng bước tự tin tham gia lại. Giáo viên cũng cần xây dựng môi trường không chế giễu lỗi sai.',
  },
  {
    title: 'Bạn mượn đồ nhưng làm mất',
    story: 'Em cho bạn mượn một món đồ học tập. Khi trả lại, bạn nói đã làm mất và hai bạn bắt đầu căng thẳng.',
    options: [
      'Đe dọa bạn phải mua ngay món đồ mới.',
      'Bình tĩnh hỏi lại sự việc, cùng thống nhất cách khắc phục phù hợp; nhờ giáo viên hỗ trợ nếu không thống nhất được.',
      'Đăng tên bạn lên mạng để mọi người chỉ trích.',
    ],
    best: 1,
    feedback:
      'Hãy trao đổi rõ ràng, không đe dọa hay bêu tên nhau. Hai bạn có thể thống nhất cách bồi hoàn phù hợp và nhờ giáo viên hỗ trợ nếu cần.',
  },
  {
    title: 'Em nhận được lời bình luận làm tổn thương trên mạng',
    story: 'Một tài khoản trong nhóm lớp viết bình luận chê bai em. Em đọc được và cảm thấy tức giận, buồn bã.',
    options: [
      'Viết lời xúc phạm lại để trả đũa.',
      'Chia sẻ bình luận cho nhiều người để công kích tài khoản đó.',
      'Không đáp trả bằng lời xúc phạm; lưu lại nội dung, chặn/báo cáo nếu cần và nói với cha mẹ hoặc giáo viên.',
    ],
    best: 2,
    feedback:
      'Không tiếp tục cuộc công kích. Hãy lưu bằng chứng an toàn, sử dụng chức năng chặn/báo cáo và nhờ người lớn hỗ trợ. Nếu có đe dọa hoặc thông tin riêng tư bị phát tán, cần báo ngay.',
  },
  {
    title: 'Hai người bạn thân giận nhau và kéo em vào',
    story: 'Hai người bạn thân xảy ra mâu thuẫn, mỗi người đều muốn em đứng về phía mình và nói xấu người còn lại.',
    options: [
      'Lắng nghe nhưng không tiếp tay nói xấu; khuyên hai bạn bình tĩnh trao đổi trực tiếp hoặc nhờ giáo viên hỗ trợ.',
      'Chọn một bên và lan truyền chuyện riêng của người kia.',
      'Kể thêm chuyện để hai bạn càng giận nhau.',
    ],
    best: 0,
    feedback:
      'Em không cần đứng về một phía hay làm người phân xử. Hãy giữ thái độ công bằng, không lan truyền chuyện riêng và khuyến khích hai bạn tìm cách trao đổi an toàn.',
  },
  {
    title: 'Em bị hiểu lầm là không hoàn thành nhiệm vụ',
    story: 'Nhóm cho rằng em không làm phần việc được giao, trong khi em đã thực hiện nhưng chưa kịp gửi sản phẩm.',
    options: [
      'Bình tĩnh đưa ra phần việc đã làm, giải thích tiến độ và cùng nhóm thống nhất thời hạn gửi rõ ràng.',
      'Cãi nhau và bỏ khỏi nhóm.',
      'Xóa phần việc của mình để nhóm gặp khó khăn.',
    ],
    best: 0,
    feedback:
      'Hãy trao đổi dựa trên thông tin cụ thể, cho nhóm xem phần việc đã hoàn thành và thống nhất cách cập nhật tiến độ. Lần sau nên báo sớm nếu có khó khăn.',
  },
  {
    title: 'Em thấy lo lắng khi phải trình bày trước lớp',
    story: 'Đến lượt thuyết trình, em hồi hộp, tay run và sợ các bạn cười nếu nói sai.',
    options: [
      'Xin nghỉ phần trình bày mà không trao đổi với ai.',
      'Chuẩn bị ý chính, tập nói trước người thân hoặc bạn tin cậy, hít thở chậm và nhờ giáo viên động viên.',
      'Tự trách mình yếu kém vì hồi hộp.',
    ],
    best: 1,
    feedback:
      'Hồi hộp trước khi trình bày là điều nhiều người gặp. Em hãy chuẩn bị từng ý, luyện tập, hít thở chậm và bắt đầu từ phần ngắn. Có thể trao đổi với giáo viên để được hỗ trợ.',
  },
  {
    title: 'Em phát hiện bạn bị cô lập trong lớp',
    story: 'Một bạn mới chuyển đến thường ngồi một mình, ít được các bạn trò chuyện. Em nhận thấy bạn có vẻ buồn.',
    options: [
      'Chủ động chào hỏi, mời bạn tham gia hoạt động phù hợp và báo giáo viên nếu bạn tiếp tục bị cô lập.',
      'Mặc kệ vì nghĩ đó không phải việc của mình.',
      'Trêu bạn vì bạn ít nói.',
    ],
    best: 0,
    feedback:
      'Một lời chào hoặc lời mời tham gia có thể giúp bạn cảm thấy được đón nhận. Hãy tôn trọng sự khác biệt, không ép buộc và báo giáo viên nếu có dấu hiệu cô lập hoặc bắt nạt.',
  },
];

export interface SurveyQuestion {
  id: string;
  group: string;
  text: string;
  multi?: boolean;
  opts: string[];
}

export const surveyQuestions: SurveyQuestion[] = [
  {
    id: 's1q1',
    group: 'Phiếu số 1',
    text: 'Câu 1: Theo bạn, những biểu hiện nào sau đây là biểu hiện cảm xúc tiêu cực của học sinh?',
    multi: true,
    opts: ['Xấu hổ', 'Khinh bỉ', 'Tội lỗi', 'Giận dữ', 'Ý kiến khác'],
  },
  {
    id: 's1q2',
    group: 'Phiếu số 1',
    text: 'Câu 2: Theo bạn, học sinh có những cảm xúc tiêu cực chủ yếu là:',
    opts: ['Học sinh nam', 'Học sinh nữ', 'Cả hai', 'Không có'],
  },
  {
    id: 's1q3',
    group: 'Phiếu số 1',
    text: 'Câu 3: Hậu quả của cảm xúc tiêu cực?',
    opts: ['Rất nghiêm trọng', 'Nghiêm trọng', 'Tương đối nghiêm trọng', 'Không nghiêm trọng'],
  },
  {
    id: 's1q4',
    group: 'Phiếu số 1',
    text: 'Câu 4: Cảm xúc tiêu cực nếu không được giải tỏa thì tỉ lệ dẫn đến hành vi tiêu cực là:',
    opts: ['Rất cao', 'Cao', 'Trung bình', 'Thấp'],
  },
  {
    id: 's1q5',
    group: 'Phiếu số 1',
    text: 'Câu 5: Theo bạn, cảm xúc tiêu cực của học sinh có nguyên nhân chủ yếu là từ những yếu tố nào?',
    multi: true,
    opts: [
      'Do các yếu tố tác động từ bên ngoài',
      'Do sự phát triển của mạng xã hội',
      'Do thiếu sự quan tâm giáo dục của nhà trường',
      'Do hoàn cảnh gia đình',
    ],
  },
  {
    id: 's1q6',
    group: 'Phiếu số 1',
    text: 'Câu 6: Xin bạn cho biết, kết quả học tập của những học sinh có cảm xúc tiêu cực như thế nào?',
    opts: [
      'Vẫn có kết quả tốt',
      'Ngày càng sa sút',
      'Không ổn định, khi cao khi thấp',
      'Kết quả học tập thấp, có khi rất thấp',
    ],
  },
  {
    id: 's1q7',
    group: 'Phiếu số 1',
    text: 'Câu 7: Xin bạn cho biết, nhà trường đã có những biện pháp cụ thể để phát triển kỹ năng kiểm soát cảm xúc tiêu cực cho học sinh hay chưa?',
    opts: [
      'Đang tìm biện pháp',
      'Đã có và đang thực hiện có hiệu quả tốt',
      'Đã có nhưng chưa hiệu quả',
      'Chưa có',
    ],
  },
  {
    id: 's1q8',
    group: 'Phiếu số 1',
    text: 'Câu 8: Bạn hãy cho biết, bản thân đã từng có những biểu hiện của cảm xúc tiêu cực hay chưa?',
    opts: ['Đã từng có nhưng rất ít', 'Thỉnh thoảng', 'Thường xuyên', 'Chưa từng có'],
  },
  {
    id: 's1q9',
    group: 'Phiếu số 1',
    text: 'Câu 9: Theo bạn, việc phát triển kỹ năng kiểm soát cảm xúc tiêu cực của học sinh dễ hay khó?',
    opts: ['Rất dễ', 'Rất khó', 'Không thể sửa chữa', 'Cần có quá trình'],
  },
  {
    id: 's1q10',
    group: 'Phiếu số 1',
    text: 'Câu 10: Theo bạn, nhà trường có cần thiết phải có những biện pháp phù hợp để phát triển kỹ năng kiểm soát cảm xúc cho học sinh không?',
    opts: ['Không cần thiết', 'Cần thiết', 'Rất cần thiết', 'Bình thường'],
  },
  {
    id: 's1q11',
    group: 'Phiếu số 1',
    text: 'Câu 11: Theo bạn, để phát triển kỹ năng kiểm soát cảm xúc tiêu cực cho học sinh thì nhà trường cần phải có các hoạt động trợ giúp như thế nào?',
    multi: true,
    opts: [
      'Trợ giúp tư vấn tâm lý',
      'Tổ chức các câu lạc bộ',
      'Tổ chức hoạt động ngoại khóa, trải nghiệm',
      'Tổ chức hoạt động văn hóa, văn nghệ, thể thao',
    ],
  },
  {
    id: 's2',
    group: 'Phiếu số 2',
    text: 'Phiếu số 2: Những nhóm cảm xúc tiêu cực của học sinh tại trường THCS (chọn những cảm xúc em nhận thấy/có trải nghiệm)',
    multi: true,
    opts: ['Đau khổ', 'Ghê tởm', 'Xấu hổ', 'Căm giận', 'Khinh bỉ', 'Khiếp sợ', 'Giận dữ', 'Tội lỗi'],
  },
  {
    id: 's3q1',
    group: 'Phiếu số 3',
    text: 'Câu 1: Những cảm xúc tiêu cực cần được chia sẻ – Với gia đình',
    opts: ['Chia sẻ trực tiếp', 'Chia sẻ gián tiếp', 'Âm thầm chịu đựng', 'Ý kiến khác'],
  },
  {
    id: 's3q2',
    group: 'Phiếu số 3',
    text: 'Câu 2: Những cảm xúc tiêu cực cần được chia sẻ – Với thầy cô',
    opts: ['Chia sẻ trực tiếp', 'Chia sẻ gián tiếp', 'Âm thầm chịu đựng', 'Ý kiến khác'],
  },
  {
    id: 's3q3',
    group: 'Phiếu số 3',
    text: 'Câu 3: Những cảm xúc tiêu cực cần được chia sẻ – Với bạn bè',
    opts: ['Chia sẻ trực tiếp', 'Chia sẻ gián tiếp', 'Âm thầm chịu đựng', 'Ý kiến khác'],
  },
  {
    id: 's4',
    group: 'Phiếu số 4',
    text: 'Phiếu số 4: Bạn cho biết cách thức kiểm soát cảm xúc tiêu cực của bạn',
    multi: true,
    opts: [
      'Âm thầm chịu đựng',
      'Tự mình giải quyết theo cách riêng',
      'Tìm hiểu qua các phương tiện thông tin',
      'Chia sẻ qua Zalo, Facebook',
      'Tâm sự với bạn bè',
      'Tâm sự với thầy cô',
      'Tâm sự với bố mẹ',
      'Ý kiến khác',
    ],
  },
  {
    id: 's5',
    group: 'Phiếu số 5',
    text: 'Phiếu số 5: Bạn cho biết ý thức thường xuyên tự kiểm soát cảm xúc tiêu cực của bạn',
    opts: ['Luôn luôn', 'Thỉnh thoảng', 'Ít khi', 'Không bao giờ'],
  },
];

export function getSimulatedAiReply(q: string): string {
  const s = q.toLowerCase();
  if (/đánh|đe dọa|bắt nạt|tự làm đau|không muốn sống|nguy hiểm/.test(s)) {
    return 'Điều em kể liên quan đến sự an toàn. Hãy tìm gặp ngay giáo viên, cha mẹ hoặc người lớn đáng tin cậy ở gần để được hỗ trợ trực tiếp. Nếu nguy hiểm đang xảy ra, hãy đến nơi an toàn và nhờ người lớn/cơ quan hỗ trợ khẩn cấp. Đừng chỉ chờ AI.';
  }
  if (/giận|tức|nóng|trêu|chọc/.test(s)) {
    return 'Mình hiểu em có thể đang tức giận hoặc bị tổn thương. Em thử: 1) Tạm dừng, không đáp trả khi đang nóng; 2) Hít thở chậm; 3) Khi bình tĩnh, nói “Mình cảm thấy... khi...”; 4) Nếu sự việc tiếp diễn, chia sẻ với giáo viên hoặc người lớn tin cậy.';
  }
  if (/buồn|khóc|cô đơn|lo lắng|sợ/.test(s)) {
    return 'Cảm ơn em đã chia sẻ. Cảm xúc của em đáng được lắng nghe. Hãy gọi tên cảm xúc, hít thở chậm và trò chuyện với người em tin tưởng. Nếu cảm giác kéo dài, hãy nói với giáo viên hoặc cha mẹ.';
  }
  return 'Hãy thử mô tả điều đã xảy ra, cảm xúc của em và điều em mong muốn. Bình tĩnh, chọn cách ứng xử an toàn và trao đổi với người lớn đáng tin cậy khi cần. Đây là phản hồi mô phỏng; giáo viên có thể hỗ trợ tình huống cụ thể.';
}
