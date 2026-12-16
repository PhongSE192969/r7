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
  Sparkles,
  BookOpen,
  X,
} from 'lucide-react';
import { SLIDES, SlideContent } from '../data/slides';

const ACCENT_STYLES: Record<
  string,
  { border: string; badge: string; dot: string; glow: string }
> = {
  emerald: {
    border: 'border-emerald-500/30 hover:border-emerald-400/60',
    badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    dot: 'bg-emerald-400',
    glow: 'from-emerald-500/10 to-transparent',
  },
  sky: {
    border: 'border-sky-500/30 hover:border-sky-400/60',
    badge: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
    dot: 'bg-sky-400',
    glow: 'from-sky-500/10 to-transparent',
  },
  amber: {
    border: 'border-amber-500/30 hover:border-amber-400/60',
    badge: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    dot: 'bg-amber-400',
    glow: 'from-amber-500/10 to-transparent',
  },
  rose: {
    border: 'border-rose-500/30 hover:border-rose-400/60',
    badge: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
    dot: 'bg-rose-400',
    glow: 'from-rose-500/10 to-transparent',
  },
  violet: {
    border: 'border-violet-500/30 hover:border-violet-400/60',
    badge: 'bg-violet-500/15 text-violet-300 border-violet-500/30',
    dot: 'bg-violet-400',
    glow: 'from-violet-500/10 to-transparent',
  },
};

export const PresentationPage: React.FC = () => {
  const navigate = useNavigate();
  const [index, setIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const slide: SlideContent = SLIDES[index];
  const total = SLIDES.length;

  const goNext = () => setIndex((i) => Math.min(total - 1, i + 1));
  const goPrev = () => setIndex((i) => Math.max(0, i - 1));

  const goHost = () => {
    const search = window.location.search;
    navigate(`/host${search}`);
  };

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

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-slate-950 text-slate-100 flex flex-col">
      {/* Ambient background gradients */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 -left-32 h-96 w-96 rounded-full bg-emerald-500/15 blur-3xl" />
        <div className="absolute top-1/3 -right-32 h-[28rem] w-[28rem] rounded-full bg-sky-500/15 blur-3xl" />
        <div className="absolute -bottom-36 left-1/3 h-96 w-96 rounded-full bg-violet-500/10 blur-3xl" />
      </div>

      {/* Top Navigation Bar */}
      <header className="relative z-20 flex items-center justify-between px-4 sm:px-8 py-3.5 border-b border-white/10 bg-slate-950/70 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-emerald-400 to-sky-500 flex items-center justify-center text-slate-950 font-black shadow-lg shadow-emerald-500/20">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-bold tracking-widest text-emerald-400 uppercase">
              MLN131 • Chương 7
            </p>
            <p className="text-sm font-semibold text-slate-200 hidden sm:block">
              Vấn đề gia đình trong thời kỳ quá độ lên CNXH
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={() => setDrawerOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700/80 border border-white/10 text-xs sm:text-sm font-medium transition"
            title="Danh sách slide"
          >
            <LayoutGrid className="w-4 h-4 text-sky-400" />
            <span className="hidden sm:inline">Slide</span>
            <span className="font-bold text-white">
              {index + 1}/{total}
            </span>
          </button>

          <button
            onClick={toggleFullscreen}
            className="p-2 rounded-lg bg-slate-800/80 hover:bg-slate-700/80 border border-white/10 transition"
            title="Toàn màn hình (F)"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          <button
            onClick={goHost}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-xs sm:text-sm shadow-lg shadow-emerald-500/25 transition"
          >
            <Gamepad2 className="w-4 h-4" />
            <span>Mở Game & QR</span>
          </button>
        </div>
      </header>

      {/* Main Slide Canvas */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 sm:px-10 py-6 sm:py-8 overflow-y-auto">
        <div
          key={slide.id}
          className="w-full max-w-6xl animate-popIn"
        >
          {/* COVER LAYOUT */}
          {slide.layout === 'cover' && (
            <div className="text-center space-y-8 py-4">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs sm:text-sm font-bold tracking-wider uppercase">
                <Sparkles className="w-4 h-4" />
                {slide.tag}
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight bg-gradient-to-r from-white via-emerald-100 to-sky-200 bg-clip-text text-transparent">
                {slide.title}
              </h1>

              {slide.subtitle && (
                <p className="max-w-3xl mx-auto text-base sm:text-xl text-slate-300 leading-relaxed">
                  {slide.subtitle}
                </p>
              )}

              {slide.highlights && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 pt-4 text-left">
                  {slide.highlights.map((h, i) => (
                    <div
                      key={i}
                      className="rounded-2xl border border-white/10 bg-slate-900/70 backdrop-blur-md p-6 hover:border-emerald-400/40 transition"
                    >
                      <p className="text-xs font-bold uppercase tracking-widest text-emerald-400">
                        {h.label}
                      </p>
                      <p className="mt-2 text-xl font-extrabold text-white">{h.value}</p>
                      <p className="mt-1.5 text-sm text-slate-400">{h.desc}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* GAME CTA LAYOUT (FINAL SLIDE) */}
          {slide.layout === 'game-cta' && (
            <div className="text-center space-y-7 py-2">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/15 border border-amber-400/40 text-amber-300 text-xs sm:text-sm font-bold tracking-wider uppercase">
                <Gamepad2 className="w-4 h-4" />
                {slide.tag}
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight bg-gradient-to-r from-emerald-300 via-yellow-200 to-sky-300 bg-clip-text text-transparent">
                {slide.title}
              </h1>

              {slide.subtitle && (
                <p className="max-w-3xl mx-auto text-base sm:text-xl text-slate-200 leading-relaxed">
                  {slide.subtitle}
                </p>
              )}

              {slide.highlights && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-left">
                  {slide.highlights.map((h, i) => (
                    <div
                      key={i}
                      className="rounded-2xl border border-emerald-500/30 bg-gradient-to-b from-slate-900/90 to-slate-900/50 p-6"
                    >
                      <p className="text-xs font-bold uppercase tracking-widest text-amber-400">
                        {h.label}
                      </p>
                      <p className="mt-2 text-xl font-extrabold text-white">{h.value}</p>
                      <p className="mt-1.5 text-sm text-slate-300">{h.desc}</p>
                    </div>
                  ))}
                </div>
              )}

              <div className="pt-2">
                <button
                  onClick={goHost}
                  className="inline-flex items-center gap-3 px-8 py-4 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-400 to-sky-500 hover:scale-105 active:scale-95 text-slate-950 font-black text-lg sm:text-xl shadow-2xl shadow-emerald-500/30 transition"
                >
                  <Gamepad2 className="w-6 h-6" />
                  <span>HIỂN THỊ MÃ QR & BẮT ĐẦU GAME!</span>
                </button>
              </div>
            </div>
          )}

          {/* STANDARD CONTENT SLIDES (cards, split, pillars, summary) */}
          {slide.layout !== 'cover' && slide.layout !== 'game-cta' && (
            <div className="space-y-6">
              <div>
                <p className="text-xs sm:text-sm font-bold tracking-widest text-emerald-400 uppercase">
                  {slide.tag}
                </p>
                <h2 className="mt-1.5 text-2xl sm:text-4xl font-black text-white leading-tight">
                  {slide.title}
                </h2>
                {slide.subtitle && (
                  <p className="mt-2 text-sm sm:text-lg text-slate-300 max-w-4xl">
                    {slide.subtitle}
                  </p>
                )}
              </div>

              {slide.quote && (
                <div className="relative rounded-2xl border border-amber-400/25 bg-amber-500/10 p-4 sm:p-5 flex gap-3.5 items-start">
                  <Quote className="w-6 h-6 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm sm:text-base italic text-amber-100 leading-relaxed">
                      "{slide.quote.text}"
                    </p>
                    <p className="mt-1.5 text-xs sm:text-sm font-bold text-amber-300">
                      — {slide.quote.author}
                    </p>
                  </div>
                </div>
              )}

              {slide.blocks && (
                <div
                  className={`grid gap-4 sm:gap-5 ${
                    slide.layout === 'split'
                      ? 'grid-cols-1 md:grid-cols-2'
                      : slide.layout === 'pillars'
                      ? 'grid-cols-1 md:grid-cols-2'
                      : 'grid-cols-1 md:grid-cols-3'
                  }`}
                >
                  {slide.blocks.map((block, idx) => {
                    const style = ACCENT_STYLES[block.accent || 'emerald'];
                    return (
                      <div
                        key={idx}
                        className={`rounded-2xl border ${style.border} bg-gradient-to-b ${style.glow} bg-slate-900/75 backdrop-blur-md p-5 sm:p-6 transition`}
                      >
                        {block.badge && (
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold border ${style.badge}`}
                          >
                            {block.badge}
                          </span>
                        )}
                        <h3 className="mt-3 text-lg sm:text-xl font-extrabold text-white">
                          {block.heading}
                        </h3>
                        <ul className="mt-3 space-y-2.5">
                          {block.points.map((pt, pIdx) => (
                            <li
                              key={pIdx}
                              className="flex items-start gap-2.5 text-sm sm:text-base text-slate-200 leading-relaxed"
                            >
                              <span
                                className={`mt-2 h-2 w-2 rounded-full shrink-0 ${style.dot}`}
                              />
                              <span>{pt}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  })}
                </div>
              )}

              {slide.layout === 'summary' && slide.highlights && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
                  {slide.highlights.map((h, i) => (
                    <div
                      key={i}
                      className="rounded-2xl border border-emerald-500/25 bg-slate-900/80 p-6 hover:border-emerald-400/50 transition"
                    >
                      <p className="text-xs font-bold uppercase tracking-widest text-emerald-400">
                        {h.label}
                      </p>
                      <p className="mt-2 text-xl sm:text-2xl font-black text-white">{h.value}</p>
                      <p className="mt-2 text-sm sm:text-base text-slate-300 leading-relaxed">
                        {h.desc}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      {/* Bottom Controls + Progress Bar */}
      <footer className="relative z-20 px-4 sm:px-8 py-3.5 border-t border-white/10 bg-slate-950/80 backdrop-blur-md">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          <button
            onClick={goPrev}
            disabled={index === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-35 disabled:pointer-events-none text-sm font-semibold transition"
          >
            <ChevronLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Trước</span>
          </button>

          <div className="flex-1 max-w-md flex flex-col items-center gap-1.5">
            <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-sky-400 transition-all duration-300"
                style={{ width: `${((index + 1) / total) * 100}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-400 hidden sm:block">
              Dùng phím ← / → hoặc Space để chuyển slide • Phím F toàn màn hình
            </p>
          </div>

          {index < total - 1 ? (
            <button
              onClick={goNext}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-bold transition"
            >
              <span className="hidden sm:inline">Tiếp</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={goHost}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-sm font-extrabold transition"
            >
              <Gamepad2 className="w-4 h-4" />
              <span>Vào Game</span>
            </button>
          )}
        </div>
      </footer>

      {/* Slide Navigator Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex justify-end">
          <div className="w-full max-w-md bg-slate-900 border-l border-white/10 h-full flex flex-col">
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
              <h3 className="font-bold text-lg">Danh sách Slide ({total})</h3>
              <button
                onClick={() => setDrawerOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {SLIDES.map((s, i) => (
                <button
                  key={s.id}
                  onClick={() => {
                    setIndex(i);
                    setDrawerOpen(false);
                  }}
                  className={`w-full text-left p-3.5 rounded-xl border transition ${
                    i === index
                      ? 'border-emerald-400 bg-emerald-500/15'
                      : 'border-white/10 bg-slate-800/60 hover:bg-slate-800'
                  }`}
                >
                  <p className="text-[11px] font-bold text-emerald-400 uppercase">
                    Slide {i + 1} • {s.tag}
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-white line-clamp-2">
                    {s.title}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
