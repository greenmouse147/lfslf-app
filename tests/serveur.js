/* Sert le dépôt sous /lfslf-app/, comme GitHub Pages : un chemin absolu donnerait une erreur 404. */
const http = require('http'), fs = require('fs'), path = require('path');
const racine = path.join(__dirname, '..'), base = '/lfslf-app/';
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2' };

http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);
  let f = url.startsWith(base) ? path.join(racine, url.slice(base.length)) : '';
  if (url.endsWith('/')) f = f && path.join(f, 'index.html');
  if (!f.startsWith(racine) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
}).listen(8123, '127.0.0.1');
