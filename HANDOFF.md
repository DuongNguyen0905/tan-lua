# HANDOFF — Tàn Lửa

Cập nhật lần cuối: 30/12/2026 (giờ Việt Nam)

## 1. Tổng quan dự án
- **Công nghệ:** Game sinh tồn 3D chạy trình duyệt bằng JavaScript thuần (ES Modules) + Three.js (`vendor/three.module.min.js`) + WebGL 2. Không cần bundler khi chạy local (`node tools/server.mjs 8080`).
- **Tài khoản & Lưu đám mây:** Firebase Authentication (Email/Mật khẩu) + Firestore (`js/systems/cloud.js`), giữ 3 ô lưu cục bộ (`js/systems/save.js`) đồng bộ đa thiết bị.
- **Ứng dụng Android:** Vỏ WebView toàn màn hình xoay ngang (`android/src/vn/tanlua/app/MainActivity.java`), đóng gói bằng `android/build.sh` (Android SDK, không dùng Gradle) qua GitHub Actions (`.github/workflows/build.yml`).

## 2. Những thay đổi vừa hoàn tất

### Commit `604cc0d` — Tối ưu hiệu năng & giảm nóng máy trên điện thoại (Mục 1)
- **Khoá FPS:** Thêm tuỳ chọn **Giới hạn FPS** (`Tự động / 30 / 60 / 90 / 120`) trong `js/systems/settings.js`, `js/ui/panels.js` và bộ tiết lưu vòng lặp ở `js/main.js` (chế độ `Tự động` trên điện thoại khoá tối đa 60 FPS); chỉnh ngưỡng `adapt()` trong `js/engine/renderer.js` theo `fpsCap`.
- **Giảm tải Shadow, Cỏ, Nước:**
  - `js/engine/lights.js`: giãn nhịp cập nhật shadow map ở mức Thấp (3 khung/lần, 512px) và Vừa (2 khung/lần, 1024px).
  - `js/world/grass.js`: giảm diện tích/mật độ cỏ ở mức Thấp & Vừa, tắt `receiveShadow` trên cỏ ở mức Thấp.
  - `js/world/water.js`: thay lệnh `discard` bằng alpha blending mềm ở mép bờ để GPU di động bật lại Early-Z, thêm nhánh nhẹ `uLite` giảm mạnh số lần đọc texture ở mức Thấp & Vừa.
- **Vật liệu nhân vật & Bản đồ nhỏ:**
  - `js/engine/char.js`: dùng kho vật liệu chớp dùng chung (`flash`) và tự trả về `charShared` (`release()`) khi hiệu ứng riêng kết thúc thay vì tách vật liệu vĩnh viễn.
  - `js/ui/map.js`: cache `clientWidth` (cập nhật khi `resize`/`uiScale`), giảm tần suất vẽ lại và giới hạn độ phân giải canvas bản đồ nhỏ ở mức Thấp/Vừa.

### Commit `85a19c6` — Lưu/đồng bộ Android, Keystore qua Secrets & Tinh chỉnh đồ họa thông minh (Mục 4 & Mục 5)
- **Lưu & đồng bộ Android an toàn hơn:**
  - `android/src/vn/tanlua/app/MainActivity.java`: sửa `onPause()` gọi `__game.save.auto()` + `__game.cloud.flush()` có callback và trì hoãn `web.onPause()` tối đa 380ms bằng `Handler` (huỷ ngay trong `onResume`/`onDestroy`).
  - `js/systems/save.js`: đẩy tự lưu định kỳ 90s vào `requestIdleCallback` (`autoIdle()`) giảm khựng; cảnh báo sớm khi ô lưu vượt 750KB (giữ nguyên 100% định dạng 3 ô save cũ).
  - `js/systems/cloud.js`: chống đẩy trùng song song cùng 1 ô (`inFlight`/`again`), xử lý sạch trạng thái khi vượt trần 900KB (vẫn giữ bản lưu cục bộ, không kẹt `'sync'`). Giữ nguyên chống lùi tiến độ (`pickNewer`), cảnh báo 2 máy (`check()`), đăng nhập và quên mật khẩu.
- **Keystore qua GitHub Secrets (có fallback an toàn):**
  - `.github/workflows/build.yml` & `.github/workflows/keep-key.yml`: ưu tiên giải mã secret `ANDROID_KEYSTORE_B64` (kiểm tra hợp lệ bằng `keytool -list`); nếu chưa cài secret vẫn tự động dùng lại `actions/cache@v4` (`tanlua-keystore-v1`) như cũ.
  - `docs/tai-khoan-va-android.md`: bổ sung hướng dẫn từng bước chuyển khoá sang `ANDROID_KEYSTORE_B64`.
- **Tinh chỉnh đồ họa thông minh cho mobile:**
  - `js/engine/renderer.js`, `js/engine/post.js`, `js/ui/panels.js`: giữ `pixelRatio` 3D hợp lý (`1.0` Thấp / `1.25` Vừa) trong khi UI DOM luôn nét; mức **Vừa** (mặc định điện thoại) giữ màu sắc/ánh sáng đẹp + **Bloom 3 tầng ở 1/4 độ phân giải** (`bloomShift: 2`), tắt hẳn Tilt-shift và FXAA; mức **Thấp** tắt hẳn HDR/Bloom cho máy yếu.
  - `js/world/grass.js`: thêm `uFarDen` giữ cỏ dày đẹp quanh người chơi và thưa dần mượt theo khoảng cách.

## 3. Trạng thái build APK
- **Đã build xong thành công** (`conclusion: success`) trên GitHub Actions workflow **Dựng game** cho commit mới nhất `85a19c6` (run `#52668641098`, cập nhật lúc `2026-12-30T03:10:01Z` — 10:10 giờ Việt Nam).
- **Link tải APK mới nhất:** https://github.com/DuongNguyen0905/tan-lua/releases/download/apk/tan-lua.apk (`tan-lua.apk`, ~132 KB — cài đè lên bản cũ).
- **Lưu ý:** Đẩy thêm file `HANDOFF.md` lên `main` sẽ kích hoạt thêm một lượt build tự động tương đương (không thay đổi code game).

## 4. Các điểm còn tồn đọng / Việc nên làm tiếp
1. **Cài GitHub Secret `ANDROID_KEYSTORE_B64` (nên làm sớm):** Hiện workflow vẫn đang dùng fallback `actions/cache@v4` cho đến khi bạn thêm secret `ANDROID_KEYSTORE_B64` theo hướng dẫn ở mục C của `docs/tai-khoan-va-android.md`.
2. **Test thực tế trên điện thoại Android:** Kiểm tra độ mượt, nhiệt độ máy ở mức `Vừa` + `60 FPS` / `30 FPS`, chất lượng hình ảnh/mặt nước/cỏ, và thao tác ẩn app rồi mở lại xem lưu/đồng bộ có ổn định không.
3. **Vòng lặp va chạm $O(N^2)$ khi rất đông quái (`js/entities/entities.js`):** Chưa chuyển sang spatial hash grid; nếu về sau chơi Siêu Trăng Máu / Thủ Trại rất đông quái vẫn có thể tốn CPU.
4. **Mạng bị OS cắt khi app vào nền sâu (`js/systems/cloud.js`):** Khi ẩn app, bản lưu cục bộ đã an toàn hơn, nhưng request Firestore vẫn có thể bị Android cắt ngang nếu mạng chậm (lần mở app sau sẽ tự đồng bộ lại nhờ `pickNewer`).
5. **Cơ chế `guard()` nuốt lỗi trong `js/main.js`:** Hiện giữ nguyên theo yêu cầu để game không văng; khi debug trên điện thoại nếu thấy hành vi lạ cần xem log console WebView hoặc chạy `node tools/smoke.mjs` trên máy có Playwright.
