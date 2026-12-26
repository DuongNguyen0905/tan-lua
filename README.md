# Tàn Lửa

Game sinh tồn 3D chạy ngay trong trình duyệt, máy tính lẫn điện thoại. Giữ lửa qua đêm, hái lượm, chế tác, xây trại, trồng trọt, nấu ăn, câu cá, thuần thú, xuống hầm mộ và thắp lại bốn Đài Lửa.

## Chơi ngay
https://duongnguyen0905.github.io/tan-lua/ (cần bật GitHub Pages cho kho này: Settings, Pages, nhánh `main`, thư mục `/ (root)`).

## Lượt chơi lưu ở đâu
Trong trình duyệt đang dùng (3 ô, tự lưu mỗi 90 giây và mỗi sáng). Muốn chơi tiếp ở máy hoặc trình duyệt khác: màn hình chính, Lượt đã lưu, bấm nút tải về cạnh lượt chơi; sang máy kia mở game, Lượt đã lưu, Nhập file lưu.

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
