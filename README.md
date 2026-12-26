# Tàn Lửa

Game sinh tồn 3D chạy ngay trong trình duyệt, máy tính lẫn điện thoại. Giữ lửa qua đêm, hái lượm, chế tác, xây trại, trồng trọt, nấu ăn, câu cá, thuần thú, xuống hầm mộ và thắp lại bốn Đài Lửa.

## Chơi ngay
https://duongnguyen0905.github.io/tan-lua/ (cần bật GitHub Pages cho kho này: Settings, Pages, nhánh `main`, thư mục `/ (root)`).

## Lượt chơi lưu ở đâu
Trong máy (3 ô, tự lưu mỗi 90 giây và mỗi sáng). Khi đã đăng nhập (nút tài khoản ở màn hình chính), lượt chơi tự lưu lên tài khoản: máy tính hay điện thoại, đăng nhập cùng email là chơi tiếp. Vẫn có thể tải file lưu về và nhập ở máy khác (màn Lượt đã lưu).

Tài khoản dùng Firebase (gói Spark miễn phí): Authentication bằng email và mật khẩu, Firestore lưu `players/{uid}` và `players/{uid}/slots/s0..s2`. Luật bảo mật ở `firestore.rules`. Trang game chỉ bật tài khoản khi có `cloud-config.json` hợp lệ; file trong kho để trống `{}`, bản dựng trên GitHub tạo file này từ bí mật `FIREBASE_CONFIG` (`tools/cloud-config.mjs`).

## Ứng dụng Android
`android/` là vỏ WebView mở trang game toàn màn hình, đóng gói bằng `android/build.sh` (không cần Gradle). GitHub Actions (`.github/workflows/build.yml`) dựng APK mỗi lần đẩy lên `main` và đưa lên Releases: https://github.com/DuongNguyen0905/tan-lua/releases/download/apk/tan-lua.apk. Khoá ký được giữ trong bộ nhớ đệm của Actions; nếu bộ nhớ đệm bị xoá, khoá mới sẽ khác và phải gỡ ứng dụng cũ trước khi cài bản mới (lượt chơi trên tài khoản không mất).

## Chạy trên máy
```
node tools/server.mjs 8080
```
Rồi mở http://127.0.0.1:8080. Không cần bước dịch hay cài gói nào.

## Điều khiển
| Việc | Máy tính | Điện thoại |
|---|---|---|
| Đi, chạy | WASD, giữ Shift | Kéo ngón trái, kéo xa để chạy |
| Đánh, khai thác | Chuột trái | Nút lớn bên phải |
| Đỡ, né | Chuột phải, Space | Nút khiên, nút xoay |
| Tương tác, đuốc, kỹ năng | E, F, R | Nút bàn tay, đuốc, kỹ năng |
| Túi, chế tác, xây, bản đồ, thiên phú, sổ tay | I, C, B, M, K, J | Cột nút góc phải |

## Cấu trúc
`js/data` bảng số liệu (đồ, quái, công trình, công thức), `js/systems` luật chơi, `js/entities` người chơi, quái, trùm, `js/world` sinh đảo và hầm, `js/engine` dựng hình, âm thanh, `js/ui` giao diện, `assets` mô hình đã nướng, `tools` kiểm thử và nướng mô hình, `docs/CONTRACT.md` quy ước giữa các phần.

## Kiểm thử
`node tools/smoke.mjs` mở game và báo lỗi, `node tools/play.mjs [--touch]` chơi từ màn hình chính tới lúc lưu và tải lại, `node tools/bot.mjs --mode depths --cls sage` đo độ khó, `node tools/ui.mjs` chụp giao diện.

## Nguồn dùng
- Mô hình CC0: KayKit (Kay Lousberg), Kenney, Quaternius. Đã chỉnh màu, ghép và nướng lại.
- Three.js, giấy phép MIT (`vendor/three.LICENSE.txt`).
- Phông Lalezar, Nunito: SIL OFL 1.1.
- Mã nguồn, luật chơi, chữ, âm thanh và nhạc: viết riêng cho game này.
