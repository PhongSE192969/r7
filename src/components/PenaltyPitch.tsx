import React from 'react';
import { OptionKey } from '../types/game';

export type ShotOutcome = 'idle' | 'shooting' | 'goal' | 'saved';

interface PenaltyPitchProps {
  selectedOption: OptionKey | null;
  outcome: ShotOutcome;
  disabled: boolean;
  onShoot: (option: OptionKey) => void;
}

/**
 * Target coordinates inside the SVG/relative stadium container (% based for crisp responsiveness)
 * A = Left corner, B = Top-Center, C = Right corner
 */
const BALL_TARGETS: Record<OptionKey, { x: string; y: string }> = {
  A: { x: '27%', y: '40%' },
  B: { x: '50%', y: '30%' },
  C: { x: '73%', y: '40%' },
};

function getKeeperTransform(selectedOption: OptionKey | null, outcome: ShotOutcome): string {
  if (!selectedOption || outcome === 'idle') {
    return 'translate(-50%, 0%) rotate(0deg)';
  }

  if (outcome === 'saved') {
    // Keeper dives RIGHT to the chosen target and catches the ball!
    if (selectedOption === 'A') return 'translate(-155%, -14%) rotate(-38deg)';
    if (selectedOption === 'C') return 'translate(55%, -14%) rotate(38deg)';
    return 'translate(-50%, -24%) scale(1.06)'; // Jump up for B
  }

  // GOAL! Keeper dives the WRONG way!
  if (selectedOption === 'A') return 'translate(55%, -8%) rotate(36deg)';
  if (selectedOption === 'C') return 'translate(-155%, -8%) rotate(-36deg)';
  // For B (top center), keeper dives low-right
  return 'translate(48%, 6%) rotate(32deg)';
}

export const PenaltyPitch: React.FC<PenaltyPitchProps> = ({
  selectedOption,
  outcome,
  disabled,
  onShoot,
}) => {
  const ballPos =
    selectedOption && outcome !== 'idle'
      ? BALL_TARGETS[selectedOption]
      : { x: '50%', y: '86%' };

  const keeperStyle = getKeeperTransform(selectedOption, outcome);

  return (
    <div className="relative w-full aspect-[16/9] sm:aspect-[16/8.5] rounded-2xl overflow-hidden border border-sky-400/25 shadow-2xl select-none bg-[#0b1726]">
      {/* Night Stadium Sky + Floodlights */}
      <div
        className="absolute inset-x-0 top-0 h-[44%]"
        style={{
          background:
            'radial-gradient(circle at 12% 18%, rgba(226,232,240,0.45), transparent 32%), radial-gradient(circle at 88% 18%, rgba(226,232,240,0.45), transparent 32%), linear-gradient(180deg, #0b1628 0%, #1e293b 100%)',
        }}
      >
        {/* Stadium crowd / floodlight dots */}
        <div className="absolute inset-0 opacity-60">
          {[
            ['8%', '28%'],
            ['14%', '36%'],
            ['22%', '24%'],
            ['30%', '42%'],
            ['44%', '22%'],
            ['58%', '26%'],
            ['70%', '35%'],
            ['82%', '22%'],
            ['91%', '32%'],
            ['65%', '18%'],
            ['36%', '18%'],
            ['18%', '46%'],
          ].map(([left, top], i) => (
            <span
              key={i}
              className="absolute h-1 w-1 rounded-full bg-amber-100/90"
              style={{ left, top }}
            />
          ))}
        </div>
      </div>

      {/* Green Football Pitch with mowed stripes */}
      <div
        className="absolute inset-x-0 bottom-0 h-[56%]"
        style={{
          background:
            'repeating-linear-gradient(90deg, #1b6b3a 0px, #1b6b3a 42px, #217843 42px, #217843 84px)',
        }}
      >
        {/* Penalty Box Lines (SVG overlay) */}
        <svg
          viewBox="0 0 800 260"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
          {/* Goal line */}
          <line x1="0" y1="36" x2="800" y2="36" stroke="rgba(255,255,255,0.45)" strokeWidth="3" />
          {/* 18-yard / penalty box perspective trapezoid */}
          <polygon
            points="155,36 645,36 735,210 65,210"
            fill="none"
            stroke="rgba(255,255,255,0.55)"
            strokeWidth="3"
          />
          {/* Penalty spot */}
          <ellipse cx="400" cy="186" rx="10" ry="4" fill="rgba(255,255,255,0.85)" />
        </svg>
      </div>

      {/* GOAL FRAME + NET */}
      <div
        className={`absolute left-[14%] right-[14%] top-[16%] h-[46%] rounded-t-md border-[5px] sm:border-[7px] border-b-0 border-white shadow-[0_8px_30px_rgba(0,0,0,0.45)] transition-transform duration-300 ${
          outcome === 'goal' ? 'scale-[1.015]' : ''
        }`}
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.16) 1px, transparent 1px)',
          backgroundSize: '14px 14px',
          backgroundColor: 'rgba(15, 42, 34, 0.58)',
        }}
      >
        {/* Target A (Left) */}
        <button
          type="button"
          disabled={disabled}
          onClick={() => onShoot('A')}
          className={`absolute left-[4%] top-[14%] w-[28%] h-[42%] rounded-xl border-2 flex items-center justify-center font-black text-lg sm:text-2xl transition-all ${
            selectedOption === 'A'
              ? outcome === 'goal'
                ? 'bg-emerald-500/85 border-emerald-200 text-slate-950 scale-105 shadow-lg shadow-emerald-400/50'
                : outcome === 'saved'
                ? 'bg-rose-500/85 border-rose-200 text-white'
                : 'bg-sky-500/60 border-sky-200 text-white'
              : 'bg-[#0c1d36]/85 border-sky-400/75 text-white hover:bg-sky-500/35 hover:scale-105 active:scale-95'
          } disabled:cursor-default`}
        >
          A
        </button>

        {/* Target B (Top Center) */}
        <button
          type="button"
          disabled={disabled}
          onClick={() => onShoot('B')}
          className={`absolute left-[36%] top-[8%] w-[28%] h-[36%] rounded-xl border-2 flex items-center justify-center font-black text-lg sm:text-2xl transition-all ${
            selectedOption === 'B'
              ? outcome === 'goal'
                ? 'bg-emerald-500/85 border-emerald-200 text-slate-950 scale-105 shadow-lg shadow-emerald-400/50'
                : outcome === 'saved'
                ? 'bg-rose-500/85 border-rose-200 text-white'
                : 'bg-sky-500/60 border-sky-200 text-white'
              : 'bg-[#0c1d36]/85 border-sky-400/75 text-white hover:bg-sky-500/35 hover:scale-105 active:scale-95'
          } disabled:cursor-default`}
        >
          B
        </button>

        {/* Target C (Right) */}
        <button
          type="button"
          disabled={disabled}
          onClick={() => onShoot('C')}
          className={`absolute right-[4%] top-[14%] w-[28%] h-[42%] rounded-xl border-2 flex items-center justify-center font-black text-lg sm:text-2xl transition-all ${
            selectedOption === 'C'
              ? outcome === 'goal'
                ? 'bg-emerald-500/85 border-emerald-200 text-slate-950 scale-105 shadow-lg shadow-emerald-400/50'
                : outcome === 'saved'
                ? 'bg-rose-500/85 border-rose-200 text-white'
                : 'bg-sky-500/60 border-sky-200 text-white'
              : 'bg-[#0c1d36]/85 border-sky-400/75 text-white hover:bg-sky-500/35 hover:scale-105 active:scale-95'
          } disabled:cursor-default`}
        >
          C
        </button>
      </div>

      {/* GOALKEEPER (Orange shirt, black shorts, white gloves — matching user's screenshot) */}
      <div
        className="absolute left-1/2 bottom-[36%] w-[18%] sm:w-[15%] max-w-[115px] pointer-events-none transition-all duration-500 ease-out"
        style={{ transform: keeperStyle }}
      >
        <div className={outcome === 'idle' ? 'animate-goalieSway' : ''}>
          <svg viewBox="0 0 120 125" className="w-full h-auto drop-shadow-[0_6px_8px_rgba(0,0,0,0.45)]">
            {/* Shadow */}
            <ellipse cx="60" cy="118" rx="30" ry="6" fill="rgba(0,0,0,0.35)" />
            {/* Legs / Shorts */}
            <path d="M40 82 L56 82 L52 114 L34 114 Z" fill="#1e293b" />
            <path d="M64 82 L80 82 L86 114 L68 114 Z" fill="#1e293b" />
            {/* Arms (orange sleeves) */}
            <path
              d="M36 52 L14 66 L20 76 L42 64 Z"
              fill="#f59e0b"
              stroke="#d97706"
              strokeWidth="1.5"
            />
            <path
              d="M84 52 L106 66 L100 76 L78 64 Z"
              fill="#f59e0b"
              stroke="#d97706"
              strokeWidth="1.5"
            />
            {/* White Goalkeeper Gloves */}
            <circle cx="14" cy="68" r="9" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2" />
            <circle cx="106" cy="68" r="9" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2" />
            {/* Torso (Orange Jersey) */}
            <rect x="38" y="46" width="44" height="40" rx="10" fill="#f59e0b" />
            {/* Head */}
            <circle cx="60" cy="28" r="16" fill="#e2a882" />
            {/* Hair */}
            <path d="M44 26 C44 12, 76 12, 76 26 C70 20, 50 20, 44 26 Z" fill="#1e293b" />
          </svg>
        </div>
      </div>

      {/* FOOTBALL */}
      <div
        className="absolute pointer-events-none transition-all duration-500 ease-out"
        style={{
          left: ballPos.x,
          top: ballPos.y,
          transform: `translate(-50%, -50%) scale(${outcome === 'idle' ? 1 : 0.68}) rotate(${
            outcome === 'idle' ? '0deg' : '380deg'
          })`,
        }}
      >
        <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white shadow-[0_6px_14px_rgba(0,0,0,0.55)] border-2 border-slate-300 flex items-center justify-center text-xl sm:text-2xl">
          ⚽
        </div>
      </div>

      {/* RESULT OVERLAY BANNER */}
      {outcome === 'goal' && (
        <div className="absolute inset-0 bg-emerald-950/35 backdrop-blur-[1px] flex items-center justify-center pointer-events-none animate-popIn">
          <div className="px-6 py-2.5 rounded-2xl bg-emerald-500 text-slate-950 font-black text-2xl sm:text-4xl tracking-wider shadow-2xl border-2 border-emerald-200">
            VÀOOO! ⚽🔥
          </div>
        </div>
      )}

      {outcome === 'saved' && (
        <div className="absolute inset-0 bg-rose-950/40 backdrop-blur-[1px] flex items-center justify-center pointer-events-none animate-shake">
          <div className="px-5 py-2.5 rounded-2xl bg-rose-500 text-white font-black text-xl sm:text-3xl tracking-wide shadow-2xl border-2 border-rose-200">
            THỦ MÔN BẮT ĐƯỢC! 🧤
          </div>
        </div>
      )}
    </div>
  );
};
