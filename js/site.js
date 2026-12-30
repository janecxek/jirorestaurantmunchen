/* JIRO site logic: language, nav, tones, reveals, fire heat-up, dish track, sliders, tabs, overlays */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* sandboxed */ } }
  };
  const lenis = () => (window.MotionKit && window.MotionKit.lenis) || null;
  const mqBurger = matchMedia('(max-width: 900px)');
  const mqPhone = matchMedia('(max-width: 760px)');
  let menuOpen = false, legalOpen = false;

  /* ---------------- language ---------------- */
  const enEls = $$('[data-en]'); enEls.forEach(el => { el._de = el.innerHTML; });
  const ATTR = ['alt', 'aria-label', 'title'];
  const attrEls = $$(ATTR.map(a => `[data-en-${a}]`).join(','));
  attrEls.forEach(el => { el._deA = {}; ATTR.forEach(a => { if (el.hasAttribute('data-en-' + a)) el._deA[a] = el.getAttribute(a) || ''; }); });
  let lang = 'de';
  const TITLE = { de: 'JIRO Restaurant München · Asian Fusion & Signature Cocktails', en: 'JIRO Restaurant Munich · Asian Fusion & Signature Cocktails' };
  function num(n) {
    const v = parseFloat(n), dec = Math.round(v * 100) % 100 !== 0;
    const s = dec ? v.toFixed(2) : String(Math.round(v));
    return lang === 'de' ? s.replace('.', ',') : s;
  }
  function fmtPrice(el) {
    const a = num(el.dataset.p), b = el.dataset.p2 ? num(el.dataset.p2) : null, from = el.dataset.from;
    const core = b ? `${a}–${b}` : a;
    el.textContent = lang === 'de' ? (from ? `ab ${core} €` : `${core} €`) : (from ? `from €${core}` : `€${core}`);
  }
  const prices = () => $$('.pr[data-p]').forEach(fmtPrice);
  const MAIL = {
    de: { s: 'Anfrage Gruppen- & Firmenfeier bei JIRO', b: 'Hallo JIRO-Team,\n\nwir möchten bei Ihnen feiern und bitten um ein Angebot.\n\nAnlass: \nDatum: \nUhrzeit: \nPersonen: \nSharing-Menü (Classic, Social, Urban oder Premium): \n\nName: \nTelefon: \n\nViele Grüße' },
    en: { s: 'Group & company party enquiry at JIRO', b: 'Hello JIRO team,\n\nwe would like to celebrate with you and would be grateful for an offer.\n\nOccasion: \nDate: \nTime: \nGuests: \nSharing menu (Classic, Social, Urban or Premium): \n\nName: \nPhone: \n\nBest regards' }
  };
  function setLang(l, save) {
    lang = l === 'en' ? 'en' : 'de';
    document.documentElement.lang = lang;
    document.title = TITLE[lang];
    enEls.forEach(el => { el.innerHTML = lang === 'en' ? el.dataset.en : el._de; });
    attrEls.forEach(el => ATTR.forEach(a => { if (a in el._deA) el.setAttribute(a, lang === 'en' ? el.getAttribute('data-en-' + a) : el._deA[a]); }));
    $$('[data-lang]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    $$('[data-lang-toggle]').forEach(b => { b.textContent = lang === 'en' ? 'DE' : 'EN'; });
    prices();
    const m = MAIL[lang], g = $('#mailGroup');
    if (g) g.href = `mailto:info@jiro-munich.de?subject=${encodeURIComponent(m.s)}&body=${encodeURIComponent(m.b)}`;
    if (save) store.set('jiro-lang', lang);
    document.dispatchEvent(new CustomEvent('jiro:lang'));
  }
  const qp = (() => { try { return new URLSearchParams(location.search).get('lang'); } catch (e) { return null; } })();
  setLang(qp || window.JIRO_DEFAULT_LANG || store.get('jiro-lang') || 'de', false);
  $$('[data-lang]').forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang, true)));
  $$('[data-lang-toggle]').forEach(b => b.addEventListener('click', () => setLang(lang === 'en' ? 'de' : 'en', true)));

  /* ---------------- nav glass (sentinel) ---------------- */
  const nav = $('#nav');
  new IntersectionObserver(([e]) => nav.classList.toggle('is-glass', !e.isIntersecting)).observe($('.nav-sentinel'));

  /* ---------------- background tones ---------------- */
  const layers = $$('.tones i');
  const toneIO = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const t = +e.target.dataset.tone || 0;
    layers.forEach((l, i) => l.classList.toggle('on', i === t));
  }), { rootMargin: '-50% 0px -50% 0px' });
  $$('[data-tone]').forEach(s => toneIO.observe(s));

  /* ---------------- image settle reveal ---------------- */
  const settles = $$('.settle');
  if (reduce) settles.forEach(s => s.classList.add('in'));
  else {
    const sio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); sio.unobserve(e.target); } }), { threshold: .12 });
    settles.forEach(s => sio.observe(s));
    const sweep = () => settles.forEach(s => { if (!s.classList.contains('in') && s.getBoundingClientRect().top < innerHeight * .95) s.classList.add('in'); });
    addEventListener('load', () => setTimeout(sweep, 400));
    addEventListener('scroll', () => requestAnimationFrame(sweep), { passive: true });
  }

  /* ---------------- pause glow loops off-screen ---------------- */
  const glowIO = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('off', !e.isIntersecting)), { rootMargin: '-2px 0px' });
  $$('.hero,.fire').forEach(s => glowIO.observe(s));

  /* ---------------- fire heading heat-up (scrubbed opacity) ---------------- */
  const fire = $('#flame'), hot = $('.fh-b');
  function heat() {
    if (!fire || !hot || reduce) return;
    const r = fire.getBoundingClientRect(), vh = innerHeight;
    if (r.bottom < 0 || r.top > vh) return;
    const p = Math.min(1, Math.max(0, (vh - r.top) / (vh * .9)));
    const k = Math.min(1, Math.max(0, (p - .25) / .55));
    hot.style.opacity = (k * k * (3 - 2 * k)).toFixed(3);
  }
  addEventListener('scroll', () => requestAnimationFrame(heat), { passive: true }); heat();

  /* ---------------- dish track (skill step 24) ---------------- */
  function initTrack() {
    const track = $('#track'); if (!track) return;
    const sec = track.closest('.sig'), cards = $$('.dc', track);
    const probe = {}; $$('.probe', sec).forEach(p => { probe[p.dataset.w] = p; });
    const ctrl = $('.ctrl[data-for="track"]'), bar = $('.prog i', ctrl), barBox = $('.prog', ctrl);
    const [prevB, nextB] = $$('.arw', ctrl);
    let open = null, anim = null, extra = 0, basePad = 0, suppress = false, drag = null;
    // temporary spacers at both ends keep the scroll path reachable while the widths change
    const spL = document.createElement('i'), spR = document.createElement('i');
    [spL, spR].forEach(sp => { sp.className = 'tsp'; sp.setAttribute('aria-hidden', 'true'); });
    track.prepend(spL); track.append(spR);
    function spacers(S) {
      const g = gap();
      if (S) { [spL, spR].forEach(sp => { sp.style.width = S + 'px'; sp.style.display = 'block'; }); spL.style.marginRight = -g + 'px'; spR.style.marginLeft = -g + 'px'; }
      else [spL, spR].forEach(sp => { sp.style.display = 'none'; });
    }
    const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; // gentle start and end
    const W = k => probe[k].getBoundingClientRect().width;
    const gap = () => parseFloat(getComputedStyle(track).columnGap) || 0;
    function readPad() { if (anim || extra) return; basePad = parseFloat(getComputedStyle(track).paddingLeft) || 0; }
    function layout(openCard) {
      const wc = W('wc'), wo = W('wo'), ws = W('ws'), g = gap(); let x = basePad; const offs = [];
      cards.forEach(c => { offs.push(x); x += (!openCard ? wc : c === openCard ? wo : ws) + g; });
      const total = x - g + basePad;
      return { offs, max: Math.max(0, total - track.clientWidth) };
    }
    const snapOf = (L, i) => Math.min(Math.max(0, L.offs[i] - basePad), L.max);
    const log = (ref, tag) => { if (window.__logTrack) (window.__trackLog = window.__trackLog || []).push({ t: performance.now(), tag, left: ref.getBoundingClientRect().left, sl: track.scrollLeft, extra }); };
    function cleanup() {
      if (anim) { cancelAnimationFrame(anim.raf); anim = null; track.classList.remove('anim'); }
      if (extra) { const sl = track.scrollLeft - extra; spacers(0); extra = 0; track.scrollLeft = sl; }
      track.style.scrollSnapType = '';
    }
    function tween(ref, x0, x1, sT) {
      if (anim) cancelAnimationFrame(anim.raf);
      track.style.scrollSnapType = 'none'; track.classList.add('anim');
      const S = track.clientWidth;
      if (extra !== S) { const d = S - extra; spacers(S); track.scrollLeft += d; extra = S; }
      const D = reduce ? 1 : Math.max(680, Math.min(1000, 520 + Math.abs(x1 - x0) * .45));
      const t0 = performance.now();
      const step = now => {
        const t = Math.min(1, (now - t0) / D);
        track.scrollLeft = ref.offsetLeft - (x0 + (x1 - x0) * ease(t));
        log(ref, 'f');
        if (t < 1) { anim.raf = requestAnimationFrame(step); return; }
        spacers(0); extra = 0;
        track.scrollLeft = sT;
        track.style.scrollSnapType = '';
        anim = null; track.classList.remove('anim'); log(ref, 'end'); prog();
      };
      anim = { raf: requestAnimationFrame(step) };
    }
    function setOpen(next) {
      open = next;
      cards.forEach(c => { const o = c === next; c.classList.toggle('is-open', o); c.setAttribute('aria-expanded', String(o)); });
      track.classList.toggle('has-open', !!next);
    }
    function go(next, ref) {
      readPad();
      const x0 = ref.offsetLeft - track.scrollLeft;
      log(ref, 'start');
      setOpen(next);
      const L = layout(next), i = cards.indexOf(ref), sT = snapOf(L, i);
      tween(ref, x0, L.offs[i] - sT, sT);
    }
    function scrollToCard(c) {
      readPad();
      const L = layout(open), i = cards.indexOf(c), sT = snapOf(L, i);
      tween(c, c.offsetLeft - track.scrollLeft, L.offs[i] - sT, sT);
    }
    function current() { return track.scrollLeft - extra; }
    function stepBy(dir) {
      const L = layout(open), cur = current(); let target = null;
      const snaps = cards.map((c, i) => snapOf(L, i));
      if (dir > 0) { for (let i = 0; i < snaps.length; i++) if (snaps[i] > cur + 2) { target = i; break; } }
      else { for (let i = snaps.length - 1; i >= 0; i--) if (snaps[i] < cur - 2) { target = i; break; } }
      if (target !== null) scrollToCard(cards[target]);
    }
    function nearest() {
      const L = layout(open), cur = current(); let best = 0, bd = 1e9;
      cards.forEach((c, i) => { const d = Math.abs(snapOf(L, i) - cur); if (d < bd) { bd = d; best = i; } });
      return cards[best];
    }
    function prog() {
      const sw = track.scrollWidth - 2 * extra, cw = track.clientWidth, max = Math.max(1, sw - cw);
      const bw = barBox.clientWidth, tw = Math.max(24, bw * Math.min(1, cw / sw));
      const p = Math.min(1, Math.max(0, current() / max));
      bar.style.width = tw + 'px';
      bar.style.transform = `translateX(${((bw - tw) * p).toFixed(1)}px)`;
      prevB.disabled = current() <= 2; nextB.disabled = current() >= max - 2;
    }
    cards.forEach(c => {
      $('.dc-hit', c).addEventListener('click', () => { if (suppress) return; go(c === open ? null : c, c); });
      $('.dc-x', c).addEventListener('click', e => { e.stopPropagation(); $('.dc-hit', c).focus({ preventScroll: true }); go(null, c); });
    });
    prevB.addEventListener('click', () => stepBy(-1));
    nextB.addEventListener('click', () => stepBy(1));
    track.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); stepBy(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); stepBy(-1); }
      else if (e.key === 'Escape' && open) go(null, open);
    });
    // horizontal wheel / shift-wheel: let the browser scroll the track, keep Lenis out of it
    track.addEventListener('wheel', e => {
      if (e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) { e.stopPropagation(); if (anim) cleanup(); }
    }, { passive: true });
    track.addEventListener('touchstart', () => { if (anim) cleanup(); }, { passive: true });
    // mouse drag (a drag never opens a card)
    track.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'mouse' || e.button !== 0 || e.target.closest('a,.dc-x')) return;
      drag = { x: e.clientX, sl: 0, moved: false, id: e.pointerId };
    });
    track.addEventListener('pointermove', e => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      if (!drag.moved && Math.abs(dx) > 6) {
        drag.moved = true; cleanup(); drag.sl = track.scrollLeft; drag.x = e.clientX;
        track.style.scrollSnapType = 'none'; track.classList.add('dragging');
        try { track.setPointerCapture(drag.id); } catch (err) { }
      }
      if (drag.moved) track.scrollLeft = drag.sl - (e.clientX - drag.x);
    });
    const endDrag = () => {
      if (!drag) return;
      const moved = drag.moved; drag = null;
      if (!moved) return;
      suppress = true; setTimeout(() => { suppress = false; }, 60);
      track.classList.remove('dragging');
      scrollToCard(nearest());
    };
    track.addEventListener('pointerup', endDrag);
    track.addEventListener('pointercancel', endDrag);
    track.addEventListener('lostpointercapture', endDrag);
    track.addEventListener('click', e => { if (suppress) { e.stopPropagation(); e.preventDefault(); } }, true);
    track.addEventListener('dragstart', e => e.preventDefault());
    track.addEventListener('scroll', () => requestAnimationFrame(prog), { passive: true });
    addEventListener('resize', () => { if (!anim) { readPad(); prog(); } });
    readPad(); prog();
    window.JIRO_TRACK = { go: (i, close) => go(close ? null : cards[i], cards[i]), cards, track, get open() { return open; }, get anim() { return !!anim; } };
  }
  initTrack();

  /* ---------------- reviews slider (phones) ---------------- */
  function initSlider(id) {
    const tr = $('#' + id); if (!tr) return;
    const ctrl = $(`.ctrl[data-for="${id}"]`); if (!ctrl) return;
    const bar = $('.prog i', ctrl), box = $('.prog', ctrl), [pb, nb] = $$('.arw', ctrl);
    const stepW = () => { const c = tr.children[0]; return c ? c.getBoundingClientRect().width + (parseFloat(getComputedStyle(tr).columnGap) || 0) : tr.clientWidth; };
    const upd = () => {
      const max = Math.max(1, tr.scrollWidth - tr.clientWidth), bw = box.clientWidth, tw = Math.max(24, bw * Math.min(1, tr.clientWidth / tr.scrollWidth));
      bar.style.width = tw + 'px'; bar.style.transform = `translateX(${((bw - tw) * Math.min(1, tr.scrollLeft / max)).toFixed(1)}px)`;
      pb.disabled = tr.scrollLeft <= 2; nb.disabled = tr.scrollLeft >= max - 2;
    };
    pb.addEventListener('click', () => tr.scrollBy({ left: -stepW(), behavior: reduce ? 'auto' : 'smooth' }));
    nb.addEventListener('click', () => tr.scrollBy({ left: stepW(), behavior: reduce ? 'auto' : 'smooth' }));
    tr.addEventListener('scroll', () => requestAnimationFrame(upd), { passive: true });
    tr.addEventListener('wheel', e => { if (e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) e.stopPropagation(); }, { passive: true });
    addEventListener('resize', upd); upd();
  }
  initSlider('rvTrack');

  /* ---------------- menu tabs ---------------- */
  function initTabs() {
    const tabs = $$('.tabs [role=tab]'), ink = $('.tab-ink'), box = $('.tabs');
    const place = b => { ink.style.transform = `translateX(${b.offsetLeft}px) scaleX(${(b.offsetWidth / 100).toFixed(3)})`; };
    function sel(b, focus) {
      tabs.forEach(t => { const on = t === b; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; $('#' + t.getAttribute('aria-controls')).classList.toggle('on', on); });
      place(b); if (focus) b.focus();
      const l = b.offsetLeft - 20, r = b.offsetLeft + b.offsetWidth + 20;
      if (l < box.scrollLeft || r > box.scrollLeft + box.clientWidth) box.scrollTo({ left: l, behavior: reduce ? 'auto' : 'smooth' });
    }
    tabs.forEach((b, i) => {
      b.addEventListener('click', () => sel(b));
      b.addEventListener('keydown', e => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); sel(tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length], true); }
      });
    });
    const re = () => place(tabs.find(t => t.getAttribute('aria-selected') === 'true'));
    addEventListener('resize', re); document.addEventListener('jiro:lang', re);
    if (document.fonts) document.fonts.ready.then(re); re();
  }
  initTabs();

  /* ---------------- scroll lock helpers ---------------- */
  function lock() { const l = lenis(); if (l) l.stop(); document.documentElement.style.overflow = 'hidden'; }
  function unlock() { const l = lenis(); if (l) l.start(); document.documentElement.style.overflow = ''; }

  /* ---------------- mobile menu ---------------- */
  const mnav = $('#mnav'), burger = $('.burger');
  mnav.setAttribute('data-lenis-prevent', '');
  function setBurgerLabel() { burger.setAttribute('aria-label', menuOpen ? (lang === 'en' ? 'Close menu' : 'Menü schließen') : (lang === 'en' ? 'Open menu' : 'Menü öffnen')); }
  function openMenu() {
    menuOpen = true; mnav.hidden = false; nav.classList.add('menu-open'); burger.setAttribute('aria-expanded', 'true'); setBurgerLabel(); lock(); sbarUpd();
    requestAnimationFrame(() => requestAnimationFrame(() => mnav.classList.add('open')));
    setTimeout(() => { const a = $('.mnav-links a', mnav); if (a) a.focus({ preventScroll: true }); }, 60);
  }
  function closeMenu(focusBack) {
    if (!menuOpen) return;
    menuOpen = false; mnav.classList.remove('open'); nav.classList.remove('menu-open'); burger.setAttribute('aria-expanded', 'false'); setBurgerLabel(); unlock(); sbarUpd();
    setTimeout(() => { if (!menuOpen) mnav.hidden = true; }, reduce ? 0 : 500);
    if (focusBack) burger.focus({ preventScroll: true });
  }
  burger.addEventListener('click', () => menuOpen ? closeMenu(true) : openMenu());
  document.addEventListener('jiro:lang', setBurgerLabel);
  $$('.mnav-links a').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    const t = $(a.getAttribute('href'));
    closeMenu(false);
    if (!t) return;
    const l = lenis();
    setTimeout(() => { if (l) l.scrollTo(t, { offset: -10 }); else t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); }, 30);
  }));
  mqBurger.addEventListener('change', () => { if (!mqBurger.matches) closeMenu(false); });

  /* ---------------- legal overlay ---------------- */
  const legal = $('#legal');
  let legalFrom = null;
  function openLegal(k) {
    legalFrom = document.activeElement; legalOpen = true;
    $$('.legal-doc', legal).forEach(d => { d.hidden = d.dataset.doc !== k; });
    const h = $(`.legal-doc[data-doc="${k}"] h2`, legal); legal.setAttribute('aria-labelledby', h.id || (h.id = 'lt-' + k));
    legal.hidden = false; lock();
    $('.legal-box', legal).scrollTop = 0;
    requestAnimationFrame(() => requestAnimationFrame(() => legal.classList.add('open')));
    setTimeout(() => $('.legal-x', legal).focus({ preventScroll: true }), 60);
  }
  function closeLegal() {
    if (!legalOpen) return;
    legalOpen = false; legal.classList.remove('open'); unlock();
    setTimeout(() => { if (!legalOpen) legal.hidden = true; }, reduce ? 0 : 450);
    if (legalFrom) legalFrom.focus({ preventScroll: true });
  }
  $$('[data-legal]').forEach(b => b.addEventListener('click', () => openLegal(b.dataset.legal)));
  $('.legal-x', legal).addEventListener('click', closeLegal);
  legal.addEventListener('click', e => { if (e.target === legal) closeLegal(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (legalOpen) closeLegal(); else if (menuOpen) closeMenu(true); } });

  /* ---------------- mobile sticky bar ---------------- */
  const sbar = $('#sbar');
  const vis = { hero: true, visit: false, foot: false, form: false };
  let formFocus = false;
  function sbarUpd() {
    const show = mqBurger.matches && !vis.hero && !vis.visit && !vis.foot && !vis.form && !formFocus && !menuOpen && !legalOpen;
    sbar.classList.toggle('show', show);
    sbar.setAttribute('aria-hidden', String(!show));
    $$('a', sbar).forEach(a => { a.tabIndex = show ? 0 : -1; });
  }
  const sio = new IntersectionObserver(es => es.forEach(e => { vis[e.target === $('#heroCta') ? 'hero' : e.target.id === 'besuch' ? 'visit' : e.target.id === 'gform' ? 'form' : 'foot'] = e.isIntersecting; sbarUpd(); }));
  sio.observe($('#heroCta')); sio.observe($('#besuch')); sio.observe($('.foot')); sio.observe($('#gform'));
  $('#gform').addEventListener('focusin', () => { formFocus = true; sbarUpd(); });
  $('#gform').addEventListener('focusout', () => { setTimeout(() => { formFocus = $('#gform').contains(document.activeElement); sbarUpd(); }, 0); });

  /* ---------------- line drawings: draw once when they enter the view ---------------- */
  const lds = $$('.ld');
  function ldWidth() { lds.forEach(sv => { const vb = sv.viewBox.baseVal, w = sv.getBoundingClientRect().width; if (vb && w) sv.style.setProperty('--sw', (1.35 / (w / vb.width)).toFixed(3)); }); }
  lds.forEach(sv => $$('path', sv).forEach((pth, i) => { pth.style.setProperty('--len', (pth.getTotalLength() + 1).toFixed(1)); pth.style.transitionDelay = (i * .07).toFixed(2) + 's'; }));
  ldWidth(); addEventListener('resize', ldWidth);
  if (reduce) lds.forEach(sv => sv.classList.add('drawn'));
  else {
    const lio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('drawn'); lio.unobserve(e.target); } }), { threshold: .25 });
    requestAnimationFrame(() => lds.forEach(sv => lio.observe(sv)));
  }

  /* ---------------- groups enquiry form -> prefilled mailto ---------------- */
  (function initForm() {
    const f = $('#gform'); if (!f) return;
    const date = $('#gf-date', f), n = $('#gf-n', f), name = $('#gf-name', f), contact = $('#gf-contact', f), ok = $('.gf-ok', f);
    const today = new Date(); const iso = d => d.toISOString().slice(0, 10);
    date.min = iso(new Date(today.getTime() - today.getTimezoneOffset() * 60000));
    const touched = new Set();
    const field = el => el.closest('.gf');
    const occ = () => { const c = $('input[name=occ]:checked', f); return c ? c : null; };
    const rules = {
      occ: () => !!occ(),
      date: () => !!date.value && date.value >= date.min,
      guests: () => { const v = +n.value; return Number.isInteger(v) && v >= 10 && v <= 80; },
      name: () => name.value.trim().length >= 2,
      contact: () => { const v = contact.value.trim(); return /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(v) || v.replace(/\D/g, '').length >= 6; }
    };
    const els = { occ: $('.gf-occ', f), date: field(date), guests: field(n), name: field(name), contact: field(contact) };
    function msg() { $$('.gf-err', f).forEach(p => { p.textContent = p.dataset['msg' + (lang === 'en' ? 'En' : 'De')]; }); }
    function check(k) { const good = rules[k](); els[k].classList.toggle('bad', touched.has(k) && !good); return good; }
    const all = () => Object.keys(rules).map(check).every(Boolean);
    const touch = k => { touched.add(k); check(k); };
    $$('input[name=occ]', f).forEach(r => r.addEventListener('change', () => touch('occ')));
    date.addEventListener('change', () => touch('date')); date.addEventListener('blur', () => touch('date'));
    n.addEventListener('blur', () => touch('guests')); n.addEventListener('input', () => touched.has('guests') && check('guests'));
    name.addEventListener('blur', () => touch('name')); name.addEventListener('input', () => touched.has('name') && check('name'));
    contact.addEventListener('blur', () => touch('contact')); contact.addEventListener('input', () => touched.has('contact') && check('contact'));
    $$('.st-b', f).forEach(b => b.addEventListener('click', () => { const v = Math.min(80, Math.max(10, (+n.value || 20) + (+b.dataset.step))); n.value = v; touch('guests'); }));
    const fmtDate = v => { const [y, m, d] = v.split('-'); return lang === 'en' ? `${d}/${m}/${y}` : `${d}.${m}.${y}`; };
    f.addEventListener('submit', e => {
      e.preventDefault();
      Object.keys(rules).forEach(k => touched.add(k));
      if (!all()) { const bad = $('.gf.bad input, .gf.bad', f); const inp = bad && (bad.matches('input') ? bad : $('input', bad)); if (inp) inp.focus(); ok.classList.remove('on'); return; }
      const o = occ(), oc = lang === 'en' ? o.dataset.enValue : o.value, dt = fmtDate(date.value), g = +n.value;
      const subj = lang === 'en' ? `Enquiry: ${oc} on ${dt}, ${g} guests` : `Anfrage ${oc} am ${dt}, ${g} Gäste`;
      const body = lang === 'en'
        ? `Hello JIRO team,\n\nwe would like to celebrate with you and would be grateful for an offer.\n\nOccasion: ${oc}\nDate: ${dt}\nGuests: ${g}\nName: ${name.value.trim()}\nContact: ${contact.value.trim()}\n\nBest regards\n${name.value.trim()}`
        : `Hallo JIRO-Team,\n\nwir möchten bei euch feiern und freuen uns über ein Angebot.\n\nAnlass: ${oc}\nDatum: ${dt}\nGäste: ${g}\nName: ${name.value.trim()}\nKontakt: ${contact.value.trim()}\n\nViele Grüße\n${name.value.trim()}`;
      const href = `mailto:info@jiro-munich.de?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(body)}`;
      f.dataset.mailto = href;
      ok.textContent = lang === 'en' ? 'Thank you! Your email app opens with the finished enquiry. If not, write to info@jiro-munich.de.' : 'Danke! Ihr E-Mail-Programm öffnet sich mit der fertigen Anfrage. Falls nicht, schreiben Sie an info@jiro-munich.de.';
      ok.classList.add('on');
      if (!window.__noMailNav) location.href = href;
    });
    msg(); document.addEventListener('jiro:lang', () => { msg(); if (ok.classList.contains('on')) ok.classList.remove('on'); });
  })();
  mqBurger.addEventListener('change', sbarUpd);
})();
