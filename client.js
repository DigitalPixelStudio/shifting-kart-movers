// Shifting Kart Packer & Movers v7 — Milky White Default + Dark Toggle + Zoomed 3D + Guided Web Tour + 120 FPS
const OWNER_PHONE = '917676568207';
const RATES = {
  '1rk':  { label: '1 RK / Studio', base: 6000,  truck: 'Tata Ace / Mini Truck', crew: '2 Trained Movers' },
  '1bhk': { label: '1 BHK Home',    base: 10000, truck: 'Bolero Pickup (8ft)', crew: '3 Trained Movers' },
  '2bhk': { label: '2 BHK Home',    base: 15000, truck: '14ft Eicher Container', crew: '4 Trained Movers' },
  '3bhk': { label: '3 BHK Home',    base: 20000, truck: '17ft–19ft Container', crew: '5 Trained Movers' },
  '4bhk': { label: '4 BHK Home',    base: 25000, truck: '19ft–20ft Container', crew: '6 Trained Movers' },
  '5bhk': { label: '5 BHK / Villa', base: 30000, truck: '22ft–24ft Container', crew: '7+ Trained Movers' }
};

const BLR_PINCODES = {
  '560051': 'Shivajinagar (HQ)', '560001': 'MG Road / Central', '560008': 'Halasuru / Ulsoor',
  '560038': 'Indiranagar', '560066': 'Whitefield', '560037': 'Marathahalli',
  '560034': 'Koramangala', '560102': 'HSR Layout', '560076': 'BTM Layout',
  '560100': 'Electronic City', '560011': 'Jayanagar', '560078': 'JP Nagar',
  '560024': 'Hebbal', '560064': 'Yelahanka', '560032': 'RT Nagar',
  '560010': 'Rajajinagar', '560003': 'Malleshwaram', '560040': 'Vijayanagar',
  '560022': 'Yeshwanthpur', '560048': 'Mahadevapura', '560036': 'KR Puram',
  '560103': 'Bellandur', '560087': 'Varthur', '560005': 'Frazer Town',
  '560025': 'Richmond Town', '560043': 'Kalyan Nagar', '560045': 'Nagawara / Manyata'
};

const state = {
  bhk: '1bhk',
  pickupFloor: 1,
  pickupLift: true,
  dropFloor: 1,
  dropLift: true,
  addons: new Set(),
  displayedPrice: 10000
};

// 0. Theme Engine (Milky White Default, Dark/Black Mode Toggleable)
const themeBtn = document.getElementById('themeToggleBtn');
function applyTheme(mode) {
  if (mode === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
    if (themeBtn) themeBtn.innerHTML = '☀️ <span>White</span>';
  } else {
    document.documentElement.removeAttribute('data-theme');
    if (themeBtn) themeBtn.innerHTML = '🌙 <span>Black</span>';
  }
  try { localStorage.setItem('sk-theme', mode); } catch {}
}
const savedTheme = (() => { try { return localStorage.getItem('sk-theme'); } catch { return null; } })();
applyTheme(savedTheme === 'dark' ? 'dark' : 'light');
themeBtn?.addEventListener('click', () => {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  applyTheme(isDark ? 'light' : 'dark');
});

// 1. 120 FPS Scroll Progress Bar
const progressBar = document.getElementById('scrollProgress');
let ticking = false;
window.addEventListener('scroll', () => {
  if (!ticking) {
    requestAnimationFrame(() => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      const pct = h > 0 ? Math.min(1, Math.max(0, window.scrollY / h)) : 0;
      if (progressBar) progressBar.style.transform = `scaleX(${pct})`;
      ticking = false;
    });
    ticking = true;
  }
}, { passive: true });

// 2. GPU Scroll Reveal Observer
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) {
      e.target.classList.add('in-view');
      io.unobserve(e.target);
    }
  });
}, { threshold: 0.08 });
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

// 3. Subtle 3D Tilt on Hero Card
const tiltCard = document.querySelector('[data-tilt]');
if (tiltCard) {
  tiltCard.addEventListener('mousemove', (e) => {
    const r = tiltCard.getBoundingClientRect();
    const rx = ((e.clientY - r.top) / r.height - 0.5) * -5;
    const ry = ((e.clientX - r.left) / r.width - 0.5) * 5;
    tiltCard.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg)`;
  });
  tiltCard.addEventListener('mouseleave', () => {
    tiltCard.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg)';
  });
}

// 4. Zoomed-In 120 FPS Interactive 3D Models (Drag/Swipe 360° — Zero Idle CPU Loop)
function register3DStage(stageId, rigId, initX, initY, zoomScale) {
  const stage = document.getElementById(stageId);
  const rig = document.getElementById(rigId);
  if (!stage || !rig) return;
  let rx = initX, ry = initY, dragging = false, lx = 0, ly = 0;

  const getScale = () => {
    const w = window.innerWidth;
    if (w <= 420) return +(zoomScale * 0.78).toFixed(2);
    if (w <= 640) return +(zoomScale * 0.88).toFixed(2);
    if (w <= 1024) return +(zoomScale * 0.94).toFixed(2);
    return zoomScale;
  };
  const render = () => {
    const sc = getScale();
    rig.style.transform = `scale3d(${sc}, ${sc}, ${sc}) rotateX(${rx}deg) rotateY(${ry}deg)`;
  };
  render();
  window.addEventListener('resize', render, { passive: true });

  stage.addEventListener('pointerdown', (e) => {
    dragging = true; lx = e.clientX; ly = e.clientY;
    stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    ry += (e.clientX - lx) * 0.65;
    rx -= (e.clientY - ly) * 0.5;
    rx = Math.max(-75, Math.min(75, rx));
    lx = e.clientX; ly = e.clientY;
    render();
  });
  const stop = () => { dragging = false; };
  stage.addEventListener('pointerup', stop);
  stage.addEventListener('pointercancel', stop);
}
register3DStage('truckStage', 'truckRig', -14, -30, 1.24);
register3DStage('boxStage',   'boxRig',   -18,  34, 1.28);
register3DStage('liftStage',  'liftRig',  -12, -26, 1.22);
register3DStage('crateStage', 'crateRig', -14,  28, 1.26);

// 5. Smooth 120 FPS Auto-Scroll Web Tour (Stops Immediately on Touch / Wheel / Stop)
const TOUR_SECTIONS = [
  { id: 'top', label: 'Hero & Quick Quote' },
  { id: 'calculator', label: 'Dual-Pincode & Lift Calculator' },
  { id: 'models3d', label: '4 Interactive 3D Models' },
  { id: 'pricing', label: 'Fixed Rate Cards' },
  { id: 'services', label: 'Blue-Uniform Shifting Crew' },
  { id: 'special-services', label: 'Office, Intercity & Storage' },
  { id: 'process', label: '4-Step Shifting Process' },
  { id: 'reviews', label: 'Bengaluru Family Reviews' },
  { id: 'location', label: 'Shivajinagar HQ Map (560051)' },
  { id: 'faq', label: 'Frequently Asked Questions' }
];

const tourHud = document.getElementById('tourHud');
const tourHudSection = document.getElementById('tourHudSection');
const tourSpeedBtn = document.getElementById('tourSpeedBtn');
const tourStopBtn = document.getElementById('tourStopBtn');

let tourRunning = false;
let tourRaf = null;
let tourLastTs = 0;
let tourSpeed = 260; // px per second (snappy, smooth 120 FPS speed)
let tourFloatY = 0;

function updateTourSectionLabel() {
  if (!tourHudSection) return;
  const mid = window.scrollY + window.innerHeight * 0.35;
  let active = TOUR_SECTIONS[0].label;
  for (let i = 0; i < TOUR_SECTIONS.length; i++) {
    const el = document.getElementById(TOUR_SECTIONS[i].id);
    if (el && el.offsetTop <= mid) active = TOUR_SECTIONS[i].label;
  }
  tourHudSection.textContent = `✨ Web Tour: ${active}`;
}

function stopAutoTour() {
  if (!tourRunning) return;
  tourRunning = false;
  if (tourRaf) { cancelAnimationFrame(tourRaf); tourRaf = null; }
  tourHud?.classList.remove('open');
  document.querySelectorAll('[data-start-tour]').forEach((b) => {
    if (b.classList.contains('tool-pill')) b.innerHTML = '✨ <span>Tour</span>';
  });
}

function stepAutoTour(ts) {
  if (!tourRunning) return;
  if (!tourLastTs) tourLastTs = ts;
  const dt = Math.min(0.05, (ts - tourLastTs) / 1000);
  tourLastTs = ts;

  const maxY = document.documentElement.scrollHeight - window.innerHeight;
  if (tourFloatY >= maxY - 2) {
    stopAutoTour();
    return;
  }
  tourFloatY = Math.min(maxY, tourFloatY + tourSpeed * dt);
  window.scrollTo({ top: tourFloatY, behavior: 'auto' });
  updateTourSectionLabel();
  tourRaf = requestAnimationFrame(stepAutoTour);
}

function startAutoTour() {
  if (tourRunning) { stopAutoTour(); return; }
  const maxY = document.documentElement.scrollHeight - window.innerHeight;
  if (window.scrollY >= maxY - 60) {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }
  tourFloatY = window.scrollY;
  tourRunning = true;
  tourLastTs = 0;
  tourHud?.classList.add('open');
  updateTourSectionLabel();
  document.querySelectorAll('[data-start-tour]').forEach((b) => {
    if (b.classList.contains('tool-pill')) b.innerHTML = '⏹ <span>Stop</span>';
  });
  tourRaf = requestAnimationFrame(stepAutoTour);
}

document.querySelectorAll('[data-start-tour]').forEach((b) => {
  b.addEventListener('click', (e) => { e.stopPropagation(); startAutoTour(); });
});
tourStopBtn?.addEventListener('click', (e) => { e.stopPropagation(); stopAutoTour(); });
tourSpeedBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  if (tourSpeed === 260) { tourSpeed = 420; tourSpeedBtn.textContent = '1.6× Turbo'; }
  else if (tourSpeed === 420) { tourSpeed = 170; tourSpeedBtn.textContent = '0.7× Calm'; }
  else { tourSpeed = 260; tourSpeedBtn.textContent = '1× Fast'; }
});

// Immediately stop tour if user touches display, scrolls with wheel, or presses any key
['touchstart', 'pointerdown', 'wheel'].forEach((evt) => {
  window.addEventListener(evt, (e) => {
    if (!tourRunning) return;
    if (e.target && (e.target.closest?.('#tourHud') || e.target.closest?.('[data-start-tour]'))) return;
    stopAutoTour();
  }, { passive: true, capture: true });
});
window.addEventListener('keydown', () => { if (tourRunning) stopAutoTour(); });

// 6. Pincode Resolver
function resolvePin(pinInputId, areaInputId, badgeId) {
  const pinEl = document.getElementById(pinInputId);
  const areaEl = document.getElementById(areaInputId);
  const badgeEl = document.getElementById(badgeId);
  if (!pinEl || !badgeEl) return;
  const val = pinEl.value.replace(/\D/g, '').slice(0, 6);
  pinEl.value = val;
  if (val.length === 6) {
    if (BLR_PINCODES[val]) {
      badgeEl.textContent = `✓ ${BLR_PINCODES[val]} — Instant Dispatch Available`;
      badgeEl.style.color = 'var(--green)';
      if (areaEl) areaEl.value = `${BLR_PINCODES[val]}, Bengaluru`;
    } else if (val.startsWith('560')) {
      badgeEl.textContent = `✓ Bengaluru Zone (${val}) — Serviceable`;
      badgeEl.style.color = 'var(--green)';
    } else {
      badgeEl.textContent = `✓ Intercity Route (${val}) — Custom Truck Ready`;
      badgeEl.style.color = 'var(--gold)';
    }
  } else if (val.length > 0) {
    badgeEl.textContent = 'Enter 6-digit pincode...';
    badgeEl.style.color = 'var(--muted)';
  } else {
    badgeEl.textContent = '';
  }
  updateQuote();
}

// 7. Smooth Animated Price Counter
function animatePrice(target) {
  const el = document.getElementById('totalPrice');
  if (!el) return;
  const start = state.displayedPrice;
  const diff = target - start;
  const startTs = performance.now();
  const dur = 240;
  function step(now) {
    const t = Math.min(1, (now - startTs) / dur);
    const eased = 1 - Math.pow(1 - t, 3);
    const val = Math.round(start + diff * eased);
    el.textContent = '₹' + val.toLocaleString('en-IN');
    if (t < 1) requestAnimationFrame(step);
    else state.displayedPrice = target;
  }
  requestAnimationFrame(step);
}

// 8. Dual-Lift & Pincode Quote Engine
function updateQuote() {
  const info = RATES[state.bhk];
  const pFee = state.pickupLift ? 0 : state.pickupFloor * 1000;
  const dFee = state.dropLift ? 0 : state.dropFloor * 1000;
  const total = info.base + pFee + dFee;

  animatePrice(total);
  document.getElementById('sumBhkLabel').textContent = info.label;
  document.getElementById('sumBase').textContent = '₹' + info.base.toLocaleString('en-IN');
  document.getElementById('sumPickupFee').textContent = state.pickupLift
    ? '₹0 (Lift Available)'
    : `+₹${pFee.toLocaleString('en-IN')} (Floor ${state.pickupFloor}, No Lift)`;
  document.getElementById('sumDropFee').textContent = state.dropLift
    ? '₹0 (Lift Available)'
    : `+₹${dFee.toLocaleString('en-IN')} (Floor ${state.dropFloor}, No Lift)`;
  document.getElementById('sumTruck').textContent = `Included: ${info.truck} • ${info.crew} • 5-Layer Safe Packing`;

  const bothStatus = document.getElementById('liftStatusNote');
  if (state.pickupLift && state.dropLift) {
    bothStatus.textContent = 'Lift available at BOTH locations — Base fixed rate applied!';
    bothStatus.style.color = 'var(--green)';
  } else {
    bothStatus.textContent = 'Non-lift floor fee applied (₹1,000 × floor where lift is unavailable).';
    bothStatus.style.color = 'var(--red)';
  }

  const pPin = (document.getElementById('pickupPin')?.value || '560051').trim();
  const dPin = (document.getElementById('dropPin')?.value || '560066').trim();
  const fromArea = (document.getElementById('pickupArea')?.value || 'Shivajinagar, Bengaluru').trim();
  const toArea = (document.getElementById('dropArea')?.value || 'Whitefield, Bengaluru').trim();
  const moveDate = document.getElementById('moveDate')?.value || 'Flexible';
  const extras = state.addons.size ? [...state.addons].join(', ') : 'Standard 5-Layer Packing';

  const waBase = 'https://' + 'wa.me/' + OWNER_PHONE + '?text=';
  const waText = [
    'Hello Md Nawaz (Shifting Kart Packer & Movers),',
    'I would like to book this instant estimate:',
    `• Home Size: ${info.label}`,
    `• Pickup: ${fromArea} [PIN: ${pPin || 'N/A'}] (Floor ${state.pickupFloor}, Lift: ${state.pickupLift ? 'Yes' : 'No'})`,
    `• Drop: ${toArea} [PIN: ${dPin || 'N/A'}] (Floor ${state.dropFloor}, Lift: ${state.dropLift ? 'Yes' : 'No'})`,
    `• Shifting Date: ${moveDate}`,
    `• Add-ons: ${extras}`,
    `• Estimated Total: ₹${total.toLocaleString('en-IN')}`
  ].join('\n');

  const quickWaUrl = waBase + encodeURIComponent('Hi Md Nawaz, I need a shifting quote from Shifting Kart Packer & Movers (Bengaluru).');
  const fullWaUrl = waBase + encodeURIComponent(waText);

  const waBook = document.getElementById('waBookBtn');
  if (waBook) waBook.href = fullWaUrl;
  ['heroWaBtn', 'mobWaBtn', 'footWaBtn'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.href = quickWaUrl;
  });
}

function selectBhk(key, scrollToCalc) {
  state.bhk = key;
  document.querySelectorAll('.bhk-btn').forEach((b) => b.classList.toggle('active', b.dataset.bhk === key));
  updateQuote();
  if (scrollToCalc) {
    document.getElementById('calculator')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
document.querySelectorAll('.bhk-btn').forEach((btn) => {
  btn.addEventListener('click', () => selectBhk(btn.dataset.bhk, false));
});
document.querySelectorAll('[data-pick-bhk]').forEach((btn) => {
  btn.addEventListener('click', () => selectBhk(btn.dataset.pickBhk, true));
});
['pickupFloor', 'dropFloor'].forEach((id) => {
  document.getElementById(id)?.addEventListener('change', (e) => {
    state[id] = Number(e.target.value);
    updateQuote();
  });
});
document.querySelectorAll('[data-lift-side]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const side = btn.dataset.liftSide;
    const val = btn.dataset.liftVal === 'yes';
    document.querySelectorAll(`[data-lift-side="${side}"]`).forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    if (side === 'pickup') state.pickupLift = val;
    else state.dropLift = val;
    updateQuote();
  });
});
document.getElementById('pickupPin')?.addEventListener('input', () => resolvePin('pickupPin', 'pickupArea', 'pickupPinBadge'));
document.getElementById('dropPin')?.addEventListener('input', () => resolvePin('dropPin', 'dropArea', 'dropPinBadge'));
['pickupArea', 'dropArea', 'moveDate'].forEach((id) => {
  document.getElementById(id)?.addEventListener('input', updateQuote);
});
document.querySelectorAll('.addon-chip').forEach((chip) => {
  chip.addEventListener('click', () => {
    chip.classList.toggle('active');
    const name = chip.dataset.addon;
    if (state.addons.has(name)) state.addons.delete(name);
    else state.addons.add(name);
    updateQuote();
  });
});

// FAQ Accordion
document.querySelectorAll('.faq-q').forEach((q) => {
  q.addEventListener('click', () => q.parentElement.classList.toggle('open'));
});

// 9. KartAI Voice Concierge
const aiDrawer = document.getElementById('aiDrawer');
const aiMsgs = document.getElementById('aiMsgs');
const aiInput = document.getElementById('aiInput');
const micBtn = document.getElementById('micBtn');
let voiceOut = true;

document.getElementById('aiFab')?.addEventListener('click', () => aiDrawer.classList.toggle('open'));
document.getElementById('aiClose')?.addEventListener('click', () => aiDrawer.classList.remove('open'));
document.getElementById('voiceToggle')?.addEventListener('click', (e) => {
  voiceOut = !voiceOut;
  e.target.textContent = voiceOut ? '🔊 Voice ON' : '🔇 Muted';
});

function addMsg(text, who) {
  const d = document.createElement('div');
  d.className = `msg ${who}`;
  d.textContent = text;
  aiMsgs.appendChild(d);
  aiMsgs.scrollTop = aiMsgs.scrollHeight;
}
function speakText(text) {
  if (!voiceOut || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/₹/g, 'Rupees '));
    u.lang = 'en-IN'; u.rate = 1.02;
    window.speechSynthesis.speak(u);
  } catch {}
}
async function sendAiMessage(text) {
  const q = (text || '').trim();
  if (!q) return;
  addMsg(q, 'user');
  aiInput.value = '';
  try {
    const r = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ message: q })
    });
    const d = await r.json();
    const reply = d.reply || 'Call Md Nawaz at 7676568207 for an instant shifting quote.';
    addMsg(reply, 'bot');
    speakText(reply);
  } catch {
    addMsg('Call or WhatsApp Md Nawaz at +91 76765 68207 for instant fixed-rate booking!', 'bot');
  }
}
document.getElementById('aiSend')?.addEventListener('click', () => sendAiMessage(aiInput.value));
aiInput?.addEventListener('keydown', (e) => { if (e.key === 'Enter') sendAiMessage(aiInput.value); });

const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
if (SpeechRec && micBtn) {
  const rec = new SpeechRec();
  rec.lang = 'en-IN'; rec.interimResults = false;
  micBtn.addEventListener('click', () => { micBtn.classList.add('listening'); rec.start(); });
  rec.onresult = (e) => {
    micBtn.classList.remove('listening');
    const transcript = e.results[0]?.[0]?.transcript || '';
    if (transcript) sendAiMessage(transcript);
  };
  rec.onerror = () => micBtn.classList.remove('listening');
  rec.onend = () => micBtn.classList.remove('listening');
}

// 10. PWA Service Worker & Install Prompt
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js').catch(() => {});
}
let deferredPrompt = null;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  const b = document.getElementById('pwaInstallBtn');
  if (b) b.style.display = 'inline-flex';
});
document.getElementById('pwaInstallBtn')?.addEventListener('click', async () => {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  await deferredPrompt.userChoice;
  deferredPrompt = null;
  document.getElementById('pwaInstallBtn').style.display = 'none';
});

// 11. Dynamic Display Fonts & Shivajinagar Map
(function initEnhancements() {
  const fontUrl = new URL('https://fonts.googleapis.com/css2');
  fontUrl.searchParams.append('family', 'Outfit:wght@700;800;900');
  fontUrl.searchParams.append('family', 'Plus Jakarta Sans:wght@500;600;700;800');
  fontUrl.searchParams.set('display', 'swap');
  const f = document.createElement('link');
  f.rel = 'stylesheet';
  f.href = fontUrl.toString();
  document.head.appendChild(f);

  const mapEmbed = new URL('https://www.google.com/maps');
  mapEmbed.searchParams.set('q', 'Shivajinagar, Bengaluru, Karnataka 560051');
  mapEmbed.searchParams.set('output', 'embed');
  const mapFrame = document.getElementById('shivajinagarMap');
  if (mapFrame) mapFrame.src = mapEmbed.toString();

  const mapDir = new URL('https://maps.google.com/');
  mapDir.searchParams.set('q', 'Shivajinagar, Bengaluru, 560051');
  ['hqMapBtn', 'footMapBtn'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.href = mapDir.toString();
  });
})();

resolvePin('pickupPin', 'pickupArea', 'pickupPinBadge');
resolvePin('dropPin', 'dropArea', 'dropPinBadge');
updateQuote();

// 12. V10 UX Upgrades: Toast, Copy Phone, Back-to-Top, Active Nav, UTM & Google/Bing Ads Conversions, Callback Lead Form
function showToast(msg) {
  let t = document.getElementById('skToast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'skToast';
    t.className = 'sk-toast';
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(window.__skToastTimer);
  window.__skToastTimer = setTimeout(() => t.classList.remove('show'), 2400);
}

// Capture Google Ads / Microsoft Bing Ads UTM & Click IDs
const capturedUtm = (() => {
  try {
    const sp = new URLSearchParams(window.location.search);
    const keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'gclid', 'msclkid'];
    const found = {};
    keys.forEach((k) => { if (sp.get(k)) found[k] = sp.get(k); });
    if (Object.keys(found).length) {
      sessionStorage.setItem('sk-utm', JSON.stringify(found));
      return found;
    }
    return JSON.parse(sessionStorage.getItem('sk-utm') || '{}');
  } catch { return {}; }
})();

// Fire conversion events cleanly to Google Ads (gtag) & Microsoft Bing Ads (uetq) if installed
function trackAdConversion(action, value) {
  try {
    if (typeof window.gtag === 'function') {
      window.gtag('event', action, { event_category: 'lead', value: value || 0, currency: 'INR' });
    }
    if (Array.isArray(window.uetq)) {
      window.uetq.push('event', action, { event_category: 'lead', revenue_value: value || 0, currency: 'INR' });
    }
  } catch {}
}

document.querySelectorAll('a[href^="tel:"]').forEach((a) => {
  a.addEventListener('click', () => trackAdConversion('phone_call_click', state.displayedPrice));
});
document.querySelectorAll('#waBookBtn, #heroWaBtn, #mobWaBtn, #footWaBtn').forEach((a) => {
  a.addEventListener('click', () => trackAdConversion('whatsapp_quote_click', state.displayedPrice));
});

// 1-Tap Copy Phone
document.querySelectorAll('[data-copy-phone]').forEach((btn) => {
  btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText('+91 76765 68207');
      showToast('✓ Copied +91 76765 68207 (Md Nawaz)');
    } catch {
      showToast('Call Md Nawaz: +91 76765 68207');
    }
  });
});

// Back-to-Top Button
const backBtn = document.getElementById('backToTop');
if (backBtn) {
  window.addEventListener('scroll', () => {
    backBtn.classList.toggle('show', window.scrollY > 520);
  }, { passive: true });
  backBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

// Instant Callback Lead Form -> POST /api/lead
document.querySelectorAll('.js-lead-form').forEach((form) => {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const statusEl = form.querySelector('.lead-status');
    const fd = new FormData(form);
    const payload = {
      name: fd.get('name') || '',
      phone: fd.get('phone') || '',
      bhk: fd.get('bhk') || state.bhk,
      pickupPin: fd.get('pickupPin') || '',
      dropPin: fd.get('dropPin') || '',
      notes: fd.get('notes') || '',
      utm: capturedUtm,
      page: window.location.pathname
    };
    if (statusEl) { statusEl.textContent = 'Sending request to Md Nawaz...'; statusEl.style.color = 'var(--gold)'; }
    try {
      const r = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const d = await r.json();
      if (d.ok) {
        trackAdConversion('callback_lead_submit', state.displayedPrice);
        if (statusEl) { statusEl.textContent = '✓ ' + d.message; statusEl.style.color = 'var(--green)'; }
        showToast('✓ Callback Requested! Md Nawaz will call shortly.');
        form.reset();
      } else {
        throw new Error(d.error || 'Failed');
      }
    } catch {
      if (statusEl) { statusEl.textContent = 'Call +91 76765 68207 directly for instant booking.'; statusEl.style.color = 'var(--red)'; }
    }
  });
});
