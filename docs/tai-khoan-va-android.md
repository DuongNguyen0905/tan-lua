# Bật tài khoản và cài ứng dụng Android

## A. Bật đăng nhập bằng tài khoản (làm một lần, khoảng 10 phút, miễn phí)
Firebase gói Spark không cần thẻ thanh toán. Vượt hạn mức thì chỉ tạm ngừng, không tính tiền.

1. Vào https://console.firebase.google.com, đăng nhập Google, bấm **Tạo dự án** (Create a project). Đặt tên `tan-lua`, tắt Google Analytics, bấm **Tạo**.
2. Menu trái **Build → Authentication → Get started**. Thẻ **Sign-in method** → **Email/Password** → bật dòng đầu tiên → **Save**.
3. Menu trái **Build → Firestore Database → Create database**. Chọn bản **Standard**, vị trí `asia-southeast1 (Singapore)`, chế độ **production**, bấm **Create**.
   Sau đó mở thẻ **Rules**, xoá hết, dán nội dung https://raw.githubusercontent.com/DuongNguyen0905/tan-lua/main/firestore.rules rồi bấm **Publish**.
4. Bánh răng cạnh **Project Overview → Project settings**. Kéo xuống **Your apps**, bấm biểu tượng web `</>`, đặt tên `tan-lua`, bấm **Register app**.
   Màn hình hiện đoạn `const firebaseConfig = { ... };` → chép cả đoạn. **Không dán đoạn này vào chat.**
5. Vào https://github.com/DuongNguyen0905/tan-lua/settings/secrets/actions → **New repository secret**. Name: `FIREBASE_CONFIG`, Secret: dán đoạn vừa chép → **Add secret**.
6. Vào https://github.com/DuongNguyen0905/tan-lua/settings/pages → mục **Source** chọn **GitHub Actions**.
7. Vào https://github.com/DuongNguyen0905/tan-lua/actions/workflows/build.yml → **Run workflow** → **Run workflow**. Khoảng 2 phút sau, trang game có nút **Đăng nhập** ở màn hình chính.

Đoạn firebaseConfig sẽ nằm công khai trong trang game: Firebase thiết kế như vậy. Dữ liệu được bảo vệ bằng luật ở bước 3 (mỗi người chỉ đọc, ghi được lượt chơi của mình).

## B. Cài ứng dụng trên điện thoại Android
1. Mở trên điện thoại: https://github.com/DuongNguyen0905/tan-lua/releases/download/apk/tan-lua.apk
2. Mở file vừa tải. Nếu máy hỏi có cho trình duyệt cài ứng dụng không: **Cài đặt → bật Cho phép từ nguồn này**, quay lại bấm **Cài đặt**.
   Nếu Play Protect cảnh báo ứng dụng lạ: **Thông tin chi tiết → Vẫn cài đặt**.
3. Mở **Tàn Lửa**. Ứng dụng luôn mở ngang. Bấm **Đăng nhập** ở màn hình chính (cầm ngang thì nút nằm ở góc trên bên phải).
   - Đã có tài khoản Tàn Lửa (tạo trên máy tính hay máy khác): thẻ **Đăng nhập**, gõ đúng email và mật khẩu đó.
   - Chưa có: chọn thẻ **Tạo tài khoản mới**, gõ email của mình và **tự đặt một mật khẩu riêng cho game** (ít nhất 6 ký tự, không phải mật khẩu Gmail), gõ lại lần nữa rồi bấm **Tạo tài khoản**. Chỉ tạo một lần, sau đó máy nào cũng chỉ cần Đăng nhập.
   - Bấm hình con mắt để xem mình đã gõ đúng mật khẩu chưa. Nên tắt bộ gõ tiếng Việt (Unikey, Telex) khi đặt mật khẩu, kẻo chữ bị đổi thành chữ có dấu và máy khác gõ lại không khớp.
   - Quên mật khẩu: gõ email rồi bấm **Quên mật khẩu?**, mở thư (xem cả mục Thư rác/Spam) để đặt mật khẩu mới.

**Cập nhật ứng dụng:** bản mới luôn ở cùng link trên. Tải về rồi cài đè lên bản đang có, **không cần gỡ** (gỡ ra sẽ mất lượt chơi chưa đồng bộ trong máy). Ứng dụng bản cũ sẽ tự hiện lời mời tải bản mới ở màn hình chính.

iPhone không cài được APK: mở https://duongnguyen0905.github.io/tan-lua/ bằng Safari rồi xoay ngang máy. Trên trình duyệt Android, lúc vào game, trang tự bật toàn màn hình và xoay ngang.

## C. Khoá ký ứng dụng
Mỗi bản APK được ký bằng cùng một khoá thì mới cài đè lên nhau được.

**Cách an toàn nhất (khuyên dùng) — lưu khoá trong GitHub Secrets (`ANDROID_KEYSTORE_B64`):**
> **Lưu ý rất quan trọng về cài đè:** Nếu đã có người cài bản APK cũ trên điện thoại, **phải mã hoá đúng file `tanlua.keystore` cũ** (nếu còn giữ) thì bản APK mới mới cài đè được mà không báo lỗi xung đột chữ ký. Nếu tạo file keystore mới, người chơi cần **đăng nhập để đồng bộ lượt chơi lên tài khoản trước**, sau đó **gỡ bản APK cũ và cài lại bản mới một lần duy nhất**.

1. **Chuẩn bị file `tanlua.keystore`:**
   - Nếu đã có sẵn file `tanlua.keystore` cũ: dùng luôn file đó (không tạo mới).
   - Nếu chưa có (chấp nhận gỡ app cũ cài lại một lần): tạo 1 file khoá duy nhất trên máy tính:
     ```
     keytool -genkeypair -keystore tanlua.keystore -storepass android -keypass android -alias tanlua -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Tan Lua" -noprompt
     ```
2. **Đổi sang chuỗi base64 một dòng và kiểm tra trước khi dán:**
   - Linux / Git Bash: `base64 -w 0 tanlua.keystore > ks.b64`
   - macOS: `base64 -i tanlua.keystore | tr -d '\n' > ks.b64`
   - Kiểm tra chuỗi hợp lệ trước khi đưa lên GitHub:
     ```
     base64 -d ks.b64 > test.keystore && keytool -list -keystore test.keystore -storepass android
     ```
     *(Thấy hiện dòng `tanlua, ... PrivateKeyEntry` là đúng; nhớ xoá `ks.b64` và `test.keystore`, không commit lên git.)*
3. **Thêm vào GitHub Secrets:**
   - Vào **Settings → Secrets and variables → Actions → New repository secret**.
   - Name: `ANDROID_KEYSTORE_B64`
   - Secret: dán toàn bộ nội dung file `ks.b64` (không thừa chữ hay khoảng trắng lạ) → **Add secret**.
4. Từ lần dựng tiếp theo, `.github/workflows/build.yml` tự động lấy khoá từ `ANDROID_KEYSTORE_B64`, tự kiểm tra `keytool -list` trước khi ký APK, và không bao giờ lo GitHub xoá bộ nhớ đệm sau 7 ngày.

**Cách dự phòng (khi chưa cài secret):**
Khoá tạm nằm trong bộ nhớ đệm của GitHub Actions (`.github/workflows/keep-key.yml` tự mở mỗi ngày để tránh bị xoá sau 7 ngày). Nếu kho không có hoạt động 60 ngày, vào **Actions → Giữ khoá ký ứng dụng → Enable workflow** để bật lại.
