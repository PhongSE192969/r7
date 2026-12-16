import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/deck.css';

const TOTAL_SLIDES = 12;

export const PresentationPage: React.FC = () => {
  const navigate = useNavigate();
  const [current, setCurrent] = useState<number>(() => {
    if (typeof window === 'undefined') return 0;
    const hash = Number(window.location.hash.replace('#slide-', '')) - 1;
    return Number.isInteger(hash) && hash >= 0 && hash < TOTAL_SLIDES ? hash : 0;
  });
  const [mapOpen, setMapOpen] = useState(false);
  const touchStartX = useRef(0);

  const show = (idx: number) => {
    const target = Math.max(0, Math.min(TOTAL_SLIDES - 1, idx));
    setCurrent(target);
    try {
      window.history.replaceState(null, '', `#slide-${target + 1}`);
    } catch {
      // ignore
    }
  };

  const goHost = () => {
    navigate(`/host${window.location.search}`);
  };

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (['ArrowRight', 'PageDown', ' '].includes(e.key)) {
        e.preventDefault();
        setCurrent((c) => {
          const next = Math.min(TOTAL_SLIDES - 1, c + 1);
          window.history.replaceState(null, '', `#slide-${next + 1}`);
          return next;
        });
      } else if (['ArrowLeft', 'PageUp'].includes(e.key)) {
        e.preventDefault();
        setCurrent((c) => {
          const prev = Math.max(0, c - 1);
          window.history.replaceState(null, '', `#slide-${prev + 1}`);
          return prev;
        });
      } else if (e.key === 'Home') {
        show(0);
      } else if (e.key === 'End') {
        show(TOTAL_SLIDES - 1);
      } else if (e.key.toLowerCase() === 'f') {
        toggleFullscreen();
      } else if (e.key === 'Escape') {
        setMapOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.changedTouches[0].screenX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const dist = e.changedTouches[0].screenX - touchStartX.current;
    if (Math.abs(dist) > 60) {
      show(current + (dist < 0 ? 1 : -1));
    }
  };

  return (
    <main
      className="mln-deck"
      aria-label="Bài thuyết trình Chương 7 MLN131"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* =================================================================
          SLIDE 1: COVER (Crimson-Gold Gradient + Masked Family Photo)
         ================================================================= */}
      {current === 0 && (
        <section key="s1" className="mln-slide mln-cover" aria-label="Slide 1">
          <figure className="mln-cover-photo">
            <img src="/slides/cover-family.jpg" alt="Gia đình Việt Nam nhiều thế hệ" />
          </figure>
          <div className="mln-cover-content">
            <p className="mln-eyebrow">
              <span>Chủ nghĩa Xã hội Khoa học • MLN131</span>
              <span>Chương 7 (tr. 239 – 269)</span>
            </p>
            <h1>Vấn Đề Gia Đình Trong Thời Kỳ Quá Độ Lên Chủ Nghĩa Xã Hội</h1>
            <p className="mln-lead">
              Phân tích khái niệm, vị trí, chức năng, cơ sở xây dựng và sự biến đổi cùng 4 phương
              hướng phát triển gia đình Việt Nam trong thời đại mới.
            </p>
          </div>
          <p className="mln-cover-note">
            <strong>Trọng tâm chương 7:</strong> Xây dựng gia đình Việt Nam ấm no, bình đẳng, tiến
            bộ và hạnh phúc — tế bào lành mạnh của xã hội, tổ ấm của mỗi người.
          </p>
        </section>
      )}

      {/* =================================================================
          SLIDE 2: I.1 KHÁI NIỆM GIA ĐÌNH (Photo Side + 3 Rows)
         ================================================================= */}
      {current === 1 && (
        <section key="s2" className="mln-slide mln-photo-side" aria-label="Slide 2">
          <figure className="mln-side-photo">
            <img src="/slides/cover-family.jpg" alt="Các thế hệ trong gia đình Việt Nam" />
            <figcaption className="mln-photo-caption">
              Cộng đồng xã hội đặc biệt gắn kết bởi hôn nhân, huyết thống &amp; nuôi dưỡng
            </figcaption>
          </figure>
          <div className="mln-slide-body">
            <header className="mln-header">
              <p className="mln-eyebrow">Phần I • Mục 1</p>
              <h2>Khái Niệm Gia Đình &amp; Ba Cơ Sở Hình Thành</h2>
            </header>
            <div className="mln-rows mln-stagger">
              <article className="mln-row-card red-card">
                <span>♥</span>
                <div>
                  <h3>Quan Hệ Hôn Nhân (Vợ &amp; Chồng)</h3>
                  <p>
                    Là cơ sở, nền tảng hình thành các mối quan hệ khác và là cơ sở pháp lý cho sự
                    tồn tại của mỗi gia đình.
                  </p>
                </div>
              </article>
              <article className="mln-row-card gold-card">
                <span>◉</span>
                <div>
                  <h3>Quan Hệ Huyết Thống (Cùng Dòng Máu)</h3>
                  <p>
                    Mối quan hệ tự nhiên, yếu tố gắn kết mạnh mẽ nhất giữa cha mẹ – con cái, ông bà
                    – cháu; hiện đại còn thừa nhận quan hệ cha mẹ nuôi – con nuôi theo pháp lý.
                  </p>
                </div>
              </article>
              <article className="mln-row-card green-card">
                <span>◆</span>
                <div>
                  <h3>Quan Hệ Nuôi Dưỡng (Vật Chất &amp; Tinh Thần)</h3>
                  <p>
                    Vừa là trách nhiệm, nghĩa vụ, vừa là quyền lợi thiêng liêng; xã hội có thể chia
                    sẻ nhưng không thể thay thế hoàn toàn sự chăm sóc của gia đình.
                  </p>
                </div>
              </article>
            </div>
          </div>
        </section>
      )}

      {/* =================================================================
          SLIDE 3: PHOTO-QUOTE (Hồ Chí Minh & C. Mác – Ph. Ăngghen)
         ================================================================= */}
      {current === 2 && (
        <section key="s3" className="mln-slide mln-photo-quote" aria-label="Slide 3">
          <figure className="mln-historic-photo">
            <img
              src="/slides/quote-heritage.jpg"
              alt="Bữa cơm gia đình Việt Nam truyền thống"
            />
          </figure>
          <div className="mln-quote-panel mln-stagger">
            <p className="mln-eyebrow">Tư tưởng Hồ Chí Minh &amp; Lý luận Mác – Lênin</p>
            <blockquote>
              “Nhiều gia đình cộng lại mới thành xã hội, xã hội tốt thì gia đình càng tốt, gia đình
              tốt thì xã hội mới tốt. Hạt nhân của xã hội là gia đình.”
            </blockquote>
            <p className="mln-citation">— Chủ tịch Hồ Chí Minh</p>
            <div className="mln-callout">
              <p>
                <strong>Quan điểm C. Mác &amp; Ph. Ăngghen:</strong> Hằng ngày tái tạo đời sống bản
                thân và sinh sôi nảy nở ra con người mới — đó là quan hệ giữa chồng và vợ, cha mẹ và
                con cái, đó là gia đình.
              </p>
              <p>
                <strong>Ý nghĩa cách mạng:</strong> “Nếu không giải phóng phụ nữ là xây dựng chủ
                nghĩa xã hội chỉ một nửa.”
              </p>
            </div>
          </div>
        </section>
      )}

      {/* =================================================================
          SLIDE 4: I.2 VỊ TRÍ CỦA GIA ĐÌNH (Photo Banner + 3 Cards)
         ================================================================= */}
      {current === 3 && (
        <section key="s4" className="mln-slide mln-photo-banner" aria-label="Slide 4">
          <div className="mln-banner">
            <img src="/slides/cover-family.jpg" alt="Vị trí của gia đình trong xã hội" />
            <div className="mln-banner-text">
              <header className="mln-header" style={{ margin: 0 }}>
                <p className="mln-eyebrow">Phần I • Mục 2</p>
                <h2>Vị Trí Của Gia Đình Trong Xã Hội</h2>
              </header>
            </div>
          </div>
          <div className="mln-slide-body">
            <div className="mln-grid three mln-stagger">
              <article className="mln-card red-card">
                <span className="mln-symbol">⚑</span>
                <h3>Tế Bào Của Xã Hội</h3>
                <ul>
                  <li>Sản xuất tư liệu sinh hoạt và tái sản xuất ra bản thân con người.</li>
                  <li>Không có gia đình tái tạo con người thì xã hội không thể tồn tại.</li>
                  <li>Gia đình yên ấm tạo động lực lao động, sáng tạo cho xã hội.</li>
                </ul>
              </article>
              <article className="mln-card gold-card">
                <span className="mln-symbol">◎</span>
                <h3>Tổ Ấm Của Cá Nhân</h3>
                <ul>
                  <li>Gắn bó mật thiết từ khi lọt lòng cho đến suốt cuộc đời mỗi người.</li>
                  <li>Môi trường tốt nhất để được yêu thương, chăm sóc và trưởng thành.</li>
                  <li>Tiền đề hình thành nhân cách, thể lực, trí lực công dân tốt.</li>
                </ul>
              </article>
              <article className="mln-card green-card">
                <span className="mln-symbol">◇</span>
                <h3>Cầu Nối Cá Nhân – Xã Hội</h3>
                <ul>
                  <li>Cộng đồng đầu tiên cá nhân học và thực hiện quan hệ xã hội.</li>
                  <li>Xã hội tác động và quản lý cá nhân thông qua lăng kính gia đình.</li>
                  <li>CNXH bảo vệ chế độ 1 vợ 1 chồng, bình đẳng, giải phóng phụ nữ.</li>
                </ul>
              </article>
            </div>
          </div>
        </section>
      )}

      {/* =================================================================
          SLIDE 5: I.3 CÁC CHỨC NĂNG CƠ BẢN (4 Numbered Cards)
         ================================================================= */}
      {current === 4 && (
        <section key="s5" className="mln-slide" aria-label="Slide 5">
          <header className="mln-header">
            <p className="mln-eyebrow">Phần I • Mục 3</p>
            <h2>Các Chức Năng Cơ Bản Của Gia Đình</h2>
          </header>
          <div className="mln-grid four mln-stagger">
            <article className="mln-card mln-numbered red-card">
              <span className="mln-number">1</span>
              <h3>Tái Sản Xuất Ra Con Người</h3>
              <p>
                Chức năng đặc thù không cộng đồng nào thay thế được. Duy trì nòi giống, quyết định
                mật độ dân cư và nguồn lực lao động quốc gia.
              </p>
            </article>
            <article className="mln-card mln-numbered gold-card">
              <span className="mln-number">2</span>
              <h3>Nuôi Dưỡng, Giáo Dục</h3>
              <p>
                Hình thành nhân cách, đạo đức, lối sống từ thuở nhỏ. Cần kết hợp chặt chẽ giáo dục
                gia đình với giáo dục nhà trường và xã hội.
              </p>
            </article>
            <article className="mln-card mln-numbered green-card">
              <span className="mln-number">3</span>
              <h3>Kinh Tế &amp; Tổ Chức Tiêu Dùng</h3>
              <p>
                Đơn vị duy nhất sản xuất và tái sản xuất sức lao động cho xã hội; sử dụng hợp lý thu
                nhập đảm bảo đời sống vật chất, tinh thần.
              </p>
            </article>
            <article className="mln-card mln-numbered red-card">
              <span className="mln-number">4</span>
              <h3>Thỏa Mãn Tâm Sinh Lý &amp; Tình Cảm</h3>
              <p>
                Chỗ dựa tinh thần, chăm sóc người già, trẻ em. Kết hợp <strong>chức năng văn hóa</strong>{' '}
                (lưu giữ truyền thống) và <strong>chính trị</strong> (cầu nối Nhà nước – công dân).
              </p>
            </article>
          </div>
        </section>
      )}

      {/* =================================================================
          SLIDE 6: II. CƠ SỞ XÂY DỰNG GIA ĐÌNH (Photo Side Narrow + 4 Cards)
         ================================================================= */}
      {current === 5 && (
        <section key="s6" className="mln-slide mln-photo-side narrow" aria-label="Slide 6">
          <figure className="mln-side-photo">
            <img src="/slides/side-equality.jpg" alt="Vợ chồng bình đẳng chia sẻ việc gia đình" />
            <figcaption className="mln-photo-caption">
              Chế độ hôn nhân tiến bộ: Tự nguyện • Một vợ một chồng • Đảm bảo pháp lý
            </figcaption>
          </figure>
          <div className="mln-slide-body">
            <header className="mln-header">
              <p className="mln-eyebrow">Phần II</p>
              <h2>Cơ Sở Xây Dựng Gia Đình Trong TKQĐ Lên CNXH</h2>
            </header>
            <div className="mln-grid four mln-stagger">
              <article className="mln-card mln-numbered red-card">
                <span className="mln-number">1</span>
                <h3>Cơ Sở Kinh Tế – Xã Hội</h3>
                <p>
                  Xóa bỏ chế độ tư hữu về TLSX → xóa bỏ nguồn gốc bất bình đẳng nam – nữ; hôn nhân
                  xây dựng trên cơ sở tình yêu chân chính.
                </p>
              </article>
              <article className="mln-card mln-numbered gold-card">
                <span className="mln-number">2</span>
                <h3>Cơ Sở Chính Trị – Xã Hội</h3>
                <p>
                  Nhà nước XHCN xóa bỏ luật lệ lạc hậu, ban hành Luật Hôn nhân &amp; Gia đình cùng
                  chính sách bình đẳng giới, y tế, an sinh.
                </p>
              </article>
              <article className="mln-card mln-numbered green-card">
                <span className="mln-number">3</span>
                <h3>Cơ Sở Văn Hóa</h3>
                <p>
                  Xây dựng giá trị văn hóa mới, nâng cao dân trí và khoa học công nghệ; từng bước
                  loại bỏ hủ tục lạc hậu của xã hội cũ.
                </p>
              </article>
              <article className="mln-card mln-numbered red-card">
                <span className="mln-number">4</span>
                <h3>Chế Độ Hôn Nhân Tiến Bộ</h3>
                <p>
                  <strong>Tự nguyện</strong> (gồm quyền ly hôn chính đáng) •{' '}
                  <strong>Một vợ một chồng, vợ chồng bình đẳng</strong> •{' '}
                  <strong>Đảm bảo về pháp lý</strong>.
                </p>
              </article>
            </div>
          </div>
        </section>
      )}

      {/* =================================================================
          SLIDE 7: III.1 BIẾN ĐỔI QUY MÔ & KẾT CẤU (Photo Side + 2 Cards)
         ================================================================= */}
      {current === 6 && (
        <section key="s7" className="mln-slide mln-photo-side" aria-label="Slide 7">
          <figure className="mln-side-photo">
            <img
              src="/slides/side-nuclear-family.jpg"
              alt="Gia đình hạt nhân Việt Nam hiện đại"
            />
            <figcaption className="mln-photo-caption">
              Chuyển dịch từ gia đình truyền thống 3–4 thế hệ sang gia đình hạt nhân 2 thế hệ
            </figcaption>
          </figure>
          <div className="mln-slide-body">
            <header className="mln-header">
              <p className="mln-eyebrow">Phần III • Mục III.1</p>
              <h2>Biến Đổi Về Quy Mô &amp; Kết Cấu Gia Đình Việt Nam</h2>
            </header>
            <div className="mln-grid two mln-stagger">
              <article className="mln-card green-card">
                <p className="mln-label">Xu hướng &amp; Mặt tích cực</p>
                <h3>Gia Đình Hạt Nhân Quy Mô Nhỏ</h3>
                <p>
                  Dưới tác động của CNH-HĐH, kinh tế thị trường và hội nhập quốc tế, gia đình 2 thế
                  hệ (cha mẹ – con cái) trở nên phổ biến.
                </p>
                <ul>
                  <li>Đề cao bình đẳng nam – nữ và tôn trọng cuộc sống riêng tư.</li>
                  <li>Tăng tính độc lập, tự chủ của từng thành viên.</li>
                  <li>Giảm mâu thuẫn phức tạp của gia đình nhiều thế hệ.</li>
                </ul>
              </article>
              <article className="mln-card red-card">
                <p className="mln-label">Phản chức năng &amp; Hạn chế</p>
                <h3>Nguy Cơ Lỏng Lẻo Gắn Kết</h3>
                <p>
                  Quá trình thu nhỏ quy mô cũng đặt ra những thách thức lớn đối với nền tảng gia
                  đình truyền thống:
                </p>
                <ul>
                  <li>Tạo ngăn cách không gian, khó giữ gìn giá trị văn hóa truyền thống.</li>
                  <li>Áp lực công việc, thu nhập làm giảm thời gian dành cho nhau.</li>
                  <li>Người cao tuổi dễ thiếu sự quan tâm, chăm sóc khi con cháu ở riêng.</li>
                </ul>
              </article>
            </div>
          </div>
        </section>
      )}

      {/* =================================================================
          SLIDE 8: III.2 CHỨC NĂNG (1): TÁI SẢN XUẤT & KINH TẾ (Photo Banner)
         ================================================================= */}
      {current === 7 && (
        <section key="s8" className="mln-slide mln-photo-banner" aria-label="Slide 8">
          <div className="mln-banner">
            <img
              src="/slides/banner-economy.jpg"
              alt="Kinh tế hộ gia đình chuyển sang kinh tế hàng hóa hiện đại"
            />
            <div className="mln-banner-text">
              <header className="mln-header" style={{ margin: 0 }}>
                <p className="mln-eyebrow">Phần III • Mục III.2 (Phần 1)</p>
                <h2>Biến Đổi Chức Năng Tái Sản Xuất &amp; Kinh Tế – Tiêu Dùng</h2>
              </header>
            </div>
          </div>
          <div className="mln-slide-body">
            <div className="mln-grid two mln-stagger">
              <article className="mln-card red-card">
                <p className="mln-label">Chức năng 01</p>
                <h3>Tái Sản Xuất Ra Con Người</h3>
                <ul>
                  <li>
                    Nhờ y học hiện đại, vợ chồng <strong>chủ động số con và thời điểm sinh</strong>.
                  </li>
                  <li>Giảm mạnh tư tưởng phải đông con và nhất thiết có con trai nối dõi.</li>
                  <li>
                    Thế kỷ XXI trước già hóa dân số: Thông điệp mới khuyến khích{' '}
                    <strong>mỗi cặp vợ chồng sinh đủ 2 con</strong>.
                  </li>
                </ul>
              </article>
              <article className="mln-card gold-card">
                <p className="mln-label">Chức năng 02</p>
                <h3>Kinh Tế &amp; Tổ Chức Tiêu Dùng</h3>
                <ul>
                  <li>
                    <strong>Bước ngoặt 1:</strong> Từ tự cấp, tự túc ──► Kinh tế hàng hóa.
                  </li>
                  <li>
                    <strong>Bước ngoặt 2:</strong> Từ thị trường quốc gia ──► Thị trường toàn cầu.
                  </li>
                  <li>
                    Trở thành <strong>đơn vị tiêu dùng quan trọng</strong>, sử dụng hàng hóa và dịch
                    vụ xã hội; tuy nhiên quy mô hộ nhỏ còn gặp khó khi cạnh tranh.
                  </li>
                </ul>
              </article>
            </div>
          </div>
        </section>
      )}

      {/* =================================================================
          SLIDE 9: III.2 CHỨC NĂNG (2): GIÁO DỤC & TÂM SINH LÝ (Photo Banner)
         ================================================================= */}
      {current === 8 && (
        <section key="s9" className="mln-slide mln-photo-banner" aria-label="Slide 9">
          <div className="mln-banner">
            <img
              src="/slides/banner-education.jpg"
              alt="Cha mẹ và con cái cùng học tập với tri thức khoa học hiện đại"
            />
            <div className="mln-banner-text">
              <header className="mln-header" style={{ margin: 0 }}>
                <p className="mln-eyebrow">Phần III • Mục III.2 (Phần 2)</p>
                <h2>Biến Đổi Chức Năng Giáo Dục &amp; Tâm Sinh Lý – Tình Cảm</h2>
              </header>
            </div>
          </div>
          <div className="mln-slide-body">
            <div className="mln-grid two mln-stagger">
              <article className="mln-card green-card">
                <p className="mln-label">Chức năng 03</p>
                <h3>Giáo Dục (Xã Hội Hóa)</h3>
                <ul>
                  <li>Đầu tư tài chính cho học tập của con cái tăng mạnh.</li>
                  <li>
                    Nội dung kết hợp <strong>đạo đức với kiến thức khoa học và kỹ năng hội nhập</strong>.
                  </li>
                  <li>
                    <strong>Thách thức:</strong> Cha mẹ bận rộn dễ phó mặc cho nhà trường; trẻ dễ
                    chịu tác động tiêu cực từ bên ngoài xã hội.
                  </li>
                </ul>
              </article>
              <article className="mln-card red-card">
                <p className="mln-label">Chức năng 04</p>
                <h3>Thỏa Mãn Tâm Sinh Lý &amp; Tình Cảm</h3>
                <ul>
                  <li>
                    Độ bền vững hôn nhân ngày càng phụ thuộc vào <strong>hòa hợp tình cảm</strong>{' '}
                    và hạnh phúc cá nhân.
                  </li>
                  <li>Gia đình 1 con dễ thiếu sự phong phú tình cảm anh chị em.</li>
                  <li>
                    Cần thu hẹp phân hóa giàu nghèo, bình đẳng con trai – con gái, giáo dục giới
                    tính và hài hòa lợi ích giữa các thế hệ.
                  </li>
                </ul>
              </article>
            </div>
          </div>
        </section>
      )}

      {/* =================================================================
          SLIDE 10: III.3 BIẾN ĐỔI MỐI QUAN HỆ (Photo Side + 3 Rows)
         ================================================================= */}
      {current === 9 && (
        <section key="s10" className="mln-slide mln-photo-side" aria-label="Slide 10">
          <figure className="mln-side-photo">
            <img src="/slides/side-equality.jpg" alt="Quan hệ gia đình bình đẳng và tôn trọng" />
            <figcaption className="mln-photo-caption">
              Bình đẳng vợ chồng • Đối thoại thế hệ • Chuẩn mực văn hóa mới
            </figcaption>
          </figure>
          <div className="mln-slide-body">
            <header className="mln-header">
              <p className="mln-eyebrow">Phần III • Mục III.3</p>
              <h2>Biến Đổi Trong Các Mối Quan Hệ Gia Đình</h2>
            </header>
            <div className="mln-rows mln-stagger">
              <article className="mln-row-card red-card">
                <span>⚖</span>
                <div>
                  <h3>Quan Hệ Vợ Chồng &amp; 3 Mô Hình Chủ Gia Đình</h3>
                  <p>
                    Song song mô hình người chồng làm chủ, nay xuất hiện{' '}
                    <strong>người vợ làm chủ</strong> và <strong>cả hai vợ chồng cùng làm chủ</strong>.
                    Tuy nhiên cũng đối mặt thách thức ly hôn, ngoại tình, bạo lực gia đình, sống thử.
                  </p>
                </div>
              </article>
              <article className="mln-row-card gold-card">
                <span>◎</span>
                <div>
                  <h3>Quan Hệ Giữa Các Thế Hệ</h3>
                  <p>
                    Cha mẹ và con cái hướng tới bình đẳng, tôn trọng và đối thoại; con cái có quyền
                    tự quyết cao hơn về học tập, nghề nghiệp và lối sống.
                  </p>
                </div>
              </article>
              <article className="mln-row-card green-card">
                <span>★</span>
                <div>
                  <h3>Giá Trị &amp; Chuẩn Mực Văn Hóa Mới</h3>
                  <p>
                    Gìn giữ hiếu thảo, thủy chung, yêu thương; đề cao bình đẳng giới và tự do cá
                    nhân — đồng thời tránh lối sống thực dụng, quá đề cao cái tôi.
                  </p>
                </div>
              </article>
            </div>
          </div>
        </section>
      )}

      {/* =================================================================
          SLIDE 11: III.4 4 PHƯƠNG HƯỚNG CƠ BẢN (4 Numbered Cards)
         ================================================================= */}
      {current === 10 && (
        <section key="s11" className="mln-slide" aria-label="Slide 11">
          <header className="mln-header">
            <p className="mln-eyebrow">Phần III • Mục III.4</p>
            <h2>4 Phương Hướng Cơ Bản Xây Dựng Gia Đình Việt Nam</h2>
          </header>
          <div className="mln-grid four mln-stagger">
            <article className="mln-card mln-numbered red-card">
              <span className="mln-number">1</span>
              <h3>Tăng Cường Lãnh Đạo Của Đảng</h3>
              <p>
                Đẩy mạnh tuyên truyền nâng cao nhận thức xã hội; đưa mục tiêu xây dựng gia đình vào
                chiến lược, kế hoạch phát triển KT–XH hằng năm.
              </p>
            </article>
            <article className="mln-card mln-numbered gold-card">
              <span className="mln-number">2</span>
              <h3>Phát Triển Kinh Tế Hộ Gia Đình</h3>
              <p>
                Hỗ trợ vay vốn, chuyển dịch cơ cấu, ứng dụng KH-KT xóa đói giảm nghèo; ưu tiên gia
                đình chính sách, hộ nghèo, vùng sâu, vùng xa.
              </p>
            </article>
            <article className="mln-card mln-numbered green-card">
              <span className="mln-number">3</span>
              <h3>Kế Thừa Truyền Thống &amp; Tiếp Thu Tiến Bộ</h3>
              <p>
                Phát huy nét đẹp hiếu thảo, thủy chung; xóa bỏ trọng nam khinh nữ và hủ tục; tiếp
                thu giá trị tiến bộ của nhân loại phù hợp CNH-HĐH.
              </p>
            </article>
            <article className="mln-card mln-numbered red-card">
              <span className="mln-number">4</span>
              <h3>Nâng Cao Phong Trào Gia Đình Văn Hóa</h3>
              <p>
                Xây dựng gia đình <strong>ấm no, hòa thuận, tiến bộ, khỏe mạnh và hạnh phúc</strong>;
                bình xét công bằng, dân chủ, thực chất — tránh chạy theo thành tích.
              </p>
            </article>
          </div>
        </section>
      )}

      {/* =================================================================
          SLIDE 12: CONCLUSION + DIRECT MINIGAME LAUNCH
         ================================================================= */}
      {current === 11 && (
        <section key="s12" className="mln-slide mln-conclusion" aria-label="Slide 12">
          <div className="mln-conclusion-inner">
            <p className="mln-eyebrow">Tổng kết Chương 7 • MLN131</p>
            <blockquote>
              “Gia đình tốt thì xã hội mới tốt. Hạt nhân của xã hội là gia đình.”
            </blockquote>

            <div className="mln-summary-grid mln-stagger">
              <div className="mln-sum-item">
                <span className="mln-sum-num">1</span>
                <strong>Gia đình thay đổi:</strong> Từ gia đình truyền thống nhiều thế hệ sang gia
                đình hạt nhân quy mô nhỏ.
              </div>
              <div className="mln-sum-item">
                <span className="mln-sum-num">2</span>
                <strong>Chức năng thay đổi:</strong> Sinh sản chủ động, kinh tế hàng hóa, giáo dục
                khoa học và hòa hợp tình cảm.
              </div>
              <div className="mln-sum-item">
                <span className="mln-sum-num">3</span>
                <strong>Quan hệ thay đổi:</strong> Vợ chồng bình đẳng, đối thoại thế hệ, hài hòa
                truyền thống và hiện đại.
              </div>
              <div className="mln-sum-item">
                <span className="mln-sum-num">4</span>
                <strong>Định hướng xây dựng:</strong> 4 phương hướng phát triển gia đình ấm no, bình
                đẳng, tiến bộ, hạnh phúc.
              </div>
            </div>

            <div style={{ marginTop: '2.2rem' }}>
              <button
                type="button"
                onClick={goHost}
                style={{
                  background: 'linear-gradient(90deg, #f1bb48, #ffd66f)',
                  color: '#241307',
                  border: 'none',
                  borderRadius: '999px',
                  padding: '0.95rem 2.2rem',
                  fontWeight: 900,
                  fontSize: 'clamp(0.95rem, 1.2vw, 1.2rem)',
                  cursor: 'pointer',
                  boxShadow: '0 14px 36px rgba(241, 187, 72, 0.35)',
                  letterSpacing: '0.03em',
                }}
              >
                ⚽ BẮT ĐẦU MINIGAME: SÚT PHẠT ĐỀN &amp; HIỂN THỊ MÃ QR →
              </button>
            </div>
          </div>
        </section>
      )}

      {/* FLOATING PILL TOOLBAR (Exact HCM Presentation Signature) */}
      <aside className="mln-toolbar" aria-label="Điều khiển trình chiếu">
        <button
          type="button"
          className="mln-tool mln-game-pill"
          onClick={goHost}
          title="Mở màn hình quản trò & Mã QR"
        >
          Game QR
        </button>
        <button
          type="button"
          className="mln-tool"
          onClick={() => show(current - 1)}
          disabled={current === 0}
          aria-label="Slide trước"
        >
          ←
        </button>
        <button
          type="button"
          className="mln-counter"
          onClick={() => setMapOpen((v) => !v)}
          title="Mở danh sách slide"
          aria-expanded={mapOpen}
        >
          {current + 1} / {TOTAL_SLIDES}
        </button>
        <button
          type="button"
          className="mln-tool"
          onClick={() => show(current + 1)}
          disabled={current === TOTAL_SLIDES - 1}
          aria-label="Slide tiếp theo"
        >
          →
        </button>
        <button
          type="button"
          className="mln-tool"
          onClick={toggleFullscreen}
          aria-label="Toàn màn hình"
          title="Toàn màn hình (F)"
        >
          ⛶
        </button>
      </aside>

      {/* POPUP SLIDE MAP */}
      {mapOpen && (
        <nav className="mln-slide-map" aria-label="Danh sách slide">
          {Array.from({ length: TOTAL_SLIDES }, (_, i) => (
            <button
              key={i}
              type="button"
              className={i === current ? 'active' : ''}
              onClick={() => {
                show(i);
                setMapOpen(false);
              }}
            >
              {i + 1}
            </button>
          ))}
        </nav>
      )}

      {/* 4PX BOTTOM PROGRESS BAR */}
      <div className="mln-progress" aria-hidden="true">
        <span style={{ width: `${((current + 1) / TOTAL_SLIDES) * 100}%` }} />
      </div>
    </main>
  );
};
