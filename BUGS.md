# BUGS & RÀ SOÁT — Tàn Lửa

*Danh sách rà soát nhanh toàn bộ repo (chưa sửa code game), chia 4 nhóm để tiện ưu tiên xử lý.*

---

## 1. Cân bằng sát thương / chỉ số

- **Nhân dame chồng nhiều lớp không có trần** (`js/systems/combat.js`, `js/systems/stats.js`): Sát thương chung, sát thương theo loại, chí mạng, điểm yếu, đánh dấu (`mark`) và khắc hệ (`light` ×3 lên bóng đêm, `fire` + `freeze` ×1.8) đều nhân chồng lên nhau, dễ nổ dame quá lớn về cuối game.
- **Sét lan (`zap` + `wet`) xuyên giáp và nhân theo dame chí mạng** (`js/systems/combat.js`): Tia sét nhảy sang 3 quái quanh đó lấy 50% dame đã nhân buff/chí mạng rồi truyền `noMods: true`, nên bỏ qua hoàn toàn giáp và kháng của quái.
- **Chiêu `Tàng Ảnh` (Thích Khách Bóng Đêm) thiếu hiệu ứng chí mạng như mô tả** (`js/data/roles.js`, `js/systems/skills.js`): Mô tả ghi "đòn đánh chắc chắn chí mạng" nhưng code chiêu `vanish` chỉ tăng ẩn mình và tốc chạy, chưa bật đảm bảo chí mạng.
- **Chiêu `Bước Bóng` (`blink`) dễ spam vô hạn** (`js/systems/skills.js`): Chiêu luôn gây chí mạng trên cả đường lướt và hồi chiêu ngay lập tức (`cd = 0`) mỗi khi kết liễu được bất kỳ quái nhỏ nào.
- **Bẫy và Tháp phòng thủ bỏ qua giáp/kháng của quái và boss** (`js/systems/build.js`): Bẫy chông, bẫy kẹp, tháp nỏ, trụ lửa/băng/sét đều gọi `damage` với `noMods: true` nên đánh xuyên giáp và kháng nguyên tố.
- **Chỉ số `lightRadius` của 5 vai trò nâng cao bị nhập nhầm đơn vị** (`js/data/roles.js`, `js/systems/stats.js`): Game tính tầm sáng theo **mét**, nhưng Thánh Khiên Vệ, Xạ Thủ Thánh Quang, Thánh Tu Sĩ, Thánh Kiếm Sĩ, Thánh Quang Sư chỉ cộng `0.15–0.3` (tức 15–30 cm, gần như vô hình).
- **Boss trong Đêm Vây Hãm (Siege) dễ bị yếu hơn dự kiến** (`js/systems/siege.js`): Boss mỗi đêm thứ 5 bị cắt còn 65% máu và cấp tăng chậm hơn nhiều so với tốc độ mạnh lên của người chơi.

---

## 2. Công trình & nội dung rỗng

- **Một số đồ trang trí xây xong chỉ để ngắm, chưa có công dụng thật** (`js/data/structures.js`, `js/systems/build.js`): Thảm (`rug` ghi "Ấm chân" nhưng không cộng ấm), Tượng Đá Cổ (`statue`), Vách Cửa Sổ (`wall_plank_window`) đều chưa có tương tác hay hiệu ứng riêng.
- **Kệ Sách (`shelf`) vô tác dụng nếu xây xa Lò Sưởi Tổ** (`js/systems/build.js`): Buff +5% kinh nghiệm của Kệ Sách bị gắn chung vào vòng kiểm tra tiện nghi của Lò Sưởi Tổ (>14m hoặc chưa có Lò Sưởi thì mất hẳn tác dụng).
- **Tháp Canh (`tower`) không có không gian bên trong** (`js/systems/landmarks.js`): Bấm "Leo lên tháp" chỉ mở bản đồ và lia góc nhìn trên cao vài giây rồi kết thúc.
- **Sự kiện Hồn Trẻ Lạc không nhận Lửa Trại gần nếu đã có Lò Sưởi Tổ ở xa** (`js/systems/events.js`): Code luôn ưu tiên kiểm tra khoảng cách tới Lò Sưởi Tổ trước mọi Lửa Trại, nên dắt hồn về Lửa Trại gần chỗ gặp vẫn không xong nhiệm vụ.
- **Tổ Ong Gỗ (`beehive`) chưa có mật thì không hiện bất kỳ gợi ý nào** (`js/systems/build.js`): Lại gần Tổ Ong lúc `honey = 0` không thấy nút hay dòng báo "Chưa có mật", dễ tưởng lỗi không bấm được.
- **Bẫy Kẹp & Bẫy Thòng Lọng không hiện trạng thái đang hồi** (`js/systems/build.js`): Sau khi bẫy vừa kích hoạt và đang chờ nạp lại (8 giây), lại gần không có thông báo cho người chơi biết bẫy đang nghỉ.
- **Mái nhà (`roof_plank`) ẩn luôn cả cụm mái lớn khi đứng dưới 1 ô** (`js/systems/build.js`): Nếu xây nhiều phòng nối mái liền nhau, bước vào một góc sẽ ẩn toàn bộ mái của cả khu nhà.

---

## 3. Thời tiết & đồ họa

- **Đứng sát ranh giới 2 vùng đất khiến thời tiết đổi giật cục mỗi 3 giây** (`js/systems/time.js`): Đi qua lại mép vùng Tuyết và Rừng làm game liên tục ép đổi mưa ↔ tuyết, gây nhấp nháy hạt và âm thanh môi trường.
- **Sự kiện Cực Quang (`aurora`) không đổi màu bầu trời** (`js/systems/events.js`, `js/world/sky.js`): Sự kiện bật cờ `G.sky.aurora = 1` nhưng `sky.js` không hề đọc cờ này, nên bầu trời vẫn bình thường và chỉ có vài hạt sao rơi.
- **Hạt mưa/tuyết trong `sky.js` vẫn dùng lệnh `discard`** (`js/world/sky.js`): Tối đa 1.700 hạt mưa hoặc 900 hạt tuyết dùng `discard` trong shader, dễ làm nóng GPU điện thoại khi gặp bão lớn.
- **Mưa vẫn làm mặt đất/sàn gỗ trong nhà tự xây bị bóng ướt** (`js/engine/renderer.js`, `js/world/terrain.js`): Hiệu ứng ướt (`uWet`) chỉ tắt khi xuống hầm mộ (`indoor`), chưa kiểm tra mái nhà tự xây (`roofAt`).
- **Bão tuyết của Boss Yeti chồng lên bão tuyết thời tiết gây rối mắt & tụt FPS** (`js/entities/bosses.js`, `js/world/sky.js`): Hai lớp hạt tuyết chạy cùng lúc trên điện thoại dễ làm nặng máy và khó nhìn vùng báo đòn.
- **Sương mù ban đêm ở góc nhìn xa (mức 5) che hơi dày** (`js/world/sky.js`): Kéo góc nhìn ra xa nhất khiến sương che gần tới tầm quái bắn xa ở rìa màn hình.

---

## 4. Các chỗ đáng ngờ / TODO / placeholder / lỗi lặt vặt dễ bỏ sót

- **Nhiều đoạn code dư / rỗng giống placeholder còn sót lại** (`js/systems/landmarks.js`, `js/systems/portals.js`, `js/ui/hud.js`): Ví dụ `if (!['merchant'].includes(l.type) || true)` (luôn đúng), khối `if (!this.told && !G.ui.panel) { this.told = true; }` rỗng không làm gì, và phép tính thừa `(G.survival.dark > .5 ? 0 : 0)` trong HUD.
- **`AI.neutral` bị khai báo trùng 2 lần** (`js/entities/ai.js`): Dòng 90 viết kiểu bỏ chạy (`flee`), nhưng dòng 93 lập tức ghi đè bằng đi lang thang (`wander`), làm dòng 90 thành code chết.
- **Rời hầm mộ lên đảo bị trừ củi đồng loạt cả bếp có mái che** (`js/systems/build.js`): Khi quay lại mặt đất (`levelIn`), mọi bếp lửa đều bị trừ củi theo thời gian ở dưới hầm, dễ làm tắt sạch lửa ở nhà.
- **Vòng lặp đẩy va chạm giữa các sinh vật vẫn là $O(N^2)$** (`js/entities/entities.js`): Khi quái quá đông (Siêu Trăng Máu / Đêm Vây Hãm) vẫn dễ gây nặng CPU.
- **Không tự lưu trong đêm Thủ Trại (Siege) và lúc đánh Boss** (`js/systems/save.js`): Nếu máy nóng tự đóng app hoặc mất pin giữa đêm dài thì người chơi phải đánh lại từ đầu đêm đó.
- **Hàm `guard()` nuốt lỗi sau 2 lần ghi log** (`js/main.js`): Tránh văng game nhưng nếu có lỗi ngầm trên điện thoại sẽ rất khó phát hiện vì không hiện cảnh báo.
- **Chưa cài GitHub Secret `ANDROID_KEYSTORE_B64`** (`.github/workflows/build.yml`): Hiện vẫn đang chạy cơ chế dự phòng bằng cache 7 ngày, nên chuyển sớm sang Secret theo hướng dẫn ở `docs/tai-khoan-va-android.md`.
