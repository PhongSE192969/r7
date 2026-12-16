import { fork, spawn } from 'node:child_process';

const port = Number(process.env.PORT || 3001);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Cổng không hợp lệ');
const local = `http://127.0.0.1:${port}`;

function openHost() {
  console.log(`Mở trang chủ phòng tại ${local}/host`);
  if (!process.argv.includes('--no-open')) {
    spawn('explorer.exe', [local + '/host'], { stdio: 'ignore', windowsHide: true })
      .on('error', () => console.log('Hãy mở liên kết trên trong trình duyệt.'))
      .unref();
  }
}

const existing = await fetch(local + '/api/health', { signal: AbortSignal.timeout(2000) })
  .then(res => res.json()).catch(() => null);
if (existing?.service === 'mln131-penalty-backend' && 'joinUrl' in existing) {
  console.log('Máy chủ đã chạy. Giữ nguyên phòng hiện tại.');
  openHost();
} else {
  const backend = fork(new URL('../server/index.js', import.meta.url), [], { windowsHide: true });
  backend.once('message', message => {
    if (message === 'ready') {
      console.log('Giữ cửa sổ này mở trong khi chơi. Nhấn Ctrl+C để dừng.');
      openHost();
    }
  });
  backend.once('exit', code => { process.exitCode = code ?? 1; });
  process.on('SIGINT', () => backend.kill());
}
