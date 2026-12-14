// Shifting Kart Packer & Movers — Instant Callback Lead Capture (Vercel Serverless + Local)
module.exports = async function handler(req, res) {
  res.setHeader('content-type', 'application/json; charset=utf-8');
  res.setHeader('cache-control', 'no-store');
  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.end(JSON.stringify({ ok: false, error: 'Method not allowed' }));
    return;
  }
  try {
    let body = req.body;
    if (!body || typeof body === 'string') {
      body = body ? JSON.parse(body) : {};
    }
    const entry = {
      ts: new Date().toISOString(),
      name: String(body.name || '').slice(0, 80),
      phone: String(body.phone || '').slice(0, 20),
      bhk: String(body.bhk || '1bhk').slice(0, 20),
      pickupPin: String(body.pickupPin || '').slice(0, 10),
      dropPin: String(body.dropPin || '').slice(0, 10),
      notes: String(body.notes || '').slice(0, 240),
      utm: body.utm || {},
      page: String(body.page || '/')
    };
    console.log('[SHIFTING_KART_LEAD]', JSON.stringify(entry));
    res.statusCode = 200;
    res.end(JSON.stringify({
      ok: true,
      id: Date.now(),
      message: 'Callback request saved! Md Nawaz (+91 76765 68207) will call you shortly.'
    }));
  } catch (e) {
    res.statusCode = 400;
    res.end(JSON.stringify({ ok: false, error: e.message }));
  }
};
