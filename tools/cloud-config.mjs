// Tạo cloud-config.json cho trang game từ bí mật FIREBASE_CONFIG của kho GitHub (dán nguyên đoạn firebaseConfig từ Firebase).
// Chỉ in tên các trường, không bao giờ in giá trị.
import { writeFileSync } from 'node:fs';
const raw = process.env.FIREBASE_CONFIG ?? '', out = {};
for (const m of raw.matchAll(/["']?(apiKey|authDomain|projectId|appId)["']?\s*:\s*["']([^"']+)["']/g)) out[m[1]] = m[2].trim();
const miss = ['apiKey', 'authDomain', 'projectId', 'appId'].filter((k) => !out[k]);
if (miss.length) { console.error('Bí mật FIREBASE_CONFIG thiếu: ' + miss.join(', ') + '. Hãy dán nguyên đoạn firebaseConfig trong Firebase (Cài đặt dự án → Ứng dụng của bạn).'); process.exit(1); }
writeFileSync(process.argv[2] ?? 'cloud-config.json', JSON.stringify(out) + '\n'); console.log('Đã tạo cấu hình tài khoản với các trường: ' + Object.keys(out).join(', '));
