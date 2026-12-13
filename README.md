# ĐẤU TRƯỜNG THẦN BINH (Blade & Spell .io)

Game 2D Action MOBA .io multiplayer theo GDD: 50 tướng, 5 loại vũ khí, hệ Z‑X‑C có phản ứng nguyên tố + chuỗi cộng hưởng, 68 kỹ năng, 2 chế độ (Sinh tồn 30 người, Solo 1v1 BO3), 4 vòng quay Gacha có bảo hiểm 60 lượt.

## Kiến trúc
- `server/` Node.js + WebSocket (`ws`): mô phỏng chiến đấu 30 tick/giây phía server (chống gian lận chiến đấu), bot AI lấp chỗ trống.
- `public/` client HTML5 Canvas (PC + cảm ứng), `shared/data.js` dữ liệu tướng/kỹ năng dùng chung.
- Tiến trình (tướng, vũ khí, kỹ năng, skin, 💎, MMR) lưu trong `localStorage` của trình duyệt.

## Chạy thử
```
npm install
npm start        # http://localhost:3000
```

## Deploy lên Render
1. Đẩy thư mục này lên GitHub.
2. Render → **New → Blueprint** → chọn repo (đọc `render.yaml`), hoặc **New → Web Service**: Build `npm install`, Start `node server/index.js`, Health check `/healthz`.
3. Mở URL `https://<tên>.onrender.com`. WebSocket chạy cùng cổng nên không cần cấu hình thêm.
Gói free "ngủ" sau 15 phút rảnh (lần vào đầu mất ~50 giây).

## Điều khiển
WASD/mũi tên di chuyển · chuột trái/Space đánh thường · Z X C tung chiêu hướng theo chuột · 1/2/3 + Z/X/C chọn & gắn thẻ kỹ năng · Tab xem chỉ số. Mobile: cần điều khiển ảo + nút ĐÁNH + 3 nút chiêu (tự ngắm).

## Ghi chú / giới hạn
- Dữ liệu sở hữu & 💎 nằm ở client nên người dùng tự chỉnh được; chiến đấu thì do server quyết định. Muốn chống gian lận kinh tế: thêm tài khoản + Postgres.
- Chế độ 1v1: mọi chỉ số chuẩn hóa (cấp 8, bỏ hệ số hiếm/sao/chỉ số phụ vũ khí), chọn 3 chiêu từ bể chung 9.
