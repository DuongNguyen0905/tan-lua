# HANDOFF — Tàn Lửa

Cập nhật lần cuối: 30/12/2026 (giờ Việt Nam) — mục "Cập nhật APK ngay trong app" bên dưới do phiên Claude Code thêm

## 1. Tổng quan dự án
- **Công nghệ:** Game sinh tồn 3D chạy trình duyệt bằng JavaScript thuần (ES Modules) + Three.js (`vendor/three.module.min.js`) + WebGL 2. Không cần bundler khi chạy local (`node tools/server.mjs 8080`).
- **Tài khoản & Lưu đám mây:** Firebase Authentication (Email/Mật khẩu) + Firestore (`js/systems/cloud.js`), giữ 3 ô lưu cục bộ (`js/systems/save.js`) đồng bộ đa thiết bị, chống lùi tiến độ (`pickNewer` / `sat`) và cảnh báo chơi 2 máy (`cloud.check()`).
- **Ứng dụng Android:** Vỏ WebView toàn màn hình xoay ngang (`android/src/vn/tanlua/app/MainActivity.java`), đóng gói bằng `android/build.sh` (Android SDK, không dùng Gradle) qua GitHub Actions (`.github/workflows/build.yml`).

## 2. Toàn bộ thay đổi đã hoàn tất

### Tối ưu hiệu năng, lưu/đồng bộ Android & Keystore
- **`604cc0d` (Mục 1 — Giảm nóng máy & lag trên điện thoại):** Khoá FPS (`Tự động / 30 / 60 / 90 / 120`), tối ưu shadow (`lights.js`), cỏ (`grass.js`), nước không dùng `discard` (`water.js`), sửa tách vật liệu vĩnh viễn ở `CharView.own` (`char.js`), và tối ưu bản đồ nhỏ `mini.draw` (`map.js`).
- **`85a19c6` (Mục 4, Mục 5 & Đồ họa thông minh cho mobile):**
  - `MainActivity.java`, `save.js`, `cloud.js`: trì hoãn `web.onPause()` an toàn tối đa 380ms để chốt lưu & `flush()`, tự lưu 90s qua `requestIdleCallback`, cảnh báo sớm >750KB, chống đẩy trùng `inFlight` và xử lý sạch trần 900KB.
  - `.github/workflows/build.yml`, `keep-key.yml`, `docs/tai-khoan-va-android.md`: hỗ trợ secret `ANDROID_KEYSTORE_B64` có fallback `actions/cache@v4` an toàn.
  - `renderer.js`, `post.js`, `grass.js`: giữ UI nét, mức **Vừa** dùng Bloom nhẹ 3 tầng ở 1/4 độ phân giải (tắt Tilt-shift & FXAA), cỏ dày quanh người và thưa dần mượt theo khoảng cách (`uFarDen`).

### Xử lý 4/4 nhóm lỗi ưu tiên từ `BUGS.md`
- **`7c2aae0` (Nhóm 4 — Dọn code thừa & hướng dẫn keystore):** Xoá điều kiện `|| true` & biến thừa ở `landmarks.js`, gộp khai báo trùng `AI.neutral` ở `ai.js`, xoá khối `if` rỗng ở `portals.js`, và bổ sung hướng dẫn kiểm tra base64 keystore cũ trong `docs/tai-khoan-va-android.md`.
- **`f80d928` (Nhóm 2 — Công trình & nội dung rỗng):** Kệ Sách (`+5% XP`) và Thảm (`+3 độ ấm`) chạy độc lập qua nguồn `decor`; thêm tương tác `Ngắm tượng` (1 lần/ngày); hiện trạng thái `Chưa có mật` ở Tổ Ong và `Bẫy đang hồi (Xs)` ở Bẫy Kẹp/Thòng Lọng; sửa sự kiện Hồn Trẻ Lạc nhận mọi Lửa Trại/Đống Lửa/Lò Sưởi đang cháy gần nhất.
- **`fa462dd` (Nhóm 3 — Thời tiết & đồ họa):** Bật hiệu ứng màu trời/sương Cực Quang (`G.sky.aurora`) trong `sky.js`, bỏ `discard` trên hạt mưa/tuyết, chống đổi thời tiết giật cục ở mép 2 vùng đất (`time.js`), và tắt bóng ướt `uWet` khi đứng dưới mái nhà tự xây (`renderer.js`).
- **`5c553ca` (Nhóm 1 — Cân bằng sát thương / chỉ số):** Sửa đơn vị `lightRadius` (`1.5–3m`) ở 5 vai trò nâng cao (`roles.js`), đảm bảo `Tàng Ảnh` (`P.ghostT > G.now`) chí mạng cho mọi đòn đánh (`combat.js`), bật `defOnly: true` để sét lan và bẫy/tháp tính giáp & kháng (`combat.js`, `build.js`), và đặt trần cho chỉ số & nhân dame chồng nhiều lớp (`stats.js`, `combat.js`).

### Mở rộng gameplay sau `5c553ca` — Hoàn tất 4/4 cụm (A → B → C → D)
*(Giữ nguyên 3 ô save cũ, chống lùi tiến độ `pickNewer`/`sat`, cảnh báo đăng nhập 2 máy `cloud.check()` và trần Firestore 900KB.)*
- **`d76ebbd` (Cụm A — Độ bền vũ khí & giáp):** Giảm độ bền theo sát thương (có trần 1–6 vũ khí, 1–10 giáp, 1–6 mũ, 1–12 khiên), cảnh báo dưới 20%, tự gán `dur` đầy cho đồ từ save cũ; đồ thường (`tier < 3`) vỡ xoá như cũ, đồ hiếm/Boss (`tier >= 3`) giữ lại ở trạng thái hỏng (`dur = 0`, mất chỉ số) và sửa lại ở Lò Rèn rẻ hơn chế mới (`inventory.js`, `combat.js`, `player.js`, `craft.js`, `bag.js`, `dom.js`, `ui.css`).
- **`8480922` (Cụm B — Cổng Dịch Chuyển / Portal):** Công trình `portal` (`portal_ring`) đặt trên đảo với công thức cuối game; cần `>= 2` cổng để nối mạng (2 cổng đi thẳng, `>= 3` cổng mở menu chọn vùng đất + khoảng cách); chặn/ngắt dịch chuyển khi có quái trong 14m (22m đêm Trăng Máu), đang đánh Boss hoặc bị đánh trúng khi giữ nút (`structures.js`, `build.js`, `interact.js`, `beacons.js`, `map.js`).
- **`a4ff998` (Cụm C — Hoạt ảnh & đòn đánh quái):** Phân hoá đòn đánh theo 5 nhóm quái (thú săn mồi, slime hệ lửa/băng, xác sống/xương, quỷ/nguyên tố/hang sâu, bóng tối) với kiểu đòn mới `cone` & `dash`, telegraph rõ kèm trần 6 telegraph & 10 vũng nguyên tố để bảo vệ GPU mobile (`ai.js`, `creatures.js`).
- **`a1b12b7` (Cụm D — Tháp 12 tầng + Boss tầng 12):** Giữ nguyên nút mở bản đồ trên Tháp và thêm **Tháp Thử Thách 12 tầng** (lưu mốc tầng 1/4/7/10/cao nhất trong `depths.sh`); mỗi tầng tăng cấp + đổi quái + bắt buộc hạ 1 **Quái Chủ (Tinh anh)** để mở cầu thang; Tầng 12 có phòng Boss **Chúa Tể Đỉnh Tháp (`boss_tower`)** 2 pha, rương thưởng lớn (mở 1 lần/save) và cổng về đảo (`landmarks.js`, `dungeon.js`, `depths.js`, `creatures.js`, `bosses.js`).

### Nút nhảy 0/1/2 món & Nâng cấp công trình trống — Hoàn tất Mục 1, Đợt 2A & Đợt 2B
*(Giữ nguyên 3 ô save cũ, chống lùi tiến độ `pickNewer`/`sat`, cảnh báo đăng nhập 2 máy `cloud.check()`, rương Boss Tầng 12 mở 1 lần/save, trần Firestore 900KB; không đụng `entities.js` và không xoá `assets/m_*.json`.)*
- **`3a06f5a` (Mục 1 + Đợt 2A):**
  - **Nút nhảy 0/1/2 món:** Phím `V` trên PC, nút `.tb.jmp` (chỉnh được trong `ITEMS_LO`) trên Android; độ cao nhảy `vy = 8.4 / 7.7 / 7.1` tuỳ cầm 0/1/2 món, tự reset `p.air`/`p.vy` khi đổi màn hoặc hồi sinh (`player.js`, `input.js`, `hud.js`, `dom.js`, `ui.css`).
  - **Đợt 2A:** Thêm tương tác thực cho Biển chỉ dẫn bãi khởi đầu, Làng Bỏ Hoang (giếng làng, Lò Rèn làng, lục soát nhà cũ), Bến Câu Cũ (kiểm tra thuyền cũ) và Nhà Hoang (lục hiên & nghỉ chân 1 lần/ngày) (`places.js`, `landmarks.js`).
- **`66a8bcb` (Đợt 2B — hoàn tất nâng cấp điểm mốc & hầm ngục):**
  - **Đảo chính:** Khám phá khoang tàu 1 lần ở Xác Tàu Gió Bấc; nhóm canh gác nhỏ mở khoá rương ở Tàn Tích Rêu Phong (`ruin_1`); buff nguyên tố ngắn 1 lần/ngày tại tượng & miệng lửa `ruin_3..6`; kiểm tra Cối Xay Gió & lục Quầy Chợ cũ 1 lần ở Làng Bỏ Hoang (`places.js`, `landmarks.js`).
  - **Hầm ngục & UI mobile:** Tối đa 2 quan tài (`d_coffin`) tương tác/tầng và khám Ngai vàng Boss (`d_throne`) sau khi hạ Boss (ưu tiên thấp, 0 byte thêm vào save); thu nhẹ cụm nút `.clus` trên màn ngang rất thấp (`max-height: 340px`) để `.tb.jmp` không sát minimap (`dungeon.js`, `depths.js`, `ui.css`).
- **`9f01a1b` (Thông báo cập nhật APK tuỳ chọn):** Đọc `./version.json` với timeout `3.5s` + cache `15 phút` (lỗi mạng bỏ qua im lặng không chặn vào game); gắn `TanLuaBuild/<versionCode>` từ `MainActivity.java` vào `G.appCode`; chỉ hiện banner khi có bản mới hơn và chưa bấm "Bỏ qua bản này" (lưu riêng ở `localStorage`, 0 byte vào 3 ô save / Firestore); UI có mũi tên `▾`/`▴` xổ danh sách thay đổi, dòng nhắc "Cài đè giữ nguyên 3 ô save" và 3 nút (`Cập nhật APK`, `Để sau`, `Bỏ qua bản này`); workflow `.github/workflows/build.yml` tự đồng bộ `version.json` sau khi build APK (`version.json`, `updater.js`, `MainActivity.java`, `g.js`, `title.js`, `ui.css`, `build.yml`).
- **Tiện ích gameplay (3 mục — đồng bộ hotbar, chế độ Pet & cuốc đất 5 giây):**
  - **Đồng bộ hotbar khi tự đổi công cụ:** Gọi `G.inv.select(i)` khi tự chọn rìu/cuốc ở ô 1–8 để thanh công cụ bên dưới sáng đúng ô đang cầm; giữ mượn tạm khi công cụ nằm sâu trong ba lô `>= 8` (`player.js`).
  - **Chế độ Pet (`Đánh nhau` / `Chỉ đi theo`):** Thêm cờ `passive` (lưu gọn `p: 1` chỉ khi tắt đánh, mặc định giữ nguyên save cũ), tạm dừng đánh khi giữ mở Cổng Dịch Chuyển, kèm nút đổi từng con và đổi nhanh cả đàn trong bảng Thú cưng (`pets.js`, `panels.js`).
  - **Cuốc đất 5 giây & ẩn ô đất rời:** Cầm Cuốc Đất cuốc thẳng 5 giây kèm lặp hoạt ảnh + thanh tiến độ HUD và ngắt an toàn khi di chuyển/né/nhảy/đổi ô/bị đánh; ẩn mục chế `plot` khỏi menu Xây dựng nhưng giữ nguyên `STRUCTS.plot` cho 3 ô save cũ (`farm.js`, `player.js`, `hud.js`, `structures.js`, `bag.js`).

### Cập nhật APK ngay trong app (bàn giao từ phiên Claude Code)
- **`b0de750` (Cập nhật APK trong app, không cần mở trình duyệt):** Gộp thêm vào banner "Có bản APK mới" đã có ở `9f01a1b` (giữ nguyên `updater.js`/`version.json`, đổ xuống changelog, Để sau/Bỏ qua) một cách tải mới: nút **Cập nhật APK** nay gọi cầu nối native `window.TanLuaNative` khi có — tự tải file ở luồng nền (báo % qua `window.__apkProgress`), kiểm tra quyền "Cài ứng dụng không rõ nguồn gốc" trước khi tải, rồi tự mở hộp cài đặt chuẩn của Android (luôn cần người dùng tự bấm Cài đặt, vỏ không tự cài). Vỏ Android chưa có cầu nối (bản cũ hơn) vẫn rơi về đúng hành vi cũ: mở link tải bằng trình duyệt.
  - Thêm mới `android/src/vn/tanlua/app/Updater.java` (cầu nối JS↔native, chỉ tải đúng địa chỉ đã gắn sẵn lúc build qua `R.string.apk_url`, JS không truyền được địa chỉ khác vào) và `android/src/vn/tanlua/app/ApkFileProvider.java` (tự viết thay cho `androidx.core.content.FileProvider` vì dự án không dùng Gradle/AndroidX, mở file APK vừa tải qua `content://` theo yêu cầu Android 7+).
  - `AndroidManifest.xml`: thêm quyền `REQUEST_INSTALL_PACKAGES` + khai báo provider trên.
  - `MainActivity.java`: nối `TanLuaNative` vào `WebView` (không đổi UA/`TanLuaBuild` đã có ở `9f01a1b`).
  - `build.sh` / `build.yml`: build tự gắn địa chỉ tải APK chính thức (`apk_url` trong `config.xml`), độc lập với cơ chế `version.json` đã có.
  - `title.js`: chỉ sửa đúng nút hành động trong `updBox()`; phần header, changelog, Để sau, Bỏ qua giữ nguyên không đổi.
  - **Lưu ý quan trọng cho phiên sau:** mã Java trong `src/vn/tanlua/app/` cố tình **không dùng lambda/method reference** (`() -> ...`, `obj::method`) — dự án biên dịch bằng `javac -source 8` với `-bootclasspath` chỉ trỏ vào `android.jar` thuần (không có lớp `java.lang.invoke` của JDK), nên lambda có thể làm `javac` lỗi tuỳ bản SDK của máy dựng; dùng `new Runnable() { public void run() {...} }` như các lớp còn lại trong file.
  - Đã build thử APK thật (SDK cục bộ), `apksigner verify` qua. Viết test riêng kiểm tra banner (vỏ cũ ra link `<a>`, có cầu nối thì ra nút tự tải/báo %/báo lỗi/báo cần quyền), cùng `smoke.mjs`/`play.mjs`/`play.mjs --touch` — tất cả đạt, không lỗi.
  - Bản APK đang cài trên máy người chơi lúc này (chưa có cầu nối) vẫn cần cập nhật một lần cuối qua trình duyệt trước khi tính năng này có hiệu lực; từ bản `b0de750` trở đi mới tự cập nhật được trong app.

### Full màn hình điện thoại, đồ hoạ & cân bằng phụ
*(Giữ nguyên 3 ô save cũ, chống lùi tiến độ `pickNewer`/`sat`, cảnh báo đăng nhập 2 máy `cloud.check()`, trần Firestore 900KB, rương Boss Tầng 12 mở 1 lần/save; không đụng `entities.js` và không xoá `assets/m_*.json`.)*
- **`2350e3b` (Full màn hình điện thoại tràn tai thỏ/đục lỗ):** Bật `LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES` (Android 9+), dùng `WindowInsetsController` (Android 11+) kèm fallback cũ, gọi `hideBars()` trong `onCreate`/`onResume` (`MainActivity.java`, không dùng lambda); trình duyệt điện thoại tự yêu cầu fullscreen ngay cả khi đã xoay ngang (`ui.js`).
- **`03f5f40` (Đồ hoạ mức `Thấp`):** Bổ sung viền đỏ cảnh báo trúng đòn (`hurt`) trong `Post.overlay()` bằng CSS nhẹ (`post.js`).
- **`e4f95f8` (Hiển thị bão tuyết & sương mù):** Giảm mật độ hạt tuyết Boss Yeti khi trời đang có tuyết/bão tuyết (`bosses.js`) và nới nhẹ sương mù ở góc nhìn mức 4–5 (`sky.js`).
- **`62c851b` (Cân bằng `Bước Bóng`):** Đặt hồi chiêu tối thiểu `1.2s` khi hạ quái thay vì `0s` (`skills.js`).
- **Cân bằng Boss Đêm Vây Hãm:** Tăng dần hệ số máu Boss theo đêm (`0.65×` đêm 5, `0.80×` đêm 10, `0.95×` đêm 15+) (`siege.js`).
- **Đổi / bỏ cầm nhanh trên thanh ô cầm đồ (hotbar):** Nhấn lại ô đang sáng (hoặc bấm lại đúng phím `1–8`) để bỏ cầm về tay trống (`G.inv.active = -1`); ăn ngay lúc nhấn (`pointerdown`) cho cả cảm ứng lẫn chuột trái không cần giữ và chống ăn đúp `click` khi dựng lại thanh đồ (`inventory.js`, `hud.js`, `player.js`).
- **Boss không chủ động tấn công từ xa:** Thu hẹp tầm kích hoạt Boss xuống sát cạnh (`5.5m` ở 4 Đài Lửa/phòng Boss Hầm Mộ–Tháp 12 tầng, `6.5m` ở Vực Thẳm) và thêm cờ `e.engaged` (trừ Đêm Vây Hãm) để Boss đứng quan sát, chỉ tấn công khi người chơi lại sát cạnh (`<= e.r + 3.2`) hoặc đánh trúng Boss trước (`beacons.js`, `depths.js`, `bosses.js`, `siege.js`).
- **Chống tụt FPS lúc mới vào game, dùng skill và khi mưa/gió bắt đầu:** Tạo sẵn mesh mẫu cho `Ground`/`Slashes`/`Ribbons` và bỏ `discard` thừa (`fx/ground.js`), biên dịch trước cả các lớp thời tiết/hiệu ứng đang ẩn trong `warm()`, thêm độ trễ ổn định cho `adapt()` (`renderer.js`), tránh ép biên dịch lại shader hậu kỳ mỗi lần đổi `res` (`post.js`) và giảm ~30% mật độ hạt mưa/gió ở mức `Thấp`/`Vừa` (`sky.js`).
- **Giảm tần suất mọc lại Cành Khô & Đá Vụn khi trên cấp 5:** Khi `G.player.lvl > 5`, tăng thời gian mọc lại (`stick_pile` 1 → 3 ngày, `stone_pile` 2 → 4 ngày) kèm `35%` dời sang hôm sau để mọc thưa và rải rác hơn; cấp 1–5 giữ nguyên (`props.js`).
- **Hiển thị giáp/nón lên nhân vật & nhảy vượt vật/địa hình thấp:** Bỏ điều kiện `!rl` để giáp luôn hiện cả khi đã chọn vai trò, gắn `headModel` cho Nón Lá/Mũ Sừng/Đầu Bí Ngô và gán màu riêng cho Áo Cỏ Bện/Giáp Tinh Tú/Giáp Vảy Rồng (`player.js`, `items.js`); truyền `air`/`y` vào `G.col.move()` và lấy đúng chiều cao mô hình vật thể để nhảy vượt gốc cây, thùng, đá thấp, đồ nội thất và gờ địa hình thấp (`player.js`, `collide.js`, `props.js`).
- **Tương tác trực tiếp công trình tự xây:** Tắt tự hiện nút E / bàn tay cho rương, lò rèn, giường, bếp, bàn chế tác… để khỏi nhảy lung tung; **nhấn đúp** trực tiếp vào đồ vật để mở/dùng (`pickAt`/`interactAt`), **nhấn giữ im 3 giây** có vòng tiến độ để mở bảng chọn `Di dời` / `Tách vật (Tháo dỡ)` / `Tiếp củi` / `Sửa chữa` (`build.js`, `input.js`, `hud.js`).
- **Giới hạn 84 stack, fix chớp mũ/trang phục & nằm đúng trên giường/lều khi ngủ:** Đặt `stack: 84` cho mọi vật phẩm xếp chồng (thịt, hạt, quặng, sắt nung, thuốc, đạn…; giáp/vũ khí/công cụ giữ `1`, Xu Cổ `coin` không giới hạn `9999999`) (`items.js`); tắt `occlude: false` & `frustumCulled = false` cho đồ gắn đầu/tay để Nón Lá/Mũ Sừng/Đầu Bí Ngô không chớp tắt theo góc xoay (`char.js`); giữ nhân vật nằm đúng mặt nệm giường/trong lều lúc ngủ và bước ra cạnh giường khi dậy (`survival.js`, `player.js`).
- **Fix kẹt nút thông báo APK, câu cá dễ hơn & thêm 10 loại cá + món nấu:** Đưa bảng thông báo cập nhật APK sang góc trên phải (`.upd-box.chip`) khi xoay ngang và giới hạn chiều cao cuộn cho `.ttl .home` để không bị cắt mép dưới (`title.js`, `ui.css`); nới cửa sổ cá cắn lên `1.65s`, giảm tốc độ tăng căng dây và tăng tốc độ kéo (`fishing.js`); thêm 10 loài cá mới (tổng 15 loài phân bố khắp 10 vùng đất) kèm màu sắc riêng trên biểu tượng (`iconFilter`) và vật phẩm rơi 3D (`tint`), 2 món nướng lửa trại (`grilled_eel`, `grilled_tuna`) và 4 món nấu nồi mới (`fish_porridge`, `eel_stew`, `spicy_fish`, `moon_fish_soup`) (`items.js`, `dishes.js`, `biomes.js`, `assets.js`, `drops.js`).

## 3. Trạng thái build APK
- Link tải APK mới nhất luôn cập nhật tự động sau khi push lên `main` (~1–2 phút): https://github.com/DuongNguyen0905/tan-lua/releases/download/apk/tan-lua.apk (cài đè lên bản cũ).

## 4. Các mục còn lại / Việc nên làm tiếp
1. **Cài GitHub Secret `ANDROID_KEYSTORE_B64`:** Tự thêm chuỗi base64 của file `tanlua.keystore` cũ (theo mục C ở `docs/tai-khoan-va-android.md`) để không còn phụ thuộc cache 7 ngày mà vẫn cài đè được.
2. **Test thực tế trên điện thoại Android:** Kiểm tra độ mượt, nhiệt độ máy ở mức `Vừa` + `60/30 FPS`, hiệu ứng Cực Quang/mưa dưới mái nhà, sát thương cuối game, và ẩn/mở app để xác nhận lưu & đồng bộ ổn định.
3. **Vòng lặp va chạm $O(N^2)$ trong `js/entities/entities.js`:** Hiện vẫn giữ nguyên để tránh rủi ro vật lý; chỉ cần chuyển sang spatial hash grid nếu khi chơi Siêu Trăng Máu / Đêm Vây Hãm rất đông quái bị nặng CPU.
4. **Các mục thiết kế phụ (xem chi tiết trong `BUGS.md`):** Chỉnh cân bằng thêm cho `blink` / Boss Đêm Vây Hãm nếu cần, chồng bão tuyết Boss Yeti, và giữ nguyên `guard()` ở `main.js`.
