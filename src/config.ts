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

export const PUBLIC_FRONTEND_URL = 'https://mln131-ruby.vercel.app';

const STORAGE_KEY = 'mln131_backend_url';

function normalizeOrigin(url: string): string {
  const trimmed = url.trim().replace(/\/+$/, '');
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function resolveBackendUrl(): string {
  if (typeof window === 'undefined') return DEFAULT_BACKEND_URL;

  const params = new URLSearchParams(window.location.search);
  const fromQuery = params.get('server')?.trim();
  if (fromQuery) {
    const clean = normalizeOrigin(fromQuery);
    try {
      sessionStorage.setItem(STORAGE_KEY, clean);
    } catch {
      // ignore storage errors
    }
    return clean;
  }

  try {
    const fromSession = sessionStorage.getItem(STORAGE_KEY)?.trim();
    if (fromSession) return normalizeOrigin(fromSession);
  } catch {
    // ignore
  }

  if (DEFAULT_BACKEND_URL) {
    return normalizeOrigin(DEFAULT_BACKEND_URL);
  }

  // Dev mode (Vite on :5173 -> local backend on :3001)
  if (window.location.port === '5173') {
    return `${window.location.protocol}//${window.location.hostname}:3001`;
  }

  // Same-origin fallback (when backend serves built dist/ directly)
  return window.location.origin;
}

export function setCustomBackendUrl(url: string) {
  const clean = normalizeOrigin(url);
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
  const origin = normalizeOrigin(PUBLIC_FRONTEND_URL || window.location.origin);
  try {
    const playUrl = new URL(`${origin}/play`);
    const cleanBackend = normalizeOrigin(backendUrl);
    if (cleanBackend && cleanBackend !== origin) {
      playUrl.searchParams.set('server', cleanBackend);
    }
    return playUrl.toString();
  } catch {
    return `${origin}/play`;
  }
}
