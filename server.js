/**
 * ============================================================
 * SERVER.JS - Node.js Web Server & SQL Server API Cho Rap TDMU
 * Cổng: 3000 (http://localhost:3000 & IP mạng LAN)
 * Đồng bộ dữ liệu đa thiết bị trực tiếp vào SQL Server (RapTDMU)
 * ============================================================
 */

'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');
const os = require('os');
const sqlDb = require('./sql_db');

const PORT = process.env.PORT || 3000;
const ROOT_DIR = __dirname;

let sqlReady = false;
let sqlInitError = null;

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
  '.sql': 'text/plain; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8'
};

function sendJson(res, statusCode, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', chunk => {
      raw += chunk;
      if (raw.length > 5 * 1024 * 1024) {
        reject(new Error('Body too large'));
      }
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch (e) {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

function getLanIps() {
  const ips = [];
  const ifaces = os.networkInterfaces();
  Object.keys(ifaces).forEach(name => {
    (ifaces[name] || []).forEach(info => {
      if (info.family === 'IPv4' && !info.internal) {
        ips.push({ name, address: info.address });
      }
    });
  });
  return ips;
}

async function handleApi(req, res, pathname, query) {
  if (!sqlReady) {
    try {
      await sqlDb.ensureSchemaAndSeed();
      sqlReady = true;
      sqlInitError = null;
    } catch (err) {
      sqlInitError = err.message || String(err);
      return sendJson(res, 503, { ok: false, error: 'Chưa kết nối được SQL Server', detail: sqlInitError });
    }
  }

  try {
    if (req.method === 'GET' && pathname === '/api/health') {
      const version = await sqlDb.getSyncVersion();
      return sendJson(res, 200, { ok: true, db: 'SQL Server RapTDMU', version });
    }

    if (req.method === 'GET' && pathname === '/api/state') {
      const since = query && query.since ? Number(query.since) : 0;
      const currentVersion = await sqlDb.getSyncVersion();
      if (since && since === currentVersion) {
        return sendJson(res, 200, { ok: true, changed: false, version: currentVersion });
      }
      const state = await sqlDb.getFullState();
      return sendJson(res, 200, { ok: true, changed: true, version: state.version, tables: state.tables });
    }

    if (req.method === 'POST' && pathname.startsWith('/api/table/')) {
      const tableName = pathname.slice('/api/table/'.length).trim();
      const body = await readJsonBody(req);
      const result = await sqlDb.saveTable(tableName, body.data);
      return sendJson(res, 200, result);
    }

    if (req.method === 'POST' && pathname === '/api/holds/acquire') {
      const body = await readJsonBody(req);
      const result = await sqlDb.acquireSeatHold(body);
      return sendJson(res, result.ok ? 200 : 409, result);
    }

    if (req.method === 'POST' && pathname === '/api/holds/release') {
      const body = await readJsonBody(req);
      const result = await sqlDb.releaseSeatHolds(body);
      return sendJson(res, 200, result);
    }

    if (req.method === 'POST' && pathname === '/api/holds/claim') {
      const body = await readJsonBody(req);
      const result = await sqlDb.claimGuestHolds(body);
      return sendJson(res, 200, result);
    }

    if (req.method === 'POST' && pathname === '/api/auth/register') {
      const body = await readJsonBody(req);
      const result = await sqlDb.registerAccountAtomic(body);
      return sendJson(res, result.ok ? 200 : 400, result);
    }

    if (req.method === 'POST' && pathname === '/api/orders/create') {
      const body = await readJsonBody(req);
      const result = await sqlDb.createOrderAtomic(body);
      return sendJson(res, result.ok ? 200 : 409, result);
    }

    if (req.method === 'POST' && pathname === '/api/orders/cancel') {
      const body = await readJsonBody(req);
      const result = await sqlDb.cancelOrderAtomic(body);
      return sendJson(res, result.ok ? 200 : 400, result);
    }

    return sendJson(res, 404, { ok: false, error: 'API endpoint not found' });
  } catch (err) {
    console.error('[API ERROR]', pathname, err);
    return sendJson(res, 500, { ok: false, error: err.message || 'Server error' });
  }
}

const BLOCKED_PREFIXES = ['/node_modules', '/.git', '/sql_db.js', '/server.js', '/package.json', '/package-lock.json'];

const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Allow-Private-Network', 'true');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const parsedUrl = url.parse(req.url, true);
  let pathname = decodeURIComponent(parsedUrl.pathname || '/');

  if (pathname.startsWith('/api/')) {
    handleApi(req, res, pathname, parsedUrl.query);
    return;
  }

  if (pathname === '/' || pathname === '') {
    pathname = '/index.html';
  }

  if (BLOCKED_PREFIXES.some(p => pathname.toLowerCase().startsWith(p))) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('403 Forbidden');
    return;
  }

  let filePath = path.join(ROOT_DIR, pathname);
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

    res.writeHead(200, {
      'Content-Type': contentType,
      'Cache-Control': 'no-cache'
    });
    const readStream = fs.createReadStream(filePath);
    readStream.pipe(res);
  });
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.log('================================================================');
    console.log(`[THONG BAO] Cong ${PORT} da co may chu dang chay san!`);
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

(async () => {
  try {
    await sqlDb.ensureSchemaAndSeed();
    sqlReady = true;
    console.log('[SQL SERVER] Da ket noi thanh cong toi CSDL RapTDMU!');
  } catch (err) {
    sqlInitError = err.message || String(err);
    console.error('[SQL SERVER] Canh bao chua ket noi duoc:', sqlInitError);
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log('================================================================');
    console.log('   RAP CHIEU PHIM TDMU - HE THONG DAT VE TRUC TUYEN 2026');
    console.log('   Dong bo da thiet bi qua Node.js API + SQL Server (RapTDMU)');
    console.log('================================================================');
    console.log(`[OK] Truy cap tren may nay:`);
    console.log(`   * Trang Khach Hang:  http://localhost:${PORT}/index.html`);
    console.log(`   * Trang Nhan Vien:   http://localhost:${PORT}/nhanvien.html`);
    console.log(`   * Trang Quan Ly:     http://localhost:${PORT}/quanly.html`);
    const lans = getLanIps();
    if (lans.length > 0) {
      console.log(`[OK] Truy cap tu dien thoai / may khac chung Wi-Fi (LAN):`);
      lans.forEach(l => {
        console.log(`   * [${l.name}] http://${l.address}:${PORT}/index.html`);
      });
    }
    console.log('================================================================');
    console.log('Nhan Ctrl + C de dung may chu.');
  });
})();
