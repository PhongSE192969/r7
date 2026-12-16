import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';
import localtunnel from 'localtunnel';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const PORT = Number(process.env.PORT || 3001);
const VERCEL_URL = (process.env.VERCEL_URL || '').trim().replace(/\/+$/, '');

function openBrowser(targetUrl) {
  spawn('cmd', ['/c', 'start', '', targetUrl], {
    stdio: 'ignore',
    detached: true,
  }).unref();
}

async function main() {
  console.log('==========================================================');
  console.log('   ⚽ MLN131 FAMILY QUEST — 1-CLICK BACKEND LAUNCHER');
  console.log('==========================================================\n');

  // 1. Start Express + Socket.IO server
  const backend = spawn(process.execPath, [path.join(ROOT, 'server', 'index.js')], {
    cwd: ROOT,
    env: { ...process.env, PORT: String(PORT) },
    stdio: 'inherit',
  });

  backend.on('exit', (code) => {
    console.log(`\n❌ Backend đã dừng (code ${code}).`);
    process.exit(code || 0);
  });

  // Give Express 800ms to bind port 3001
  await new Promise((r) => setTimeout(r, 800));

  // 2. Open Localtunnel HTTPS (port 443 — works on VN/campus .edu.vn Wi-Fi & 4G!)
  try {
    console.log('🌐 Đang mở đường hầm HTTPS công khai (localtunnel — hỗ trợ 4G & Wi-Fi trường)...');
    const tunnel = await localtunnel({ port: PORT, local_host: '127.0.0.1' });
    const publicBackendUrl = tunnel.url.replace(/\/+$/, '');

    // Keep tunnel alive with lightweight periodic health ping every 20s
    const keepAlive = setInterval(() => {
      fetch(`${publicBackendUrl}/api/health`, {
        headers: { 'bypass-tunnel-reminder': 'true' },
        signal: AbortSignal.timeout(5000),
      }).catch(() => {});
    }, 20000);

    // Verify /api/health through the public tunnel
    let ok = false;
    try {
      const res = await fetch(`${publicBackendUrl}/api/health`, {
        headers: { 'bypass-tunnel-reminder': 'true' },
        signal: AbortSignal.timeout(5000),
      });
      ok = res.ok;
    } catch {
      ok = false;
    }

    const targetUrl = VERCEL_URL
      ? `${VERCEL_URL}/?server=${encodeURIComponent(publicBackendUrl)}`
      : publicBackendUrl;

    console.log('\n==========================================================');
    console.log(
      ok
        ? '🚀 BACKEND ĐÃ SẴN SÀNG 100%! GIỮ CỬA SỔ NÀY MỞ TRONG KHI CHƠI'
        : '🚀 ĐÃ MỞ TUNNEL! GIỮ CỬA SỔ NÀY MỞ TRONG KHI CHƠI'
    );
    console.log('----------------------------------------------------------');
    console.log(`📡 Backend HTTPS URL : ${publicBackendUrl}`);
    console.log(`🖥️  Link trình chiếu  : ${targetUrl}`);
    console.log('==========================================================\n');
    console.log('👉 Đang tự động mở trình duyệt... (Quét QR là cả lớp vào chơi ngay!)\n');

    openBrowser(targetUrl);

    tunnel.on('close', () => {
      console.log('⚠️ Đường hầm HTTPS đã đóng.');
    });
    tunnel.on('error', (err) => {
      console.error('⚠️ Lỗi tunnel:', err.message);
    });

    process.on('SIGINT', () => {
      clearInterval(keepAlive);
      tunnel.close();
      backend.kill();
      process.exit(0);
    });
  } catch (err) {
    console.error('❌ Không thể mở đường hầm HTTPS:', err.message);
    console.log(`👉 Backend vẫn đang chạy nội bộ tại: http://localhost:${PORT}`);
  }
}

main();
