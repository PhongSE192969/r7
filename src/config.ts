/**
 * CẤU HÌNH KẾT NỐI BACKEND <-> FRONTEND (HÀN CỨNG / TỰ ĐỘNG)
 *
 * 1. Nếu bạn deploy backend cố định (Render / Railway / VPS / Cloudflare Named Tunnel),
 *    chỉ cần điền URL vào DEFAULT_BACKEND_URL bên dưới (hàn chết URL!).
 * 2. Nếu bạn dùng file START_BACKEND.bat (chạy trên laptop + tunnel tự động),
 *    đường dẫn mở ra sẽ tự đính kèm `?server=https://...` và mã QR sẽ tự động truyền
 *    URL đó cho toàn bộ 30 người chơi — không cần sửa code hay deploy lại!
 * 3. Nếu mở trực tiếp từ server backend (cùng domain/port), để trống '' thì frontend tự nối về chính origin đó.
 */

export const DEFAULT_BACKEND_URL =
  (import.meta.env.VITE_BACKEND_URL as string | undefined)?.trim() || '';

export const DEFAULT_VERCEL_URL =
  (import.meta.env.VITE_VERCEL_URL as string | undefined)?.trim() ||
  'https://mln131-ruby.vercel.app';

const STORAGE_KEY = 'mln131_backend_url';

export function resolveBackendUrl(): string {
  if (typeof window === 'undefined') return DEFAULT_BACKEND_URL;

  const params = new URLSearchParams(window.location.search);
  const fromQuery = params.get('server')?.trim();
  if (fromQuery) {
    const clean = fromQuery.replace(/\/+$/, '');
    try {
      sessionStorage.setItem(STORAGE_KEY, clean);
    } catch {
      // ignore storage errors
    }
    return clean;
  }

  try {
    const fromSession = sessionStorage.getItem(STORAGE_KEY)?.trim();
    if (fromSession) return fromSession;
  } catch {
    // ignore
  }

  if (DEFAULT_BACKEND_URL) {
    return DEFAULT_BACKEND_URL.replace(/\/+$/, '');
  }

  // Dev mode (Vite on :5173 -> local backend on :3001)
  if (window.location.port === '5173') {
    return `${window.location.protocol}//${window.location.hostname}:3001`;
  }

  // Same-origin fallback (when backend serves built dist/ directly)
  return window.location.origin;
}

export function setCustomBackendUrl(url: string) {
  const clean = url.trim().replace(/\/+$/, '');
  try {
    if (clean) {
      sessionStorage.setItem(STORAGE_KEY, clean);
    } else {
      sessionStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // ignore
  }
}

export function buildPlayerJoinUrl(backendUrl: string): string {
  if (typeof window === 'undefined') return '';
  const origin = DEFAULT_VERCEL_URL
    ? DEFAULT_VERCEL_URL.replace(/\/+$/, '')
    : window.location.origin;

  const playUrl = new URL(`${origin}/play`);
  // Pass ?server= if backend is on a different origin than frontend (e.g. Vercel + tunnel)
  if (backendUrl && backendUrl !== origin) {
    playUrl.searchParams.set('server', backendUrl);
  }
  return playUrl.toString();
}
