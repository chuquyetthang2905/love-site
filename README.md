# 💖 Góc Nhỏ Dành Riêng Cho Em (`love-site`)

Website tương tác dễ thương dành tặng người yêu, được đóng gói sẵn Docker để cắm trực tiếp vào hệ thống **Gateway Nginx** trên EC2 của bạn.

## ✨ Tính năng nổi bật
- **💌 Phong bì bí mật mở đầu**: Mở dấu sáp trái tim với hiệu ứng 3D, pháo hoa trái tim và lời nhắn mở đầu.
- **🌸 Đổi giao diện Sáng mộng mơ / 🌙 Đêm đầy sao**: Hiệu ứng cánh hoa đào rơi & bầu trời sao lấp lánh.
- **🎵 Hộp nhạc dịu nhẹ**: Tự tổng hợp bằng Web Audio API (không cần file MP3 ngoài).
- **✨ Chạm đâu cũng có tim & lời khen nhỏ**: Click/chạm bất kỳ chỗ nào trên màn hình đều bung tim & câu khen siêu cute.
- **📈 Máy đo độ đáng yêu**: Tăng dần từ `100%` tới `∞% (Vượt mức cho phép!)` kèm pháo hoa.
- **🫙 Hũ Khen Tặng & Kho Báu Bí Mật**: Rút ngẫu nhiên lời khen/lời yêu thương; rút đủ 5 lời nhắn sẽ mở khóa **Kho Báu Bí Mật** 🎁.
- **📸 Thư viện ảnh cute đa hiệu ứng**:
  - `📷 Polaroid Đung Đưa` + Lightbox xem lớn & thả tim
  - `🃏 Lật Thẻ Bí Mật` (lật 3D 180° để đọc lời nhắn giấu sau mỗi bức ảnh)
  - `🎡 Vòng Quay 3D` (xoay tự động hoặc điều khiển qua lại)
- **🎮 Mini-game nút chạy trốn**: Nút *"Không đâu"* tự chạy trốn khi rê chuột/chạm vào; bấm *"Có"* sẽ bắn pháo hoa + cấp **Chứng nhận Em Bé Đáng Yêu Nhất Hệ Mặt Trời** 🏆.
- **🫂 Ôm từ xa** (lưu số lần ôm bằng `localStorage`) & **🏮 Thả đèn trời ước nguyện** bay lên bầu trời.

---

## 🛠️ Cách cá nhân hóa (chỉ cần sửa 1 file)
Mở file `html/config.js` để đổi:
- `herName`: Tên người yêu của bạn
- `yourName`: Tên của bạn
- `startDate`: Ngày bắt đầu yêu nhau (`YYYY-MM-DD`)
- `openingLetter`, `compliments`, `secretUnlock`: Các lời nhắn riêng của hai bạn
- `photos`: Thay `src` bằng ảnh thật của hai bạn (chép ảnh vào `html/assets/images/`).

---

## 💻 Xem trước trên máy cá nhân (Local)
```bash
docker compose -f docker-compose.local.yml up -d
```
Mở trình duyệt vào `http://localhost:8080` (hoặc mở trực tiếp `html/index.html`).

---

## 🚀 Đẩy lên Git & triển khai vào EC2 Gateway

### 1. Tạo repo mới và đẩy lên Git (từ máy local)
```bash
cd love-site
git init
git add .
git commit -m "Initial love-site"
git branch -M main
git remote add origin <URL_REPO_CUA_BAN>
git push -u origin main
```

### 2. Trên EC2 (cùng cấp thư mục với `gateway/`)
```bash
git clone <URL_REPO_CUA_BAN> love-site
cd love-site
docker compose up -d
```

### 3. Chuyển Gateway sang hiển thị website này
```bash
cd ../gateway
./use.sh love-site:80
```
Xong! Giờ truy cập IP/Domain EC2 là sẽ thấy ngay website mới. Khi nào muốn đổi sang project khác chỉ cần `./use.sh demo-a:80` hoặc `./use.sh game-test-ec2:3000`.
