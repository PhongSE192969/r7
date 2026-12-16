export interface SlideContent {
  id: number;
  tag: string;
  title: string;
  subtitle?: string;
  layout: 'cover' | 'cards' | 'split' | 'pillars' | 'timeline' | 'summary' | 'game-cta';
  quote?: {
    text: string;
    author: string;
  };
  blocks?: {
    badge?: string;
    heading: string;
    points: string[];
    accent?: 'emerald' | 'sky' | 'amber' | 'rose' | 'violet';
  }[];
  highlights?: {
    label: string;
    value: string;
    desc: string;
  }[];
}

export const SLIDES: SlideContent[] = [
  {
    id: 1,
    tag: 'CHỦ NGHĨA XÃ HỘI KHOA HỌC • MLN131',
    title: 'CHƯƠNG 7: VẤN ĐỀ GIA ĐÌNH TRONG THỜI KỲ QUÁ ĐỘ LÊN CHỦ NGHĨA XÃ HỘI',
    subtitle:
      'Khái niệm, vị trí, chức năng • Cơ sở xây dựng • Biến đổi và phương hướng phát triển gia đình Việt Nam hiện nay',
    layout: 'cover',
    highlights: [
      { label: 'Phần I', value: 'Khái niệm & Chức năng', desc: 'Tế bào, tổ ấm và cầu nối của xã hội' },
      { label: 'Phần II', value: 'Cơ sở xây dựng', desc: 'Kinh tế, chính trị, văn hóa & hôn nhân tiến bộ' },
      { label: 'Phần III', value: 'Gia đình Việt Nam', desc: 'Sự biến đổi & 4 phương hướng phát triển' },
    ],
  },
  {
    id: 2,
    tag: 'I. KHÁI NIỆM, VỊ TRÍ VÀ CHỨC NĂNG',
    title: '1. Khái niệm gia đình',
    subtitle:
      'Gia đình là hình thức cộng đồng xã hội đặc biệt, hình thành, duy trì và củng cố trên 3 cơ sở gắn bó mật thiết.',
    layout: 'cards',
    quote: {
      text: 'Hằng ngày tái tạo ra đời sống của bản thân mình, con người bắt đầu tạo ra những người khác, sinh sôi nảy nở — đó là quan hệ giữa chồng và vợ, cha mẹ và con cái, đó là gia đình.',
      author: 'C. Mác & Ph. Ăngghen',
    },
    blocks: [
      {
        badge: 'Cơ sở 1',
        heading: 'Quan hệ hôn nhân',
        accent: 'rose',
        points: [
          'Quan hệ giữa vợ và chồng.',
          'Là cơ sở, nền tảng hình thành các mối quan hệ khác.',
          'Là cơ sở pháp lý cho sự tồn tại của mỗi gia đình.',
        ],
      },
      {
        badge: 'Cơ sở 2',
        heading: 'Quan hệ huyết thống',
        accent: 'sky',
        points: [
          'Quan hệ giữa những người cùng dòng máu (cha mẹ – con cái, ông bà – cháu...).',
          'Mối quan hệ tự nhiên, yếu tố gắn kết mạnh mẽ nhất.',
          'Hiện đại còn thừa nhận cha mẹ nuôi – con nuôi theo pháp lý.',
        ],
      },
      {
        badge: 'Cơ sở 3',
        heading: 'Quan hệ nuôi dưỡng',
        accent: 'emerald',
        points: [
          'Sự quan tâm, chăm sóc cả về vật chất và tinh thần.',
          'Vừa là trách nhiệm, nghĩa vụ, vừa là quyền lợi thiêng liêng.',
          'Xã hội có thể chia sẻ nhưng không thể thay thế hoàn toàn gia đình.',
        ],
      },
    ],
  },
  {
    id: 3,
    tag: 'I. KHÁI NIỆM, VỊ TRÍ VÀ CHỨC NĂNG',
    title: '2. Vị trí của gia đình trong xã hội',
    subtitle: 'Gia đình giữ vai trò quyết định đến sự tồn tại, vận động và phát triển lành mạnh của xã hội.',
    layout: 'cards',
    quote: {
      text: 'Nhiều gia đình cộng lại mới thành xã hội, xã hội tốt thì gia đình càng tốt, gia đình tốt thì xã hội mới tốt. Hạt nhân của xã hội là gia đình.',
      author: 'Chủ tịch Hồ Chí Minh',
    },
    blocks: [
      {
        badge: 'Vị trí 1',
        heading: 'Tế bào của xã hội',
        accent: 'emerald',
        points: [
          'Sản xuất tư liệu tiêu dùng, tư liệu sản xuất và tái sản xuất con người.',
          'Không có gia đình tái tạo con người thì xã hội không thể tồn tại.',
          'Xây dựng gia đình bình đẳng, hạnh phúc là cốt lõi của cách mạng XHCN.',
        ],
      },
      {
        badge: 'Vị trí 2',
        heading: 'Tổ ấm của mỗi cá nhân',
        accent: 'amber',
        points: [
          'Môi trường tốt nhất để được yêu thương, nuôi dưỡng và trưởng thành.',
          'Tiền đề hình thành nhân cách, thể lực, trí lực để trở thành công dân tốt.',
          'Mang lại sự bình yên, hạnh phúc và động lực phấn đấu.',
        ],
      },
      {
        badge: 'Vị trí 3',
        heading: 'Cầu nối cá nhân & xã hội',
        accent: 'violet',
        points: [
          'Cộng đồng đầu tiên cá nhân học và thực hiện các quan hệ xã hội.',
          'Xã hội tác động đến cá nhân thông qua lăng kính gia đình.',
          'CNXH chủ trương hôn nhân 1 vợ 1 chồng, bình đẳng, giải phóng phụ nữ.',
        ],
      },
    ],
  },
  {
    id: 4,
    tag: 'I. KHÁI NIỆM, VỊ TRÍ VÀ CHỨC NĂNG',
    title: '3. Các chức năng cơ bản của gia đình',
    subtitle: '4 chức năng cốt lõi kết hợp cùng chức năng văn hóa và chính trị.',
    layout: 'pillars',
    blocks: [
      {
        badge: 'Đặc thù',
        heading: 'Tái sản xuất ra con người',
        accent: 'rose',
        points: [
          'Không cộng đồng nào có thể thay thế.',
          'Duy trì nòi giống, quyết định mật độ dân cư và nguồn lực lao động.',
        ],
      },
      {
        badge: 'Nền tảng',
        heading: 'Nuôi dưỡng & giáo dục',
        accent: 'sky',
        points: [
          'Hình thành nhân cách, đạo đức, lối sống từ khi lọt lòng đến trưởng thành.',
          'Cần kết hợp hài hòa giữa giáo dục gia đình và giáo dục xã hội.',
        ],
      },
      {
        badge: 'Đời sống',
        heading: 'Kinh tế & tổ chức tiêu dùng',
        accent: 'emerald',
        points: [
          'Đơn vị duy nhất sản xuất và tái sản xuất sức lao động cho xã hội.',
          'Sử dụng hợp lý thu nhập, đảm bảo đời sống vật chất và tinh thần.',
        ],
      },
      {
        badge: 'Tinh thần',
        heading: 'Tâm sinh lý & tình cảm',
        accent: 'amber',
        points: [
          'Chỗ dựa tinh thần, cân bằng tâm lý, chăm sóc người già, trẻ nhỏ.',
          'Ngoài ra còn có chức năng văn hóa (lưu giữ truyền thống) & chính trị (cầu nối Nhà nước – công dân).',
        ],
      },
    ],
  },
  {
    id: 5,
    tag: 'II. CƠ SỞ XÂY DỰNG GIA ĐÌNH',
    title: 'Cơ sở xây dựng gia đình trong thời kỳ quá độ lên CNXH',
    subtitle: 'Bốn nền tảng đồng bộ tạo điều kiện cho gia đình mới bình đẳng và tiến bộ.',
    layout: 'pillars',
    blocks: [
      {
        badge: '1. Kinh tế - Xã hội',
        heading: 'Sở hữu XHCN về TLSX',
        accent: 'emerald',
        points: [
          'Thủ tiêu chế độ tư hữu — xóa bỏ nguồn gốc bất bình đẳng nam nữ.',
          'Hôn nhân dựa trên tình yêu thay vì tính toán kinh tế.',
        ],
      },
      {
        badge: '2. Chính trị - Xã hội',
        heading: 'Nhà nước XHCN & Pháp luật',
        accent: 'sky',
        points: [
          'Xóa bỏ luật lệ lạc hậu, bảo vệ bình đẳng giới và hạnh phúc gia đình.',
          'Luật Hôn nhân & Gia đình cùng chính sách dân số, y tế, an sinh.',
        ],
      },
      {
        badge: '3. Văn hóa',
        heading: 'Giá trị văn hóa & giáo dục mới',
        accent: 'violet',
        points: [
          'Hệ tư tưởng giai cấp công nhân, nâng cao dân trí và khoa học công nghệ.',
          'Từng bước loại bỏ phong tục, tập quán lạc hậu của xã hội cũ.',
        ],
      },
      {
        badge: '4. Hôn nhân tiến bộ',
        heading: '3 đặc trưng cốt lõi',
        accent: 'rose',
        points: [
          'Hôn nhân tự nguyện (xuất phát từ tình yêu, bao gồm quyền tự do ly hôn chính đáng).',
          'Một vợ một chồng, vợ chồng bình đẳng • Đảm bảo về mặt pháp lý.',
        ],
      },
    ],
  },
  {
    id: 6,
    tag: 'III. GIA ĐÌNH VIỆT NAM TRONG TKQĐ LÊN CNXH',
    title: 'III.1. Sự biến đổi về quy mô và kết cấu gia đình',
    subtitle: 'Quá trình chuyển đổi từ "gia đình truyền thống" sang "gia đình hiện đại" dưới tác động của CNH-HĐH, kinh tế thị trường và hội nhập.',
    layout: 'split',
    blocks: [
      {
        badge: 'Xu hướng chủ đạo',
        heading: 'Thu nhỏ quy mô — Gia đình hạt nhân',
        accent: 'sky',
        points: [
          'Chuyển từ gia đình 3–4 thế hệ sang gia đình 2 thế hệ (cha mẹ – con cái).',
          'Số con ít hơn, phổ biến ở cả khu vực đô thị và nông thôn.',
          'Tác động tích cực: Tăng tính độc lập, tôn trọng riêng tư, đề cao bình đẳng nam – nữ.',
        ],
      },
      {
        badge: 'Phản chức năng & Hạn chế',
        heading: 'Thách thức trong đời sống hiện đại',
        accent: 'rose',
        points: [
          'Ngăn cách không gian giữa các thế hệ, khó khăn giữ gìn văn hóa truyền thống.',
          'Guồng quay công việc & thu nhập khiến thời gian dành cho nhau ít đi.',
          'Nguy cơ quan hệ gia đình trở nên rời rạc, người cao tuổi thiếu sự chăm sóc.',
        ],
      },
    ],
  },
  {
    id: 7,
    tag: 'III.2. BIẾN ĐỔI TRONG THỰC HIỆN CÁC CHỨC NĂNG',
    title: 'Tái sản xuất con người & Kinh tế – Tiêu dùng',
    subtitle: 'Hai chức năng biến đổi sâu sắc nhất dưới tác động của y học hiện đại và kinh tế thị trường.',
    layout: 'split',
    blocks: [
      {
        badge: 'Chức năng 1',
        heading: 'Tái sản xuất ra con người',
        accent: 'rose',
        points: [
          'Chủ động, tự giác xác định số con và thời điểm sinh con nhờ y học hiện đại.',
          'Giảm tâm lý phải đông con và nhất thiết phải có con trai nối dõi.',
          'Chính sách mới thế kỷ XXI: Khuyến khích mỗi cặp vợ chồng sinh đủ 2 con trước xu hướng già hóa dân số.',
        ],
      },
      {
        badge: 'Chức năng 2',
        heading: 'Kinh tế & tổ chức tiêu dùng',
        accent: 'emerald',
        points: [
          'Bước ngoặt 1: Từ tự cấp tự túc → Kinh tế hàng hóa.',
          'Bước ngoặt 2: Từ thị trường quốc gia → Tham gia thị trường toàn cầu.',
          'Gia đình trở thành đơn vị tiêu dùng quan trọng, sử dụng hàng hóa và dịch vụ xã hội.',
        ],
      },
    ],
  },
  {
    id: 8,
    tag: 'III.2. BIẾN ĐỔI TRONG THỰC HIỆN CÁC CHỨC NĂNG',
    title: 'Giáo dục (Xã hội hóa) & Nhu cầu tâm sinh lý',
    subtitle: 'Đầu tư tri thức tăng cao nhưng đồng thời xuất hiện những thách thức mới về gắn kết tinh thần.',
    layout: 'split',
    blocks: [
      {
        badge: 'Chức năng 3',
        heading: 'Giáo dục (Xã hội hóa)',
        accent: 'sky',
        points: [
          'Giáo dục xã hội bao trùm, định hướng cho giáo dục gia đình.',
          'Đầu tư tài chính tăng mạnh; hướng đến kiến thức khoa học và kỹ năng hội nhập.',
          'Thách thức: Cha mẹ bận rộn, dễ phó mặc cho nhà trường; trẻ dễ chịu ảnh hưởng tiêu cực từ xã hội.',
        ],
      },
      {
        badge: 'Chức năng 4',
        heading: 'Thỏa mãn tâm sinh lý, duy trì tình cảm',
        accent: 'amber',
        points: [
          'Độ bền vững hôn nhân ngày càng phụ thuộc vào sự hòa hợp tình cảm và hạnh phúc cá nhân.',
          'Gia đình ít con dễ khiến đời sống tình cảm thiếu sự gắn kết anh chị em.',
          'Cần khắc phục khoảng cách giàu nghèo, xóa bỏ định kiến giới và giải quyết mâu thuẫn thế hệ.',
        ],
      },
    ],
  },
  {
    id: 9,
    tag: 'III.3. BIẾN ĐỔI TRONG CÁC MỐI QUAN HỆ GIA ĐÌNH',
    title: 'Quan hệ hôn nhân, thế hệ & chuẩn mực mới',
    subtitle: 'Đa dạng hóa mô hình chủ gia đình, đề cao bình đẳng nhưng cũng đối diện nhiều mặt trái của cơ chế thị trường.',
    layout: 'cards',
    blocks: [
      {
        badge: 'Hôn nhân & Vợ chồng',
        heading: '3 mô hình chủ gia đình',
        accent: 'emerald',
        points: [
          'Người chồng làm chủ • Người vợ làm chủ • Cả hai vợ chồng cùng làm chủ.',
          'Đề cao bình đẳng, chia sẻ trách nhiệm kinh tế và nuôi dạy con.',
          'Thách thức: Gia tăng ly hôn, ly thân, ngoại tình, bạo lực gia đình, sống thử.',
        ],
      },
      {
        badge: 'Giữa các thế hệ',
        heading: 'Đối thoại & tôn trọng',
        accent: 'sky',
        points: [
          'Cha mẹ và con cái hướng tới bình đẳng, lắng nghe và đối thoại.',
          'Con cái có quyền tự chủ cao hơn về học tập, nghề nghiệp, lối sống.',
          'Xuất hiện khoảng cách thế hệ do điều kiện sống và tư duy khác nhau.',
        ],
      },
      {
        badge: 'Giá trị & Chuẩn mực',
        heading: 'Giao thoa truyền thống – hiện đại',
        accent: 'violet',
        points: [
          'Giữ gìn hiếu thảo, thủy chung, yêu thương và trách nhiệm.',
          'Đề cao bình đẳng giới, tự do cá nhân; loại bỏ hủ tục lạc hậu.',
          'Tránh cái tôi cực đoan, lối sống thực dụng xem nhẹ gia đình.',
        ],
      },
    ],
  },
  {
    id: 10,
    tag: 'III.4. PHƯƠNG HƯỚNG CƠ BẢN',
    title: '4 phương hướng xây dựng và phát triển gia đình Việt Nam',
    subtitle: 'Xây dựng gia đình Việt Nam ấm no, bình đẳng, tiến bộ và hạnh phúc trong thời đại mới.',
    layout: 'pillars',
    blocks: [
      {
        badge: 'Phương hướng 1',
        heading: 'Tăng cường lãnh đạo của Đảng',
        accent: 'rose',
        points: [
          'Đẩy mạnh tuyên truyền nâng cao nhận thức xã hội về vai trò gia đình.',
          'Đưa mục tiêu phát triển gia đình vào chiến lược phát triển KT–XH hằng năm.',
        ],
      },
      {
        badge: 'Phương hướng 2',
        heading: 'Phát triển kinh tế hộ gia đình',
        accent: 'emerald',
        points: [
          'Hỗ trợ vay vốn, chuyển dịch cơ cấu, ứng dụng KH-KT nâng cao thu nhập.',
          'Ưu tiên gia đình chính sách, hộ nghèo, vùng sâu, vùng xa, dân tộc thiểu số.',
        ],
      },
      {
        badge: 'Phương hướng 3',
        heading: 'Kế thừa truyền thống & tiếp thu tiến bộ',
        accent: 'sky',
        points: [
          'Phát huy nét đẹp hiếu thảo, thủy chung; xóa bỏ trọng nam khinh nữ, hủ tục.',
          'Kết hợp giá trị tiên tiến của nhân loại phù hợp CNH-HĐH và hội nhập.',
        ],
      },
      {
        badge: 'Phương hướng 4',
        heading: 'Phong trào xây dựng gia đình văn hóa',
        accent: 'amber',
        points: [
          'Hướng tới gia đình ấm no, hòa thuận, tiến bộ, khỏe mạnh, hạnh phúc.',
          'Bình xét công bằng, dân chủ, thực chất — tránh chạy theo thành tích.',
        ],
      },
    ],
  },
  {
    id: 11,
    tag: 'TỔNG KẾT CHƯƠNG 7',
    title: '4 ý chính cốt lõi cần ghi nhớ',
    subtitle: 'Bức tranh toàn cảnh về gia đình Việt Nam trong thời kỳ quá độ lên chủ nghĩa xã hội.',
    layout: 'summary',
    highlights: [
      {
        label: '01 • GIA ĐÌNH THAY ĐỔI',
        value: 'Truyền thống → Hạt nhân',
        desc: 'Quy mô thu nhỏ, độc lập hơn nhưng cần gìn giữ sự gắn kết thế hệ.',
      },
      {
        label: '02 • CHỨC NĂNG THAY ĐỔI',
        value: 'Chủ động & Hội nhập',
        desc: 'Sinh con có kế hoạch, kinh tế hàng hóa, giáo dục khoa học và đề cao tình cảm.',
      },
      {
        label: '03 • QUAN HỆ THAY ĐỔI',
        value: 'Bình đẳng & Tôn trọng',
        desc: 'Đa dạng mô hình chủ gia đình, tôn trọng cá nhân nhưng cần chống lối sống thực dụng.',
      },
      {
        label: '04 • ĐỊNH HƯỚNG XÂY DỰNG',
        value: 'Ấm no • Tiến bộ • Hạnh phúc',
        desc: 'Kết hợp giá trị truyền thống tốt đẹp với tiến bộ hiện đại & phong trào gia đình văn hóa.',
      },
    ],
  },
  {
    id: 12,
    tag: 'MINIGAME TƯƠNG TÁC • 30 NGƯỜI CHƠI',
    title: 'FAMILY QUEST: SÚT PHẠT ĐỀN MLN131 ⚽',
    subtitle:
      'Trả lời đúng để sút tung lưới thủ môn và mở ngay 1 trong 5 HỘP BÍ ẨN với 18 hiệu ứng lật kèo cực gắt!',
    layout: 'game-cta',
    highlights: [
      { label: 'Thể thức', value: '14 câu hỏi xoay vòng', desc: 'Random liên tục — Đúng: Sút thủng lưới • Sai: Thủ môn bắt bóng' },
      { label: 'Blind Box', value: '5 Ô • 18 Chức năng', desc: 'x2, x3, x5, Khiên bảo vệ, Cướp điểm Top 1, Đổi điểm, Giảm 50%...' },
      { label: 'Tham gia', value: 'Quét mã QR ngay!', desc: 'Chơi mượt trên cả điện thoại và laptop — Leo top trực tiếp trên màn chiếu' },
    ],
  },
];
