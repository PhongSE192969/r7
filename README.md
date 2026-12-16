# Family Quest MLN131

Máy tính chạy cả giao diện, máy chủ Socket.IO và bảng xếp hạng. Điện thoại tham gia qua Wi-Fi nội bộ. Game không cần Render, Vercel hay đường hầm công khai.

## Nhạc nền

`src/components/BackgroundMusic.tsx` được gắn một lần trong `src/App.tsx` cho trang người chơi và chủ phòng. Nhạc tự phát và lặp liên tục qua phòng chờ, các câu hỏi, hộp bí ẩn và kết quả. Game không có nút tắt nhạc. Nếu trình duyệt chặn tự phát, nhạc sẽ phát khi người dùng chạm trang hoặc nhấn phím. Chuyển tab sẽ tạm dừng và quay lại sẽ phát tiếp. Đóng trang sẽ dừng phát.

Để thay bài, đổi tệp `public/audio/background.mp3`, chạy `npm run build` và tải lại trang. Trang hướng dẫn Wi-Fi trên Vercel không phát nhạc.

## Chơi cùng Wi-Fi trên Windows

1. Kết nối máy tính và điện thoại với cùng một mạng Wi-Fi. Máy tính cần Node.js 22 và Internet để cài thư viện lần đầu.
2. Nhấp đúp **START_BACKEND.bat**. Giữ cửa sổ máy chủ mở trong khi chơi.
3. Trên máy tính, mở [Chủ phòng và bảng xếp hạng](http://127.0.0.1:3001/host). Mã QR chứa địa chỉ Wi-Fi của máy và đường dẫn `/play`.
4. Người chơi quét mã, nhập tên, chọn biểu tượng và bấm **Vào sân ngay**. Để thử trên máy tính, bấm **Mở tab người chơi**.
5. Chủ phòng bấm **Bắt đầu trận đấu**. Mặc định mỗi người trả lời 20 câu khác nhau, từ **Câu I** đến **Câu XX**, theo thứ tự ngẫu nhiên. Trả lời đúng để ghi bàn và mở một trong năm hộp bí ẩn. Khi mọi người đang kết nối làm xong và mở hết hộp cuối, trận đấu tự kết thúc. Đồng hồ mặc định là 5 phút. Chủ phòng có thể chọn 3 phút, 7 phút hoặc không giới hạn thời gian để mọi người làm đủ 20 câu.
6. Nhấn **Ctrl+C** trong cửa sổ chạy game để tắt máy chủ. Kết quả chỉ lưu trong RAM cho đến khi đặt lại phòng hoặc tắt máy chủ.

Chỉ địa chỉ loopback trên máy chủ mới có quyền điều khiển trận đấu. Khi mở trang chủ phòng từ địa chỉ Wi-Fi, trình duyệt sẽ chuyển sang trang người chơi.

## Mở từ Vercel

Trang Vercel là lối vào phòng Wi-Fi. Trên laptop đã chạy game, bấm **Mở phòng trên máy này**. Điện thoại cùng Wi-Fi có thể quét mã QR trên màn hình chủ phòng hoặc nhập địa chỉ IP dưới mã vào ô **Người chơi** trên trang Vercel. Trình duyệt chuyển sang địa chỉ nội bộ của laptop để chơi. Tên, điểm và trạng thái trận đấu được xử lý trên laptop.

## Nếu điện thoại không vào được

- Dùng Wi-Fi thường. Mạng khách có thể chặn kết nối giữa các thiết bị. Không dùng 4G/5G để mở liên kết nội bộ.
- Kiểm tra địa chỉ dưới mã QR. Nếu đổi Wi-Fi hoặc máy tính nhận địa chỉ IP mới, dừng rồi mở lại game để lấy mã mới.
- Nếu máy tính chưa có địa chỉ Wi-Fi phù hợp, game vẫn chạy cục bộ. Trang chủ phòng sẽ ẩn QR.
- Nếu Windows chặn kết nối, kiểm tra quyền truy cập mạng riêng của Node.js cho cổng TCP 3001.

## Phát triển

- Cài thư viện bằng `npm ci`.
- Dùng `npm run build` sau khi sửa giao diện, sau đó chạy `npm run server` để phục vụ bản build trên cổng 3001.
- Dùng `npm run dev:all` để chạy Vite trên [máy tính](http://127.0.0.1:5173/) cùng backend cổng 3001. Điện thoại dùng bản build ở cổng 3001.
- Kiểm tra máy chủ tại [API trạng thái](http://127.0.0.1:3001/api/health).
