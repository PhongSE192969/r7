# ⚽ MLN131 — Chương 7: Vấn Đề Gia Đình & Penalty Quest

Ứng dụng **Thuyết trình tương tác + Minigame Sút Phạt Đền & 5 Hộp Bí Ẩn (18 chức năng)** dành cho ~30+ sinh viên chơi cùng lúc trên điện thoại & laptop.

## ✨ Tính năng nổi bật
- **Slide thuyết trình Chương 7 MLN131** (12 slide đầy đủ Mục I, II, III.1–III.4, Tổng kết, phím `←/→/Space/F`).
- **Màn hình Host (`/host`)**:
  - Mã **QR Code** siêu lớn để cả lớp quét vào phòng chờ.
  - Chọn thời lượng (3 phút / 5 phút / 7 phút / Tự do) và bấm **Bắt đầu trận đấu**.
  - **Bảng xếp hạng leo Top thời gian thực** + **Live Ticker** diễn biến Hộp Bí Ẩn + Bục vinh danh Top 3.
- **Màn hình Người chơi (`/play`)** — Responsive tối ưu cho cả điện thoại & laptop:
  - Giao diện **Sút Phạt Đền** với sân vận động, thủ môn, hiệu ứng sút thủng lưới (khi đúng) / thủ môn cản phá (khi sai).
  - Bộ **14 câu hỏi MLN131** (Mục III.1–III.4) random xoay vòng liên tục không trùng liên tiếp.
  - Trả lời đúng → mở **1 trong 5 Blind Box** gồm **18 hiệu ứng** (x2, x3, x5 câu này, +50/+150/+250/+400, Tổng x1.25/x1.5, Khiên bảo vệ VAR, Giày Vàng 2 câu x2, Cướp 15% Top 1, Đổi điểm ngẫu nhiên, Thẻ Đỏ -50% tổng, Còn 0.75 tổng, -100, -200, Hộp rỗng).

---

## 🚀 Cách chạy cực nhanh (2 chế độ)

### Cách 1: Bấm 1 file `START_BACKEND.bat` trên laptop (Khuyên dùng khi thuyết trình!)
1. (Tùy chọn) Mở file `START_BACKEND.bat` bằng Notepad và điền link Vercel của bạn vào dòng:
   ```bat
   set VERCEL_URL=https://ten-app-cua-ban.vercel.app
   ```
   *(Nếu để trống, backend vẫn tự phục vụ luôn cả Frontend trên link HTTPS công khai!)*
2. Nhấp đúp **`START_BACKEND.bat`**.
3. Script tự động:
   - Chạy Backend nhẹ (`Express + Socket.IO`, chịu tải 30–100+ người chơi dễ dàng).
   - Tự mở đường hầm **HTTPS miễn phí** (`trycloudflare.com`) để kết nối mượt với Vercel mà không bị lỗi Mixed Content.
   - Tự mở trình duyệt với link đã gắn sẵn `?server=...` — **mã QR trên màn hình Host sẽ tự động nối 30 điện thoại về đúng Backend**!

### Cách 2: Hàn chết URL Backend cố định lên Render.com + Vercel (Không cần mở `.bat`)
1. Deploy repo này lên **Vercel** (Frontend tự build bằng Vite).
2. Deploy repo này lên **Render.com** (đã có sẵn file `render.yaml`, hoàn toàn miễn phí) → lấy URL ví dụ `https://mln131-penalty-backend.onrender.com`.
3. Hàn chết URL bằng 1 trong 2 cách:
   - Trên Vercel → **Settings → Environment Variables** → thêm `VITE_BACKEND_URL=https://mln131-penalty-backend.onrender.com` rồi Redeploy.
   - Hoặc sửa trực tiếp `DEFAULT_BACKEND_URL` trong `src/config.ts`.

---

## 🛠️ Chạy lập trình nội bộ (Local Dev)
```bash
npm install
npm run dev:all
```
- Slide thuyết trình: `http://localhost:5173/`
- Host & QR Code: `http://localhost:5173/host`
- Người chơi: `http://localhost:5173/play`
