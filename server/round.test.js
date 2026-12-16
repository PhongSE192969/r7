import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fork } from 'node:child_process';
import { once } from 'node:events';
import { io } from 'socket.io-client';
import labels from '../src/data/questionLabels.json' with { type: 'json' };

test('20 distinct turns per player, final reward, result and replay', { timeout: 30000 }, async t => {
  const port = 32000 + Math.floor(Math.random() * 10000);
  const server = fork(new URL('./index.js', import.meta.url), [], {
    env: { ...process.env, PORT: String(port) },
    windowsHide: true,
  });
  t.after(() => server.kill());
  const wait = (source, event) => once(source, event, { signal: AbortSignal.timeout(5000) });
  await wait(server, 'message');

  async function connect() {
    const client = io(`http://127.0.0.1:${port}`, { transports: ['websocket'], reconnection: false });
    t.after(() => client.close());
    await wait(client, 'room:state');
    return client;
  }

  const host = await connect();
  let room;
  async function action(client, event, data) {
    const update = wait(host, 'room:state');
    let reply;
    if (client === host) client.emit(event, data);
    else {
      reply = await client.timeout(3000).emitWithAck(event, data);
      assert.equal(reply.ok, true);
    }
    [room] = await update;
    return reply;
  }
  const player = id => room.players.find(p => p.id === id);
  async function join(id) {
    const client = await connect();
    await action(client, 'player:join', { playerId: id, name: id });
    return client;
  }
  const first = await join('A');
  let second = await join('B');
  assert.equal(room.durationSeconds, 300);
  await action(host, 'host:start', { durationSeconds: 0 });
  assert.equal(labels.length, 20);
  for (const [id, client] of [['A', first], ['B', second]]) {
    const seen = new Set();
    for (let i = 0; i < 20; i++) {
      const { shots, questionIndex } = player(id);
      assert.equal(shots, i);
      assert.ok(labels[questionIndex]);
      seen.add(questionIndex);
      await action(client, 'player:answer', { questionIndex, correct: id === 'B' && i === 19 });
    }
    assert.equal(seen.size, 20);
    assert.equal(player(id).questionIndex, null);
    assert.equal(room.status, 'playing');
    const extra = await client.timeout(3000).emitWithAck('player:answer', { questionIndex: 0, correct: true });
    assert.equal(extra.ok, false);
  }

  // The final reward must count before the standings are announced.
  assert.equal(player('B').pendingAward, 100);
  const finalBox = await action(second, 'player:pickBlindBox', { boxIndex: 0 });
  assert.equal(finalBox.result.allBoxes.length, 5);
  assert.equal(finalBox.result.newScore, player('B').score);
  assert.equal(room.status, 'finished');
  assert.equal(room.totalShots, 40);
  assert.equal(room.totalGoals, 1);
  assert.equal(player('B').pendingAward, 0);

  await action(host, 'host:resetLobby', { keepPlayers: true });
  await action(host, 'host:start', { durationSeconds: 180 });
  assert.ok(room.players.every(p => p.shots === 0));
  const goal = await action(second, 'player:answer', { questionIndex: player('B').questionIndex, correct: true });
  assert.equal(goal.blindBoxCount, 5);
  assert.equal(player('B').score, 100);
  const next = player('B').questionIndex;
  const skip = await second.timeout(3000).emitWithAck('player:answer', { questionIndex: next, correct: true });
  assert.equal(skip.ok, false);
  const disconnected = wait(host, 'room:state');
  second.close();
  await disconnected;
  second = await join('B');
  assert.equal(player('B').questionIndex, next);
  assert.equal(player('B').pendingAward, 100);
  const box = await action(second, 'player:pickBlindBox', { boxIndex: 1 });
  assert.equal(box.result.allBoxes.length, 5);
  assert.equal(box.result.chosen.id, box.result.allBoxes[1].id);
  assert.equal(box.result.newScore, player('B').score);
  const repeat = await second.timeout(3000).emitWithAck('player:pickBlindBox', { boxIndex: 2 });
  assert.equal(repeat.ok, false);
  assert.equal(player('B').shots, 1);
  await action(host, 'host:finish');
  assert.equal(room.status, 'finished');
});
