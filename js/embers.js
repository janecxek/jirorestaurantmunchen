/* Embers: one fixed canvas, 25-45 small glowing particles rising from the fire zones
   ([data-fire] sections). Additive blending, pre-rendered sprites, ~45 fps cap, DPR aware,
   paused when the tab is hidden or no fire zone is in view, skipped with reduced motion. */
(() => {
  const cv = document.getElementById('embers');
  if (!cv) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { cv.remove(); return; }
  const ctx = cv.getContext('2d');
  const zones = [...document.querySelectorAll('[data-fire]')];
  const MAX = 42, FRAME = 1000 / 45;
  const parts = [];
  let W = 0, H = 0, dpr = 1, running = false, raf = 0, last = 0, acc = {}, idle = 0;
  const visible = new Set();

  // sprites: amber -> red, drawn once
  const SPR = [];
  const cols = [[255, 196, 120], [242, 154, 58], [236, 104, 40], [213, 32, 37]];
  cols.forEach(c => {
    const s = document.createElement('canvas'); s.width = s.height = 64;
    const g = s.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, `rgba(255,240,215,1)`);
    gr.addColorStop(.12, `rgba(${c[0]},${c[1]},${c[2]},.95)`);
    gr.addColorStop(.4, `rgba(${c[0]},${c[1]},${c[2]},.28)`);
    gr.addColorStop(1, `rgba(${c[0]},${c[1]},${c[2]},0)`);
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64); SPR.push(s);
  });

  function size() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = innerWidth; H = innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  // spawn rate per zone (particles per second), relative to the zone's visible part
  const RATE = { hero: 5, fire: 9, peak: 6 };
  function spawn(zone, dt) {
    const r = zone.getBoundingClientRect();
    const kind = zone.dataset.fire;
    const top = Math.max(0, r.top), bot = Math.min(H, r.bottom);
    if (bot - top < 40) return;
    const frac = (bot - top) / H;
    acc[kind] = (acc[kind] || 0) + RATE[kind] * frac * dt / 1000 * (W < 700 ? .7 : 1);
    while (acc[kind] >= 1 && parts.length < MAX) {
      acc[kind] -= 1;
      // hero: from its bottom edge; fire: from the lower 60 % of the section
      let y;
      if (kind === 'hero' || kind === 'peak') y = r.bottom - 10 - Math.random() * r.height * .18;
      else y = r.top + r.height * (.4 + Math.random() * .6);
      if (y > H + 20 || y < -20) continue;
      const x = kind === 'fire' && W > 760 ? W * (.35 + Math.random() * .65) : Math.random() * W;
      parts.push({
        x, y: y + scrollY,               // page coordinates, so embers scroll with the content
        vy: 22 + Math.random() * 34,      // px/s upward
        sw: .6 + Math.random() * 1.4, ph: Math.random() * 6.28, amp: 6 + Math.random() * 14,
        s: 2.2 + Math.random() * 3.6, life: 0, max: 3.8 + Math.random() * 3.6
      });
    }
    if (acc[kind] > 1) acc[kind] = 1;
  }

  function tick(t) {
    raf = requestAnimationFrame(tick);
    const dt = t - last;
    if (dt < FRAME) return;
    last = t;
    const d = Math.min(dt, 64);
    visible.forEach(z => spawn(z, d));
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    const sy = scrollY; let onScreen = false;
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.life += d / 1000;
      if (p.life >= p.max) { parts.splice(i, 1); continue; }
      p.y -= p.vy * d / 1000;
      const k = p.life / p.max;
      const x = p.x + Math.sin(p.ph + p.life * p.sw) * p.amp * k;
      const y = p.y - sy;
      if (y < -30 || y > H + 30) continue;
      onScreen = true;
      const a = Math.min(1, p.life / .6) * (1 - k) * (1 - k);
      const spr = SPR[Math.min(3, Math.floor(k * 4))];
      const sz = p.s * (1 - k * .45) * 4;
      ctx.globalAlpha = a * .9;
      ctx.drawImage(spr, x - sz / 2, y - sz / 2, sz, sz);
    }
    ctx.globalAlpha = 1;
    if (!visible.size) { onScreen ? idle = 0 : idle++; if (!parts.length || idle > 2) { parts.length = 0; stop(); } }
  }
  function start() { if (running || document.hidden) return; running = true; last = performance.now(); raf = requestAnimationFrame(tick); }
  function stop() { running = false; cancelAnimationFrame(raf); ctx.clearRect(0, 0, W, H); }

  const io = new IntersectionObserver(es => {
    es.forEach(e => e.isIntersecting ? visible.add(e.target) : visible.delete(e.target));
    if (visible.size) start();
  }, { rootMargin: '-2px 0px' });
  zones.forEach(z => io.observe(z));
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : (visible.size && start()));
  addEventListener('resize', size);
  size();
  window.JIRO_EMBERS = { get running() { return running; }, get count() { return parts.length; } };
})();
