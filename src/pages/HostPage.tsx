import React, { useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import confetti from 'canvas-confetti';
import {
  Gamepad2,
  Copy,
  Check,
  Play,
  Pause,
  Square,
  RotateCcw,
  Users,
  Trophy,
  Flame,
  Shield,
  Zap,
  Wifi,
  WifiOff,
  Trash2,
  Clock,
  Sparkles,
} from 'lucide-react';
import { useGameSocket } from '../hooks/useGameSocket';
import questionLabels from '../data/questionLabels.json';
import { playSiuuu } from '../utils/soundEffects';
import {
  getStoredHostPin,
  isSupabaseEnabled,
  setStoredHostPin,
  verifyHostPin,
} from '../lib/supabase';

function formatTime(seconds: number): string {
  if (seconds <= 0) return '00:00';
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const HostPage: React.FC = () => {
  const { socket, connected, connectionError, roomState, wifiJoinUrl } =
    useGameSocket();

  const [copied, setCopied] = useState(false);
  const [selectedDuration, setSelectedDuration] = useState(300);
  const [hostUnlocked, setHostUnlocked] = useState(() => !isSupabaseEnabled || Boolean(getStoredHostPin()));
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);
  const [verifyingPin, setVerifyingPin] = useState(false);
  const joinUrl = wifiJoinUrl || new URL('/play', window.location.origin).toString();
  const localOnly = !wifiJoinUrl;

  const handleUnlockHost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (verifyingPin) return;
    setVerifyingPin(true);
    setPinError(null);
    const ok = await verifyHostPin(pinInput.trim());
    setVerifyingPin(false);
    if (ok) {
      setStoredHostPin(pinInput.trim());
      setHostUnlocked(true);
    } else {
      setPinError('Mã PIN chủ phòng không đúng.');
    }
  };

  // Fire confetti and celebration sound when game finishes
  useEffect(() => {
    if (roomState.status === 'finished') {
      confetti({
        particleCount: 140,
        spread: 90,
        origin: { y: 0.55 },
      });
      playSiuuu();
    }
  }, [roomState.status]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(joinUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleStart = () => {
    socket?.emit('host:start', { durationSeconds: selectedDuration });
  };

  const handlePause = () => {
    socket?.emit('host:pause');
  };

  const handleFinish = () => {
    socket?.emit('host:finish');
  };

  const handleReset = (keepPlayers: boolean) => {
    socket?.emit('host:resetLobby', { keepPlayers });
  };

  const handleKick = (playerId: string) => {
    socket?.emit('host:kickPlayer', { playerId });
  };

  const top3 = roomState.players.slice(0, 3);
  const onlineCount = roomState.players.filter((p) => p.connected).length;

  if (!hostUnlocked) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
        <form
          onSubmit={handleUnlockHost}
          className="w-full max-w-sm rounded-3xl border border-emerald-500/30 bg-slate-900 p-6 space-y-4 shadow-2xl"
        >
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-300">
              <Gamepad2 className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold text-white">Mở khóa Chủ phòng</h1>
              <p className="text-xs text-slate-400">Nhập mã PIN để điều khiển trận đấu</p>
            </div>
          </div>
          <input
            type="password"
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value)}
            placeholder="Nhập mã PIN (mặc định: 123456)"
            autoFocus
            className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-white/15 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400"
          />
          {pinError && <p className="text-xs text-rose-400 font-semibold">{pinError}</p>}
          <button
            type="submit"
            disabled={verifyingPin || !pinInput.trim()}
            className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-black transition"
          >
            {verifyingPin ? 'Đang kiểm tra...' : 'Vào bảng điều khiển'}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Top Host Header */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-slate-950/85 backdrop-blur-md px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <a
            href="/play"
            target="_blank"
            rel="noopener"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-white/10 text-xs sm:text-sm font-semibold transition"
          >
            <Gamepad2 className="w-4 h-4" />
            <span>Mở tab người chơi</span>
          </a>

          <div>
            <h1 className="text-base sm:text-lg font-black tracking-tight flex items-center gap-2">
              <span>⚽ FAMILY QUEST — HOST</span>
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold ${
                  connected
                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                    : 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                }`}
              >
                {connected ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
                {connected ? 'Đã kết nối' : 'Mất kết nối'}
              </span>
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-white/10 text-xs sm:text-sm font-bold">
            <Users className="w-4 h-4 text-sky-400" />
            <span>{roomState.players.length}</span>
            <span className="text-slate-400 font-normal hidden sm:inline">
              ({onlineCount} online)
            </span>
          </div>

          {roomState.status === 'playing' || roomState.status === 'paused' ? (
            <>
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/15 border border-amber-400/30 text-amber-300 text-sm font-black">
                <Clock className="w-4 h-4" />
                {roomState.durationSeconds === 0
                  ? `${questionLabels.length} câu`
                  : formatTime(roomState.remainingSeconds)}
              </div>

              <button
                onClick={handlePause}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-white/10 text-xs sm:text-sm font-bold transition"
              >
                {roomState.status === 'paused' ? (
                  <>
                    <Play className="w-4 h-4 text-emerald-400" /> Tiếp tục
                  </>
                ) : (
                  <>
                    <Pause className="w-4 h-4 text-amber-400" /> Tạm dừng
                  </>
                )}
              </button>

              <button
                onClick={handleFinish}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500 hover:bg-rose-400 text-white text-xs sm:text-sm font-bold transition"
              >
                <Square className="w-3.5 h-3.5 fill-current" /> Kết thúc
              </button>
            </>
          ) : null}

        </div>
      </header>

      {/* Backend connection error banner */}
      {!connected && (
        <div className="bg-rose-500/15 border-b border-rose-500/30 px-4 py-2.5 text-center text-xs sm:text-sm text-rose-200">
          Đang kết nối lại máy chủ. Hãy kiểm tra cửa sổ START_BACKEND.bat.{' '}
          {connectionError && <span className="opacity-75">({connectionError})</span>}
        </div>
      )}

      {/* ========================
          PHASE 1: LOBBY + QR CODE
         ======================== */}
      {roomState.status === 'lobby' && (
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Big QR Code Card */}
          <div className="lg:col-span-5 rounded-3xl border border-emerald-500/30 bg-gradient-to-b from-slate-900 to-slate-950 p-6 sm:p-8 flex flex-col items-center text-center shadow-2xl shadow-emerald-950/40">
            <span className="px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-bold uppercase tracking-wider">
              Phòng chờ
            </span>
            <h2 className="mt-3 text-2xl sm:text-3xl font-black text-white">
              {localOnly ? 'Chơi trên máy này' : 'Quét mã để vào sân'}
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              {localOnly
                ? 'Mở tab người chơi, nhập tên rồi quay lại đây để bắt đầu trận đấu.'
                : 'Kết nối điện thoại cùng Wi-Fi với máy chủ rồi quét mã.'}
            </p>

            {!localOnly && (
              <div className="mt-5 p-4 rounded-2xl bg-white shadow-xl">
                <QRCodeSVG value={joinUrl} size={230} level="M" marginSize={4} className="max-w-full h-auto" />
              </div>
            )}

            <div className="mt-5 w-full flex items-center gap-2 bg-slate-900/90 border border-white/10 rounded-xl px-3 py-2">
              <p className="flex-1 text-xs font-mono text-sky-300 truncate text-left">{joinUrl}</p>
              <button
                onClick={handleCopy}
                className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold transition"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" /> Đã chép
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" /> Copy
                  </>
                )}
              </button>
            </div>

            {/* Duration selector + Start button */}
            <div className="mt-6 w-full space-y-3">
              <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase">
                <span>Thời lượng trận đấu</span>
                <span className="text-emerald-400">
                  {selectedDuration === 0 ? 'Không giới hạn thời gian' : `${selectedDuration / 60} phút`}
                </span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {[
                  { label: '3 phút', val: 180 },
                  { label: '5 phút', val: 300 },
                  { label: '7 phút', val: 420 },
                  { label: `${questionLabels.length} câu`, val: 0 },
                ].map((opt) => (
                  <button
                    key={opt.val}
                    onClick={() => setSelectedDuration(opt.val)}
                    className={`py-2 rounded-xl text-xs font-bold border transition ${
                      selectedDuration === opt.val
                        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                        : 'bg-slate-900 border-white/10 text-slate-400 hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <button
                onClick={handleStart}
                disabled={!connected}
                className="w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-400 to-sky-500 hover:brightness-110 active:scale-[0.99] disabled:opacity-40 text-slate-950 font-black text-lg shadow-xl shadow-emerald-500/25 flex items-center justify-center gap-2 transition"
              >
                <Play className="w-5 h-5 fill-current" />
                <span>BẮT ĐẦU TRẬN ĐẤU ({roomState.players.length} NGƯỜI)</span>
              </button>
            </div>
          </div>

          {/* Right: Waiting Players Roster */}
          <div className="lg:col-span-7 rounded-3xl border border-white/10 bg-slate-900/60 p-6 flex flex-col min-h-[480px]">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <div>
                <h3 className="text-xl font-black text-white flex items-center gap-2">
                  <Users className="w-5 h-5 text-emerald-400" />
                  Phòng chờ cầu thủ ({roomState.players.length})
                </h3>
                <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                  Cầu thủ sẽ xuất hiện bên dưới sau khi vào sân.
                </p>
              </div>
              {roomState.players.length > 0 && (
                <button
                  onClick={() => handleReset(false)}
                  className="text-xs text-rose-400 hover:text-rose-300 font-semibold flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Xóa hết
                </button>
              )}
            </div>

            {roomState.players.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-16 text-slate-400">
                <div className="text-5xl mb-3 animate-float">⚽</div>
                <p className="text-lg font-bold text-slate-200">Đang chờ cầu thủ vào sân...</p>
                <p className="text-sm mt-1 max-w-sm">
                  {localOnly
                    ? 'Kết nối máy tính với Wi-Fi rồi khởi động lại game để tạo mã QR.'
                    : 'Mời người chơi quét mã QR hoặc gửi liên kết vào sân.'}
                </p>
              </div>
            ) : (
              <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 overflow-y-auto max-h-[440px] pr-1">
                {roomState.players.map((p) => (
                  <div
                    key={p.id}
                    className="group relative flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-800/80 border border-white/10 animate-popIn"
                  >
                    <div
                      className="h-9 w-9 rounded-lg flex items-center justify-center text-lg shrink-0 shadow-inner"
                      style={{ backgroundColor: `${p.jerseyColor}33`, border: `1px solid ${p.jerseyColor}` }}
                    >
                      {p.avatar}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-white truncate">{p.name}</p>
                      <p className="text-[11px] text-emerald-400">
                        {p.connected ? 'Sẵn sàng' : 'Đang kết nối lại...'}
                      </p>
                    </div>
                    <button
                      onClick={() => handleKick(p.id)}
                      className="opacity-0 group-hover:opacity-100 absolute top-1 right-1 p-1 rounded bg-rose-500/20 text-rose-300 hover:bg-rose-500 hover:text-white transition"
                      title="Xóa người chơi này"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>
      )}

      {/* ========================
          PHASE 2: LIVE LEADERBOARD
         ======================== */}
      {(roomState.status === 'playing' || roomState.status === 'paused') && (
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-5 grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left: Live Leaderboard (8 cols) */}
          <div className="lg:col-span-8 flex flex-col gap-4">
            {/* Stats Strip */}
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-2xl bg-slate-900/90 border border-white/10 p-3.5 flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-bold uppercase text-slate-400">Tổng bàn thắng</p>
                  <p className="text-2xl font-black text-emerald-400">{roomState.totalGoals} ⚽</p>
                </div>
              </div>
              <div className="rounded-2xl bg-slate-900/90 border border-white/10 p-3.5 flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-bold uppercase text-slate-400">Tỷ lệ sút trúng</p>
                  <p className="text-2xl font-black text-sky-400">
                    {roomState.totalShots > 0
                      ? `${Math.round((roomState.totalGoals / roomState.totalShots) * 100)}%`
                      : '0%'}
                  </p>
                </div>
              </div>
              <div className="rounded-2xl bg-slate-900/90 border border-white/10 p-3.5 flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-bold uppercase text-slate-400">Đang dẫn đầu</p>
                  <p className="text-lg sm:text-xl font-black text-amber-300 truncate max-w-[140px]">
                    {top3[0]?.name || '—'}
                  </p>
                </div>
              </div>
            </div>

            {/* Ranking Table */}
            <div className="rounded-3xl border border-white/10 bg-slate-900/75 p-4 sm:p-5 flex-1">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-black flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-amber-400" />
                  BẢNG XẾP HẠNG TRỰC TIẾP
                </h2>
                {roomState.status === 'paused' && (
                  <span className="px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold">
                    ĐANG TẠM DỪNG
                  </span>
                )}
              </div>

              <div className="space-y-2 max-h-[64vh] overflow-y-auto pr-1">
                {roomState.players.map((p, idx) => {
                  const rank = idx + 1;
                  const medal =
                    rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : `#${rank}`;
                  const highlight =
                    rank === 1
                      ? 'border-amber-400/50 bg-gradient-to-r from-amber-500/20 via-amber-500/10 to-slate-900'
                      : rank === 2
                      ? 'border-slate-300/40 bg-gradient-to-r from-slate-300/15 to-slate-900'
                      : rank === 3
                      ? 'border-orange-400/40 bg-gradient-to-r from-orange-500/15 to-slate-900'
                      : 'border-white/10 bg-slate-800/50';

                  return (
                    <div
                      key={p.id}
                      className={`flex items-center gap-3 px-3.5 py-2.5 rounded-2xl border transition-all duration-300 ${highlight}`}
                    >
                      <div className="w-9 text-center font-black text-lg shrink-0">{medal}</div>

                      <div
                        className="h-10 w-10 rounded-xl flex items-center justify-center text-xl shrink-0"
                        style={{
                          backgroundColor: `${p.jerseyColor}33`,
                          border: `1.5px solid ${p.jerseyColor}`,
                        }}
                      >
                        {p.avatar}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-extrabold text-white truncate max-w-[180px] sm:max-w-[260px]">
                            {p.name}
                          </span>
                          {p.streak >= 3 && (
                            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-orange-500/20 text-orange-300 text-[11px] font-bold">
                              <Flame className="w-3 h-3" /> {p.streak}
                            </span>
                          )}
                          {p.hasShield && (
                            <span
                              className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300 text-[11px] font-bold"
                              title="Đang có Khiên Bảo Vệ"
                            >
                              <Shield className="w-3 h-3" /> Khiên
                            </span>
                          )}
                          {p.doubleShotsLeft > 0 && (
                            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[11px] font-bold">
                              <Zap className="w-3 h-3" /> x2 ({p.doubleShotsLeft})
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-400 truncate">
                          {p.shots}/{questionLabels.length} câu • {p.goals} bàn thắng
                          {p.lastEvent ? ` • ${p.lastEvent}` : ''}
                        </p>
                      </div>

                      <div className="text-right shrink-0">
                        <p className="text-xl sm:text-2xl font-black text-emerald-300 tabular-nums">
                          {p.score.toLocaleString('vi-VN')}
                        </p>
                        {p.lastDelta !== 0 && (
                          <p
                            className={`text-[11px] font-bold ${
                              p.lastDelta > 0 ? 'text-emerald-400' : 'text-rose-400'
                            }`}
                          >
                            {p.lastDelta > 0 ? `+${p.lastDelta}` : p.lastDelta}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Live Blind Box Feed + Mini QR for late joiners (4 cols) */}
          <div className="lg:col-span-4 flex flex-col gap-4">
            <div className="rounded-3xl border border-white/10 bg-slate-900/75 p-4 flex-1 flex flex-col">
              <h3 className="text-sm font-black uppercase tracking-wider text-amber-300 flex items-center gap-2 pb-3 border-b border-white/10">
                <Sparkles className="w-4 h-4" />
                Diễn biến Hộp Bí Ẩn (Live)
              </h3>
              <div className="mt-3 space-y-2 overflow-y-auto max-h-[48vh] pr-1">
                {roomState.events.length === 0 ? (
                  <p className="text-xs text-slate-500 text-center py-8">
                    Chưa có diễn biến nào...
                  </p>
                ) : (
                  roomState.events.map((ev) => (
                    <div
                      key={ev.id}
                      className={`p-2.5 rounded-xl border text-xs leading-relaxed ${
                        ev.type === 'trap'
                          ? 'bg-rose-500/10 border-rose-500/25 text-rose-200'
                          : ev.type === 'chaos'
                          ? 'bg-violet-500/15 border-violet-400/30 text-violet-200'
                          : ev.type === 'buff'
                          ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-200'
                          : 'bg-slate-800/70 border-white/10 text-slate-300'
                      }`}
                    >
                      <span className="font-bold text-white">
                        {ev.avatar} {ev.playerName}:
                      </span>{' '}
                      {ev.message}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Compact Late-Join QR */}
            {!localOnly && (
              <div className="rounded-2xl border border-white/10 bg-slate-900/80 p-3.5 flex items-center gap-3.5">
                <div className="p-2 rounded-xl bg-white shrink-0">
                  <QRCodeSVG value={joinUrl} size={76} marginSize={4} />
                </div>
                <p className="text-xs font-bold text-emerald-400">Quét mã để tham gia trận đấu.</p>
              </div>
            )}
          </div>
        </main>
      )}

      {/* ========================
          PHASE 3: PODIUM & RESULTS
         ======================== */}
      {roomState.status === 'finished' && (
        <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 flex flex-col items-center">
          <span className="px-4 py-1 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 text-xs font-bold uppercase tracking-widest">
            Kết quả chung cuộc
          </span>
          <h2 className="mt-3 text-3xl sm:text-5xl font-black text-center bg-gradient-to-r from-amber-300 via-yellow-200 to-emerald-300 bg-clip-text text-transparent">
            🏆 VINH DANH NHÀ VÔ ĐỊCH 🏆
          </h2>

          {/* Top 3 Podium */}
          <div className="mt-8 w-full grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
            {[top3[1], top3[0], top3[2]].map((p, visualIdx) => {
              const rank = visualIdx === 0 ? 2 : visualIdx === 1 ? 1 : 3;
              if (!p) return <div key={rank} className="hidden sm:block" />;
              const heightClass =
                rank === 1
                  ? 'sm:min-h-[250px] border-amber-400/60 bg-gradient-to-b from-amber-500/25 to-slate-900'
                  : rank === 2
                  ? 'sm:min-h-[210px] border-slate-300/40 bg-gradient-to-b from-slate-300/15 to-slate-900'
                  : 'sm:min-h-[185px] border-orange-400/40 bg-gradient-to-b from-orange-500/15 to-slate-900';

              return (
                <div
                  key={p.id}
                  className={`rounded-3xl border p-6 text-center flex flex-col items-center justify-center ${heightClass} ${
                    rank === 1 ? 'order-first sm:order-none' : ''
                  }`}
                >
                  <div className="text-4xl mb-2">
                    {rank === 1 ? '🥇' : rank === 2 ? '🥈' : '🥉'}
                  </div>
                  <div className="text-3xl mb-1">{p.avatar}</div>
                  <p className="text-xl font-black text-white truncate max-w-full">{p.name}</p>
                  <p className="mt-1 text-3xl font-black text-emerald-300">
                    {p.score.toLocaleString('vi-VN')} đ
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    {p.goals}/{p.shots} bàn thắng • Chuỗi max {p.maxStreak}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Remaining players */}
          {roomState.players.length > 3 && (
            <div className="mt-6 w-full rounded-2xl border border-white/10 bg-slate-900/70 p-4 max-h-64 overflow-y-auto space-y-2">
              {roomState.players.slice(3).map((p, i) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-800/60 text-sm"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-slate-400 w-7">#{i + 4}</span>
                    <span>{p.avatar}</span>
                    <span className="font-bold text-white">{p.name}</span>
                  </div>
                  <div className="font-black text-emerald-300">
                    {p.score.toLocaleString('vi-VN')} đ
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Action buttons */}
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <button
              onClick={() => handleReset(true)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black transition"
            >
              <RotateCcw className="w-5 h-5" />
              Chơi lại (Giữ người chơi)
            </button>
            <button
              onClick={() => handleReset(false)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-white/10 text-white font-bold transition"
            >
              Tạo phòng mới hoàn toàn
            </button>
          </div>
        </main>
      )}
    </div>
  );
};
