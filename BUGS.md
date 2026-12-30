# BUGS & RÀ SOÁT — Tàn Lửa

*Trạng thái: **Đã xử lý 4/4 nhóm ưu tiên** (commit `7c2aae0`, `f80d928`, `fa462dd` và đợt Nhóm 1 mới nhất). Các mục chưa làm là tối ưu sâu hoặc thiết kế mở rộng về sau.*

---

## 1. Cân bằng sát thương / chỉ số

- [x] **Nhân dame chồng nhiều lớp không có trần** (`js/systems/combat.js`, `js/systems/stats.js`): Đã bổ sung mức trần `MAX` trong `stats.js` (`allDmg`/`meleeDmg`/`rangedDmg`/`magicDmg` ≤ 3, `critDmg` ≤ 3.2, `atkSpeed` ≤ 2.2, `armor` ≤ 180, `thorns` ≤ 0.8) và trần `6×` dame gốc trước giáp trong `combat.js`.
- [x] **Sét lan (`zap` + `wet`) xuyên giáp và nhân theo dame chí mạng** (`js/systems/combat.js`): Đã khống chế dame sét lan và bật `defOnly: true` để vẫn tính giáp và kháng nguyên tố của mục tiêu.
- [x] **Chiêu `Tàng Ảnh` (Thích Khách Bóng Đêm) thiếu hiệu ứng chí mạng cho mọi đòn đánh** (`js/systems/combat.js`): Đã kiểm tra `P.ghostT > G.now` tập trung trong `combat.js` để mọi đòn cận chiến, cung lẫn phép đều chắc chắn chí mạng.
- [x] **Bẫy và Tháp phòng thủ bỏ qua giáp/kháng của quái và boss** (`js/systems/build.js`, `js/systems/combat.js`): Đã bật `defOnly: true` cho Bẫy Chông, Bẫy Kẹp, Trụ Băng và các Tháp phòng thủ.
- [x] **Chỉ số `lightRadius` của 5 vai trò nâng cao bị nhập nhầm đơn vị** (`js/data/roles.js`): Đã sửa từ `0.15–0.3` sang đúng đơn vị mét (`1.5–3m`) cho Thánh Khiên Vệ, Xạ Thủ Thánh Quang, Thánh Tu Sĩ, Thánh Kiếm Sĩ và Thánh Quang Sư.
- [x] **Chiêu `Bước Bóng` (`blink`) dễ spam khi giết quái nhỏ** (`js/systems/skills.js`): Đã đặt hồi chiêu tối thiểu `1.2s` khi hạ quái (`Math.min(this.cd, 1.2)`) thay vì `0s`.
- [x] **Boss trong Đêm Vây Hãm (Siege) có thể hơi nhẹ về sau** (`js/systems/siege.js`): Đã tăng dần hệ số máu Boss theo đêm (`0.65×` đêm 5, `0.80×` đêm 10, `0.95×` đêm 15+).

---

## 2. Công trình & nội dung rỗng

- [x] **Đồ trang trí chưa có công dụng thật** (`js/data/structures.js`, `js/systems/build.js`): Đã thêm `+3 độ ấm` cho Thảm (`rug`) và tương tác `Ngắm tượng` (1 lần/ngày hồi nhẹ thể lực & linh lực) cho Tượng Đá Cổ (`statue`).
- [x] **Kệ Sách (`shelf`) vô tác dụng nếu xây xa Lò Sưởi Tổ** (`js/systems/build.js`): Đã tách buff `+5% XP` của Kệ Sách và `+3 độ ấm` của Thảm sang nguồn chỉ số `decor` chạy độc lập.
- [x] **Sự kiện Hồn Trẻ Lạc không nhận Lửa Trại gần nếu đã có Lò Sưởi Tổ ở xa** (`js/systems/events.js`): Đã sửa để hoàn thành tại bất kỳ Lửa Trại, Đống Lửa Lớn hoặc Lò Sưởi Tổ đang cháy nào trong bán kính 5m.
- [x] **Tổ Ong Gỗ (`beehive`) chưa có mật không hiện gợi ý** (`js/systems/build.js`): Đã thêm gợi ý `Chưa có mật` kèm hướng dẫn.
- [x] **Bẫy Kẹp & Bẫy Thòng Lọng không hiện trạng thái đang hồi** (`js/systems/build.js`): Đã hiện `Bẫy đang hồi (Xs)` khi đang nạp lại.
- [ ] **Tháp Canh (`tower`) & Mái nhà (`roof_plank`) ẩn cả cụm lớn** (`js/systems/landmarks.js`, `js/systems/build.js`): Thuộc phần mở rộng tính năng, giữ nguyên để không làm phức tạp gameplay hiện tại.

---

## 3. Thời tiết & đồ họa

- [x] **Đứng sát ranh giới 2 vùng đất khiến thời tiết đổi giật cục mỗi 3 giây** (`js/systems/time.js`): Đã thêm xác nhận 2 nhịp kiểm tra liên tiếp (`~8 giây`) trước khi đổi thời tiết theo vùng đất.
- [x] **Sự kiện Cực Quang (`aurora`) không đổi màu bầu trời** (`js/world/sky.js`): Đã đọc `this.aurora` để nhuộm màu trời/sương/viền sáng xanh ngọc – tím cực quang kèm hạt sáng nhẹ.
- [x] **Hạt mưa/tuyết trong `sky.js` vẫn dùng lệnh `discard`** (`js/world/sky.js`): Đã bỏ `discard` để GPU điện thoại giữ Early-Z và mát máy hơn khi mưa bão.
- [x] **Mưa vẫn làm mặt đất/sàn gỗ trong nhà tự xây bị bóng ướt** (`js/engine/renderer.js`): Đã kiểm tra thêm `G.build?.roofAt?.(f.x, f.z)` để hạ mềm `uWet` về `0` dưới mái nhà.
- [x] **Bão tuyết Boss Yeti chồng bão tuyết thời tiết & sương mù ban đêm ở góc nhìn mức 5** (`js/entities/bosses.js`, `js/world/sky.js`): Đã giảm nhịp/mật độ hạt tuyết khi Boss Yeti chồng thời tiết tuyết và nới nhẹ sương mù ở góc nhìn mức 4–5.

---

## 4. Các chỗ đáng ngờ / TODO / placeholder / lỗi lặt vặt

- [x] **Đoạn code dư / rỗng giống placeholder** (`js/systems/landmarks.js`, `js/systems/portals.js`): Đã bỏ điều kiện `|| true`, biến thừa `n` ở `landmarks.js` và khối `if` rỗng ở `portals.js` (giữ nguyên tương thích save).
- [x] **`AI.neutral` bị khai báo trùng 2 lần** (`js/entities/ai.js`): Đã gộp thành 1 định nghĩa duy nhất đang chạy thực tế.
- [x] **Hướng dẫn cài GitHub Secret `ANDROID_KEYSTORE_B64`** (`docs/tai-khoan-va-android.md`): Đã ghi rõ cách đổi base64, kiểm tra `keytool -list` và lưu ý giữ đúng file keystore cũ để không lỗi cài đè APK.
- [ ] **Vòng lặp đẩy va chạm giữa các sinh vật $O(N^2)$** (`js/entities/entities.js`): Chưa đổi sang spatial hash grid (tránh đụng vật lý cốt lõi lúc này); chỉ cần tối ưu nếu Siêu Trăng Máu / Đêm Vây Hãm rất đông quái gây nặng CPU.
- [ ] **Cài đặt thực tế GitHub Secret `ANDROID_KEYSTORE_B64`** (Settings repo trên GitHub): Người dùng tự dán chuỗi base64 của keystore vào GitHub Secrets; hiện workflow vẫn có fallback cache an toàn.
- [ ] **Rời hầm mộ trừ củi đồng loạt, không tự lưu giữa đêm Siege/Boss, `guard()` nuốt lỗi sau 2 log** (`js/systems/build.js`, `js/systems/save.js`, `js/main.js`): Giữ nguyên hành vi cốt lõi theo yêu cầu.
