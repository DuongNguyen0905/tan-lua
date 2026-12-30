// G: sổ đăng ký dùng chung. Mọi hệ thống gắn mình vào đây lúc khởi động (xem docs/CONTRACT.md).
import { Bus } from './bus.js';
export const G = {
  bus: new Bus(),
  state: 'boot',        // boot | title | loading | play | dead | win
  app: +(globalThis.navigator?.userAgent?.match(/TanLuaApp\/(\d+)/)?.[1] ?? 0), // vỏ ứng dụng Android: số phiên bản (0 là đang chơi trên trình duyệt)
  appCode: +(globalThis.navigator?.userAgent?.match(/TanLuaBuild\/(\d+)/)?.[1] ?? 0), // mã bản dựng APK (versionCode) để kiểm tra cập nhật tuỳ chọn
  paused: false,        // UI toàn màn hình đang mở
  timeScale: 1,         // hiệu ứng chậm
  now: 0,               // giây chơi (đã nhân timeScale)
  real: 0,              // giây thật
  dt: 0,
  opts: null,           // tuỳ chọn ván hiện tại { mode, diff, cls, seed, name, slot }
  rules: null,          // luật của chế độ + độ khó (data/modes.js)
  settings: null,       // cài đặt người chơi (systems/settings.js)
  world: null,          // màn hiện tại (world/levels.js)
  player: null,
  systems: [],          // danh sách hệ thống theo thứ tự cập nhật
  register(s) { this.systems.push(s); this[s.id] = s; return s; },
  get col() { return this.world?.col; },
  get nav() { return this.world?.nav; },
};
