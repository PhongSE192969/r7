import express from 'express';
import http from 'http';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { Server } from 'socket.io';
import { createNetwork, findWifi } from './wifi.js';
import questionLabels from '../src/data/questionLabels.json' with { type: 'json' };
import { generateFiveBlindBoxes, applyBlindBoxEffect } from './blindBoxes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3001);
const QUESTION_LIMIT = questionLabels.length;

function shuffledQuestions() {
  const order = questionLabels.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

const wifi = findWifi();
const network = createNetwork(wifi, PORT);

const app = express();
app.use((req, res, next) => {
  if (!network.allows(req)) return res.sendStatus(403);
  next();
});
app.get('/host', (req, res, next) => {
  if (!network.isHost(req)) return res.redirect('/play');
  next();
});

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'mln131-penalty-backend',
    questionLimit: QUESTION_LIMIT,
    joinUrl: network.joinUrl,
    players: players.size,
    status: gameState.status,
    remainingSeconds: gameState.remainingSeconds,
  });
});

// Serve built frontend if dist/ exists (so running the backend alone also hosts the whole app!)
const distDir = path.resolve(__dirname, '..', 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
}

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: ['http://localhost:5173', 'http://127.0.0.1:5173'] },
  transports: ['polling', 'websocket'],
  pingInterval: 15000,
  pingTimeout: 45000,
});
// Engine.IO handles its own HTTP and WebSocket requests before Express.
io.engine.use((req, _res, next) => {
  // The initial polling socket may already be closed when Socket.IO connects.
  req.localHostAccess = network.isHost(req);
  next(network.allows(req) ? undefined : new Error('Outside the game network'));
});

// ========================
// IN-MEMORY GAME STATE
// ========================
const gameState = {
  status: 'lobby', // 'lobby' | 'playing' | 'paused' | 'finished'
  durationSeconds: 300, // default 5 minutes (0 = unlimited)
  remainingSeconds: 300,
  totalGoals: 0,
  totalShots: 0,
  events: [],
};

// playerId -> Player object
const players = new Map();
// socketId -> playerId
const socketToPlayer = new Map();
// playerId -> { boxes: [...], baseAward: number }
const pendingBlindBoxes = new Map();

let timerInterval = null;

function pushEvent({ playerName, avatar, message, type }) {
  const ev = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: Date.now(),
    playerName,
    avatar,
    message,
    type,
  };
  gameState.events.unshift(ev);
  if (gameState.events.length > 25) {
    gameState.events.length = 25;
  }
}

function getSortedPlayers() {
  return Array.from(players.values())
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (b.goals !== a.goals) return b.goals - a.goals;
      return a.name.localeCompare(b.name, 'vi');
    })
    .map((p) => ({
      id: p.id,
      name: p.name,
      avatar: p.avatar,
      jerseyColor: p.jerseyColor,
      score: p.score,
      goals: p.goals,
      shots: p.shots,
      questionIndex: p.order[p.shots] ?? null,
      pendingAward: pendingBlindBoxes.get(p.id)?.baseAward ?? 0,
      streak: p.streak,
      maxStreak: p.maxStreak,
      hasShield: p.hasShield,
      doubleShotsLeft: p.doubleShotsLeft,
      connected: p.connected,
      lastDelta: p.lastDelta,
      lastEvent: p.lastEvent,
    }));
}

function finishMatch() {
  gameState.status = 'finished';
  pendingBlindBoxes.clear();
  stopTimer();
}

function broadcastState() {
  if (gameState.status === 'playing') {
    const online = [...players.values()].filter(p => p.connected);
    // A correct final answer still earns a box before scores are final.
    if (online.length && online.every(p => p.shots >= QUESTION_LIMIT && !pendingBlindBoxes.has(p.id))) {
      finishMatch();
    }
  }
  io.emit('room:state', {
    status: gameState.status,
    durationSeconds: gameState.durationSeconds,
    remainingSeconds: gameState.remainingSeconds,
    totalGoals: gameState.totalGoals,
    totalShots: gameState.totalShots,
    players: getSortedPlayers(),
    events: gameState.events,
  });
}

function stopTimer() {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
}

function startTimer() {
  stopTimer();
  if (gameState.durationSeconds <= 0) return; // Unlimited mode

  timerInterval = setInterval(() => {
    if (gameState.status !== 'playing') return;
    gameState.remainingSeconds = Math.max(0, gameState.remainingSeconds - 1);
    if (gameState.remainingSeconds <= 0) {
      finishMatch();
    }
    broadcastState();
  }, 1000);
}

// ========================
// SOCKET.IO EVENTS
// ========================
io.on('connection', (socket) => {
  const isHost = socket.request.localHostAccess === true;
  if (isHost) socket.emit('host:info', { joinUrl: network.joinUrl });
  socket.use(([event], next) => {
    if (typeof event !== 'string' || (!isHost && event.startsWith('host:'))) return;
    next();
  });
  // Send immediate snapshot on connect
  socket.emit('room:state', {
    status: gameState.status,
    durationSeconds: gameState.durationSeconds,
    remainingSeconds: gameState.remainingSeconds,
    totalGoals: gameState.totalGoals,
    totalShots: gameState.totalShots,
    players: getSortedPlayers(),
    events: gameState.events,
  });

  // ---- HOST CONTROLS ----
  socket.on('host:setDuration', ({ durationSeconds }) => {
    const val = Number(durationSeconds);
    if (!Number.isFinite(val) || val < 0) return;
    gameState.durationSeconds = val;
    if (gameState.status === 'lobby') {
      gameState.remainingSeconds = val;
    }
    broadcastState();
  });

  socket.on('host:start', ({ durationSeconds } = {}) => {
    if (gameState.status !== 'lobby') return;
    if (typeof durationSeconds === 'number' && durationSeconds >= 0) {
      gameState.durationSeconds = durationSeconds;
    }
    gameState.status = 'playing';
    gameState.remainingSeconds = gameState.durationSeconds;
    gameState.totalGoals = 0;
    gameState.totalShots = 0;
    gameState.events = [];
    pendingBlindBoxes.clear();

    for (const p of players.values()) {
      p.order = shuffledQuestions();
      p.score = 0;
      p.goals = 0;
      p.shots = 0;
      p.streak = 0;
      p.maxStreak = 0;
      p.hasShield = false;
      p.doubleShotsLeft = 0;
      p.lastDelta = 0;
      p.lastEvent = '';
    }

    pushEvent({
      playerName: 'Trọng tài',
      avatar: '📣',
      message: 'Tiếng còi khai cuộc vang lên! Trận đấu Sút Phạt Đền bắt đầu!',
      type: 'goal',
    });

    startTimer();
    broadcastState();
  });

  socket.on('host:pause', () => {
    if (gameState.status === 'playing') {
      gameState.status = 'paused';
      broadcastState();
    } else if (gameState.status === 'paused') {
      gameState.status = 'playing';
      broadcastState();
    }
  });

  socket.on('host:finish', () => {
    finishMatch();
    broadcastState();
  });

  socket.on('host:resetLobby', ({ keepPlayers = true } = {}) => {
    stopTimer();
    gameState.status = 'lobby';
    gameState.remainingSeconds = gameState.durationSeconds;
    gameState.totalGoals = 0;
    gameState.totalShots = 0;
    gameState.events = [];
    pendingBlindBoxes.clear();

    if (keepPlayers) {
      for (const p of players.values()) {
        p.score = 0;
        p.goals = 0;
        p.shots = 0;
        p.streak = 0;
        p.maxStreak = 0;
        p.hasShield = false;
        p.doubleShotsLeft = 0;
        p.lastDelta = 0;
        p.lastEvent = '';
      }
    } else {
      players.clear();
      socketToPlayer.clear();
    }
    broadcastState();
  });

  socket.on('host:kickPlayer', ({ playerId }) => {
    if (!playerId) return;
    players.delete(playerId);
    pendingBlindBoxes.delete(playerId);
    broadcastState();
  });

  // ---- PLAYER EVENTS ----
  socket.on('player:join', ({ playerId, name, avatar, jerseyColor }, callback) => {
    const cleanName = String(name || '').trim().slice(0, 24);
    if (!cleanName) {
      callback?.({ ok: false, error: 'Vui lòng nhập tên của bạn!' });
      return;
    }

    const existingBySocket = socketToPlayer.get(socket.id);
    const id =
      playerId && typeof playerId === 'string'
        ? playerId
        : existingBySocket || `p_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

    let player = players.get(id);
    if (player) {
      player.name = cleanName;
      player.avatar = avatar || player.avatar;
      player.jerseyColor = jerseyColor || player.jerseyColor;
      player.connected = true;
      player.socketId = socket.id;
    } else {
      player = {
        id,
        socketId: socket.id,
        name: cleanName,
        avatar: avatar || '⚽',
        jerseyColor: jerseyColor || '#10b981',
        score: 0,
        order: shuffledQuestions(),
        goals: 0,
        shots: 0,
        streak: 0,
        maxStreak: 0,
        hasShield: false,
        doubleShotsLeft: 0,
        connected: true,
        lastDelta: 0,
        lastEvent: '',
      };
      players.set(id, player);
      pushEvent({
        playerName: cleanName,
        avatar: player.avatar,
        message: 'đã vào sân khởi động!',
        type: 'join',
      });
    }

    socketToPlayer.set(socket.id, id);
    callback?.({ ok: true, playerId: id, player });
    broadcastState();
  });

  // Player submits a penalty kick
  socket.on('player:answer', ({ questionIndex, correct }, callback) => {
    if (gameState.status !== 'playing') {
      callback?.({ ok: false, error: 'Trận đấu chưa bắt đầu hoặc đã kết thúc.' });
      return;
    }

    const id = socketToPlayer.get(socket.id);
    const player = id ? players.get(id) : null;
    if (!player || player.socketId !== socket.id) {
      callback?.({ ok: false, error: 'Không tìm thấy người chơi.' });
      return;
    }

    if (player.shots >= QUESTION_LIMIT) {
      callback?.({ ok: false, error: 'Bạn đã hoàn thành bộ câu hỏi.' });
      return;
    }
    if (pendingBlindBoxes.has(id) || questionIndex !== player.order[player.shots]) {
      callback?.({ ok: false, error: 'Lượt sút không hợp lệ.' });
      return;
    }
    player.shots += 1;
    gameState.totalShots += 1;

    if (correct) {
      player.goals += 1;
      player.streak += 1;
      if (player.streak > player.maxStreak) player.maxStreak = player.streak;
      gameState.totalGoals += 1;

      let baseAward = 100;
      let usedDoubleBuff = false;
      if (player.doubleShotsLeft > 0) {
        baseAward = 200;
        player.doubleShotsLeft -= 1;
        usedDoubleBuff = true;
      }

      player.score += baseAward;
      player.lastDelta = baseAward;
      player.lastEvent = `⚽ +${baseAward}đ`;

      // Prepare 5 hidden blind boxes on the server
      const boxes = generateFiveBlindBoxes();
      pendingBlindBoxes.set(player.id, { boxes, baseAward });

      callback?.({
        ok: true,
        correct: true,
        baseAward,
        usedDoubleBuff,
        newScore: player.score,
        streak: player.streak,
        blindBoxCount: 5,
      });
    } else {
      player.streak = 0;
      player.lastDelta = 0;
      player.lastEvent = '🧤 Thủ môn cản phá';
      pendingBlindBoxes.delete(player.id);

      callback?.({
        ok: true,
        correct: false,
        baseAward: 0,
        newScore: player.score,
        streak: 0,
      });
    }

    broadcastState();
  });

  // Player picks 1 of the 5 Blind Boxes (index 0..4)
  socket.on('player:pickBlindBox', ({ playerId, boxIndex }, callback) => {
    const id = socketToPlayer.get(socket.id);
    const player = id ? players.get(id) : null;
    const pending = id ? pendingBlindBoxes.get(id) : null;

    if (!player || player.socketId !== socket.id || !pending) {
      callback?.({ ok: false, error: 'Không có hộp bí ẩn nào đang chờ mở.' });
      return;
    }

    const idx = Number(boxIndex);
    if (!Number.isInteger(idx) || idx < 0 || idx >= pending.boxes.length) {
      callback?.({ ok: false, error: 'Ô chọn không hợp lệ.' });
      return;
    }

    const chosen = pending.boxes[idx];
    const allPlayers = Array.from(players.values());
    const outcome = applyBlindBoxEffect({
      box: chosen,
      player,
      baseAward: pending.baseAward,
      allPlayers,
    });

    pendingBlindBoxes.delete(id);

    // Push dramatic ticker event to Host screen
    pushEvent({
      playerName: player.name,
      avatar: player.avatar,
      message: outcome.summaryText,
      type: outcome.eventType,
    });

    const sanitizedAll = pending.boxes.map((b) => ({
      id: b.id,
      title: b.title,
      shortLabel: b.shortLabel,
      description: b.description,
      emoji: b.emoji,
      rarity: b.rarity,
    }));

    callback?.({
      ok: true,
      result: {
        chosenIndex: idx,
        chosen: sanitizedAll[idx],
        allBoxes: sanitizedAll,
        delta: outcome.delta,
        newScore: outcome.newScore,
        shieldBlocked: outcome.shieldBlocked,
        summaryText: outcome.summaryText,
        affectedTargetName: outcome.affectedTargetName,
      },
    });

    broadcastState();
  });

  socket.on('disconnect', () => {
    const id = socketToPlayer.get(socket.id);
    socketToPlayer.delete(socket.id);
    if (id && players.has(id)) {
      const p = players.get(id);
      if (p.socketId === socket.id) {
        p.connected = false;
        broadcastState();
      }
    }
  });
});

// SPA fallback when serving dist/ directly from Node
if (fs.existsSync(distDir)) {
  app.get('*', (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

server.on('error', (err) => {
  console.error(err.code === 'EADDRINUSE' ? `Cổng ${PORT} đang được sử dụng. Hãy kiểm tra cửa sổ game đang chạy.` : err);
  process.exitCode = 1;
  io.close();
});
server.listen(PORT, wifi ? '0.0.0.0' : '127.0.0.1', () => {
  console.log(`\n==================================================`);
  console.log(`⚽ MLN131 Penalty Backend đang chạy tại cổng ${PORT}`);
  console.log(`   Chủ phòng  http://127.0.0.1:${PORT}/host`);
  console.log(network.joinUrl ? `   Điện thoại  ${network.joinUrl}` : '   Chưa có Wi-Fi. Chỉ chơi được trên máy này.');
  process.send?.('ready');
  console.log(`==================================================\n`);
});
