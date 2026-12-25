# Nòng súng đỏ rực — video hoạt hình dựng hoàn toàn bằng code

Toàn bộ hình ảnh trong video được vẽ/dựng bằng code, không dùng AI tạo video, không dùng Remotion.

## Cấu trúc

- `v7-test/` — bản thử mới nhất: hook 10 giây sửa màu + cử động nhân vật (chờ duyệt chất hình trước khi dựng full).
- `v6/` — bản full 56,4 giây làm lại tư duy máy quay (Thái chê màu và cử động nhân vật, không duyệt).

Mỗi thư mục gồm 2 file:

- `scene.html` — toàn bộ cảnh: three.js dựng bối cảnh/vật thể 3D (chiến hào bao cát, súng máy, dây đạn, nhiệt kế, lò nướng...), nhân vật vẽ bằng Canvas 2D đưa vào scene thành billboard ăn cùng đèn hoàng hôn/đèn lồng, phụ đề karaoke, nhãn đạo cụ. Hàm `window.renderFrame(t)` vẽ khung hình tại thời gian `t` (xác định, không phụ thuộc đồng hồ thật).
- `render.mjs` — Puppeteer + Chrome headless mở `scene.html`, gọi `renderFrame(t)` cho từng khung 30fps và chụp PNG.

Sau khi có khung PNG, ffmpeg ghép thành MP4 và trộn giọng đọc TTS + SFX thu thật + nhạc (duck dưới giọng).

## Chạy thử

Cần Node.js, `puppeteer-core`, `three` (đặt trong `node_modules/` cạnh `scene.html` vì importmap trỏ `./node_modules/three/...`), Chrome/Chromium headless và ffmpeg.

```bash
npm install puppeteer-core three
node render.mjs        # chụp khung PNG vào frames/
ffmpeg -framerate 30 -i frames/%04d.png -i audio.wav -c:v libx264 -pix_fmt yuv420p -c:a aac out.mp4
```

Lưu ý: `render.mjs` đang trỏ `executablePath` tới Chrome headless trên máy dựng video; khi chạy máy khác cần sửa đường dẫn này.

## Quy tắc dựng (rút từ video mẫu)

- Máy quay nghệ thuật phục vụ hành động: ngang tầm mắt/hơi thấp, quay 3/4, chủ thể lệch tâm, ba lớp tiền–trung–hậu cảnh, đường dẫn hướng, khoảng trời âm; cấm chính diện đối xứng.
- Mỗi cảnh một chi tiết chính to/nét/sáng nhất, hậu cảnh nhường chủ thể.
- Nhân vật, vật thể, bối cảnh cùng một thế giới ánh sáng; hành động chính của câu thoại phải nhìn thấy trong khung.
- Mọi chuyển cảnh có SFX thu thật luân phiên không lặp tiếng liền trước, mở đầu whoosh, cắt nhạc trước cú nổ.
- Chốt keyframe chuẩn so cạnh video mẫu, duyệt chất hình rồi mới dựng full.
