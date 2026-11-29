const http = require('http'), fs = require('fs'), path = require('path'), zlib = require('zlib');
const root = process.argv[2], port = +process.argv[3];
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.woff2': 'font/woff2', '.webp': 'image/webp', '.png': 'image/png' };
http.createServer((req, res) => {
  let f = path.join(root, decodeURIComponent(req.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html';
  fs.readFile(f, (e, d) => {
    if (e) { res.writeHead(404); return res.end(); }
    const ext = path.extname(f); const h = { 'Content-Type': types[ext] || 'application/octet-stream' };
    if (['.html', '.js'].includes(ext)) { d = zlib.gzipSync(d, { level: 9 }); h['Content-Encoding'] = 'gzip'; }
    h['Content-Length'] = d.length; res.writeHead(200, h); res.end(d);
  });
}).listen(port);
