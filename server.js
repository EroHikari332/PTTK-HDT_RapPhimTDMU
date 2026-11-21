/**
 * ============================================================
 * SERVER.JS - Node.js Localhost Web Server Cho Rap TDMU
 * Cổng: 3000 (http://localhost:3000)
 * Sử dụng thư viện chuẩn của Node.js (http, fs, path, url)
 * Không cần npm install
 * ============================================================
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const PORT = process.env.PORT || 3000;
const ROOT_DIR = __dirname;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.sql': 'text/plain; charset=utf-8'
};

const server = http.createServer((req, res) => {
  // CORS Headers để hỗ trợ các request nội bộ
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const parsedUrl = url.parse(req.url);
  let pathname = decodeURIComponent(parsedUrl.pathname);

  // Mặc định chuyển hướng root về index.html
  if (pathname === '/' || pathname === '') {
    pathname = '/index.html';
  }

  let filePath = path.join(ROOT_DIR, pathname);

  // Ngăn chặn path traversal attack ra ngoài thư mục root
  if (!filePath.startsWith(ROOT_DIR)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('403 Cấm truy cập!');
    return;
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(`
        <!DOCTYPE html>
        <html lang="vi">
        <head>
          <meta charset="utf-8" />
          <title>404 Không tìm thấy trang - Rạp TDMU</title>
          <style>
            body { font-family: sans-serif; background: #0b132b; color: #fff; text-align: center; padding: 50px; }
            a { color: #38bdf8; text-decoration: none; font-weight: bold; }
          </style>
        </head>
        <body>
          <h1>404 - Không tìm thấy trang: ${pathname}</h1>
          <p><a href="/index.html">← Quay lại Trang Chủ Khách Hàng (index.html)</a></p>
          <p><a href="/nhanvien.html">→ Phân hệ Nhân Viên (nhanvien.html)</a></p>
          <p><a href="/quanly.html">→ Phân hệ Quản Lý (quanly.html)</a></p>
        </body>
        </html>
      `);
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    res.writeHead(200, { 'Content-Type': contentType });
    const readStream = fs.createReadStream(filePath);
    readStream.pipe(res);
  });
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.log('================================================================');
    console.log(`[THONG BAO] Cong ${PORT} da co may chu dang chay san!`);
    console.log(`Ban co the truy cap ngay vao he thong tai:`);
    console.log(`   * Trang Khach Hang:  http://localhost:${PORT}/index.html`);
    console.log(`   * Trang Nhan Vien:   http://localhost:${PORT}/nhanvien.html`);
    console.log(`   * Trang Quan Ly:     http://localhost:${PORT}/quanly.html`);
    console.log('================================================================');
    process.exit(0);
  } else {
    console.error('[LOI MAY CHU]:', err);
    process.exit(1);
  }
});

server.listen(PORT, () => {
  console.log('================================================================');
  console.log('   RAP CHIEU PHIM TDMU - HE THONG DAT VE TRUC TUYEN 2026');
  console.log('   Truong Dai hoc Thu Dau Mot - Nhom Do An Huong Doi Tuong');
  console.log('================================================================');
  console.log(`[OK] May chu dang chay tai dia chi:`);
  console.log(`   * Trang Khach Hang:  http://localhost:${PORT}/index.html`);
  console.log(`   * Trang Nhan Vien:   http://localhost:${PORT}/nhanvien.html`);
  console.log(`   * Trang Quan Ly:     http://localhost:${PORT}/quanly.html`);
  console.log('================================================================');
  console.log('Nhan Ctrl + C de dung may chu.');
});
