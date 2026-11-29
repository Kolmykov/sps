// приёмник заявок для проверки: принимает POST, отвечает 200 и печатает поля
const http = require('http');
http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
  let b = []; req.on('data', c => b.push(c)); req.on('end', () => { console.log('POST ' + Buffer.concat(b).length + ' bytes'); require('fs').writeFileSync(process.argv[3], Buffer.concat(b)); res.writeHead(200); res.end('ok'); });
}).listen(+process.argv[2]);
