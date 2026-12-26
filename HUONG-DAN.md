# Đưa game Giáng sinh BKT lên mạng

Làm một lần, khoảng 20 đến 30 phút. Cần tài khoản GitHub và tài khoản Google. Tên nút trên Firebase và GitHub đôi khi thay đổi chút, tìm chữ gần giống là được.

## Có gì trong thư mục này
- `index.html`: trang người chơi, mã QR dẫn vào đây
- `laptop.html`: màn hình lớn, mở trên laptop
- `chutro.html`: điện thoại của bạn
- `app/`, `anh/`: code và hình
- `luat-firebase.json`: luật bảo mật để dán vào Firebase

File `du-lieu-bi-mat.json` được gửi riêng, có tên, biệt danh và toàn bộ từ khóa. **Đừng đưa file đó lên GitHub**, vì ai cũng xem được.

## Bước 1. Tạo Firebase
1. Vào https://console.firebase.google.com, bấm tạo dự án mới, đặt tên ví dụ `bkt-noel`. Google Analytics không cần bật.
2. Mở **Authentication**, bấm bắt đầu. Trong **Sign-in method**, bật hai mục: **Email/Password** và **Anonymous**.
3. Sang tab **Users**, thêm người dùng:
   - Email: `chutro@bkt.game` (gõ đúng y vậy, không cần là email thật)
   - Password: mã chủ trò của bạn
4. Mở **Realtime Database**, tạo cơ sở dữ liệu, chọn vùng **Singapore**, chọn chế độ khóa (locked mode).
5. Trong tab **Rules** của Realtime Database, xóa hết chữ đang có, dán toàn bộ nội dung `luat-firebase.json` vào, bấm **Publish**.

## Bước 2. Lấy cấu hình
1. Vào **Project settings** (bánh răng), kéo xuống **Your apps**, thêm ứng dụng web (biểu tượng `</>`).
2. Firebase hiện một đoạn có `apiKey`, `authDomain`, `databaseURL`... Chép từng giá trị vào `app/cau-hinh.js`.
3. Nếu không thấy `databaseURL`, mở Realtime Database, dòng địa chỉ `https://...firebasedatabase.app` ở trên cùng chính là nó.

Các giá trị này để công khai được. Thứ bảo vệ game là mã chủ trò và luật ở bước 1.

## Bước 3. Đưa lên GitHub
1. Tạo repository mới, để **Public**.
2. Bấm **Add file > Upload files**, kéo mọi thứ bên trong thư mục này vào (`index.html` phải nằm ngoài cùng), rồi bấm **Commit**.
3. Vào **Settings > Pages**, phần Branch chọn `main` và `/ (root)`, bấm **Save**. Chờ vài phút là có link dạng `https://ten-ban.github.io/ten-repo/`.

## Bước 4. Mở lần đầu
1. Trên laptop, mở link trên rồi thêm `laptop.html`, nhập mã chủ trò.
2. Bảng "Dành cho chủ trò" tự hiện, bấm **Chọn file**, chọn `du-lieu-bi-mat.json`. Chỉ cần làm một lần.
3. Lấy điện thoại của bạn quét mã QR trong bảng đó, nhập mã chủ trò.
4. Chọn một trò, dùng điện thoại khác quét mã QR trên màn hình để thử vào phòng.

## Hôm chơi
- Mở `laptop.html`, bấm **Toàn màn hình**, chiếu lên.
- Trong "Dành cho chủ trò": bấm **Làm mới**, và để **Người chơi ảo** về 0.
- Cắm loa vào laptop. Mới mở trang thì bấm một cái vào đâu cũng được để nhạc bắt đầu. Tắt hoặc bật nhạc bằng nút ở góc laptop hoặc trên điện thoại của bạn.
- Đừng tắt tab laptop khi đang chơi, vì laptop là máy chủ. Lỡ tải lại trang thì trò vẫn còn, máy tự mở lại chỗ đang chơi.
- Chỉ mở **một** tab `laptop.html`. Mở hai tab thì hai máy chủ giành nhau.
- Nên thử trước với 3 đến 5 điện thoại thật, đúng Wi-Fi ở chỗ chơi.
