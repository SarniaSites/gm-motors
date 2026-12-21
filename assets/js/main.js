// GM Motors: page interactions (header, menu, reveals, tabs, rails, band, map, form, hours)
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(pointer: fine)').matches;

/* ── Header: solid after the hero starts scrolling, hides on the way down ───── */
const header = $('[data-header]');
const hero = $('.hero');
let lastY = scrollY;
function onScroll() {
  const y = scrollY;
  const solidAt = hero ? 40 : -1;
  header?.classList.toggle('is-solid', y > solidAt);
  const menuOpen = $('[data-menu]')?.classList.contains('is-open');
  if (!menuOpen && !document.body.classList.contains('sheet-open')) header?.classList.toggle('is-hidden', y > 420 && y > lastY + 2);
  if (y < lastY - 2) header?.classList.remove('is-hidden');
  lastY = y;
  const bar = $('[data-actionbar]');
  if (bar) bar.classList.toggle('is-shown', y > (hero ? hero.offsetHeight * 0.6 : 200));
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* ── Mobile menu ─────────────────────────────────────────────────────────── */
const menu = $('[data-menu]');
const openBtn = $('[data-menu-open]');
function setMenu(open) {
  if (!menu) return;
  menu.classList.toggle('is-open', open);
  openBtn?.setAttribute('aria-expanded', String(open));
  document.documentElement.style.overflow = open ? 'hidden' : '';
  if (open) setTimeout(() => $('[data-menu-close]')?.focus(), 50); else openBtn?.focus({ preventScroll: true });
}
openBtn?.addEventListener('click', () => setMenu(true));
$('[data-menu-close]')?.addEventListener('click', () => setMenu(false));
$$('[data-menu-link]').forEach((a) => a.addEventListener('click', () => setMenu(false)));
addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu?.classList.contains('is-open')) setMenu(false); });

/* ── Reveal on scroll ────────────────────────────────────────────────────── */
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
}, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
export function watchReveals(root = document) { $$('[data-reveal]:not(.is-in)', root).forEach((el) => io.observe(el)); }
watchReveals();

/* ── Services tabs ───────────────────────────────────────────────────────── */
const tabs = $$('[data-tab]');
const ind = $('[data-tab-ind]');
function moveInd(btn) {
  if (!ind || !btn) return;
  ind.style.width = btn.offsetWidth + 'px';
  ind.style.transform = `translateX(${btn.offsetLeft}px)`;
}
function selectTab(name, focus = false) {
  tabs.forEach((t) => {
    const on = t.dataset.tab === name;
    t.setAttribute('aria-selected', String(on));
    t.tabIndex = on ? 0 : -1;
    if (on) { moveInd(t); if (focus) t.focus(); t.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
  });
  $$('[data-panel]').forEach((p) => { p.hidden = p.dataset.panel !== name; });
}
tabs.forEach((t, i) => {
  t.addEventListener('click', () => selectTab(t.dataset.tab));
  t.addEventListener('keydown', (e) => {
    const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!k) return;
    e.preventDefault();
    selectTab(tabs[(i + k + tabs.length) % tabs.length].dataset.tab, true);
  });
});
if (tabs.length) {
  const start = () => moveInd(tabs.find((t) => t.getAttribute('aria-selected') === 'true'));
  document.fonts?.ready.then(start); start();
  addEventListener('resize', start);
}
// "Valeting" links open the valeting tab, then scroll to it
$$('[data-tab-link]').forEach((a) => a.addEventListener('click', (e) => {
  if (!tabs.length) return;
  e.preventDefault();
  selectTab(a.dataset.tabLink);
  $('#services')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  history.replaceState(null, '', '#' + a.dataset.tabLink);
}));
if (location.hash === '#valeting' && tabs.length) selectTab('valeting');

/* ── Rails: drag to scroll on desktop, arrow buttons, progress bar ───────── */
export function setupRail(name) {
  const rail = $(`[data-rail="${name}"]`);
  if (!rail || rail.dataset.ready) return;
  rail.dataset.ready = '1';
  const prev = $(`[data-rail-prev="${name}"]`), next = $(`[data-rail-next="${name}"]`);
  const bar = $(`[data-rail-progress="${name}"] > span`);
  const step = () => (rail.firstElementChild?.getBoundingClientRect().width || 300) + 20;
  const update = () => {
    const max = rail.scrollWidth - rail.clientWidth;
    const p = max > 0 ? rail.scrollLeft / max : 1;
    const visible = rail.clientWidth / rail.scrollWidth;
    bar?.parentElement.style.setProperty('--p', '1');
    if (bar) bar.style.transform = `translateX(${p * (1 / Math.max(visible, .01) - 1) * 100}%) scaleX(1)`, bar.style.width = `${Math.min(visible, 1) * 100}%`;
    if (prev) prev.disabled = rail.scrollLeft < 4;
    if (next) next.disabled = rail.scrollLeft > max - 4;
  };
  prev?.addEventListener('click', () => rail.scrollBy({ left: -step(), behavior: reduce ? 'auto' : 'smooth' }));
  next?.addEventListener('click', () => rail.scrollBy({ left: step(), behavior: reduce ? 'auto' : 'smooth' }));
  rail.addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  update();
  rail.__update = update;
  if (!fine) return;
  // Pointer drag (mouse only); clicks still work when the pointer barely moved
  let down = false, startX = 0, startL = 0, moved = 0;
  rail.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    down = true; moved = 0; startX = e.clientX; startL = rail.scrollLeft;
  });
  addEventListener('pointermove', (e) => {
    if (!down) return;
    const dx = e.clientX - startX;
    moved = Math.max(moved, Math.abs(dx));
    if (moved > 6) { rail.classList.add('is-dragging'); rail.scrollLeft = startL - dx; }
  });
  addEventListener('pointerup', () => {
    if (!down) return;
    down = false;
    if (rail.classList.contains('is-dragging')) {
      rail.classList.remove('is-dragging');
      // settle on the nearest card
      const w = step();
      rail.scrollTo({ left: Math.round(rail.scrollLeft / w) * w, behavior: 'smooth' });
      const block = (ev) => { ev.preventDefault(); ev.stopPropagation(); };
      rail.addEventListener('click', block, { capture: true, once: true });
      setTimeout(() => rail.removeEventListener('click', block, { capture: true }), 50);
    }
  });
}
setupRail('jobs');
setupRail('cars');

/* ── Statement band: the logo mark draws itself as you scroll, slow parallax ─ */
const band = $('[data-band]');
if (band) {
  const markPath = $('.band-mark path', band);
  const par = $('[data-parallax]', band);
  let ticking = false;
  const tick = () => {
    ticking = false;
    const r = band.getBoundingClientRect();
    const vh = innerHeight;
    if (r.bottom < 0 || r.top > vh) return;
    const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height * 0.5)));
    markPath?.style.setProperty('--draw', String(1 - Math.min(1, p * 1.25)));
    if (par && fine && !reduce) par.style.transform = `translate3d(0, ${(p - 0.5) * -40}px, 0)`;
  };
  if (reduce) markPath?.style.setProperty('--draw', '0');
  else { addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(tick); } }, { passive: true }); tick(); }
}

/* ── Map: loads when it comes near the screen ────────────────────────────── */
const map = $('[data-map]');
if (map) {
  const mo = new IntersectionObserver((entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    mo.disconnect();
    const f = document.createElement('iframe');
    f.title = 'Map showing GM Motors at The Yard, Guernsey Press Complex, St Sampsons';
    f.loading = 'lazy';
    f.referrerPolicy = 'no-referrer-when-downgrade';
    f.src = 'https://www.google.com/maps?q=49.4863565,-2.5305706&z=15&hl=en&output=embed';
    f.addEventListener('load', () => f.classList.add('is-loaded'));
    map.prepend(f);
  }, { rootMargin: '400px' });
  mo.observe(map);
}

/* ── Open now (Guernsey time) ────────────────────────────────────────────── */
const openEl = $('[data-open-now]');
if (openEl) {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Guernsey', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
  const get = (t) => parts.find((p) => p.type === t)?.value;
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
  const mins = Number(get('hour')) * 60 + Number(get('minute'));
  const hours = day >= 1 && day <= 5 ? [540, 1020] : day === 6 ? [540, 900] : null;
  const open = hours && mins >= hours[0] && mins < hours[1];
  const dot = openEl.querySelector('span'), txt = openEl.querySelector('span + span');
  dot.style.background = open ? '#5BE08A' : '#8C8FA6';
  txt.textContent = open ? 'Open now' : 'Closed now';
  openEl.hidden = false;
  const row = $$('[data-day]').find((r) => r.dataset.day === String(day) || (r.dataset.day === '1-5' && day >= 1 && day <= 5));
  row?.classList.add('text-amber');
}

/* ── Form: friendly inline checks, then a sending state ──────────────────── */
$$('[data-form]').forEach((form) => {
  const check = (field) => {
    const input = field.querySelector('input, textarea, select');
    if (!input) return true;
    const v = input.value.trim();
    let ok = true;
    if (input.required && !v) ok = false;
    if (ok && input.type === 'email' && v) ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
    if (ok && input.type === 'tel' && v) ok = v.replace(/\D/g, '').length >= 6;
    field.classList.toggle('is-invalid', !ok);
    input.setAttribute('aria-invalid', String(!ok));
    return ok;
  };
  $$('.field', form).forEach((f) => {
    const input = f.querySelector('input, textarea, select');
    input?.addEventListener('blur', () => { if (input.value) check(f); });
    input?.addEventListener('input', () => { if (f.classList.contains('is-invalid')) check(f); });
  });
  form.addEventListener('submit', (e) => {
    const bad = $$('.field', form).filter((f) => !check(f));
    if (bad.length) { e.preventDefault(); bad[0].querySelector('input, textarea, select')?.focus(); return; }
    const btn = $('[data-submit]', form);
    if (btn) { btn.disabled = true; btn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" style="animation:spin 1s linear infinite" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2.5" opacity=".25"/><path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg> Sending'; }
  });
});

// Buttons that say what the enquiry is about (Book a valet, Book a service…) preset the form
$$('[data-reason]').forEach((a) => a.addEventListener('click', () => {
  const sel = $('[data-reason-select]');
  if (sel) sel.value = a.dataset.reason;
  setTimeout(() => $('#f-name')?.focus({ preventScroll: true }), 700);
}));

/* ── Small things ────────────────────────────────────────────────────────── */
$$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });

// Nav shows which section you're in
const spyLinks = $$('[data-spy]');
if (spyLinks.length) {
  const so = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      spyLinks.forEach((a) => a.setAttribute('aria-current', String(a.getAttribute('href') === '#' + e.target.id)));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  spyLinks.forEach((a) => { const t = $(a.getAttribute('href')); if (t) so.observe(t); });
}
