const fs = require('fs');
const path = require('path');

module.exports = function handler(req, res) {
  const kitPath = path.join(process.cwd(), 'ads-keywords.json');
  res.setHeader('content-type', 'application/json; charset=utf-8');
  res.setHeader('cache-control', 'public, max-age=3600');
  if (fs.existsSync(kitPath)) {
    res.statusCode = 200;
    res.end(fs.readFileSync(kitPath, 'utf8'));
    return;
  }
  res.statusCode = 404;
  res.end(JSON.stringify({ error: 'SEO kit not found' }));
};
