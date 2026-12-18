/**
 * Đóng gói bản tĩnh (không cần server) vào dist/: web/ + data/.
 * Dùng cho Render Static Site hoặc GitHub Pages. Form góp ý tự ẩn vì không có /api.
 * Chạy: npm run build
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
fs.rmSync(DIST, { recursive: true, force: true });
fs.cpSync(path.join(ROOT, 'web'), DIST, { recursive: true });
fs.cpSync(path.join(ROOT, 'data'), path.join(DIST, 'data'), { recursive: true });
// Mark the page as static so web/js/app.js skips GET /api/health (it would only return 404 here)
const INDEX = path.join(DIST, 'index.html');
const page = fs.readFileSync(INDEX, 'utf8');
if (!page.includes('<html lang="vi">')) throw new Error('dist/index.html: không tìm thấy <html lang="vi"> để đánh dấu bản tĩnh');
fs.writeFileSync(INDEX, page.replace('<html lang="vi">', '<html lang="vi" data-static>'));
const count = (dir) => fs.readdirSync(dir, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? count(path.join(dir, e.name)) : 1), 0);
console.log(`Đã tạo dist/ với ${count(DIST)} file.`);
