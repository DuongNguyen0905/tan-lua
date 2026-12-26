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
3. Mở **Tàn Lửa**, bấm **Đăng nhập**, dùng cùng email và mật khẩu như trên máy tính.

Bản mới luôn ở cùng link, tải về cài đè lên là được. iPhone không cài được APK: mở https://duongnguyen0905.github.io/tan-lua/ bằng Safari.
