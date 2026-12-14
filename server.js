const http = require('http');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { handleChat } = require('./api/chat');

const PORT = Number(process.env.PORT || 8780);
const ROOT = __dirname;
const LEADS_FILE = path.join(ROOT, 'leads.jsonl');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml'
};

const COMPRESSIBLE = new Set(['.html', '.css', '.js', '.json', '.xml', '.txt', '.svg', '.webmanifest']);

const CLEAN_ROUTES = {
  '/': '/index.html',
  '/services': '/services.html',
  '/areas': '/areas.html',
  '/contact': '/contact.html',
  '/privacy': '/privacy.html',
  '/terms': '/terms.html'
};

function setSecurityHeaders(res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), geolocation=()');
}

http.createServer(async (req, res) => {
  setSecurityHeaders(res);
  const urlPath = (req.url || '/').split('?')[0].replace(/\/+$/, '') || '/';

  if (req.method === 'POST' && urlPath === '/api/chat') {
    let raw = '';
    req.on('data', (c) => { raw += c; });
    req.on('end', async () => {
      try {
        const { message } = JSON.parse(raw || '{}');
        const out = await handleChat(String(message || ''));
        res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
        res.end(JSON.stringify(out));
      } catch (e) {
        res.writeHead(400, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ error: e.message }));
      }
    });
    return;
  }

  if (req.method === 'POST' && urlPath === '/api/lead') {
    let raw = '';
    req.on('data', (c) => { raw += c; });
    req.on('end', () => {
      try {
        const data = JSON.parse(raw || '{}');
        const entry = {
          ts: new Date().toISOString(),
          name: String(data.name || '').slice(0, 80),
          phone: String(data.phone || '').slice(0, 20),
          bhk: String(data.bhk || '1bhk').slice(0, 20),
          pickupPin: String(data.pickupPin || '').slice(0, 10),
          dropPin: String(data.dropPin || '').slice(0, 10),
          notes: String(data.notes || '').slice(0, 240),
          utm: data.utm || {},
          page: String(data.page || '/')
        };
        fs.appendFileSync(LEADS_FILE, JSON.stringify(entry) + '\n');
        res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
        res.end(JSON.stringify({ ok: true, id: Date.now(), message: 'Callback request saved! Md Nawaz will call you shortly.' }));
      } catch (e) {
        res.writeHead(400, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ ok: false, error: e.message }));
      }
    });
    return;
  }

  if (req.method === 'GET' && urlPath === '/api/seo-kit') {
    const kitPath = path.join(ROOT, 'ads-keywords.json');
    if (fs.existsSync(kitPath)) {
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=3600' });
      fs.createReadStream(kitPath).pipe(res);
      return;
    }
  }

  const mapped = CLEAN_ROUTES[urlPath] || urlPath;
  const safePath = path.normalize(mapped).replace(/^(\.\.[/\\])+/, '');
  const filePath = path.join(ROOT, safePath);

  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    const ext = path.extname(filePath).toLowerCase();
    const isDynamic = ['.html', '.css', '.js', '.webmanifest'].includes(ext);
    const headers = {
      'content-type': MIME[ext] || 'application/octet-stream',
      'cache-control': isDynamic ? 'no-store, must-revalidate' : 'public, max-age=604800, immutable'
    };

    const acceptEnc = String(req.headers['accept-encoding'] || '');
    if (COMPRESSIBLE.has(ext) && acceptEnc.includes('gzip')) {
      headers['content-encoding'] = 'gzip';
      headers['vary'] = 'Accept-Encoding';
      res.writeHead(200, headers);
      fs.createReadStream(filePath).pipe(zlib.createGzip()).pipe(res);
      return;
    }

    res.writeHead(200, headers);
    fs.createReadStream(filePath).pipe(res);
    return;
  }

  res.writeHead(404, { 'content-type': 'text/html; charset=utf-8' });
  res.end('<h1>404 — Page Not Found</h1><p><a href="/">Return to Shifting Kart Packer &amp; Movers</a></p>');
}).listen(PORT, 'localhost', () => {
  console.log(`Shifting Kart Packer & Movers v10 SEO/Ads Server live at http://localhost:${PORT}/`);
});
