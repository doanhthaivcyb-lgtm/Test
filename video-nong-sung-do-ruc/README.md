# Nòng súng đỏ rực — video hoạt hình dựng hoàn toàn bằng code

Toàn bộ hình ảnh trong video được vẽ/dựng bằng code, không dùng AI tạo video, không dùng Remotion.

## Cấu trúc

- `v7-test/` — bản thử mới nhất: hook 10 giây sửa màu + cử động nhân vật (chờ duyệt chất hình trước khi dựng full). Đây là **bản chuẩn đồng bộ với gói local** `nong-sung-local`: `scene.html`, `render.mjs`, `package.json` và `lib/` giống hệt nhau ở hai nơi; sửa một nơi thì chép nguyên file sang nơi còn lại.
- `v6/` — bản full 56,4 giây làm lại tư duy máy quay (Thái chê màu và cử động nhân vật, không duyệt). Bản lưu lịch sử, không đồng bộ nữa.

Thư mục `v7-test/` gồm:

- `scene.html` — toàn bộ cảnh: three.js dựng bối cảnh/vật thể 3D (chiến hào bao cát, súng máy, dây đạn, nhiệt kế, lò nướng...), nhân vật vẽ bằng Canvas 2D đưa vào scene thành billboard ăn cùng đèn hoàng hôn/đèn lồng, phụ đề karaoke, nhãn đạo cụ. Hàm `window.renderFrame(t)` vẽ khung hình tại thời gian `t` (xác định, không phụ thuộc đồng hồ thật).
- `render.mjs` — Puppeteer + Chrome headless mở `scene.html`, gọi `renderFrame(t)` cho từng khung 30fps và chụp PNG. Tự tìm Chrome ở đường dẫn Windows thông thường hoặc biến môi trường `CHROME_PATH`.
- `lib/` — Three.js 0.188.0 đóng gói sẵn (`three.module.js` + `three.core.js`), `scene.html` import từ `./lib/` nên không cần CDN và không cần cài `three`.
- `package.json` — chỉ cần `puppeteer-core` cho bước xuất ảnh.

Code trong `scene.html` có chú thích tiếng Việt đánh số 01–16 theo từng phần (ánh sáng, texture, bối cảnh, súng máy gồm receiver/shroud/barrel/tripod/belt, đạo cụ, lò nướng, nhiệt kế, hạt, nhân vật, kịch bản, renderFrame). Tìm theo số mục hoặc từ khóa tiếng Anh trong ngoặc là tới đúng đoạn.

Sau khi có khung PNG, ffmpeg ghép thành MP4 và trộn giọng đọc TTS + SFX thu thật + nhạc (duck dưới giọng).

## Chạy thử

Xem cảnh: chạy máy chủ local trong `v7-test/` rồi mở `scene.html`, nhấn F12 vào Console và gọi `renderFrame(0.8)` / `renderFrame(12.1)`.

Xuất khung cần Node.js, Chrome và ffmpeg:

```bash
npm install
node render.mjs test 0.8,12.1   # chụp ảnh kiểm tra vào checks/
node render.mjs                 # chụp khung PNG vào frames/
ffmpeg -framerate 30 -i frames/%04d.png -i audio.wav -c:v libx264 -pix_fmt yuv420p -c:a aac out.mp4
```

## Quy tắc dựng (rút từ video mẫu)

- Máy quay nghệ thuật phục vụ hành động: ngang tầm mắt/hơi thấp, quay 3/4, chủ thể lệch tâm, ba lớp tiền–trung–hậu cảnh, đường dẫn hướng, khoảng trời âm; cấm chính diện đối xứng.
- Mỗi cảnh một chi tiết chính to/nét/sáng nhất, hậu cảnh nhường chủ thể.
- Nhân vật, vật thể, bối cảnh cùng một thế giới ánh sáng; hành động chính của câu thoại phải nhìn thấy trong khung.
- Mọi chuyển cảnh có SFX thu thật luân phiên không lặp tiếng liền trước, mở đầu whoosh, cắt nhạc trước cú nổ.
- Chốt keyframe chuẩn so cạnh video mẫu, duyệt chất hình rồi mới dựng full.
