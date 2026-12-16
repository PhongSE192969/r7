import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  Flame,
  Shield,
  Zap,
  Trophy,
  Clock,
  Wifi,
  WifiOff,
  CheckCircle2,
  XCircle,
  ArrowRight,
} from 'lucide-react';
import { useGameSocket } from '../hooks/useGameSocket';
import { QUIZ_QUESTIONS } from '../data/questions';
import { BlindBoxResult, OptionKey, QuizQuestion } from '../types/game';
import { PenaltyPitch, ShotOutcome } from '../components/PenaltyPitch';
import { BlindBoxModal } from '../components/BlindBoxModal';

const AVATARS = ['⚽', '🦁', '🐯', '🐉', '🦊', '🐼', '⚡', '🔥', '🚀', '👑', '🌟', '🎯'];
const JERSEY_COLORS = ['#10b981', '#0ea5e9', '#f59e0b', '#f43f5e', '#8b5cf6', '#ec4899'];

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function formatTime(seconds: number): string {
  if (seconds <= 0) return '00:00';
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const PlayerPage: React.FC<{ showHostLink?: boolean }> = ({ showHostLink }) => {
  const { socket, connected, backendUrl, roomState } = useGameSocket();
  const hostLink = showHostLink && (
    <a
      href="/host"
      target="_blank"
      rel="noopener"
      className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-slate-800 py-3 text-sm font-bold text-slate-100 hover:bg-slate-700"
    >
      <Trophy className="h-4 w-4 text-amber-300" />
      Chủ phòng &amp; bảng xếp hạng
    </a>
  );

  // Player identity persisted in sessionStorage so refresh/retries NEVER duplicate!
  const [playerId, setPlayerId] = useState<string>(() => {
    try {
      const existing = sessionStorage.getItem('mln131_player_id');
      if (existing) return existing;
      const fresh = `p_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      sessionStorage.setItem('mln131_player_id', fresh);
      return fresh;
    } catch {
      return `p_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    }
  });
  const [name, setName] = useState<string>(() => {
    try {
      return sessionStorage.getItem('mln131_player_name') || '';
    } catch {
      return '';
    }
  });
  const [avatar, setAvatar] = useState<string>(AVATARS[0]);
  const [jerseyColor, setJerseyColor] = useState<string>(JERSEY_COLORS[0]);
  const [joined, setJoined] = useState(false);
  const [joining, setJoining] = useState(false);
  const [joinError, setJoinError] = useState<string | null>(null);

  // Shuffled looping bag of 14 MLN131 questions
  const bagRef = useRef<QuizQuestion[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState<QuizQuestion>(() => {
    const initial = shuffleArray(QUIZ_QUESTIONS);
    bagRef.current = initial.slice(1);
    return initial[0];
  });
  const [questionCount, setQuestionCount] = useState(1);

  // Shot & Blind Box state
  const [selectedOption, setSelectedOption] = useState<OptionKey | null>(null);
  const [shotOutcome, setShotOutcome] = useState<ShotOutcome>('idle');
  const [showWrongFeedback, setShowWrongFeedback] = useState(false);

  const [blindBoxOpen, setBlindBoxOpen] = useState(false);
  const [blindBoxBaseAward, setBlindBoxBaseAward] = useState(100);
  const [blindBoxDoubleBuff, setBlindBoxDoubleBuff] = useState(false);
  const [pickingBox, setPickingBox] = useState(false);
  const [blindBoxResult, setBlindBoxResult] = useState<BlindBoxResult | null>(null);

  // Auto-rejoin if socket reconnects and player already joined
  useEffect(() => {
    if (connected && joined && name && socket) {
      socket.emit('player:join', { playerId, name, avatar, jerseyColor });
    }
  }, [connected, joined, name, playerId, avatar, jerseyColor, socket]);

  // Reset shot state when host restarts a match
  useEffect(() => {
    if (roomState.status === 'lobby') {
      setBlindBoxOpen(false);
      setBlindBoxResult(null);
      setSelectedOption(null);
      setShotOutcome('idle');
      setShowWrongFeedback(false);
      setQuestionCount(1);
    }
  }, [roomState.status]);

  const nextRandomQuestion = useCallback(() => {
    if (bagRef.current.length === 0) {
      const fresh = shuffleArray(QUIZ_QUESTIONS);
      // Avoid repeating the exact same question back-to-back
      if (fresh.length > 1 && fresh[0].id === currentQuestion.id) {
        [fresh[0], fresh[1]] = [fresh[1], fresh[0]];
      }
      bagRef.current = fresh;
    }
    const next = bagRef.current.shift()!;
    setCurrentQuestion(next);
    setQuestionCount((c) => c + 1);
    setSelectedOption(null);
    setShotOutcome('idle');
    setShowWrongFeedback(false);
    setBlindBoxOpen(false);
    setBlindBoxResult(null);
    setPickingBox(false);
  }, [currentQuestion.id]);

  // If server roomState already contains our playerId while joining, enter waiting screen immediately!
  useEffect(() => {
    if (joining && !joined && roomState.players.some((p) => p.id === playerId)) {
      setJoined(true);
      setJoining(false);
    }
  }, [joining, joined, roomState.players, playerId]);

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (joining) return;
    const clean = name.trim();
    if (!clean) {
      setJoinError('Vui lòng nhập tên của bạn!');
      return;
    }
    if (!socket || !connected) {
      setJoinError('Đang kết nối tới máy chủ game, vui lòng thử lại sau 2 giây...');
      return;
    }
    setJoinError(null);
    setJoining(true);
    try {
      sessionStorage.setItem('mln131_player_id', playerId);
      sessionStorage.setItem('mln131_player_name', clean);
    } catch {
      // ignore
    }

    socket.emit(
      'player:join',
      { playerId, name: clean, avatar, jerseyColor },
      (res: { ok: boolean; playerId?: string; error?: string }) => {
        setJoining(false);
        if (res?.ok) {
          if (res.playerId) setPlayerId(res.playerId);
          setJoined(true);
        } else {
          setJoinError(res?.error || 'Không thể tham gia phòng.');
        }
      }
    );
  };

  const handleShoot = (option: OptionKey) => {
    if (shotOutcome !== 'idle' || blindBoxOpen || roomState.status !== 'playing' || !socket) {
      return;
    }

    const isCorrect = option === currentQuestion.answer;
    setSelectedOption(option);
    setShotOutcome('shooting');

    socket.emit(
      'player:answer',
      { playerId, correct: isCorrect },
      (res: {
        ok: boolean;
        correct?: boolean;
        baseAward?: number;
        usedDoubleBuff?: boolean;
      }) => {
        setTimeout(() => {
          if (isCorrect) {
            setShotOutcome('goal');
            confetti({
              particleCount: 55,
              spread: 65,
              origin: { y: 0.55 },
            });
            setBlindBoxBaseAward(res?.baseAward || 100);
            setBlindBoxDoubleBuff(Boolean(res?.usedDoubleBuff));
            setTimeout(() => {
              setBlindBoxOpen(true);
            }, 900);
          } else {
            setShotOutcome('saved');
            setShowWrongFeedback(true);
          }
        }, 280);
      }
    );
  };

  const handlePickBlindBox = (boxIndex: number) => {
    if (pickingBox || blindBoxResult || !socket) return;
    setPickingBox(true);

    socket.emit(
      'player:pickBlindBox',
      { playerId, boxIndex },
      (res: { ok: boolean; result?: BlindBoxResult }) => {
        setPickingBox(false);
        if (res?.ok && res.result) {
          setBlindBoxResult(res.result);
          if (res.result.delta > 0) {
            confetti({
              particleCount: 45,
              spread: 60,
              origin: { y: 0.6 },
            });
          }
        }
      }
    );
  };

  const myRankIndex = useMemo(
    () => roomState.players.findIndex((p) => p.id === playerId),
    [roomState.players, playerId]
  );
  const myPlayer = myRankIndex >= 0 ? roomState.players[myRankIndex] : null;
  const myRank = myRankIndex >= 0 ? myRankIndex + 1 : null;

  // ========================
  // 1. JOIN SCREEN
  // ========================
  if (!joined) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-3xl border border-emerald-500/30 bg-gradient-to-b from-slate-900 to-slate-950 p-6 sm:p-7 shadow-2xl">
          <div className="text-center">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800 border border-white/10 text-xs font-bold mb-3">
              {connected ? (
                <>
                  <Wifi className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-300">Sẵn sàng vào sân</span>
                </>
              ) : (
                <>
                  <WifiOff className="w-3.5 h-3.5 text-rose-400" />
                  <span className="text-rose-300">Đang kết nối máy chủ...</span>
                </>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-black bg-gradient-to-r from-emerald-300 to-sky-300 bg-clip-text text-transparent">
              ⚽ FAMILY QUEST MLN131
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-400">
              Nhập tên cầu thủ để tham gia sút phạt đền & mở Hộp Bí Ẩn!
            </p>
          </div>

          <form onSubmit={handleJoin} className="mt-6 space-y-5">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                Tên của bạn (hiển thị trên BXH)
              </label>
              <input
                type="text"
                maxLength={24}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="VD: Minh Khôi, Ngọc Anh..."
                className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-white/15 text-base font-bold text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-400"
                autoFocus
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                Chọn biểu tượng
              </label>
              <div className="grid grid-cols-6 gap-2">
                {AVATARS.map((em) => (
                  <button
                    type="button"
                    key={em}
                    onClick={() => setAvatar(em)}
                    className={`h-11 rounded-xl text-xl flex items-center justify-center border transition ${
                      avatar === em
                        ? 'bg-emerald-500/25 border-emerald-400 scale-105'
                        : 'bg-slate-900 border-white/10 hover:bg-slate-800'
                    }`}
                  >
                    {em}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                Màu áo đấu
              </label>
              <div className="flex items-center gap-2.5">
                {JERSEY_COLORS.map((c) => (
                  <button
                    type="button"
                    key={c}
                    onClick={() => setJerseyColor(c)}
                    className={`h-8 w-8 rounded-full transition ${
                      jerseyColor === c ? 'ring-2 ring-white ring-offset-2 ring-offset-slate-950 scale-110' : 'opacity-70'
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>

            {joinError && (
              <p className="text-xs font-semibold text-rose-300 bg-rose-500/15 border border-rose-500/30 rounded-xl px-3 py-2">
                {joinError}
              </p>
            )}

            <button
              type="submit"
              disabled={!connected || joining}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-sky-500 hover:brightness-110 active:scale-[0.99] disabled:opacity-40 text-slate-950 font-black text-base shadow-xl shadow-emerald-500/20 transition"
            >
              {joining ? 'ĐANG VÀO PHÒNG CHỜ...' : 'VÀO SÂN NGAY ⚽'}
            </button>
          </form>
          {hostLink}

          {!connected && (
            <p className="mt-4 text-[11px] text-center text-slate-500 font-mono truncate">
              Server: {backendUrl}
            </p>
          )}
        </div>
      </div>
    );
  }

  // ========================
  // 2. WAITING IN LOBBY
  // ========================
  if (roomState.status === 'lobby') {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-3xl border border-white/10 bg-slate-900/80 p-7 text-center space-y-5 shadow-2xl">
          <div
            className="mx-auto h-20 w-20 rounded-2xl flex items-center justify-center text-4xl shadow-lg animate-float"
            style={{ backgroundColor: `${jerseyColor}33`, border: `2px solid ${jerseyColor}` }}
          >
            {avatar}
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-emerald-400">
              Đã vào phòng chờ thành công!
            </p>
            <h2 className="mt-1 text-2xl font-black text-white">{name}</h2>
            <p className="mt-2 text-sm text-slate-300">
              {showHostLink
                ? 'Nếu bạn là chủ phòng, mở tab chủ phòng rồi bấm '
                : 'Chờ chủ phòng bấm '}
              <b>Bắt đầu trận đấu</b>.
            </p>
            {hostLink}
          </div>
          <div className="rounded-2xl bg-slate-950/70 border border-white/10 p-4 text-xs text-slate-300 space-y-1.5 text-left">
            <p className="font-bold text-amber-300">💡 Mẹo leo Top nhanh:</p>
            <p>• Trả lời đúng → Sút thủng lưới +100đ và mở 1 trong 5 <b>Hộp Bí Ẩn</b>!</p>
            <p>• Săn <b>Khiên Bảo Vệ 🛡️</b> để chặn Thẻ Đỏ -50% tổng điểm!</p>
            <p>• Bộ câu hỏi xoay vòng liên tục — sút càng nhanh, leo Top càng lẹ!</p>
          </div>
          <p className="text-xs text-slate-400">
            Hiện có <b className="text-white">{roomState.players.length}</b> cầu thủ trong sân
          </p>
        </div>
      </div>
    );
  }

  // ========================
  // 3. GAME FINISHED SCREEN
  // ========================
  if (roomState.status === 'finished') {
    const top3 = roomState.players.slice(0, 3);
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-3xl border border-amber-400/40 bg-slate-900 p-6 text-center space-y-5 shadow-2xl">
          <div className="text-4xl">🏆</div>
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-amber-300">
              Trận đấu kết thúc!
            </p>
            <h2 className="mt-1 text-2xl font-black text-white">
              {myRank ? `Bạn đạt Hạng #${myRank}` : 'Cảm ơn bạn đã tham gia!'}
            </h2>
            {myPlayer && (
              <p className="mt-1 text-3xl font-black text-emerald-400">
                {myPlayer.score.toLocaleString('vi-VN')} điểm
              </p>
            )}
            {myPlayer && (
              <p className="text-xs text-slate-400 mt-1">
                {myPlayer.goals}/{myPlayer.shots} bàn thắng • Chuỗi max {myPlayer.maxStreak}
              </p>
            )}
          </div>

          <div className="space-y-2 text-left">
            <p className="text-xs font-bold uppercase text-slate-400 text-center">Top 3 Chung Cuộc</p>
            {top3.map((p, i) => (
              <div
                key={p.id}
                className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-800/80 border border-white/10"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="text-lg">{i === 0 ? '🥇' : i === 1 ? '🥈' : '🥉'}</span>
                  <span>{p.avatar}</span>
                  <span className="font-bold text-sm truncate">{p.name}</span>
                </div>
                <span className="font-black text-emerald-300 text-sm shrink-0">
                  {p.score.toLocaleString('vi-VN')} đ
                </span>
              </div>
            ))}
          </div>
          <p className="text-xs text-slate-400">Chờ Host mở trận mới để chơi tiếp nhé!</p>
          {hostLink}
        </div>
      </div>
    );
  }

  // ========================
  // 4. ACTIVE PENALTY GAMEPLAY
  // ========================
  return (
    <div className="min-h-screen bg-[#08111f] text-slate-100 flex flex-col">
      {/* Compact Sticky Top HUD */}
      <header className="sticky top-0 z-20 bg-slate-950/90 backdrop-blur-md border-b border-white/10 px-3 py-2">
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-lg">{avatar}</span>
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-extrabold text-white truncate max-w-[110px] sm:max-w-[180px]">
                {name}
              </p>
              <div className="flex items-center gap-1.5 text-[11px] font-bold">
                <span className="text-amber-300 flex items-center gap-0.5">
                  <Trophy className="w-3 h-3" /> #{myRank || '-'}
                </span>
                {myPlayer && myPlayer.streak >= 2 && (
                  <span className="text-orange-400 flex items-center gap-0.5">
                    <Flame className="w-3 h-3" /> {myPlayer.streak}
                  </span>
                )}
                {myPlayer?.hasShield && (
                  <span className="text-sky-300 flex items-center gap-0.5">
                    <Shield className="w-3 h-3" />
                  </span>
                )}
                {myPlayer && myPlayer.doubleShotsLeft > 0 && (
                  <span className="text-amber-300 flex items-center gap-0.5">
                    <Zap className="w-3 h-3" /> x2
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {roomState.durationSeconds > 0 && (
              <div className="px-2.5 py-1 rounded-lg bg-slate-800 border border-white/10 text-xs font-black text-amber-300 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {formatTime(roomState.remainingSeconds)}
              </div>
            )}
            <div className="px-3 py-1 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-sm sm:text-base font-black text-emerald-300 tabular-nums">
              {(myPlayer?.score ?? 0).toLocaleString('vi-VN')} đ
            </div>
          </div>
        </div>
      </header>

      {/* Paused overlay */}
      {roomState.status === 'paused' && (
        <div className="fixed inset-0 z-40 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="rounded-3xl bg-slate-900 border border-amber-400/40 px-8 py-6 text-center">
            <p className="text-3xl mb-2">⏸️</p>
            <h3 className="text-xl font-black text-white">Host đang tạm dừng trận đấu</h3>
            <p className="text-sm text-slate-400 mt-1">Vui lòng chờ trong giây lát...</p>
          </div>
        </div>
      )}

      {/* Main Game Container (Matching User's Screenshot Layout!) */}
      <main className="flex-1 w-full max-w-3xl mx-auto px-3 py-3 sm:py-4 flex flex-col gap-3">
        {/* Question Header Card */}
        <div className="rounded-2xl border border-sky-400/25 bg-[#0e1e36] px-4 py-3 sm:py-4 text-center shadow-lg">
          <p className="text-xs font-bold text-sky-400">
            Câu hỏi {questionCount} • {currentQuestion.map}
          </p>
          <h2 className="mt-1 text-sm sm:text-lg font-extrabold text-white leading-snug">
            {currentQuestion.question}
          </h2>
        </div>

        {/* Interactive Penalty Pitch */}
        <PenaltyPitch
          selectedOption={selectedOption}
          outcome={shotOutcome}
          disabled={shotOutcome !== 'idle' || blindBoxOpen}
          onShoot={handleShoot}
        />

        {/* Answer Cards Grid (A, B, C) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {(['A', 'B', 'C'] as OptionKey[]).map((key) => {
            const isSelected = selectedOption === key;
            const isCorrectKey = key === currentQuestion.answer;

            let cardStyle =
              'border-sky-400/30 bg-[#0e1e36] hover:border-sky-400 hover:bg-[#13294a] text-slate-100';
            if (shotOutcome !== 'idle') {
              if (isCorrectKey) {
                cardStyle = 'border-emerald-400 bg-emerald-500/20 text-emerald-100';
              } else if (isSelected && !isCorrectKey) {
                cardStyle = 'border-rose-400 bg-rose-500/20 text-rose-100';
              } else {
                cardStyle = 'border-white/10 bg-slate-900/50 text-slate-400 opacity-60';
              }
            }

            return (
              <button
                key={key}
                type="button"
                disabled={shotOutcome !== 'idle' || blindBoxOpen}
                onClick={() => handleShoot(key)}
                className={`text-left px-3.5 py-3 rounded-xl border-2 transition-all active:scale-[0.98] flex items-start gap-2.5 ${cardStyle}`}
              >
                <span className="shrink-0 h-7 w-7 rounded-lg bg-sky-500/20 border border-sky-400/40 flex items-center justify-center font-black text-sm text-sky-300">
                  {key}
                </span>
                <span className="text-xs sm:text-sm font-semibold leading-snug">
                  {currentQuestion.options[key]}
                </span>
              </button>
            );
          })}
        </div>

        {/* Wrong Answer Explanation + Next Button */}
        {showWrongFeedback && (
          <div className="rounded-2xl border border-rose-400/35 bg-rose-950/40 p-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 animate-popIn">
            <div className="flex items-start gap-2.5">
              <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              <div className="text-xs sm:text-sm">
                <p className="font-bold text-rose-200 flex items-center gap-1.5">
                  Đáp án đúng là {currentQuestion.answer}
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                </p>
                <p className="text-slate-300 mt-0.5">{currentQuestion.explanation}</p>
              </div>
            </div>
            <button
              onClick={nextRandomQuestion}
              className="w-full sm:w-auto shrink-0 px-4 py-2.5 rounded-xl bg-white hover:bg-slate-200 text-slate-950 font-black text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 transition"
            >
              <span>Sút câu tiếp</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </main>

      {/* 5 Blind Boxes Modal */}
      {blindBoxOpen && (
        <BlindBoxModal
          baseAward={blindBoxBaseAward}
          usedDoubleBuff={blindBoxDoubleBuff}
          result={blindBoxResult}
          picking={pickingBox}
          onPickBox={handlePickBlindBox}
          onContinue={nextRandomQuestion}
        />
      )}
    </div>
  );
};
