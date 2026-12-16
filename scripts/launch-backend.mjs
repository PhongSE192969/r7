import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import https from 'https';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const PORT = process.env.PORT || '3001';
const VERCEL_URL = (process.env.VERCEL_URL || '').trim().replace(/\/+$/, '');
const CLOUDFLARED_BIN = path.join(ROOT, 'cloudflared.exe');
const CLOUDFLARED_DOWNLOAD_URL =
  'https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe';

function downloadFile(url, dest) {
  return new Promise((resolve, reject) => {
    const request = https.get(url, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        downloadFile(res.headers.location, dest).then(resolve).catch(reject);
        return;
      }
      if (res.statusCode !== 200) {
        reject(new Error(`HTTP ${res.statusCode} khi tải cloudflared`));
        return;
      }
      const file = fs.createWriteStream(dest);
      res.pipe(file);
      file.on('finish', () => {
        file.close();
        resolve();
      });
    });
    request.on('error', reject);
  });
}

function openBrowser(targetUrl) {
  spawn('cmd', ['/c', 'start', '', targetUrl], {
    stdio: 'ignore',
    detached: true,
  }).unref();
}

async function ensureCloudflared() {
  if (fs.existsSync(CLOUDFLARED_BIN)) {
    return CLOUDFLARED_BIN;
  }
  console.log('⬇️  Lần đầu chạy: Đang tải Cloudflare Tunnel (miễn phí, không cần tài khoản)...');
  await downloadFile(CLOUDFLARED_DOWNLOAD_URL, CLOUDFLARED_BIN);
  console.log('✅ Đã tải xong cloudflared.exe!\n');
  return CLOUDFLARED_BIN;
}

async function waitForTunnelReady(publicUrl, maxAttempts = 20) {
  const healthUrl = `${publicUrl}/api/health`;
  for (let i = 1; i <= maxAttempts; i++) {
    try {
      const res = await fetch(healthUrl, { signal: AbortSignal.timeout(4000) });
      if (res.ok) return true;
    } catch {
      // Wait for Cloudflare DNS + edge routing to become ready
    }
    await new Promise((r) => setTimeout(r, 1500));
  }
  return false;
}

async function main() {
  console.log('==========================================================');
  console.log('   ⚽ MLN131 FAMILY QUEST — 1-CLICK BACKEND LAUNCHER');
  console.log('==========================================================\n');

  // 1. Start Express + Socket.IO server
  const backend = spawn(process.execPath, [path.join(ROOT, 'server', 'index.js')], {
    cwd: ROOT,
    env: { ...process.env, PORT },
    stdio: 'inherit',
  });

  backend.on('exit', (code) => {
    console.log(`\n❌ Backend đã dừng (code ${code}).`);
    process.exit(code || 0);
  });

  // 2. Start Cloudflare Quick Tunnel (IPv4 127.0.0.1 + HTTP/2 for VN/campus Wi-Fi compatibility)
  try {
    const bin = await ensureCloudflared();
    console.log('🌐 Đang mở đường hầm HTTPS công khai (cho 30+ điện thoại & Vercel)...');

    const tunnel = spawn(
      bin,
      ['tunnel', '--protocol', 'http2', '--url', `http://127.0.0.1:${PORT}`],
      {
        cwd: ROOT,
        stdio: ['ignore', 'pipe', 'pipe'],
      }
    );

    let opened = false;
    const handleOutput = async (chunk) => {
      const text = chunk.toString();
      const match = text.match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com/i);
      if (match && !opened) {
        opened = true;
        const publicBackendUrl = match[0];
        const targetUrl = VERCEL_URL
          ? `${VERCEL_URL}/?server=${encodeURIComponent(publicBackendUrl)}`
          : publicBackendUrl;

        console.log(`\n⏳ Đã lấy được link tunnel: ${publicBackendUrl}`);
        console.log('⏳ Đang chờ Cloudflare kích hoạt DNS (vài giây)...');

        const ready = await waitForTunnelReady(publicBackendUrl);

        console.log('\n==========================================================');
        console.log(
          ready
            ? '🚀 BACKEND ĐÃ SẴN SÀNG 100%! GIỮ CỬA SỔ NÀY MỞ TRONG KHI CHƠI'
            : '⚠️ Tunnel đang khởi động chậm — nếu web chưa nối hãy F5 sau 5 giây!'
        );
        console.log('----------------------------------------------------------');
        console.log(`📡 Backend HTTPS URL : ${publicBackendUrl}`);
        console.log(`🖥️  Link trình chiếu  : ${targetUrl}`);
        console.log('==========================================================\n');
        console.log('👉 Đang tự động mở trình duyệt... (Quét QR là cả lớp vào chơi ngay!)\n');

        openBrowser(targetUrl);
      }
    };

    tunnel.stdout.on('data', handleOutput);
    tunnel.stderr.on('data', handleOutput);

    process.on('SIGINT', () => {
      tunnel.kill();
      backend.kill();
      process.exit(0);
    });
  } catch (err) {
    console.error('⚠️ Không thể mở Cloudflare Tunnel tự động:', err.message);
    console.log(`👉 Backend vẫn đang chạy nội bộ tại: http://localhost:${PORT}`);
  }
}

main();
