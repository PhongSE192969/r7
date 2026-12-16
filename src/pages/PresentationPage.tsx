import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Gamepad2,
  LayoutGrid,
  Quote,
  Heart,
  Home,
  Users,
  Scale,
  BookOpen,
  Landmark,
  Sparkles,
  TrendingUp,
  GraduationCap,
  ShieldCheck,
  Compass,
  Award,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  X,
} from 'lucide-react';

interface SlideMeta {
  id: number;
  chapter: string;
  title: string;
  theme: 'crimson' | 'ivory' | 'stadium';
}

const SLIDE_META: SlideMeta[] = [
  { id: 1, chapter: 'Trang bìa', title: 'Chương 7: Vấn đề gia đình trong TKQĐ lên CNXH', theme: 'crimson' },
  { id: 2, chapter: 'I.1', title: 'Khái niệm gia đình', theme: 'ivory' },
  { id: 3, chapter: 'I.2', title: 'Vị trí của gia đình trong xã hội', theme: 'ivory' },
  { id: 4, chapter: 'I.3', title: 'Các chức năng cơ bản của gia đình', theme: 'ivory' },
  { id: 5, chapter: 'II', title: 'Cơ sở xây dựng gia đình trong TKQĐ lên CNXH', theme: 'ivory' },
  { id: 6, chapter: 'III.1', title: 'Sự biến đổi về quy mô và kết cấu gia đình Việt Nam', theme: 'ivory' },
  { id: 7, chapter: 'III.2 (1)', title: 'Biến đổi chức năng: Tái sản xuất & Kinh tế – Tiêu dùng', theme: 'ivory' },
  { id: 8, chapter: 'III.2 (2)', title: 'Biến đổi chức năng: Giáo dục & Tâm sinh lý – Tình cảm', theme: 'ivory' },
  { id: 9, chapter: 'III.3', title: 'Biến đổi trong các mối quan hệ gia đình', theme: 'ivory' },
  { id: 10, chapter: 'III.4', title: '4 phương hướng cơ bản xây dựng gia đình Việt Nam', theme: 'ivory' },
  { id: 11, chapter: 'Tổng kết', title: 'Tổng kết Chương 7 — 4 ý chính cốt lõi', theme: 'ivory' },
  { id: 12, chapter: 'Minigame', title: 'Family Quest: Sút Phạt Đền MLN131', theme: 'stadium' },
];

/* Subtle Lotus / Star Academic Watermark SVG */
const HeritageWatermark: React.FC<{ dark?: boolean }> = ({ dark = false }) => (
  <svg
    viewBox="0 0 400 400"
    className={`pointer-events-none select-none ${
      dark ? 'text-amber-300/[0.06]' : 'text-red-900/[0.045]'
    }`}
    fill="none"
    stroke="currentColor"
    strokeWidth="1.2"
  >
    <circle cx="200" cy="200" r="180" strokeDasharray="4 6" />
    <circle cx="200" cy="200" r="140" />
    <circle cx="200" cy="200" r="95" strokeDasharray="2 4" />
    <polygon
      points="200,45 235,145 340,145 255,208 288,310 200,248 112,310 145,208 60,145 165,145"
      strokeWidth="1.5"
    />
    {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
      <line
        key={deg}
        x1="200"
        y1="20"
        x2="200"
        y2="55"
        transform={`rotate(${deg} 200 200)`}
      />
    ))}
  </svg>
);

const SlideHeader: React.FC<{ section: string; title: string; subtitle?: string }> = ({
  section,
  title,
  subtitle,
}) => (
  <div className="mb-5 sm:mb-6">
    <div className="flex items-center gap-3">
      <span className="h-[2px] w-8 bg-red-800 rounded-full" />
      <span className="text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.2em] text-red-800">
        {section}
      </span>
    </div>
    <h2 className="mt-1.5 font-serif text-2xl sm:text-4xl font-black text-stone-900 tracking-tight leading-tight">
      {title}
    </h2>
    {subtitle && (
      <p className="mt-1.5 text-sm sm:text-base text-stone-600 max-w-4xl leading-relaxed">
        {subtitle}
      </p>
    )}
  </div>
);

export const PresentationPage: React.FC = () => {
  const navigate = useNavigate();
  const [index, setIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const total = SLIDE_META.length;
  const meta = SLIDE_META[index];
  const isDarkTheme = meta.theme !== 'ivory';

  const goNext = () => setIndex((i) => Math.min(total - 1, i + 1));
  const goPrev = () => setIndex((i) => Math.max(0, i - 1));
  const goHost = () => navigate(`/host${window.location.search}`);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        goPrev();
      } else if (e.key.toLowerCase() === 'f') {
        toggleFullscreen();
      } else if (e.key === 'Escape') {
        setDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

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

  const bgClass =
    meta.theme === 'crimson'
      ? 'bg-gradient-to-br from-[#6b1116] via-[#4a0c10] to-[#260608] text-[#fdf8f0]'
      : meta.theme === 'stadium'
      ? 'bg-gradient-to-br from-[#071821] via-[#0c2720] to-[#07131e] text-slate-100'
      : 'bg-[#FAF6F0] text-stone-900';

  return (
    <div className={`relative min-h-screen w-full overflow-hidden flex flex-col transition-colors duration-500 ${bgClass}`}>
      {/* Subtle Paper Grid / Ambient Ornament */}
      {meta.theme === 'ivory' && (
        <>
          <div
            className="pointer-events-none fixed inset-0 opacity-[0.45]"
            style={{
              backgroundImage:
                'radial-gradient(circle at 15% 15%, rgba(180,83,9,0.08), transparent 40%), radial-gradient(circle at 85% 85%, rgba(155,28,28,0.07), transparent 45%)',
            }}
          />
          <div className="pointer-events-none fixed -right-24 -bottom-24 w-[420px] h-[420px]">
            <HeritageWatermark />
          </div>
        </>
      )}

      {meta.theme === 'crimson' && (
        <>
          <div
            className="pointer-events-none fixed inset-0"
            style={{
              backgroundImage:
                'radial-gradient(circle at 80% 20%, rgba(245,158,11,0.16), transparent 45%), radial-gradient(circle at 15% 85%, rgba(220,38,38,0.22), transparent 50%)',
            }}
          />
          <div className="pointer-events-none fixed right-[-60px] top-1/2 -translate-y-1/2 w-[540px] h-[540px]">
            <HeritageWatermark dark />
          </div>
        </>
      )}

      {/* TOP HEADER BAR */}
      <header
        className={`relative z-20 flex items-center justify-between px-4 sm:px-8 py-3 border-b backdrop-blur-md transition-colors ${
          isDarkTheme
            ? 'border-white/10 bg-black/20 text-white'
            : 'border-stone-200/90 bg-[#FAF6F0]/85 text-stone-800'
        }`}
      >
        <div className="flex items-center gap-3">
          <div
            className={`h-9 w-9 rounded-xl flex items-center justify-center font-serif font-black text-sm shadow-sm ${
              isDarkTheme
                ? 'bg-amber-400 text-[#3d0a0d]'
                : 'bg-red-800 text-amber-100'
            }`}
          >
            ★
          </div>
          <div>
            <p
              className={`text-[11px] font-extrabold tracking-[0.18em] uppercase ${
                isDarkTheme ? 'text-amber-300' : 'text-red-800'
              }`}
            >
              Chủ nghĩa Xã hội Khoa học • MLN131
            </p>
            <p
              className={`text-xs sm:text-sm font-semibold hidden sm:block ${
                isDarkTheme ? 'text-white/80' : 'text-stone-600'
              }`}
            >
              Chương 7: Vấn đề gia đình trong thời kỳ quá độ lên CNXH
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setDrawerOpen(true)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs sm:text-sm font-semibold transition ${
              isDarkTheme
                ? 'bg-white/10 hover:bg-white/15 border-white/15 text-white'
                : 'bg-white hover:bg-stone-100 border-stone-300 text-stone-800 shadow-sm'
            }`}
          >
            <LayoutGrid className="w-4 h-4 text-amber-600" />
            <span className="hidden sm:inline">Mục lục</span>
            <span className="font-black">
              {index + 1}/{total}
            </span>
          </button>

          <button
            onClick={toggleFullscreen}
            className={`p-2 rounded-lg border transition ${
              isDarkTheme
                ? 'bg-white/10 hover:bg-white/15 border-white/15 text-white'
                : 'bg-white hover:bg-stone-100 border-stone-300 text-stone-700 shadow-sm'
            }`}
            title="Toàn màn hình (F)"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          <button
            onClick={goHost}
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg font-bold text-xs sm:text-sm shadow-sm transition ${
              meta.theme === 'stadium'
                ? 'bg-emerald-400 hover:bg-emerald-300 text-slate-950'
                : 'bg-red-800 hover:bg-red-700 text-amber-50'
            }`}
          >
            <Gamepad2 className="w-4 h-4" />
            <span>Mở Game & QR</span>
          </button>
        </div>
      </header>

      {/* MAIN SLIDE STAGE */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 sm:px-10 py-5 sm:py-7 overflow-y-auto">
        <div key={meta.id} className="w-full max-w-6xl animate-popIn">
          {/* =====================================================
              SLIDE 1: EDITORIAL COVER (DEEP CRIMSON & GOLD)
             ===================================================== */}
          {meta.id === 1 && (
            <div className="py-4 sm:py-6 space-y-8">
              <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-amber-400/15 border border-amber-300/40 text-amber-200 text-xs sm:text-sm font-bold tracking-[0.2em] uppercase">
                <BookOpen className="w-4 h-4 text-amber-300" />
                Giáo trình Chủ nghĩa Xã hội Khoa học • Trang 239 – 269
              </div>

              <div className="max-w-4xl">
                <p className="font-serif italic text-xl sm:text-2xl text-amber-300 font-semibold">
                  Chương 7
                </p>
                <h1 className="mt-2 font-serif text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.12] text-[#FFFBF4]">
                  VẤN ĐỀ GIA ĐÌNH TRONG THỜI KỲ QUÁ ĐỘ LÊN CHỦ NGHĨA XÃ HỘI
                </h1>
                <div className="mt-5 h-1 w-28 rounded-full bg-gradient-to-r from-amber-400 to-amber-200/30" />
                <p className="mt-4 text-base sm:text-lg text-amber-100/80 max-w-3xl leading-relaxed">
                  Phân tích cơ sở lý luận Mác – Lênin, tư tưởng Hồ Chí Minh và thực tiễn sự biến đổi,
                  phương hướng xây dựng gia đình Việt Nam ấm no, bình đẳng, tiến bộ và hạnh phúc.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                {[
                  {
                    num: 'I',
                    title: 'Khái niệm, Vị trí & Chức năng',
                    desc: 'Tế bào của xã hội, tổ ấm cá nhân và cầu nối giữa cá nhân với xã hội.',
                  },
                  {
                    num: 'II',
                    title: 'Cơ sở xây dựng gia đình',
                    desc: 'Nền tảng kinh tế, chính trị, văn hóa và chế độ hôn nhân tiến bộ.',
                  },
                  {
                    num: 'III',
                    title: 'Gia đình Việt Nam hiện nay',
                    desc: 'Biến đổi quy mô, chức năng, mối quan hệ và 4 phương hướng phát triển.',
                  },
                ].map((item) => (
                  <div
                    key={item.num}
                    className="rounded-2xl border border-amber-200/20 bg-black/25 backdrop-blur-sm p-5 hover:border-amber-300/50 transition"
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-serif text-2xl font-black text-amber-300">
                        {item.num}.
                      </span>
                      <h3 className="font-bold text-base sm:text-lg text-white">{item.title}</h3>
                    </div>
                    <p className="mt-2 text-xs sm:text-sm text-amber-100/75 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* =====================================================
              SLIDE 2: I.1 KHÁI NIỆM GIA ĐÌNH (QUOTE + 3 FOUNDATIONS)
             ===================================================== */}
          {meta.id === 2 && (
            <div>
              <SlideHeader
                section="I. Khái niệm, vị trí và chức năng của gia đình"
                title="1. Khái niệm gia đình"
                subtitle="Gia đình là một hình thức cộng đồng xã hội đặc biệt, có vai trò quyết định đến sự tồn tại và phát triển của xã hội."
              />

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                {/* Left: Marx-Engels Quote + Core Definition */}
                <div className="lg:col-span-5 flex flex-col gap-4">
                  <div className="relative rounded-2xl bg-gradient-to-br from-[#7f1d1d] to-[#581014] text-amber-50 p-6 shadow-lg flex-1 flex flex-col justify-between">
                    <Quote className="w-8 h-8 text-amber-300/60" />
                    <p className="mt-3 font-serif italic text-base sm:text-lg leading-relaxed text-amber-50/95">
                      “Hằng ngày tái tạo ra đời sống của bản thân mình, con người bắt đầu tạo ra
                      những người khác, sinh sôi nảy nở — đó là quan hệ giữa chồng và vợ, cha mẹ và
                      con cái, đó là gia đình.”
                    </p>
                    <div className="mt-4 pt-3 border-t border-amber-200/20 flex items-center justify-between">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
                        C. Mác & Ph. Ăngghen
                      </span>
                      <span className="text-[11px] text-amber-200/70">Chủ nghĩa duy vật lịch sử</span>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-amber-700/25 bg-amber-50/90 p-4 text-sm text-stone-800 leading-relaxed">
                    <span className="font-extrabold text-red-900">Định nghĩa cốt lõi: </span>
                    Được hình thành, duy trì và củng cố dựa trên <b>hôn nhân</b>, <b>huyết thống</b>{' '}
                    và <b>nuôi dưỡng</b>, gắn với quy định về quyền và nghĩa vụ (pháp lý & đạo lý).
                  </div>
                </div>

                {/* Right: 3 Interconnected Foundations */}
                <div className="lg:col-span-7 flex flex-col justify-between gap-3.5">
                  {[
                    {
                      icon: Heart,
                      num: '01',
                      title: 'Quan hệ hôn nhân (Vợ và chồng)',
                      color: 'text-red-800 bg-red-100',
                      points: [
                        'Là cơ sở, nền tảng hình thành nên các mối quan hệ khác trong gia đình.',
                        'Là cơ sở pháp lý cho sự tồn tại của mỗi gia đình.',
                      ],
                    },
                    {
                      icon: Users,
                      num: '02',
                      title: 'Quan hệ huyết thống (Cùng dòng máu)',
                      color: 'text-amber-800 bg-amber-100',
                      points: [
                        'Mối quan hệ tự nhiên, yếu tố mạnh mẽ nhất gắn kết các thành viên.',
                        'Hiện nay còn thừa nhận quan hệ cha mẹ nuôi – con nuôi theo thủ tục pháp lý.',
                      ],
                    },
                    {
                      icon: ShieldCheck,
                      num: '03',
                      title: 'Quan hệ nuôi dưỡng (Vật chất & tinh thần)',
                      color: 'text-emerald-800 bg-emerald-100',
                      points: [
                        'Vừa là trách nhiệm, nghĩa vụ, vừa là quyền lợi thiêng liêng giữa các thành viên.',
                        'Xã hội quan tâm chia sẻ nhưng không thể thay thế hoàn toàn gia đình.',
                      ],
                    },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.num}
                        className="rounded-2xl bg-white border border-stone-200/90 p-5 shadow-sm hover:shadow-md hover:border-red-800/30 transition flex gap-4 items-start"
                      >
                        <div
                          className={`h-12 w-12 rounded-xl flex items-center justify-center shrink-0 ${item.color}`}
                        >
                          <Icon className="w-6 h-6" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-serif text-sm font-black text-stone-400">
                              {item.num}
                            </span>
                            <h3 className="font-extrabold text-base sm:text-lg text-stone-900">
                              {item.title}
                            </h3>
                          </div>
                          <ul className="mt-1.5 space-y-1 text-sm text-stone-600">
                            {item.points.map((pt, i) => (
                              <li key={i} className="flex items-start gap-2">
                                <span className="mt-2 h-1.5 w-1.5 rounded-full bg-red-800 shrink-0" />
                                <span>{pt}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* =====================================================
              SLIDE 3: I.2 VỊ TRÍ CỦA GIA ĐÌNH (HCM QUOTE + 3 STAGES)
             ===================================================== */}
          {meta.id === 3 && (
            <div>
              <SlideHeader
                section="I. Khái niệm, vị trí và chức năng của gia đình"
                title="2. Vị trí của gia đình trong xã hội"
              />

              {/* Ho Chi Minh Featured Quote Ribbon */}
              <div className="mb-6 rounded-2xl border-l-4 border-red-800 bg-white shadow-sm px-6 py-4 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <div className="h-11 w-11 rounded-full bg-red-800 text-amber-200 flex items-center justify-center font-serif font-black text-xl shrink-0">
                  “
                </div>
                <div className="flex-1">
                  <p className="font-serif italic text-base sm:text-lg text-stone-800 leading-relaxed">
                    “Nhiều gia đình cộng lại mới thành xã hội, xã hội tốt thì gia đình càng tốt, gia
                    đình tốt thì xã hội mới tốt. <b>Hạt nhân của xã hội là gia đình.</b>”
                  </p>
                  <p className="mt-1 text-xs font-extrabold uppercase tracking-wider text-red-800">
                    — Chủ tịch Hồ Chí Minh
                  </p>
                </div>
              </div>

              {/* 3 Connected Pillars */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {[
                  {
                    badge: 'a) Tế bào của xã hội',
                    icon: Sparkles,
                    heading: 'Đơn vị cơ sở tạo nên cơ thể xã hội',
                    accent: 'border-t-red-800',
                    points: [
                      'Sản xuất tư liệu sinh hoạt và tái sản xuất ra bản thân con người (Ph. Ăngghen).',
                      'Không có gia đình tái tạo con người thì xã hội không thể tồn tại và phát triển.',
                      'Gia đình yên ấm, hòa thuận → con người yên tâm lao động, sáng tạo cống hiến.',
                    ],
                  },
                  {
                    badge: 'b) Tổ ấm cá nhân',
                    icon: Home,
                    heading: 'Cội nguồn hạnh phúc & nhân cách',
                    accent: 'border-t-amber-600',
                    points: [
                      'Gắn bó từ lúc trong bụng mẹ cho đến suốt cuộc đời mỗi con người.',
                      'Môi trường tốt nhất để được yêu thương, nuôi dưỡng, phát triển thể lực & trí lực.',
                      'Động lực tinh thần để mỗi cá nhân phấn đấu trở thành công dân tốt.',
                    ],
                  },
                  {
                    badge: 'c) Cầu nối cá nhân – xã hội',
                    icon: Compass,
                    heading: 'Môi trường xã hội hóa đầu tiên',
                    accent: 'border-t-stone-800',
                    points: [
                      'Nơi đầu tiên cá nhân học và thực hiện các quan hệ xã hội.',
                      'Xã hội tác động đến cá nhân thông qua lăng kính và quản lý gia đình.',
                      'CNXH bảo vệ hôn nhân 1 vợ 1 chồng, giải phóng phụ nữ (“Nếu không giải phóng phụ nữ là xây dựng CNXH chỉ một nửa”).',
                    ],
                  },
                ].map((card, i) => {
                  const Icon = card.icon;
                  return (
                    <div
                      key={i}
                      className={`rounded-2xl bg-white border border-stone-200 border-t-4 ${card.accent} p-5 shadow-sm flex flex-col`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-extrabold uppercase tracking-wider text-red-800">
                          {card.badge}
                        </span>
                        <Icon className="w-5 h-5 text-stone-400" />
                      </div>
                      <h3 className="mt-2 font-serif text-xl font-black text-stone-900 leading-snug">
                        {card.heading}
                      </h3>
                      <ul className="mt-3 space-y-2 text-sm text-stone-600 leading-relaxed flex-1">
                        {card.points.map((pt, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="mt-2 h-1.5 w-1.5 rounded-full bg-amber-600 shrink-0" />
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* =====================================================
              SLIDE 4: I.3 CHỨC NĂNG CƠ BẢN (4 QUADRANTS + 2 EXTRA)
             ===================================================== */}
          {meta.id === 4 && (
            <div>
              <SlideHeader
                section="I. Khái niệm, vị trí và chức năng của gia đình"
                title="3. Các chức năng cơ bản của gia đình"
                subtitle="4 chức năng nền tảng quyết định sự tồn tại của gia đình cùng 2 chức năng bổ trợ về văn hóa và chính trị."
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  {
                    num: '01',
                    tag: 'Chức năng đặc thù',
                    title: 'Tái sản xuất ra con người',
                    desc: 'Không một cộng đồng nào có thể thay thế. Duy trì nòi giống, quyết định mật độ dân cư và nguồn lực lao động quốc gia.',
                  },
                  {
                    num: '02',
                    tag: 'Hình thành nhân cách',
                    title: 'Nuôi dưỡng, giáo dục',
                    desc: 'Mỗi thành viên vừa là chủ thể vừa là khách thể giáo dục. Cần kết hợp chặt chẽ giáo dục gia đình với nhà trường và xã hội.',
                  },
                  {
                    num: '03',
                    tag: 'Sản xuất & Tiêu dùng',
                    title: 'Kinh tế và tổ chức tiêu dùng',
                    desc: 'Đơn vị duy nhất sản xuất & tái sản xuất sức lao động cho xã hội; tổ chức thu nhập, tiêu dùng hợp lý đảm bảo đời sống.',
                  },
                  {
                    num: '04',
                    tag: 'Chức năng thường xuyên',
                    title: 'Thỏa mãn tâm sinh lý, duy trì tình cảm',
                    desc: 'Chỗ dựa tinh thần, cân bằng tâm lý, chăm sóc người già, trẻ nhỏ, người ốm — giữ ổn định cho toàn xã hội.',
                  },
                ].map((fn) => (
                  <div
                    key={fn.num}
                    className="rounded-2xl bg-white border border-stone-200 p-5 shadow-sm flex gap-4 items-start hover:border-red-800/40 transition"
                  >
                    <div className="font-serif text-4xl font-black text-red-800/20 leading-none select-none">
                      {fn.num}
                    </div>
                    <div>
                      <span className="inline-block px-2 py-0.5 rounded bg-amber-100 text-amber-900 text-[11px] font-bold uppercase tracking-wider">
                        {fn.tag}
                      </span>
                      <h3 className="mt-1.5 font-extrabold text-lg text-stone-900">{fn.title}</h3>
                      <p className="mt-1 text-sm text-stone-600 leading-relaxed">{fn.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Extra 2 functions bar */}
              <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-xl bg-[#7f1d1d] text-amber-50 px-5 py-3.5 flex items-center gap-3">
                  <Sparkles className="w-5 h-5 text-amber-300 shrink-0" />
                  <p className="text-xs sm:text-sm">
                    <b className="text-amber-200">Chức năng Văn hóa:</b> Nơi lưu giữ, sáng tạo và
                    thụ hưởng truyền thống, phong tục tập quán dân tộc.
                  </p>
                </div>
                <div className="rounded-xl bg-stone-900 text-stone-100 px-5 py-3.5 flex items-center gap-3">
                  <Landmark className="w-5 h-5 text-amber-400 shrink-0" />
                  <p className="text-xs sm:text-sm">
                    <b className="text-amber-300">Chức năng Chính trị:</b> Cầu nối Nhà nước – công
                    dân; thực hiện và thụ hưởng chính sách, pháp luật, hương ước.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* =====================================================
              SLIDE 5: II. CƠ SỞ XÂY DỰNG GIA ĐÌNH (TEMPLE PILLARS)
             ===================================================== */}
          {meta.id === 5 && (
            <div>
              <SlideHeader
                section="II. Cơ sở xây dựng gia đình trong thời kỳ quá độ lên CNXH"
                title="4 nền tảng xây dựng gia đình mới Xã hội chủ nghĩa"
              />

              {/* Temple Roof Banner */}
              <div className="rounded-t-3xl bg-gradient-to-r from-[#7f1d1d] via-[#991b1b] to-[#7f1d1d] text-amber-50 px-6 py-4 text-center shadow-md">
                <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-amber-300">
                  Mục tiêu chung
                </p>
                <p className="font-serif text-xl sm:text-2xl font-black mt-0.5">
                  GIA ĐÌNH BÌNH ĐẲNG • GIẢI PHÓNG PHỤ NỮ • HẠNH PHÚC BỀN VỮNG
                </p>
              </div>

              {/* 4 Architectural Columns */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5 pt-3.5">
                {[
                  {
                    num: '1',
                    title: 'Kinh tế – Xã hội',
                    icon: TrendingUp,
                    points: [
                      'Phát triển lực lượng sản xuất & quan hệ sản xuất mới XHCN.',
                      'Xóa bỏ chế độ tư hữu TLSX → xóa nguồn gốc bất bình đẳng nam nữ.',
                      'Hôn nhân dựa trên tình yêu, không vì tính toán kinh tế.',
                    ],
                  },
                  {
                    num: '2',
                    title: 'Chính trị – Xã hội',
                    icon: Landmark,
                    points: [
                      'Thiết lập Nhà nước XHCN của giai cấp công nhân & nhân dân lao động.',
                      'Xóa bỏ luật lệ cũ lạc hậu đè nặng lên phụ nữ.',
                      'Hoàn thiện Luật Hôn nhân & Gia đình, chính sách an sinh, y tế.',
                    ],
                  },
                  {
                    num: '3',
                    title: 'Cơ sở Văn hóa',
                    icon: GraduationCap,
                    points: [
                      'Giá trị văn hóa mới trên hệ tư tưởng giai cấp công nhân.',
                      'Loại bỏ hủ tục, lối sống lạc hậu do xã hội cũ để lại.',
                      'Phát triển giáo dục, KH-CN nâng cao dân trí cho các thành viên.',
                    ],
                  },
                  {
                    num: '4',
                    title: 'Chế độ Hôn nhân tiến bộ',
                    icon: Scale,
                    points: [
                      'Hôn nhân tự nguyện (từ tình yêu, gồm quyền tự do ly hôn chính đáng).',
                      'Một vợ một chồng, vợ chồng bình đẳng về quyền lợi & nghĩa vụ.',
                      'Được đảm bảo về pháp lý (đăng ký kết hôn được xã hội thừa nhận).',
                    ],
                  },
                ].map((col) => {
                  const Icon = col.icon;
                  return (
                    <div
                      key={col.num}
                      className="rounded-b-2xl rounded-t-md bg-white border border-stone-200 border-t-4 border-t-amber-600 p-4 shadow-sm flex flex-col"
                    >
                      <div className="flex items-center justify-between">
                        <span className="h-7 w-7 rounded-full bg-red-800 text-amber-100 font-serif font-black text-sm flex items-center justify-center">
                          {col.num}
                        </span>
                        <Icon className="w-5 h-5 text-amber-700" />
                      </div>
                      <h3 className="mt-2.5 font-extrabold text-base text-stone-900">
                        {col.title}
                      </h3>
                      <ul className="mt-2.5 space-y-2 text-xs sm:text-sm text-stone-600 leading-relaxed flex-1">
                        {col.points.map((pt, i) => (
                          <li key={i} className="flex items-start gap-1.5">
                            <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-red-800 shrink-0" />
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* =====================================================
              SLIDE 6: III.1 BIẾN ĐỔI QUY MÔ & KẾT CẤU
             ===================================================== */}
          {meta.id === 6 && (
            <div>
              <SlideHeader
                section="III. Xây dựng gia đình Việt Nam trong thời kỳ quá độ lên CNXH"
                title="III.1. Sự biến đổi về quy mô và kết cấu gia đình"
                subtitle="Tác động của CNH-HĐH, kinh tế thị trường định hướng XHCN, toàn cầu hóa và hội nhập quốc tế tạo nên 'gia đình quá độ'."
              />

              {/* Visual Transformation Diagram */}
              <div className="mb-5 rounded-2xl bg-white border border-stone-200 p-5 shadow-sm grid grid-cols-1 md:grid-cols-11 gap-4 items-center">
                <div className="md:col-span-5 rounded-xl bg-stone-100 p-4 border border-stone-200">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-stone-500">
                    Xã hội nông nghiệp cổ truyền
                  </p>
                  <p className="font-serif text-xl font-black text-stone-800 mt-0.5">
                    Gia đình truyền thống (3 – 4 thế hệ)
                  </p>
                  <p className="text-xs sm:text-sm text-stone-600 mt-1">
                    Ông bà • Cha mẹ • Con cháu cùng chung sống dưới một mái nhà, quy mô đông thành
                    viên.
                  </p>
                </div>

                <div className="md:col-span-1 flex items-center justify-center">
                  <div className="h-10 w-10 rounded-full bg-red-800 text-amber-200 flex items-center justify-center shadow">
                    <ArrowRight className="w-5 h-5" />
                  </div>
                </div>

                <div className="md:col-span-5 rounded-xl bg-red-50/80 p-4 border border-red-200">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-red-800">
                    Xã hội công nghiệp hiện đại
                  </p>
                  <p className="font-serif text-xl font-black text-red-950 mt-0.5">
                    Gia đình hạt nhân (2 thế hệ)
                  </p>
                  <p className="text-xs sm:text-sm text-stone-700 mt-1">
                    Quy mô thu nhỏ (cha mẹ – con cái), ít con hơn, phổ biến ở cả đô thị lẫn nông
                    thôn.
                  </p>
                </div>
              </div>

              {/* Pros vs Cons */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="rounded-2xl bg-emerald-50/70 border border-emerald-700/20 p-5">
                  <h3 className="font-extrabold text-base sm:text-lg text-emerald-950 flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-700" />
                    Tác động tích cực
                  </h3>
                  <ul className="mt-3 space-y-2 text-sm text-stone-700 leading-relaxed">
                    <li>• Đáp ứng nhu cầu, điều kiện kinh tế và lối sống thời đại mới.</li>
                    <li>• Đề cao sự bình đẳng nam – nữ, tôn trọng không gian sống riêng tư.</li>
                    <li>• Tăng tính độc lập, tự chủ; giảm mâu thuẫn phức tạp của gia đình nhiều thế hệ.</li>
                  </ul>
                </div>

                <div className="rounded-2xl bg-rose-50/80 border border-red-800/20 p-5">
                  <h3 className="font-extrabold text-base sm:text-lg text-red-950 flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-red-700" />
                    Phản chức năng & Hạn chế
                  </h3>
                  <ul className="mt-3 space-y-2 text-sm text-stone-700 leading-relaxed">
                    <li>• Tạo ngăn cách không gian, khó gìn giữ giá trị văn hóa truyền thống.</li>
                    <li>• Guồng quay công việc & đồng tiền khiến thời gian dành cho gia đình ít đi.</li>
                    <li>• Quan hệ giữa các thành viên dễ rời rạc, lỏng lẻo; người cao tuổi dễ thiếu chăm sóc.</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* =====================================================
              SLIDE 7: III.2 CHỨC NĂNG (TÁI SẢN XUẤT & KINH TẾ)
             ===================================================== */}
          {meta.id === 7 && (
            <div>
              <SlideHeader
                section="III.2. Biến đổi trong thực hiện các chức năng của gia đình"
                title="Tái sản xuất con người & Kinh tế – Tổ chức tiêu dùng"
              />

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Left: Reproduction */}
                <div className="rounded-2xl bg-white border border-stone-200 p-6 shadow-sm flex flex-col justify-between">
                  <div>
                    <span className="px-2.5 py-1 rounded-full bg-red-100 text-red-900 text-xs font-extrabold uppercase">
                      a) Chức năng tái sản xuất ra con người
                    </span>
                    <h3 className="mt-3 font-serif text-2xl font-black text-stone-900">
                      Sinh con chủ động & có kế hoạch
                    </h3>
                    <ul className="mt-3 space-y-2.5 text-sm text-stone-700 leading-relaxed">
                      <li>
                        • <b>Truyền thống:</b> Phải có con, càng đông con càng tốt, nhất thiết có con
                        trai nối dõi.
                      </li>
                      <li>
                        • <b>Hiện đại:</b> Nhờ thành tựu y học, vợ chồng chủ động số con và thời
                        điểm sinh; giảm mạnh áp lực phải có con trai.
                      </li>
                      <li>
                        • <b>Độ bền vững hôn nhân:</b> Phụ thuộc vào tâm lý, tình cảm, kinh tế chứ
                        không chỉ ở việc có con trai.
                      </li>
                    </ul>
                  </div>

                  <div className="mt-4 rounded-xl bg-amber-50 border border-amber-300/60 p-3.5 text-xs sm:text-sm text-amber-950">
                    <b>Thông điệp dân số thế kỷ XXI:</b> Trước xu hướng già hóa dân số, chính sách
                    mới khuyến khích <b>mỗi cặp vợ chồng sinh đủ hai con</b>.
                  </div>
                </div>

                {/* Right: Economy & Consumption */}
                <div className="rounded-2xl bg-white border border-stone-200 p-6 shadow-sm flex flex-col justify-between">
                  <div>
                    <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-extrabold uppercase">
                      b) Chức năng kinh tế & tổ chức tiêu dùng
                    </span>
                    <h3 className="mt-3 font-serif text-2xl font-black text-stone-900">
                      Hai bước ngoặt lịch sử
                    </h3>

                    <div className="mt-4 space-y-3">
                      <div className="rounded-xl bg-stone-50 border border-stone-200 p-3.5">
                        <p className="text-xs font-extrabold text-red-800 uppercase">Bước ngoặt 1</p>
                        <p className="text-sm font-bold text-stone-900 mt-0.5">
                          Kinh tế tự cấp, tự túc ──► Kinh tế hàng hóa
                        </p>
                        <p className="text-xs text-stone-600 mt-0.5">
                          Từ sản xuất khép kín tự tiêu dùng sang sản xuất đáp ứng nhu cầu thị trường.
                        </p>
                      </div>

                      <div className="rounded-xl bg-stone-50 border border-stone-200 p-3.5">
                        <p className="text-xs font-extrabold text-amber-800 uppercase">Bước ngoặt 2</p>
                        <p className="text-sm font-bold text-stone-900 mt-0.5">
                          Thị trường quốc gia ──► Thị trường toàn cầu
                        </p>
                        <p className="text-xs text-stone-600 mt-0.5">
                          Gặp thách thức cạnh tranh do quy mô hộ nhỏ, ít lao động; cần chuyển sang chuyên sâu.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 rounded-xl bg-stone-900 text-amber-100 p-3.5 text-xs sm:text-sm">
                    Thu nhập bằng tiền tăng → Gia đình trở thành <b>đơn vị tiêu dùng quan trọng</b>,
                    tiến tới “tiêu dùng sản phẩm và dịch vụ xã hội”.
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* =====================================================
              SLIDE 8: III.2 CHỨC NĂNG (GIÁO DỤC & TÂM SINH LÝ)
             ===================================================== */}
          {meta.id === 8 && (
            <div>
              <SlideHeader
                section="III.2. Biến đổi trong thực hiện các chức năng của gia đình"
                title="Giáo dục (Xã hội hóa) & Thỏa mãn tâm sinh lý, tình cảm"
              />

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="rounded-2xl bg-white border border-stone-200 border-l-4 border-l-amber-600 p-6 shadow-sm space-y-3">
                  <div className="flex items-center gap-2 text-amber-800 font-extrabold text-xs uppercase tracking-wider">
                    <GraduationCap className="w-4 h-4" />
                    c) Chức năng giáo dục (Xã hội hóa)
                  </div>
                  <h3 className="font-serif text-2xl font-black text-stone-900">
                    Đầu tư tri thức & kỹ năng hội nhập
                  </h3>
                  <ul className="space-y-2.5 text-sm text-stone-700 leading-relaxed">
                    <li>
                      • <b>Xu hướng mới:</b> Giáo dục xã hội bao trùm, định hướng cho giáo dục gia
                      đình; đầu tư tài chính cho con cái tăng mạnh.
                    </li>
                    <li>
                      • <b>Nội dung mở rộng:</b> Kết hợp giáo dục đạo đức với <b>kiến thức khoa học
                      hiện đại và kỹ năng hội nhập quốc tế</b>.
                    </li>
                    <li className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-rose-950">
                      <b>Mâu thuẫn hiện nay:</b> Cha mẹ bận rộn giảm vai trò giáo dục, dễ phó mặc
                      cho nhà trường; trong khi hiện tượng tiêu cực xã hội gia tăng gây lo ngại.
                    </li>
                  </ul>
                </div>

                <div className="rounded-2xl bg-white border border-stone-200 border-l-4 border-l-red-800 p-6 shadow-sm space-y-3">
                  <div className="flex items-center gap-2 text-red-800 font-extrabold text-xs uppercase tracking-wider">
                    <Heart className="w-4 h-4" />
                    d) Thỏa mãn nhu cầu tâm sinh lý, duy trì tình cảm
                  </div>
                  <h3 className="font-serif text-2xl font-black text-stone-900">
                    Hòa hợp tình cảm & hạnh phúc cá nhân
                  </h3>
                  <ul className="space-y-2.5 text-sm text-stone-700 leading-relaxed">
                    <li>
                      • Độ bền vững gia đình không chỉ ở nghĩa vụ mà còn ở <b>sự hòa hợp tình cảm,
                      tôn trọng và đảm bảo hạnh phúc cá nhân</b>.
                    </li>
                    <li>
                      • Gia đình 1 con tăng dễ khiến đời sống tình cảm trẻ em kém phong phú do thiếu
                      tình anh chị em.
                    </li>
                    <li className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-amber-950">
                      <b>Yêu cầu đặt ra:</b> Thu hẹp phân hóa giàu nghèo, bình đẳng con trai – con
                      gái trong chăm sóc cha mẹ già, giáo dục giới tính và giải quyết mâu thuẫn thế hệ.
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* =====================================================
              SLIDE 9: III.3 BIẾN ĐỔI TRONG CÁC MỐI QUAN HỆ
             ===================================================== */}
          {meta.id === 9 && (
            <div>
              <SlideHeader
                section="III.3. Biến đổi trong các mối quan hệ gia đình"
                title="Đa dạng mô hình chủ gia đình & chuẩn mực giá trị mới"
              />

              {/* 3 Models of Family Leadership */}
              <div className="mb-5 rounded-2xl bg-white border border-stone-200 p-5 shadow-sm">
                <p className="text-xs font-extrabold uppercase tracking-wider text-red-800 mb-3">
                  3 mô hình người làm chủ gia đình cùng tồn tại hiện nay
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  {[
                    { emoji: '👔', label: 'Mô hình 1', title: 'Người chồng làm chủ' },
                    { emoji: '👩‍💼', label: 'Mô hình 2', title: 'Người vợ làm chủ' },
                    { emoji: '🤝', label: 'Mô hình 3', title: 'Cả hai vợ chồng cùng làm chủ' },
                  ].map((m, i) => (
                    <div
                      key={i}
                      className="rounded-xl bg-[#FAF6F0] border border-stone-200 p-4 flex items-center gap-3"
                    >
                      <span className="text-3xl">{m.emoji}</span>
                      <div>
                        <p className="text-[11px] font-bold text-stone-500 uppercase">{m.label}</p>
                        <p className="font-extrabold text-sm sm:text-base text-stone-900">
                          {m.title}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 2 Bottom Columns */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="rounded-2xl bg-white border border-stone-200 p-5 shadow-sm">
                  <h3 className="font-serif text-xl font-black text-stone-900">
                    Hôn nhân & Các thế hệ
                  </h3>
                  <ul className="mt-2.5 space-y-2 text-sm text-stone-700 leading-relaxed">
                    <li>
                      • <b>Vợ chồng:</b> Đề cao tình yêu, tự nguyện, bình đẳng và chia sẻ trách nhiệm.
                    </li>
                    <li>
                      • <b>Cha mẹ – Con cái:</b> Chuyển sang đối thoại, tôn trọng quyền tự chủ về học
                      tập, nghề nghiệp, lối sống.
                    </li>
                    <li className="text-red-800 font-medium">
                      • <b>Thách thức:</b> Gia tăng ly hôn, ly thân, ngoại tình, bạo lực gia đình,
                      sống thử, áp lực công việc & khoảng cách thế hệ.
                    </li>
                  </ul>
                </div>

                <div className="rounded-2xl bg-gradient-to-br from-[#7f1d1d] to-[#581014] text-amber-50 p-5 shadow-sm">
                  <h3 className="font-serif text-xl font-black text-amber-200">
                    Chuẩn mực văn hóa gia đình mới
                  </h3>
                  <ul className="mt-2.5 space-y-2 text-sm text-amber-50/90 leading-relaxed">
                    <li>
                      • <b>Gìn giữ:</b> Hiếu thảo, thủy chung, yêu thương, trách nhiệm và đoàn kết.
                    </li>
                    <li>
                      • <b>Tiếp thu:</b> Bình đẳng giới, tôn trọng cá nhân, tự do lựa chọn chính đáng.
                    </li>
                    <li>
                      • <b>Cảnh báo:</b> Tránh quá đề cao cái tôi cá nhân, lối sống thực dụng và xem
                      nhẹ trách nhiệm đối với gia đình.
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* =====================================================
              SLIDE 10: III.4 4 PHƯƠNG HƯỚNG CƠ BẢN
             ===================================================== */}
          {meta.id === 10 && (
            <div>
              <SlideHeader
                section="III.4. Phương hướng cơ bản"
                title="4 phương hướng xây dựng và phát triển gia đình Việt Nam"
                subtitle="Định hướng chiến lược xây dựng gia đình Việt Nam trong thời kỳ công nghiệp hóa, hiện đại hóa và hội nhập."
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  {
                    num: '01',
                    title: 'Tăng cường sự lãnh đạo của Đảng, nâng cao nhận thức xã hội',
                    points: [
                      'Đẩy mạnh tuyên truyền về vị trí, vai trò của gia đình từ Trung ương đến cơ sở.',
                      'Đưa mục tiêu xây dựng gia đình vào chiến lược, kế hoạch phát triển KT–XH hằng năm.',
                    ],
                  },
                  {
                    num: '02',
                    title: 'Đẩy mạnh phát triển KT–XH, nâng cao đời sống hộ gia đình',
                    points: [
                      'Tạo điều kiện vay vốn ngắn & dài hạn, ứng dụng KH-KT, xóa đói giảm nghèo.',
                      'Ưu tiên gia đình chính sách, hộ nghèo, dân tộc thiểu số, vùng sâu, vùng xa.',
                    ],
                  },
                  {
                    num: '03',
                    title: 'Kế thừa giá trị truyền thống, tiếp thu tiến bộ nhân loại',
                    points: [
                      'Phát huy nét đẹp hiếu thảo, thủy chung; kiên quyết xóa bỏ trọng nam khinh nữ, hủ tục.',
                      'Kết hợp hài hòa truyền thống dân tộc với giá trị tiến bộ của gia đình hiện đại.',
                    ],
                  },
                  {
                    num: '04',
                    title: 'Phát triển và nâng cao chất lượng phong trào Gia đình văn hóa',
                    points: [
                      'Hướng tới gia đình ấm no, hòa thuận, tiến bộ, khỏe mạnh và hạnh phúc.',
                      'Bình xét công bằng, dân chủ, thực chất — tránh bệnh chạy theo thành tích.',
                    ],
                  },
                ].map((dir) => (
                  <div
                    key={dir.num}
                    className="rounded-2xl bg-white border border-stone-200 p-5 shadow-sm flex gap-4 items-start hover:border-red-800/40 transition"
                  >
                    <div className="h-12 w-12 rounded-2xl bg-red-800 text-amber-200 font-serif font-black text-xl flex items-center justify-center shrink-0 shadow-sm">
                      {dir.num}
                    </div>
                    <div>
                      <h3 className="font-extrabold text-base sm:text-lg text-stone-900 leading-snug">
                        {dir.title}
                      </h3>
                      <ul className="mt-2 space-y-1.5 text-sm text-stone-600 leading-relaxed">
                        {dir.points.map((pt, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="mt-2 h-1.5 w-1.5 rounded-full bg-amber-600 shrink-0" />
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* =====================================================
              SLIDE 11: TỔNG KẾT CHƯƠNG 7
             ===================================================== */}
          {meta.id === 11 && (
            <div>
              <SlideHeader
                section="Tổng kết Chương 7 • MLN131"
                title="4 trụ cột cốt lõi cần ghi nhớ"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  {
                    num: '01',
                    label: 'Gia đình thay đổi',
                    title: 'Truyền thống → Hạt nhân',
                    desc: 'Quy mô thu nhỏ, độc lập và riêng tư hơn nhưng cần gìn giữ gắn kết thế hệ.',
                  },
                  {
                    num: '02',
                    label: 'Chức năng thay đổi',
                    title: 'Chủ động & Hội nhập',
                    desc: 'Sinh sản có kế hoạch, kinh tế hàng hóa, giáo dục khoa học và đề cao tình cảm.',
                  },
                  {
                    num: '03',
                    label: 'Quan hệ thay đổi',
                    title: 'Bình đẳng & Tôn trọng',
                    desc: 'Đa dạng mô hình chủ gia đình, đối thoại thế hệ, chống lối sống thực dụng.',
                  },
                  {
                    num: '04',
                    label: 'Định hướng xây dựng',
                    title: 'Truyền thống + Hiện đại',
                    desc: '4 phương hướng đồng bộ phát triển kinh tế hộ và phong trào gia đình văn hóa.',
                  },
                ].map((card) => (
                  <div
                    key={card.num}
                    className="rounded-2xl bg-white border border-stone-200 p-5 shadow-sm flex flex-col justify-between"
                  >
                    <div>
                      <span className="font-serif text-3xl font-black text-red-800/25">
                        {card.num}
                      </span>
                      <p className="mt-2 text-xs font-extrabold uppercase tracking-wider text-red-800">
                        {card.label}
                      </p>
                      <h3 className="mt-1 font-serif text-xl font-black text-stone-900">
                        {card.title}
                      </h3>
                      <p className="mt-2 text-sm text-stone-600 leading-relaxed">{card.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 rounded-2xl bg-gradient-to-r from-[#7f1d1d] via-[#991b1b] to-[#7f1d1d] text-amber-50 p-6 text-center shadow-lg">
                <Award className="w-7 h-7 text-amber-300 mx-auto mb-2" />
                <p className="font-serif italic text-lg sm:text-2xl font-bold text-amber-100">
                  “Xây dựng gia đình Việt Nam ấm no, bình đẳng, tiến bộ và hạnh phúc — tế bào lành
                  mạnh của xã hội, tổ ấm của mỗi người.”
                </p>
              </div>
            </div>
          )}

          {/* =====================================================
              SLIDE 12: MINIGAME TRANSITION (STADIUM NIGHT CONTRAST)
             ===================================================== */}
          {meta.id === 12 && (
            <div className="text-center space-y-7 py-2">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-400/15 border border-amber-300/40 text-amber-300 text-xs sm:text-sm font-extrabold tracking-widest uppercase">
                <Gamepad2 className="w-4 h-4" />
                Ôn tập tương tác • 30+ người chơi trực tiếp
              </div>

              <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight bg-gradient-to-r from-emerald-300 via-amber-200 to-sky-300 bg-clip-text text-transparent">
                FAMILY QUEST: SÚT PHẠT ĐỀN MLN131 ⚽
              </h1>

              <p className="max-w-3xl mx-auto text-base sm:text-xl text-slate-200 leading-relaxed">
                Quét mã QR bằng điện thoại hoặc laptop — Trả lời đúng 14 câu hỏi Chương 7 để{' '}
                <b className="text-emerald-300">đá thủng lưới</b> và mở ngay{' '}
                <b className="text-amber-300">1 trong 5 Hộp Bí Ẩn (18 chức năng)</b> leo Top trực
                tiếp!
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-left">
                {[
                  {
                    tag: 'Cơ chế sút phạt',
                    title: 'Đúng: Thủng lưới • Sai: Bị bắt',
                    desc: '14 câu hỏi Mục III.1–III.4 random xoay vòng liên tục không trùng liền kề.',
                  },
                  {
                    tag: '5 Ô Blind Box',
                    title: '18 Hiệu ứng lật kèo cực gắt',
                    desc: 'x2, x3, x5, Khiên VAR, Giày Vàng, Cướp 15% Top 1, Hoán đổi điểm, Thẻ Đỏ -50%...',
                  },
                  {
                    tag: 'Trực tiếp trên lớp',
                    title: 'Bảng xếp hạng Leo Top Live',
                    desc: 'Cả lớp quét QR là vào sân — Host bấm Bắt đầu để theo dõi cuộc đua Top 1!',
                  },
                ].map((c, i) => (
                  <div
                    key={i}
                    className="rounded-2xl border border-emerald-400/25 bg-white/5 backdrop-blur-md p-5"
                  >
                    <p className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
                      {c.tag}
                    </p>
                    <p className="mt-1.5 text-lg font-black text-white">{c.title}</p>
                    <p className="mt-1 text-sm text-slate-300 leading-relaxed">{c.desc}</p>
                  </div>
                ))}
              </div>

              <div className="pt-2">
                <button
                  onClick={goHost}
                  className="inline-flex items-center gap-3 px-8 py-4 rounded-2xl bg-gradient-to-r from-emerald-400 via-teal-300 to-amber-300 hover:scale-105 active:scale-95 text-slate-950 font-black text-lg sm:text-xl shadow-2xl shadow-emerald-500/25 transition"
                >
                  <Gamepad2 className="w-6 h-6" />
                  <span>HIỂN THỊ MÃ QR & BẮT ĐẦU GAME!</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* BOTTOM NAVIGATION BAR */}
      <footer
        className={`relative z-20 px-4 sm:px-8 py-3 border-t backdrop-blur-md transition-colors ${
          isDarkTheme
            ? 'border-white/10 bg-black/25 text-white'
            : 'border-stone-200/90 bg-[#FAF6F0]/90 text-stone-800'
        }`}
      >
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          <button
            onClick={goPrev}
            disabled={index === 0}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold transition disabled:opacity-30 disabled:pointer-events-none ${
              isDarkTheme
                ? 'bg-white/10 hover:bg-white/20 text-white'
                : 'bg-white hover:bg-stone-100 border border-stone-300 text-stone-800 shadow-sm'
            }`}
          >
            <ChevronLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Slide trước</span>
          </button>

          <div className="flex-1 max-w-md flex flex-col items-center gap-1.5">
            <div
              className={`w-full h-1.5 rounded-full overflow-hidden ${
                isDarkTheme ? 'bg-white/15' : 'bg-stone-300/80'
              }`}
            >
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  meta.theme === 'stadium'
                    ? 'bg-gradient-to-r from-emerald-400 to-amber-300'
                    : isDarkTheme
                    ? 'bg-amber-300'
                    : 'bg-red-800'
                }`}
                style={{ width: `${((index + 1) / total) * 100}%` }}
              />
            </div>
            <p
              className={`text-[11px] hidden sm:block ${
                isDarkTheme ? 'text-white/60' : 'text-stone-500'
              }`}
            >
              Phím ← / → hoặc Space để chuyển slide • Phím F để toàn màn hình
            </p>
          </div>

          {index < total - 1 ? (
            <button
              onClick={goNext}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold transition shadow-sm ${
                isDarkTheme
                  ? 'bg-amber-400 hover:bg-amber-300 text-[#3d0a0d]'
                  : 'bg-red-800 hover:bg-red-700 text-amber-50'
              }`}
            >
              <span className="hidden sm:inline">Slide tiếp</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={goHost}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 text-sm font-black transition shadow-sm"
            >
              <Gamepad2 className="w-4 h-4" />
              <span>Vào Game</span>
            </button>
          )}
        </div>
      </footer>

      {/* SLIDE INDEX DRAWER */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex justify-end">
          <div className="w-full max-w-md bg-[#FAF6F0] text-stone-900 border-l border-stone-300 h-full flex flex-col shadow-2xl">
            <div className="flex items-center justify-between px-5 py-4 border-b border-stone-200 bg-white">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-widest text-red-800">
                  MLN131 • Chương 7
                </p>
                <h3 className="font-serif font-black text-lg">Mục lục trình chiếu ({total})</h3>
              </div>
              <button
                onClick={() => setDrawerOpen(false)}
                className="p-1.5 rounded-lg hover:bg-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {SLIDE_META.map((s, i) => (
                <button
                  key={s.id}
                  onClick={() => {
                    setIndex(i);
                    setDrawerOpen(false);
                  }}
                  className={`w-full text-left p-3.5 rounded-xl border transition flex items-start gap-3 ${
                    i === index
                      ? 'border-red-800 bg-red-50 shadow-sm'
                      : 'border-stone-200 bg-white hover:border-red-800/40'
                  }`}
                >
                  <span
                    className={`h-7 w-7 rounded-lg flex items-center justify-center text-xs font-black shrink-0 ${
                      i === index ? 'bg-red-800 text-amber-100' : 'bg-stone-100 text-stone-600'
                    }`}
                  >
                    {i + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-extrabold text-red-800 uppercase">{s.chapter}</p>
                    <p className="text-sm font-bold text-stone-900 line-clamp-2">{s.title}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
