# Thủ môn MLN131

Game tải `public/models/keeper.glb` gồm một mesh có trọng số, 19.176 tam giác, một vật liệu với atlas 1024 × 1024, 24 xương và 14 clip. Tệp 1.606.344 byte đã chứa texture. Trình duyệt không cần ảnh gốc, Python hay Blender.

## Thử trên máy

Từ thư mục gốc, cài thư viện bằng `npm ci` nếu chưa có, rồi chạy `npm run build` và `START_BACKEND.bat`. Nếu máy chủ đã chạy và chỉ vừa cập nhật giao diện, tải lại trang. Khi sửa máy chủ, khởi động lại lúc phòng trống.

Mở [chủ phòng](http://127.0.0.1:3001/host) và [người chơi](http://127.0.0.1:3001/play) hoặc quét QR qua Wi-Fi. Link sân tập cũ của Vite chuyển về bản chơi đầy đủ. Nhập tên, vào sân và bắt đầu trận từ trang chủ phòng. Bấm ô A/B/C hoặc thẻ đáp án tương ứng. Đúng thì chọn một trong năm Hộp Bí Ẩn, sai thì xem giải thích. Sau câu XX, mở xong hộp hoặc xem lời giải rồi xem kết quả. Mặc định 5 phút, có thể chọn không giới hạn.

## Chỉnh hình và chuyển động

Chạy các lệnh sau trong PowerShell tại thư mục gốc khi cần dựng lại. Lệnh build.py ghi lại GLB, nên lưu riêng bản đã sửa tay trước khi chạy.

```powershell
python -m pip install --target .keeper-tools numpy pillow
python tools/keeper/build.py "$HOME\Downloads\Bảng tham chiếu thủ môn 3D.png"
node --experimental-strip-types tools/keeper/check.mjs
node --test server/*.test.js
npm run build
```

- Trong `build.py`, chỉnh tiết diện đầu, các điểm nổi trên mặt, tóc, thân, tay chân và phụ kiện. Ảnh đầu vào có bốn góc nhìn theo bố cục gốc, quy về 1254 × 1254. Khi đổi ảnh cần hiệu chỉnh tọa độ lấy mẫu UV. Atlas được tạo từ ảnh và màu vật liệu. Độ chi tiết mặt phụ thuộc vào số điểm ảnh gốc. Mắt và môi dùng chi tiết màu trên bề mặt, không có rig biểu cảm riêng.
- Trong `motion.py`, chỉnh điểm xoay khớp và các mốc tư thế. X hướng sang phải màn hình, Y hướng xuống trong hệ tọa độ ảnh và Z hướng về người sút. Tên xương trái/phải theo cơ thể thủ môn. Tên clip trái/phải theo người chơi. `glb.py` chuyển hệ tọa độ, tính skin, hiệu chỉnh mặt sân và đóng gói.
- Bộ clip gồm `Goalkeeper_Idle`, `Save_Left`, `Save_Right`, `Save_High_Left`, `Save_High_Right`, `Save_Low_Left`, `Save_Low_Right`, `Save_Center`, `Catch_Ball`, `Failed_Save`, `Failed_Save_Left`, `Recovery`, `Recovery_Left` và `Recovery_Center`. Giữ tên clip và hai điểm `LeftGrip`, `RightGrip` khi xuất lại từ Blender.
- Trong `src/keeper/sequence.ts`, chỉnh tọa độ đích và thời gian. Ba ô hiện dùng trái, giữa và phải. Các clip cao, thấp được dùng khi có bốn hoặc năm ô. Khi thay vị trí ô cản bóng phải cập nhật cả tư thế chạm trong `motion.py`. Hàm clipTime đồng bộ mốc chạm găng 460 ms hoặc vào lưới 535 ms của animation với nhịp 280 ms trong game. Hộp mở sau hiệu ứng bàn thắng 900 ms.
- `src/keeper/rig.ts` cập nhật quỹ đạo và trọng số clip theo một đồng hồ. `scene.ts` điều khiển WebGL, ánh sáng, bóng đổ và bộ nhớ đệm. `src/components/PenaltyPitch.tsx` nhận đáp án và trạng thái từ `PlayerPage.tsx`. Khi không thể tải GLB hoặc mất WebGL, sân vẫn nhận cú sút và hiện kết quả ở chế độ nhẹ.

Để xuất bản Blender có thể chỉnh sửa và ảnh xem trước vào thư mục cục bộ `.keeper-check`, chạy lệnh sau. Có thể mở trực tiếp GLB qua File → Import → glTF 2.0 trong Blender. Chọn armature rồi đổi clip trong Dope Sheet → Action Editor.

```powershell
& 'C:/Program Files/Blender Foundation/Blender 5.1/blender.exe' -b --factory-startup -t 5 --python-exit-code 1 --python tools/keeper/preview.py -- --editable
```

## Kiểm thử và giới hạn

- Blender đã nhập GLB và render chính diện, hai bên, sau lưng và cận mặt. Đã thử hiển thị WebGL ở khung sân rộng 888 và 360 px trước khi đưa các ô chữ nhật gốc trở lại.
- `check.mjs` dùng Node 22 có hỗ trợ strip-types và Three.js để kiểm tra dữ liệu GLB, các clip, 14 đường bóng đúng/sai, khoảng cách đến găng, chuyển trạng thái và 100 lượt liên tiếp. Mẫu thấp nhất trong kiểm tra chuyển động lọt dưới cỏ khoảng 0,78 mm. Sau khi dọn mixer còn 0 action. Node bỏ qua tải ảnh lên GPU.
- Ba kiểm thử máy chủ đã qua, gồm 20 câu mỗi người, phần thưởng cuối trận và chơi lại. TypeScript và Vite build thành công. Dự án chưa có script lint. Vite cảnh báo gói 3D tải riêng lớn hơn 500 kB trước gzip.
- Chưa đo FPS và bộ nhớ GPU dài hạn trên điện thoại thật. Khung 360 px kiểm tra bố cục, không mô phỏng sức mạnh thiết bị. Chuyển động dùng keyframe và điểm tiếp xúc tay đã xác định, không dùng mô phỏng va chạm vật lý toàn thân.
