import type { QuizQuestion } from '../types/game';

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    section: 'Mục III.1: Sự biến đổi của gia đình Việt Nam',
    question:
      'Xu hướng biến đổi phổ biến về quy mô gia đình Việt Nam trong thời kỳ quá độ lên chủ nghĩa xã hội là gì?',
    options: {
      A: 'Gia đình nhiều thế hệ ngày càng mở rộng.',
      B: 'Quy mô gia đình thu nhỏ, gia đình hạt nhân trở nên phổ biến.',
      C: 'Quy mô và kết cấu gia đình không thay đổi.',
    },
    answer: 'B',
    explanation:
      'Gia đình hạt nhân có quy mô nhỏ, thường gồm cha mẹ và con cái, đang trở nên phổ biến ở cả đô thị và nông thôn.',
  },
  {
    id: 2,
    section: 'Mục III.1: Sự biến đổi của gia đình Việt Nam',
    question:
      'Những yếu tố nào tác động đến sự biến đổi của gia đình Việt Nam hiện nay?',
    options: {
      A: 'Công nghiệp hóa, hiện đại hóa, kinh tế thị trường và hội nhập quốc tế.',
      B: 'Chỉ do sự gia tăng dân số.',
      C: 'Chỉ do sự thay đổi phong tục, tập quán.',
    },
    answer: 'A',
    explanation:
      'Sự phát triển kinh tế thị trường định hướng XHCN, CNH-HĐH, công nghệ và hội nhập tác động toàn diện đến gia đình.',
  },
  {
    id: 3,
    section: 'Mục III.1: Sự biến đổi của gia đình Việt Nam',
    question:
      'Một hạn chế có thể phát sinh khi quy mô gia đình ngày càng thu nhỏ là gì?',
    options: {
      A: 'Quyền bình đẳng giữa nam và nữ được đề cao.',
      B: 'Quyền riêng tư của các thành viên được tôn trọng.',
      C: 'Sự gắn kết giữa các thành viên và các thế hệ có thể suy giảm.',
    },
    answer: 'C',
    explanation:
      'Quy mô thu nhỏ có thể tạo ra khoảng cách không gian, làm suy giảm sự gắn kết giữa các thành viên và các thế hệ.',
  },
  {
    id: 4,
    section: 'Mục III.2: Biến đổi trong thực hiện các chức năng của gia đình',
    question:
      'Chức năng tái sản xuất ra con người của gia đình hiện đại có sự biến đổi như thế nào?',
    options: {
      A: 'Phải sinh nhiều con để tăng nguồn lao động.',
      B: 'Các cặp vợ chồng chủ động xác định số con và thời điểm sinh con.',
      C: 'Nhất thiết phải sinh con trai để nối dõi.',
    },
    answer: 'B',
    explanation:
      'Với y học hiện đại và chính sách dân số, việc sinh con ngày càng mang tính chủ động, tự giác và có kế hoạch.',
  },
  {
    id: 5,
    section: 'Mục III.2: Biến đổi trong thực hiện các chức năng của gia đình',
    question:
      'Một gia đình chuyển từ trồng rau để tự tiêu dùng sang sản xuất rau để bán trên thị trường. Điều này thể hiện sự biến đổi nào?',
    options: {
      A: 'Từ kinh tế tự cấp, tự túc sang kinh tế hàng hóa.',
      B: 'Từ giáo dục gia đình sang giáo dục xã hội.',
      C: 'Từ kinh tế hàng hóa sang kinh tế tự cấp, tự túc.',
    },
    answer: 'A',
    explanation:
      'Sản xuất chuyển từ phục vụ nhu cầu nội bộ gia đình sang đáp ứng nhu cầu thị trường — bước ngoặt sang kinh tế hàng hóa.',
  },
  {
    id: 6,
    section: 'Mục III.2: Biến đổi trong thực hiện các chức năng của gia đình',
    question:
      'Trong gia đình hiện đại, nội dung giáo dục con cái có xu hướng thay đổi như thế nào?',
    options: {
      A: 'Chỉ chú trọng giáo dục đạo đức truyền thống.',
      B: 'Giao toàn bộ trách nhiệm giáo dục cho nhà trường.',
      C: 'Kết hợp giáo dục đạo đức với kiến thức khoa học và kỹ năng hội nhập.',
    },
    answer: 'C',
    explanation:
      'Giáo dục gia đình hiện đại kết hợp giáo dục đạo đức với tri thức khoa học và trang bị công cụ để con cái hội nhập thế giới.',
  },
  {
    id: 7,
    section: 'Mục III.2: Biến đổi trong thực hiện các chức năng của gia đình',
    question:
      'Các thành viên trong gia đình thường xuyên chia sẻ, động viên và chăm sóc nhau khi gặp khó khăn. Đây là biểu hiện của chức năng nào?',
    options: {
      A: 'Chức năng thỏa mãn nhu cầu tâm sinh lý, duy trì tình cảm.',
      B: 'Chức năng tái sản xuất ra con người.',
      C: 'Chức năng kinh tế và tổ chức tiêu dùng.',
    },
    answer: 'A',
    explanation:
      'Gia đình đáp ứng nhu cầu tình cảm, sự cân bằng tâm lý, chăm sóc và hỗ trợ tinh thần cho mỗi thành viên.',
  },
  {
    id: 8,
    section: 'Mục III.3: Biến đổi trong các mối quan hệ gia đình',
    question:
      'Vợ và chồng cùng lao động, chia sẻ việc nhà và thống nhất các quyết định quan trọng. Điều này thể hiện xu hướng nào?',
    options: {
      A: 'Duy trì quyền lực tuyệt đối của người chồng.',
      B: 'Bình đẳng và chia sẻ trách nhiệm giữa vợ và chồng.',
      C: 'Chuyển toàn bộ trách nhiệm gia đình cho người vợ.',
    },
    answer: 'B',
    explanation:
      'Quan hệ vợ chồng trong gia đình hiện đại ngày càng đề cao sự bình đẳng, tôn trọng và cùng chia sẻ trách nhiệm.',
  },
  {
    id: 9,
    section: 'Mục III.3: Biến đổi trong các mối quan hệ gia đình',
    question:
      'Ngoài mô hình người chồng làm chủ gia đình, gia đình Việt Nam hiện nay còn có những mô hình nào?',
    options: {
      A: 'Chỉ có mô hình người con làm chủ gia đình.',
      B: 'Chỉ có mô hình ông bà làm chủ gia đình.',
      C: 'Người vợ làm chủ hoặc cả hai vợ chồng cùng làm chủ gia đình.',
    },
    answer: 'C',
    explanation:
      'Quyền quyết định trong gia đình không còn chỉ thuộc về người chồng mà mở rộng thêm mô hình người vợ làm chủ và cả hai vợ chồng cùng làm chủ.',
  },
  {
    id: 10,
    section: 'Mục III.3: Biến đổi trong các mối quan hệ gia đình',
    question:
      'Một trong những thách thức đối với các mối quan hệ gia đình trong xã hội hiện đại là gì?',
    options: {
      A: 'Các thành viên luôn có nhiều thời gian dành cho nhau.',
      B: 'Áp lực công việc, sự khác biệt giữa các thế hệ và nguy cơ suy giảm gắn kết tình cảm.',
      C: 'Mọi mâu thuẫn giữa các thành viên đều được loại bỏ.',
    },
    answer: 'B',
    explanation:
      'Áp lực cuộc sống hiện đại, công việc căng thẳng và khác biệt thế hệ có thể làm suy giảm sự gắn kết gia đình.',
  },
  {
    id: 11,
    section: 'Mục III.4: Phương hướng cơ bản xây dựng và phát triển gia đình Việt Nam',
    question:
      'Để nâng cao nhận thức của xã hội về xây dựng và phát triển gia đình Việt Nam, cần thực hiện phương hướng nào?',
    options: {
      A: 'Tăng cường sự lãnh đạo của Đảng và đẩy mạnh công tác tuyên truyền.',
      B: 'Xem xây dựng gia đình là trách nhiệm riêng của mỗi cá nhân.',
      C: 'Chỉ tập trung phát triển kinh tế mà không quan tâm đến gia đình.',
    },
    answer: 'A',
    explanation:
      'Tăng cường sự lãnh đạo của Đảng, nâng cao nhận thức xã hội là phương hướng cơ bản thứ nhất.',
  },
  {
    id: 12,
    section: 'Mục III.4: Phương hướng cơ bản xây dựng và phát triển gia đình Việt Nam',
    question:
      'Nhà nước hỗ trợ các hộ gia đình khó khăn vay vốn, phát triển sản xuất và nâng cao thu nhập. Hoạt động này thuộc phương hướng nào?',
    options: {
      A: 'Nâng cao chất lượng phong trào gia đình văn hóa.',
      B: 'Kế thừa các giá trị gia đình truyền thống.',
      C: 'Phát triển kinh tế – xã hội, nâng cao đời sống vật chất và kinh tế hộ gia đình.',
    },
    answer: 'C',
    explanation:
      'Đẩy mạnh phát triển kinh tế – xã hội, hỗ trợ vay vốn góp phần ổn định và nâng cao đời sống gia đình.',
  },
  {
    id: 13,
    section: 'Mục III.4: Phương hướng cơ bản xây dựng và phát triển gia đình Việt Nam',
    question:
      'Trong quá trình xây dựng gia đình Việt Nam hiện đại, cần ứng xử như thế nào với các giá trị truyền thống?',
    options: {
      A: 'Loại bỏ toàn bộ giá trị truyền thống.',
      B: 'Kế thừa giá trị truyền thống tốt đẹp, khắc phục hủ tục và tiếp thu giá trị tiến bộ.',
      C: 'Giữ nguyên tất cả phong tục truyền thống, không tiếp nhận sự thay đổi.',
    },
    answer: 'B',
    explanation:
      'Cần kế thừa nét đẹp truyền thống, khắc phục hủ tục và tiếp thu những giá trị tiến bộ của nhân loại.',
  },
  {
    id: 14,
    section: 'Mục III.4: Phương hướng cơ bản xây dựng và phát triển gia đình Việt Nam',
    question: 'Mô hình gia đình văn hóa hướng đến những giá trị cơ bản nào?',
    options: {
      A: 'Ấm no, hòa thuận, tiến bộ, khỏe mạnh và hạnh phúc.',
      B: 'Giàu có về vật chất nhưng không cần quan tâm đến tình cảm.',
      C: 'Chỉ coi trọng thành tích và danh hiệu của gia đình.',
    },
    answer: 'A',
    explanation:
      'Đây là những giá trị cốt lõi mà mô hình gia đình văn hóa Việt Nam hướng tới.',
  },
  {
    id: 15,
    section: 'Mục III.1: Sự biến đổi của gia đình Việt Nam',
    question: 'Gia đình nào sau đây có cấu trúc gia đình hạt nhân?',
    options: {
      A: 'Ông bà sống cùng vợ chồng con gái và hai cháu.',
      B: 'Hai anh em đã lập gia đình cùng sống với cha mẹ.',
      C: 'Hai vợ chồng sống cùng con gái của họ.',
    },
    answer: 'C',
    explanation: 'Gia đình hạt nhân trong ví dụ này chỉ gồm hai thế hệ là cha mẹ và con cái.',
  },
  {
    id: 16,
    section: 'Mục III.1: Sự biến đổi của gia đình Việt Nam',
    question: 'Sau khi ra ở riêng, đôi vợ chồng trẻ vẫn thường xuyên thăm và chăm sóc cha mẹ. Trường hợp này cho thấy điều gì?',
    options: {
      A: 'Nơi ở thay đổi nhưng các thế hệ vẫn có thể gắn bó.',
      B: 'Đôi vợ chồng vẫn thuộc một hộ gia đình nhiều thế hệ.',
      C: 'Sống riêng làm chấm dứt trách nhiệm giữa các thế hệ.',
    },
    answer: 'A',
    explanation: 'Việc tách hộ làm thay đổi cách tổ chức đời sống. Các thế hệ vẫn có thể chăm sóc và hỗ trợ nhau.',
  },
  {
    id: 17,
    section: 'Mục III.2: Biến đổi trong thực hiện các chức năng của gia đình',
    question: 'Cả nhà cùng lập ngân sách tháng, ưu tiên tiền học và dành một khoản dự phòng. Việc này thể hiện rõ nhất chức năng nào?',
    options: {
      A: 'Nuôi dưỡng và giáo dục.',
      B: 'Kinh tế và tổ chức tiêu dùng.',
      C: 'Duy trì tình cảm giữa các thành viên.',
    },
    answer: 'B',
    explanation: 'Phân bổ thu nhập cho các nhu cầu trước mắt và lâu dài là một phần của việc tổ chức tiêu dùng trong gia đình.',
  },
  {
    id: 18,
    section: 'Mục III.3: Biến đổi trong các mối quan hệ gia đình',
    question: 'Khi con chọn ngành học khác với mong muốn của cha mẹ, cách xử lý nào thể hiện quan hệ dân chủ giữa hai thế hệ?',
    options: {
      A: 'Cha mẹ quyết định thay vì có nhiều kinh nghiệm hơn.',
      B: 'Để họ hàng bỏ phiếu chọn ngành cho con.',
      C: 'Cùng tìm hiểu sở trường, trao đổi về cơ hội nghề nghiệp và tôn trọng lựa chọn của con.',
    },
    answer: 'C',
    explanation: 'Đối thoại giúp cha mẹ chia sẻ kinh nghiệm và giúp con tự chịu trách nhiệm về lựa chọn của mình.',
  },
  {
    id: 19,
    section: 'Mục III.3: Biến đổi trong các mối quan hệ gia đình',
    question: 'Ông dạy cháu làm món ăn truyền thống, cháu hướng dẫn ông gọi video. Điểm nổi bật trong quan hệ ông cháu ở đây là gì?',
    options: {
      A: 'Các thế hệ cùng học hỏi và hỗ trợ lẫn nhau.',
      B: 'Việc truyền kinh nghiệm chỉ diễn ra từ người lớn tuổi đến người trẻ.',
      C: 'Công nghệ dần thay thế vai trò giáo dục của ông bà.',
    },
    answer: 'A',
    explanation: 'Ông và cháu đều đóng góp kiến thức, kỹ năng của mình. Sự trao đổi hai chiều giúp thu hẹp khoảng cách thế hệ.',
  },
  {
    id: 20,
    section: 'Mục III.4: Phương hướng cơ bản xây dựng và phát triển gia đình Việt Nam',
    question: 'Cách làm nào giúp phong trào xây dựng gia đình văn hóa đi vào thực chất?',
    options: {
      A: 'Ưu tiên số lượng hộ đăng ký danh hiệu mỗi năm.',
      B: 'Tổ chức sinh hoạt về ứng xử trong gia đình và đánh giá những thay đổi trong đời sống hằng ngày.',
      C: 'Chỉ xét mức thu nhập của từng hộ khi bình chọn.',
    },
    answer: 'B',
    explanation: 'Hoạt động cụ thể và kết quả trong đời sống gia đình giúp việc bình xét phản ánh đúng chất lượng phong trào.',
  },
];
