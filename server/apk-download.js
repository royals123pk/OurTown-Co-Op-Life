import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const PORT = Number(process.env.APK_PORT || 8090);
const APK_PATH = path.resolve(
  process.cwd(),
  'android',
  'app',
  'build',
  'outputs',
  'apk',
  'debug',
  'app-debug.apk'
);

const server = http.createServer((req, res) => {
  if (req.url === '/OurTown-MetroLife-v2.0.apk' || req.url === '/download') {
    if (!fs.existsSync(APK_PATH)) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('APK file not found.');
      return;
    }
    const stat = fs.statSync(APK_PATH);
    res.writeHead(200, {
      'Content-Type': 'application/vnd.android.package-archive',
      'Content-Disposition': 'attachment; filename="OurTown-MetroLife-v2.0.apk"',
      'Content-Length': stat.size
    });
    fs.createReadStream(APK_PATH).pipe(res);
    return;
  }

  const sizeMb = fs.existsSync(APK_PATH) ? (fs.statSync(APK_PATH).size / (1024 * 1024)).toFixed(2) : '0';
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(`<!doctype html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Download OurTown 2.0 APK</title>
  <style>
    body { font-family: system-ui, sans-serif; background: #0f172a; color: #f8fafc; display: flex; min-height: 100vh; align-items: center; justify-content: center; margin: 0; padding: 20px; }
    .card { background: #1e293b; border-radius: 24px; padding: 28px; max-width: 420px; width: 100%; text-align: center; box-shadow: 0 20px 50px rgba(0,0,0,0.4); }
    .btn { display: inline-block; margin-top: 18px; background: linear-gradient(135deg, #f43f5e, #fb7185); color: #fff; text-decoration: none; font-weight: 700; padding: 14px 24px; border-radius: 16px; font-size: 16px; }
  </style>
</head>
<body>
  <div class="card">
    <h1 style="margin:0 0 8px;">OurTown 2.0</h1>
    <p style="color:#cbd5e1; margin:0 0 12px;">Modern Metropolitan Life Simulator (Android APK)</p>
    <p style="color:#94a3b8; font-size:14px;">File size: ${sizeMb} MB</p>
    <a class="btn" href="/OurTown-MetroLife-v2.0.apk">Download APK</a>
  </div>
</body>
</html>`);
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`APK download server listening on http://0.0.0.0:${PORT}/OurTown-MetroLife-v2.0.apk`);
});
