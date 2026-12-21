// GM Motors: page interactions. Kept small on purpose: no scroll-driven effects, only cheap transforms.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(pointer: fine)').matches;

/* Header: white once you scroll (or always, on pages without a photo hero), hides while scrolling down */
const header = $('[data-header]');
const alwaysSolid = header?.hasAttribute('data-solid');
const bar = $('[data-actionbar]');
let lastY = scrollY, ticking = false;
function onScroll() {
  ticking = false;
  const y = scrollY;
  if (!alwaysSolid) header?.classList.toggle('is-solid', y > 40);
  if (!document.body.classList.contains('sheet-open') && !menu?.classList.contains('is-open')) {
    if (y > 500 && y > lastY + 4) header?.classList.add('is-hidden');
    else if (y < lastY - 4 || y < 500) header?.classList.remove('is-hidden');
  }
  bar?.classList.toggle('is-shown', y > 400);
  lastY = y;
}
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });

/* Menu */
const menu = $('[data-menu]');
const openBtn = $('[data-menu-open]');
function setMenu(open) {
  menu?.classList.toggle('is-open', open);
  openBtn?.setAttribute('aria-expanded', String(open));
  document.documentElement.style.overflow = open ? 'hidden' : '';
  if (open) setTimeout(() => $('[data-menu-close]')?.focus(), 60); else openBtn?.focus({ preventScroll: true });
}
openBtn?.addEventListener('click', () => setMenu(true));
$('[data-menu-close]')?.addEventListener('click', () => setMenu(false));
$$('[data-menu] a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu?.classList.contains('is-open')) setMenu(false); });
onScroll();

/* Reveal on scroll (once) */
const io = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px' });
export function watchReveals(root = document) { $$('[data-reveal]:not(.is-in), [data-lines]:not(.is-in), [data-reveal-img]:not(.is-in)', root).forEach((el) => io.observe(el)); }
watchReveals();

/* Numbers count up once, when they come into view */
const cio = new IntersectionObserver((entries) => entries.forEach((e) => {
  if (!e.isIntersecting) return;
  cio.unobserve(e.target);
  const el = e.target, to = Number(el.dataset.countTo), fmt = (n) => n.toLocaleString('en-GB');
  if (reduce) return;
  const t0 = performance.now(), dur = to > 100 ? 1600 : 1100;
  const tick = (t) => { const p = Math.min(1, (t - t0) / dur); el.textContent = fmt(Math.round(to * (1 - Math.pow(1 - p, 3)))); if (p < 1) requestAnimationFrame(tick); };
  el.textContent = '0';
  requestAnimationFrame(tick);
}), { threshold: 0.6 });
$$('[data-count-to]').forEach((el) => cio.observe(el));

/* Rails: arrows, progress, mouse drag */
export function setupRail(name) {
  const rail = $(`[data-rail="${name}"]`);
  if (!rail) return;
  const prev = $(`[data-rail-prev="${name}"]`), next = $(`[data-rail-next="${name}"]`);
  const bar = $(`[data-rail-progress="${name}"] > span`);
  const step = () => (rail.firstElementChild?.getBoundingClientRect().width || 300) + 16;
  const update = () => {
    const max = rail.scrollWidth - rail.clientWidth;
    const vis = Math.min(1, rail.clientWidth / rail.scrollWidth);
    if (bar) { bar.style.width = `${vis * 100}%`; bar.style.transform = `translateX(${(max > 0 ? rail.scrollLeft / max : 0) * (1 / vis - 1) * 100}%)`; }
    if (prev) prev.disabled = rail.scrollLeft < 4;
    if (next) next.disabled = rail.scrollLeft > max - 4;
  };
  rail.__update = update;
  if (rail.dataset.ready) return update();
  rail.dataset.ready = '1';
  prev?.addEventListener('click', () => rail.scrollBy({ left: -step(), behavior: reduce ? 'auto' : 'smooth' }));
  next?.addEventListener('click', () => rail.scrollBy({ left: step(), behavior: reduce ? 'auto' : 'smooth' }));
  rail.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
  addEventListener('resize', update);
  update();
  if (!fine) return;
  let down = false, x0 = 0, l0 = 0, moved = 0;
  rail.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && e.button === 0) { down = true; moved = 0; x0 = e.clientX; l0 = rail.scrollLeft; } });
  addEventListener('pointermove', (e) => {
    if (!down) return;
    moved = Math.max(moved, Math.abs(e.clientX - x0));
    if (moved > 6) { rail.classList.add('is-dragging'); rail.scrollLeft = l0 - (e.clientX - x0); }
  });
  addEventListener('pointerup', () => {
    if (!down) return;
    down = false;
    if (!rail.classList.contains('is-dragging')) return;
    rail.classList.remove('is-dragging');
    rail.scrollTo({ left: Math.round(rail.scrollLeft / step()) * step(), behavior: 'smooth' });
    const block = (ev) => { ev.preventDefault(); ev.stopPropagation(); };
    rail.addEventListener('click', block, { capture: true, once: true });
    setTimeout(() => rail.removeEventListener('click', block, { capture: true }), 60);
  });
}
setupRail('jobs');
setupRail('cars');

/* Map: loads only when it's nearly on screen */
$$('[data-map]').forEach((map) => {
  const mo = new IntersectionObserver((entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    mo.disconnect();
    const f = document.createElement('iframe');
    f.title = 'Map showing GM Motors at The Yard, Guernsey Press Complex, St Sampsons';
    f.loading = 'lazy';
    f.referrerPolicy = 'no-referrer-when-downgrade';
    f.className = 'absolute inset-0 h-full w-full border-0';
    f.src = 'https://maps.google.com/maps?q=GM%20Motors%2C%20The%20Yard%2C%20Guernsey%20GY2%204WX&ll=49.4863565,-2.5305706&z=15&hl=en&output=embed';
    map.append(f);
  }, { rootMargin: '300px' });
  mo.observe(map);
});

/* Opening hours, in Guernsey time */
const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Guernsey', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
const get = (t) => parts.find((p) => p.type === t)?.value;
const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
const mins = Number(get('hour')) * 60 + Number(get('minute'));
const todays = day >= 1 && day <= 5 ? [540, 1020, '9am to 5pm'] : day === 6 ? [540, 900, '9am to 3pm'] : null;
const isOpen = todays && mins >= todays[0] && mins < todays[1];
$$('[data-day]').forEach((row) => { if (row.dataset.day === String(day) || (row.dataset.day === '1-5' && day >= 1 && day <= 5)) row.classList.add('font-semibold', 'text-blue'); });
$$('[data-open-now]').forEach((el) => {
  el.querySelector('span').style.background = isOpen ? '#16A34A' : '#9CA3AF';
  el.querySelector('span + span').textContent = isOpen ? 'Open now' : 'Closed now';
  el.hidden = false;
});
$$('[data-status-chip]').forEach((el) => {
  el.classList.toggle('is-open', !!isOpen);
  el.querySelector('span + span').textContent = isOpen ? `Open now until ${todays[2].split(' to ')[1]}` : todays && mins < todays[0] ? 'Opens today at 9am' : day === 6 || day === 0 ? 'Closed, open Monday 9am' : 'Closed, open tomorrow 9am';
  el.hidden = false;
});
$$('[data-today]').forEach((el) => {
  el.textContent = isOpen ? `Open today, ${todays[2]}` : todays && mins < todays[0] ? `Opens today at 9am` : day === 6 || day === 0 ? 'Closed now, open Monday 9am' : 'Closed now, open tomorrow 9am';
});

/* Forms: inline checks, then a sending state */
$$('[data-form]').forEach((form) => {
  const check = (field) => {
    const input = field.querySelector('input, textarea, select');
    if (!input) return true;
    const v = input.value.trim();
    let ok = !(input.required && !v);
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
    if (btn) { btn.disabled = true; btn.textContent = 'Sending…'; }
  });
});
// "Book Gold" etc. preselect the form
$$('[data-reason]').forEach((a) => a.addEventListener('click', () => {
  const sel = $('[data-reason-select]');
  const opt = sel && [...sel.options].find((o) => o.text.toLowerCase().startsWith(a.dataset.reason.toLowerCase()));
  if (opt) sel.value = opt.text;
}));

$$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
