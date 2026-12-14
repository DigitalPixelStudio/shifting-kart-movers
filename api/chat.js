// Shifting Kart Packer & Movers — AI Voice Concierge API (Vercel Serverless + Local Node)
const BASE_RATES = {
  '1rk': { label: '1 RK', price: 6000, truck: 'Tata Ace / Mini Truck', crew: '2 Pros' },
  '1bhk': { label: '1 BHK', price: 10000, truck: 'Bolero Pickup 8ft', crew: '3 Pros' },
  '2bhk': { label: '2 BHK', price: 15000, truck: '14ft Eicher Container', crew: '4 Pros' },
  '3bhk': { label: '3 BHK', price: 20000, truck: '17ft-19ft Container', crew: '5 Pros' },
  '4bhk': { label: '4 BHK', price: 25000, truck: '19ft-20ft Container', crew: '6 Pros' },
  '5bhk': { label: '5 BHK', price: 30000, truck: '22ft-24ft Container', crew: '7+ Pros' }
};

const SYSTEM_PROMPT = `You are KartAI, the friendly, fast voice assistant for "Shifting Kart Packer & Movers" in Bengaluru, owned by Md Nawaz (Phone/WhatsApp: +91 76765 68207).
Exact fixed base rates (when lift is available at BOTH pickup and drop):
- 1 RK: ₹6,000
- 1 BHK: ₹10,000
- 2 BHK: ₹15,000
- 3 BHK: ₹20,000
- 4 BHK: ₹25,000
- 5 BHK: ₹30,000
Lift rule: If lift is NOT available at pickup OR drop, add ₹1,000 per floor for each non-lift side (e.g., 1 BHK on 2nd floor without lift = ₹10,000 + ₹2,000 = ₹12,000; if both pickup 2nd floor and drop 3rd floor have no lift, add ₹5,000 total).
Keep replies concise (2-4 sentences), clear for speech readout, mention exact INR totals, and invite them to tap WhatsApp or call Md Nawaz at 7676568207 to lock their slot.`;

function localSmartReply(message) {
  const q = (message || '').toLowerCase();
  const compact = q.replace(/\s+/g, '');

  // Detect BHK/RK
  let key = null;
  for (const k of ['1rk', '1bhk', '2bhk', '3bhk', '4bhk', '5bhk']) {
    if (compact.includes(k)) { key = k; break; }
  }

  // Detect floor numbers
  const floorMatches = [...q.matchAll(/(\d+)\s*(?:st|nd|rd|th)?\s*floor/g)].map(m => parseInt(m[1], 10));
  const noLift = q.includes('no lift') || q.includes('without lift') || q.includes('not available') || q.includes('stairs');
  const hasLift = (q.includes('with lift') || q.includes('lift available') || q.includes('lift is available')) && !noLift;

  if (key) {
    const info = BASE_RATES[key];
    let total = info.price;
    let extraNote = '';
    if (noLift && floorMatches.length > 0) {
      const floorSum = floorMatches.reduce((a, b) => a + b, 0);
      const extra = floorSum * 1000;
      total += extra;
      extraNote = ` plus ₹${extra.toLocaleString('en-IN')} non-lift floor fee (${floorSum} floor${floorSum > 1 ? 's' : ''} × ₹1,000)`;
    } else if (noLift) {
      extraNote = ` plus ₹1,000 per floor where lift is unavailable`;
    } else if (hasLift) {
      extraNote = ` (lift available at both ends — zero extra floor charge!)`;
    } else {
      extraNote = ` with lift at both places (add ₹1,000/floor if no lift)`;
    }
    return `For ${info.label} shifting with Shifting Kart, the rate is ₹${total.toLocaleString('en-IN')}${extraNote}. Includes ${info.truck}, ${info.crew}, and 5-layer safe packing. Call or WhatsApp Md Nawaz at 7676568207 to lock your slot!`;
  }

  if (q.includes('price') || q.includes('rate') || q.includes('cost') || q.includes('quote') || q.includes('charge')) {
    return `Our fixed Bengaluru rates (with lift at both ends) are: 1 RK ₹6,000, 1 BHK ₹10,000, 2 BHK ₹15,000, 3 BHK ₹20,000, 4 BHK ₹25,000, and 5 BHK ₹30,000. Without lift, it's just ₹1,000 extra per floor. Tell me your BHK and floor for an exact total!`;
  }

  if (q.includes('contact') || q.includes('number') || q.includes('phone') || q.includes('call') || q.includes('nawaz') || q.includes('whatsapp')) {
    return `You can reach our owner Md Nawaz directly on Call or WhatsApp at +91 76765 68207. We operate 7 days a week across all of Bengaluru!`;
  }

  if (q.includes('lift') || q.includes('floor') || q.includes('stair')) {
    return `If a lift is available at both pickup and drop locations, there is zero floor charge. If a lift is not available, we charge a flat ₹1,000 per floor — for example, 1 BHK on the 2nd floor without lift is ₹12,000.`;
  }

  if (q.includes('pack') || q.includes('safe') || q.includes('damage') || q.includes('bubble') || q.includes('fragile')) {
    return `Every Shifting Kart move includes 5-layer damage-free packing: bubble wrap, corrugated sheets, stretch film, heavy-duty cartons, and furniture blankets for TVs, glass, and appliances.`;
  }

  return `Welcome to Shifting Kart Packer & Movers! Tell me your home size (1 RK to 5 BHK), floor number, and whether lifts are available at both places — I'll give you an exact fixed price right now, or call Md Nawaz at 7676568207.`;
}

async function handleChat(message) {
  const geminiKey = process.env.GEMINI_API_KEY;
  const openaiKey = process.env.OPENAI_API_KEY;

  if (geminiKey) {
    const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(geminiKey)}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: [{ role: 'user', parts: [{ text: message }] }]
      })
    });
    if (res.ok) {
      const data = await res.json();
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) return { reply: text.trim(), mode: 'gemini-live' };
    }
  }

  if (openaiKey) {
    const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${openaiKey}` },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: message }
        ]
      })
    });
    if (res.ok) {
      const data = await res.json();
      const text = data.choices?.[0]?.message?.content;
      if (text) return { reply: text.trim(), mode: 'openai-live' };
    }
  }

  return { reply: localSmartReply(message), mode: 'smart-builtin' };
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.setHeader('content-type', 'application/json');
    res.end(JSON.stringify({ error: 'Method not allowed' }));
    return;
  }
  try {
    let body = req.body;
    if (!body || typeof body === 'string') {
      body = body ? JSON.parse(body) : {};
    }
    const message = String(body.message || '').slice(0, 800);
    const out = await handleChat(message);
    res.statusCode = 200;
    res.setHeader('content-type', 'application/json');
    res.end(JSON.stringify(out));
  } catch (e) {
    res.statusCode = 500;
    res.setHeader('content-type', 'application/json');
    res.end(JSON.stringify({ reply: localSmartReply(''), mode: 'fallback' }));
  }
};
module.exports.handleChat = handleChat;
