import React, { useState } from 'react';
import { Sparkles, Gift, ArrowRight } from 'lucide-react';
import { BlindBoxRarity, BlindBoxResult } from '../types/game';

interface BlindBoxModalProps {
  lastQuestion: boolean;
  baseAward: number;
  usedDoubleBuff: boolean;
  result: BlindBoxResult | null;
  picking: boolean;
  onPickBox: (index: number) => void;
  onContinue: () => void;
}

const RARITY_CARD: Record<BlindBoxRarity, string> = {
  common: 'border-sky-400/60 bg-sky-500/15 text-sky-200',
  rare: 'border-emerald-400/70 bg-emerald-500/20 text-emerald-200',
  epic: 'border-violet-400/80 bg-violet-500/25 text-violet-200',
  legendary: 'border-amber-300 bg-gradient-to-b from-amber-400/35 to-yellow-600/20 text-amber-100',
  trap: 'border-rose-500/80 bg-rose-500/20 text-rose-200',
  chaos: 'border-fuchsia-400/80 bg-fuchsia-500/20 text-fuchsia-200',
};

export const BlindBoxModal: React.FC<BlindBoxModalProps> = ({
  lastQuestion,
  baseAward,
  usedDoubleBuff,
  result,
  picking,
  onPickBox,
  onContinue,
}) => {
  const [hovered, setHovered] = useState<number | null>(null);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="w-full max-w-2xl rounded-3xl border border-amber-400/35 bg-gradient-to-b from-slate-900 to-slate-950 p-5 sm:p-7 shadow-2xl animate-popIn">
        {/* Header */}
        <div className="text-center">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-xs font-extrabold">
            <Sparkles className="w-3.5 h-3.5" />
            SÚT THỦNG LƯỚI! +{baseAward} ĐIỂM {usedDoubleBuff ? '(GIÀY VÀNG x2)' : ''}
          </div>
          <h2 className="mt-2.5 text-2xl sm:text-3xl font-black text-white">
            {result ? 'KẾT QUẢ HỘP BÍ ẨN!' : 'CHỌN 1 TRONG 5 HỘP BÍ ẨN 🎁'}
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-400">
            {result
              ? 'Xem các ô còn lại để biết độ nhân phẩm của bạn nhé!'
              : 'Bên trong ẩn chứa 18 chức năng: x2, x3, x5, Khiên, Cướp Top 1... hoặc Thẻ Đỏ -50%!'}
          </p>
        </div>

        {/* 5 Blind Boxes Grid */}
        <div className="mt-5 grid grid-cols-5 gap-2 sm:gap-3">
          {[0, 1, 2, 3, 4].map((idx) => {
            if (!result) {
              return (
                <button
                  key={idx}
                  disabled={picking}
                  onMouseEnter={() => setHovered(idx)}
                  onMouseLeave={() => setHovered(null)}
                  onClick={() => onPickBox(idx)}
                  className={`group relative aspect-[3/4] rounded-2xl border-2 border-amber-400/50 bg-gradient-to-b from-amber-500/20 via-slate-800 to-slate-900 hover:border-amber-300 hover:-translate-y-1.5 active:scale-95 transition-all flex flex-col items-center justify-center gap-1.5 shadow-lg ${
                    hovered === idx ? 'shadow-amber-500/30' : ''
                  } disabled:opacity-50`}
                >
                  <Gift className="w-7 h-7 sm:w-9 sm:h-9 text-amber-300 group-hover:scale-110 transition" />
                  <span className="text-xs sm:text-sm font-black text-amber-200">#{idx + 1}</span>
                  <span className="text-[10px] text-slate-400 hidden sm:inline">Bấm mở</span>
                </button>
              );
            }

            const box = result.allBoxes[idx];
            const isChosen = idx === result.chosenIndex;
            const rarityClass = RARITY_CARD[box.rarity];

            return (
              <div
                key={idx}
                className={`relative rounded-2xl border-2 p-2 sm:p-2.5 flex flex-col items-center justify-center text-center transition-all ${rarityClass} ${
                  isChosen
                    ? 'ring-2 ring-white scale-105 shadow-xl z-10'
                    : 'opacity-45 grayscale-[35%] scale-95'
                }`}
              >
                {isChosen && (
                  <span className="absolute -top-2.5 px-2 py-0.5 rounded-full bg-white text-slate-950 text-[9px] font-black uppercase">
                    Bạn chọn
                  </span>
                )}
                <div className="text-2xl sm:text-3xl">{box.emoji}</div>
                <p className="mt-1 text-[10px] sm:text-xs font-extrabold leading-tight line-clamp-2">
                  {box.shortLabel}
                </p>
              </div>
            );
          })}
        </div>

        {/* Result Details Banner */}
        {result && (
          <div className="mt-5 space-y-4 animate-popIn">
            <div
              className={`rounded-2xl border p-4 text-center ${
                result.shieldBlocked
                  ? 'border-sky-400/50 bg-sky-500/15'
                  : result.delta < 0
                  ? 'border-rose-500/50 bg-rose-500/15'
                  : 'border-emerald-400/50 bg-emerald-500/15'
              }`}
            >
              <p className="text-lg sm:text-xl font-black text-white">
                {result.chosen.emoji} {result.chosen.title}
              </p>
              <p className="mt-1 text-sm text-slate-200">{result.summaryText}</p>
              <p className="mt-2 text-xs font-bold text-slate-300">
                Tổng điểm hiện tại:{' '}
                <span className="text-base font-black text-amber-300">
                  {result.newScore.toLocaleString('vi-VN')} đ
                </span>
              </p>
            </div>

            <button
              onClick={onContinue}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-sky-500 hover:brightness-110 active:scale-[0.99] text-slate-950 font-black text-base sm:text-lg flex items-center justify-center gap-2 transition shadow-lg"
            >
              <span>{lastQuestion ? 'XEM KẾT QUẢ' : 'SÚT CÂU TIẾP THEO'}</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
