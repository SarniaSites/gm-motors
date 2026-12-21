// GM Motors: car stock (from Sanity), the stock page filters and the car sheet (pop-up)
import { liveUrl, sortCars, cardHTML, img, srcset, money, miles, esc, statusLabel } from './render.js?v=3';
import { setupRail, watchReveals } from './main.js?v=3';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const onCarsPage = document.body.dataset.page === 'cars';
const BASE = onCarsPage ? '' : 'cars/';
const SITE = 'https://sarniasites.github.io/gm-motors/';
const PHONE = '07781 129999', TEL = 'tel:+447781129999';
const FORM_EMAIL = 'toby1@greggs.org';

let data = { cars: [], settings: null };
try { data = JSON.parse($('#cars-data')?.textContent || '{}'); } catch { /* keep empty */ }
const bySlug = (slug) => data.cars?.find((c) => c.slug === slug);

/* ── Rendering ───────────────────────────────────────────────────────────── */
function renderHome() {
  const rail = $('[data-featured-rail]');
  if (!rail) return;
  const forSale = sortCars(data.cars).filter((c) => c.status !== 'sold');
  const featured = forSale.filter((c) => c.featured !== false).slice(0, 8);
  const list = featured.length ? featured : forSale.slice(0, 8);
  rail.innerHTML = list.map((c, i) => cardHTML(c, { base: BASE, eager: i < 2 })).join('') +
    `<a href="cars/" class="group flex flex-col justify-between rounded-[22px] bg-navy-900 p-7 text-white" style="scroll-snap-align:start">
       <span class="font-display text-[1.6rem] font-semibold leading-tight tracking-[-0.03em]">See all ${forSale.length} cars</span>
       <span class="flex items-center justify-between text-steel"><span>Filter by body type, gearbox and price</span><span class="car-go !bg-amber !text-navy-950 transition-transform duration-500 group-hover:-rotate-45"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span></span>
     </a>`;
  $$('[data-stock-count]').forEach((el) => { el.textContent = `${forSale.length} ${forSale.length === 1 ? 'car' : 'cars'}`; });
  setupRail('cars');
  rail.__update?.();

  // Two cars in the "Car sales" tab
  const pics = $('[data-sales-pics]');
  if (pics) pics.innerHTML = forSale.slice(0, 2).map((c, i) => `
    <a href="${BASE}?car=${encodeURIComponent(c.slug)}" data-car="${esc(c.slug)}" class="group relative block overflow-hidden rounded-[20px] ${i ? 'mt-10' : ''}">
      <img src="${esc(img(c.photos[0], 600, 800))}" width="600" height="800" alt="${esc(c.photos[0].alt || c.title)}" loading="lazy" class="aspect-[3/4] w-full object-cover transition-transform duration-700 group-hover:scale-105">
      <span class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-950/90 to-transparent p-4 pt-12 text-[15px] font-semibold">${esc(c.title)}<span class="block font-display text-lg tnum text-amber">${esc(money(c.price))}</span></span>
    </a>`).join('');

  // Hero: "Pictured" link, a different photo if Mike changed it, and the notice line
  const s = data.settings || {};
  const pictured = $('[data-pictured]');
  const car = s.heroCar && bySlug(s.heroCar);
  if (pictured && car && car.status !== 'sold') {
    pictured.hidden = false;
    const a = $('a', pictured);
    a.href = `${BASE}?car=${encodeURIComponent(car.slug)}`;
    a.dataset.car = car.slug;
    $('[data-pictured-name]', pictured).textContent = car.title;
    $('[data-pictured-price]', pictured).textContent = money(car.price);
  } else if (pictured) pictured.hidden = true;
  const heroImg = $('[data-hero-img]');
  if (heroImg && s.hero?.url && !heroImg.src.startsWith(s.hero.url)) {
    const desk = `${s.hero.url}?w=1600&auto=format&q=78`;
    const hs = s.hero.hotspot;
    const mob = `${s.hero.url}?w=900&h=1300&fit=crop&crop=focalpoint&fp-x=${hs ? hs.x.toFixed(3) : 0.5}&fp-y=${hs ? hs.y.toFixed(3) : 0.5}&auto=format&q=75`;
    const pre = new Image();
    pre.onload = () => { heroImg.previousElementSibling?.setAttribute('srcset', mob); heroImg.src = desk; heroImg.alt = s.hero.alt || heroImg.alt; };
    pre.src = innerWidth < 768 ? mob : desk;
  }
  const notice = $('[data-notice]');
  if (notice) { notice.hidden = !s.notice; notice.querySelector('span:last-child').textContent = s.notice || ''; }
}

/* ── Stock page: filters ─────────────────────────────────────────────────── */
const filters = { body: 'All', gearbox: 'Any', fuel: 'Any', sort: 'featured', q: '' };
function renderStock() {
  const grid = $('[data-grid]');
  if (!grid) return;
  const all = sortCars(data.cars);
  // Body type chips from what's actually in stock
  const bodies = ['All', ...new Set(all.map((c) => c.bodyType).filter(Boolean))];
  const chipWrap = $('[data-body-chips]');
  if (chipWrap) {
    if (!bodies.includes(filters.body)) filters.body = 'All';
    chipWrap.innerHTML = bodies.map((b) => `<button type="button" class="filter-chip" aria-pressed="${b === filters.body}" data-body="${esc(b)}">${esc(b === 'All' ? 'All cars' : b)}</button>`).join('');
  }
  const fill = (sel, values) => {
    const el = $(sel);
    if (!el) return;
    const keep = el.value;
    el.innerHTML = `<option value="Any">${el.dataset.label}</option>` + values.map((v) => `<option>${esc(v)}</option>`).join('');
    el.value = values.includes(keep) ? keep : 'Any';
  };
  fill('[data-gearbox]', [...new Set(all.map((c) => c.transmission).filter(Boolean))]);
  fill('[data-fuel]', [...new Set(all.map((c) => c.fuel).filter(Boolean))]);
  applyFilters();
}
function applyFilters() {
  const grid = $('[data-grid]');
  if (!grid) return;
  const q = filters.q.toLowerCase();
  let list = sortCars(data.cars).filter((c) =>
    (filters.body === 'All' || c.bodyType === filters.body) &&
    (filters.gearbox === 'Any' || c.transmission === filters.gearbox) &&
    (filters.fuel === 'Any' || c.fuel === filters.fuel) &&
    (!q || [c.title, c.make, c.model, c.colour, c.bodyType].join(' ').toLowerCase().includes(q)));
  const sorters = {
    'price-asc': (a, b) => a.price - b.price,
    'price-desc': (a, b) => b.price - a.price,
    'mileage': (a, b) => (a.mileage ?? 1e9) - (b.mileage ?? 1e9),
    'newest': (a, b) => (b.year ?? 0) - (a.year ?? 0),
  };
  if (sorters[filters.sort]) list = [...list.filter((c) => c.status !== 'sold').sort(sorters[filters.sort]), ...list.filter((c) => c.status === 'sold')];
  grid.innerHTML = list.map((c, i) => cardHTML(c, { base: BASE, eager: i < 3 })).join('');
  $$('.car-card', grid).forEach((el, i) => { el.style.animation = reduce ? 'none' : `fadeUp .6s var(--ease) ${Math.min(i, 8) * 50}ms both`; el.style.opacity = reduce ? '1' : '0'; el.style.transform = 'translateY(12px)'; });
  const forSale = data.cars.filter((c) => c.status !== 'sold').length;
  const count = $('[data-count]');
  if (count) count.textContent = list.length === data.cars.length ? `${forSale} ${forSale === 1 ? 'car' : 'cars'} for sale` : `Showing ${list.length} of ${data.cars.length}`;
  const empty = $('[data-empty]');
  if (empty) empty.hidden = list.length > 0;
}
if (onCarsPage) {
  document.addEventListener('click', (e) => {
    const chip = e.target.closest('[data-body]');
    if (!chip) return;
    filters.body = chip.dataset.body;
    $$('[data-body]').forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
    applyFilters();
  });
  $('[data-gearbox]')?.addEventListener('change', (e) => { filters.gearbox = e.target.value; applyFilters(); });
  $('[data-fuel]')?.addEventListener('change', (e) => { filters.fuel = e.target.value; applyFilters(); });
  $('[data-sort]')?.addEventListener('change', (e) => { filters.sort = e.target.value; applyFilters(); });
  $('[data-search]')?.addEventListener('input', (e) => { filters.q = e.target.value.trim(); applyFilters(); });
  $('[data-reset]')?.addEventListener('click', () => {
    Object.assign(filters, { body: 'All', gearbox: 'Any', fuel: 'Any', sort: 'featured', q: '' });
    ['[data-gearbox]', '[data-fuel]'].forEach((s) => { const el = $(s); if (el) el.value = 'Any'; });
    const so = $('[data-sort]'); if (so) so.value = 'featured';
    const se = $('[data-search]'); if (se) se.value = '';
    renderStock();
  });
}

/* ── The car sheet ───────────────────────────────────────────────────────── */
let wrap, sheet, scroller, current = null, lastFocus = null, pushed = false;
const ICONS = {
  year: '<path d="M4 7h16v13H4zM4 11h16M8 4v4M16 4v4"/>',
  mileage: '<path d="M4 16a8 8 0 1 1 16 0M12 16l4-5"/>',
  engine: '<path d="M5 9h3l2-2h4l2 2h3v8h-3l-2 2h-4l-2-2H5zM2 11v4"/>',
  gearbox: '<path d="M6 5v14M12 5v14M18 5v7H6"/>',
  fuel: '<path d="M5 20V5a1 1 0 0 1 1-1h7a1 1 0 0 1 1 1v15M4 20h11M14 9h2a2 2 0 0 1 2 2v6a1.5 1.5 0 0 0 3 0V9l-3-3M7 8h5"/>',
  body: '<path d="M3 15l2-6a2 2 0 0 1 2-1h10a2 2 0 0 1 2 1l2 6v3H3zM7 18v1M17 18v1M3 15h18"/>',
  colour: '<path d="M12 3a9 9 0 1 0 0 18c1 0 1.5-.8 1.5-1.6 0-1.2-1-1.4-1-2.4 0-1 .8-1.6 1.8-1.6H17a4 4 0 0 0 4-4c0-4.7-4-8.4-9-8.4zM7.5 11.5h.01M10 7.5h.01M15 7.5h.01"/>',
  interior: '<path d="M7 20v-4h10v4M6 16l-1-9a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2l1 9M13 16h4"/>',
  power: '<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
};
const icon = (k) => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[k]}</svg>`;

function buildSheet() {
  wrap = document.createElement('div');
  wrap.className = 'sheet-wrap';
  wrap.setAttribute('role', 'dialog');
  wrap.setAttribute('aria-modal', 'true');
  wrap.setAttribute('aria-labelledby', 'sheet-title');
  wrap.innerHTML = `<div class="sheet-backdrop" data-close></div>
    <div class="sheet" data-sheet>
      <div class="sheet-grab" data-grab aria-hidden="true"><span></span></div>
      <button type="button" class="sheet-close" data-close aria-label="Close"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button>
      <div class="sheet-scroll" data-scroll></div>
    </div>`;
  document.body.appendChild(wrap);
  sheet = $('[data-sheet]', wrap);
  scroller = $('[data-scroll]', wrap);
  $$('[data-close]', wrap).forEach((b) => b.addEventListener('click', () => closeSheet()));
  wrap.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.preventDefault(); closeSheet(); }
    if (e.key === 'Tab') trapFocus(e);
  });
  setupSwipe();
}

function trapFocus(e) {
  const f = $$('a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])', sheet).filter((el) => el.offsetParent !== null);
  if (!f.length) return;
  const first = f[0], last = f[f.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}

function sheetHTML(c) {
  const photos = c.photos || [];
  const label = statusLabel(c.status);
  const specs = [
    ['year', 'Year', c.year], ['mileage', 'Mileage', miles(c.mileage)], ['engine', 'Engine', c.engine ? `${c.engine}${/[a-z]/i.test(c.engine) ? '' : ' litre'}` : ''],
    ['power', 'Power', c.power], ['gearbox', 'Gearbox', c.transmission], ['fuel', 'Fuel', c.fuel], ['body', 'Body type', c.bodyType],
    ['colour', 'Colour', c.colour], ['interior', 'Interior', c.interior], ['body', 'Doors', c.doors],
  ].filter((s) => s[2]);
  const save = c.wasPrice && c.wasPrice > c.price ? c.wasPrice - c.price : 0;
  const others = sortCars(data.cars).filter((o) => o.slug !== c.slug && o.status !== 'sold').slice(0, 3);
  const enquiry = `${c.title} (${money(c.price)})`;
  let i = 0;
  const n = () => `style="--i:${i++}"`;
  return `
  <div class="sheet-gallery lg:flex lg:flex-col lg:bg-navy-950">
    <div class="relative aspect-[4/3] lg:aspect-auto lg:min-h-0 lg:flex-1">
      <div class="gal-track" data-gal tabindex="0" aria-label="Photos of the ${esc(c.title)}">
        ${photos.map((p, k) => `<figure style="background-image:linear-gradient(rgba(4,5,28,.5),rgba(4,5,28,.5)),url('${p.lqip || ''}');background-size:cover;background-position:center"><img src="${esc(img(p, 1600))}" srcset="${esc(srcset(p, 0, [640, 960, 1400, 1800]))}" sizes="(min-width:1024px) 60vw, 100vw" width="${p.w || 1600}" height="${p.h || 1200}" alt="${esc(p.alt || c.title)}" ${k ? 'loading="lazy"' : ''}></figure>`).join('')}
      </div>
      ${photos.length > 1 ? `
      <button type="button" class="gal-nav absolute left-3 top-1/2 -translate-y-1/2" data-gal-prev aria-label="Previous photo"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M15 6l-6 6 6 6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      <button type="button" class="gal-nav absolute right-3 top-1/2 -translate-y-1/2" data-gal-next aria-label="Next photo"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M9 6l6 6-6 6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      <span class="absolute bottom-3 left-3 rounded-full bg-navy-950/80 px-3 py-1 text-sm font-semibold text-white tnum" data-gal-count>1 / ${photos.length}</span>
      ` : ''}
      ${label ? `<span class="car-badge !left-4 !top-4" data-status="${esc(c.status)}">${esc(label)}</span>` : ''}
    </div>
    <div class="hidden shrink-0 flex-col gap-5 p-7 text-white lg:flex">
      ${photos.length > 1 ? `<div class="flex flex-wrap gap-2">${photos.map((p, k) => `<button type="button" class="gal-thumb" data-gal-thumb="${k}" aria-label="Photo ${k + 1}" ${k ? '' : 'aria-current="true"'}><img src="${esc(img(p, 160, 120))}" alt="" loading="lazy"></button>`).join('')}</div>` : '<span></span>'}
      <div class="flex items-end justify-between gap-6 border-t border-white/10 pt-5 text-[15px]">
        <p class="text-steel">Viewings and test drives by appointment<br><span class="text-white/85">The Yard, Guernsey Press Complex, St Sampsons</span></p>
        <a href="${TEL}" class="link-u shrink-0 font-display font-semibold text-amber tnum">${PHONE}</a>
      </div>
    </div>
  </div>
  <div class="sheet-info">
    <div class="sheet-in px-5 pb-32 pt-7 md:px-10 md:pb-12 md:pt-10">
      <p class="flex flex-wrap gap-2 text-sm font-semibold" ${n()}>
        ${c.make ? `<span class="rounded-full bg-navy-900 px-3 py-1 text-white">${esc(c.make)}</span>` : ''}
        ${c.finance ? '<span class="rounded-full bg-amber/20 px-3 py-1 text-navy-900 ring-1 ring-inset ring-amber">Finance available</span>' : ''}
        ${c.status === 'prep' ? '<span class="rounded-full px-3 py-1 text-ink-soft ring-1 ring-inset ring-ink/20">In preparation</span>' : ''}
      </p>
      <h2 id="sheet-title" class="mt-4 text-[clamp(1.6rem,1.2rem+1.6vw,2.3rem)] leading-[1.08] text-navy-900" ${n()}>${esc(c.title).replace(/-/g, '\u2011')}</h2>
      <div class="mt-5 flex flex-wrap items-end gap-x-4 gap-y-1" ${n()}>
        <span class="font-display text-[2.4rem] font-semibold leading-none tracking-[-0.04em] text-navy-900 tnum">${esc(money(c.price))}</span>
        ${save ? `<span class="pb-1 text-ink-faint line-through tnum">${esc(money(c.wasPrice))}</span><span class="mb-1 rounded-full bg-amber px-2.5 py-0.5 text-sm font-semibold text-navy-950 tnum">Save ${esc(money(save))}</span>` : ''}
      </div>
      ${c.summary ? `<p class="mt-5 text-[17px] leading-relaxed text-ink-soft" ${n()}>${esc(c.summary)}</p>` : ''}
      <div class="mt-7 grid gap-2 sm:grid-cols-2" ${n()}>
        ${c.status === 'sold' ? `<a href="${BASE || './'}" class="btn btn-navy sm:col-span-2">See cars still for sale</a>` : `
        <button type="button" class="btn btn-amber" data-test-drive>Book a test drive</button>
        <a href="${TEL}" class="btn btn-navy">${icon('phone')} Call about this car</a>`}
      </div>
      <form class="mt-4 hidden gap-3 rounded-[20px] bg-paper-50 p-5 ring-1 ring-ink/10" action="https://formsubmit.co/${FORM_EMAIL}" method="POST" data-td-form>
        <p class="font-display text-[1.05rem] font-semibold text-navy-900">Book a test drive</p>
        <input type="hidden" name="_subject" value="Test drive request – ${esc(enquiry)} (website draft)">
        <input type="hidden" name="_template" value="table"><input type="hidden" name="_captcha" value="false">
        <input type="hidden" name="_next" value="${SITE}thanks.html">
        <input type="text" name="_honey" tabindex="-1" autocomplete="off" class="hidden" aria-hidden="true">
        <input type="hidden" name="car" value="${esc(enquiry)}">
        <div class="field"><label for="td-name">Name</label><input id="td-name" name="name" autocomplete="name" required><p class="err">Please add your name.</p></div>
        <div class="field"><label for="td-phone">Phone</label><input id="td-phone" name="phone" type="tel" autocomplete="tel" inputmode="tel" required><p class="err">Please add a phone number.</p></div>
        <div class="field"><label for="td-when">When suits you? <span class="font-normal text-ink-faint">(optional)</span></label><input id="td-when" name="preferred_time" placeholder="e.g. Saturday morning"></div>
        <button type="submit" class="btn btn-amber w-full" data-submit>Send request</button>
      </form>
      ${specs.length ? `<h3 class="mt-10 text-[1.05rem] text-navy-900" ${n()}>Specification</h3>
      <dl class="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3" ${n()}>${specs.map(([k, t, v]) => `<div class="spec"><dt class="flex items-center gap-1.5">${icon(k)}${esc(t)}</dt><dd class="tnum">${esc(v)}</dd></div>`).join('')}</dl>` : ''}
      ${c.features?.length ? `<h3 class="mt-10 text-[1.05rem] text-navy-900" ${n()}>Features and extras</h3>
      <ul class="mt-4 flex flex-wrap gap-2" ${n()}>${c.features.map((f) => `<li class="rounded-full bg-paper-50 px-3.5 py-1.5 text-[15px] text-ink ring-1 ring-inset ring-ink/10">${esc(f)}</li>`).join('')}</ul>` : ''}
      ${c.workCarriedOut?.length ? `<div class="mt-10 rounded-[22px] bg-navy-900 p-6 text-white md:p-7" ${n()}>
        <h3 class="text-[1.05rem]">Work carried out</h3>
        <p class="mt-1.5 text-[15px] text-steel">Done in our workshop before sale.</p>
        <ul class="mt-5 grid gap-x-6 gap-y-2.5 text-[15.5px] text-white/90 ${c.workCarriedOut.length > 5 ? 'md:grid-cols-2' : ''}">${c.workCarriedOut.map((w) => `<li class="tick">${esc(w)}</li>`).join('')}</ul>
      </div>` : ''}
      ${c.notes ? `<p class="mt-8 rounded-2xl border border-dashed border-ink/20 px-5 py-4 text-[15.5px] leading-relaxed text-ink-soft" ${n()}>${esc(c.notes)}</p>` : ''}
      <div class="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-ink/10 pt-6 text-[15px] font-semibold text-navy-900" ${n()}>
        <button type="button" class="inline-flex items-center gap-2" data-share><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg><span class="link-u">Share this car</span></button>
        <a href="${TEL}" class="inline-flex items-center gap-2 tnum"><span class="link-u">${PHONE}</span></a>
      </div>
      ${others.length ? `<h3 class="mt-12 text-[1.05rem] text-navy-900" ${n()}>More cars in stock</h3>
      <div class="mt-4 grid gap-3" ${n()}>${others.map((o) => `
        <a href="${BASE}?car=${encodeURIComponent(o.slug)}" data-car="${esc(o.slug)}" class="group flex items-center gap-4 rounded-2xl bg-paper-50 p-2.5 pr-4 ring-1 ring-ink/10 transition hover:ring-navy-900">
          <img src="${esc(img(o.photos[0], 220, 165))}" width="110" height="82" alt="" loading="lazy" class="h-[66px] w-[88px] shrink-0 rounded-xl object-cover">
          <span class="min-w-0 flex-1"><span class="block truncate font-semibold text-ink">${esc(o.title)}</span><span class="block text-sm text-ink-soft tnum">${esc([o.year, miles(o.mileage)].filter(Boolean).join(' · '))}</span></span>
          <span class="font-display font-semibold text-navy-900 tnum">${esc(money(o.price))}</span>
        </a>`).join('')}</div>` : ''}
    </div>
  </div>`;
}

function wireSheet(c) {
  // Gallery
  const track = $('[data-gal]', scroller);
  const count = $('[data-gal-count]', scroller);
  const thumbs = $$('[data-gal-thumb]', scroller);
  const prev = $('[data-gal-prev]', scroller), next = $('[data-gal-next]', scroller);
  const idx = () => Math.round(track.scrollLeft / track.clientWidth);
  const go = (k) => track.scrollTo({ left: k * track.clientWidth, behavior: reduce ? 'auto' : 'smooth' });
  const sync = () => {
    const k = idx();
    if (count) count.textContent = `${k + 1} / ${c.photos.length}`;
    thumbs.forEach((t, j) => t.setAttribute('aria-current', String(j === k)));
    if (prev) prev.disabled = k === 0;
    if (next) next.disabled = k >= c.photos.length - 1;
  };
  track?.addEventListener('scroll', () => requestAnimationFrame(sync), { passive: true });
  prev?.addEventListener('click', () => go(idx() - 1));
  next?.addEventListener('click', () => go(idx() + 1));
  thumbs.forEach((t) => t.addEventListener('click', () => go(Number(t.dataset.galThumb))));
  track?.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') go(idx() + 1); if (e.key === 'ArrowLeft') go(idx() - 1); });
  if (track) sync();

  // Test drive form toggle + validation (re-uses the form logic pattern)
  const tdBtn = $('[data-test-drive]', scroller), form = $('[data-td-form]', scroller);
  tdBtn?.addEventListener('click', () => {
    form.classList.remove('hidden'); form.classList.add('grid');
    form.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' });
    setTimeout(() => $('#td-name')?.focus({ preventScroll: true }), 350);
  });
  form?.addEventListener('submit', (e) => {
    let first = null;
    $$('.field', form).forEach((f) => {
      const i = f.querySelector('input');
      const ok = !i.required || (i.type === 'tel' ? i.value.replace(/\D/g, '').length >= 6 : i.value.trim());
      f.classList.toggle('is-invalid', !ok);
      if (!ok && !first) first = i;
    });
    if (first) { e.preventDefault(); first.focus(); return; }
    const b = $('[data-submit]', form); b.disabled = true; b.textContent = 'Sending…';
  });

  // Share
  $('[data-share]', scroller)?.addEventListener('click', async () => {
    const url = `${SITE}cars/?car=${encodeURIComponent(c.slug)}`;
    try {
      if (navigator.share) await navigator.share({ title: `${c.title} | GM Motors`, text: `${c.title}, ${money(c.price)} at GM Motors`, url });
      else { await navigator.clipboard.writeText(url); toast('Link copied'); }
    } catch { /* closed the share sheet */ }
  });
}

function toast(msg) {
  const t = $('[data-toast]');
  if (!t) return;
  t.textContent = msg; t.classList.add('is-shown');
  clearTimeout(t.__t); t.__t = setTimeout(() => t.classList.remove('is-shown'), 2200);
}

function setMeta(c) {
  if (c) {
    document.__title ??= document.title;
    document.title = `${c.title}, ${money(c.price)} | GM Motors`;
  } else if (document.__title) document.title = document.__title;
}

export function openSheet(slug, { push = true } = {}) {
  const c = bySlug(slug);
  if (!c) return false;
  if (!wrap) buildSheet();
  const already = wrap.classList.contains('is-open');
  if (!already) lastFocus = document.activeElement;
  current = c;
  scroller.innerHTML = sheetHTML(c);
  scroller.scrollTop = 0;
  $('.sheet-info', scroller)?.scrollTo?.(0, 0);
  wireSheet(c);
  setMeta(c);
  if (!already) {
    document.documentElement.style.overflow = 'hidden';
    document.body.classList.add('sheet-open');
    sheet.style.setProperty('--drag', '0px');
    requestAnimationFrame(() => wrap.classList.add('is-open'));
    setTimeout(() => $('.sheet-close', wrap)?.focus({ preventScroll: true }), 80);
  }
  const url = new URL(location.href);
  url.searchParams.set('car', slug);
  url.hash = '';
  if (push && !already) { history.pushState({ car: slug }, '', url); pushed = true; }
  else history.replaceState({ car: slug }, '', url);
  return true;
}

export function closeSheet({ fromHistory = false } = {}) {
  if (!wrap?.classList.contains('is-open')) return;
  wrap.classList.remove('is-open');
  sheet.style.setProperty('--drag', '0px');
  document.body.classList.remove('sheet-open');
  setMeta(null);
  setTimeout(() => { document.documentElement.style.overflow = ''; if (!wrap.classList.contains('is-open')) scroller.innerHTML = ''; }, 600);
  lastFocus?.focus?.({ preventScroll: true });
  current = null;
  if (!fromHistory) {
    if (pushed) { pushed = false; history.back(); }
    else { const u = new URL(location.href); u.searchParams.delete('car'); history.replaceState(null, '', u); }
  }
}

addEventListener('popstate', () => {
  const slug = new URL(location.href).searchParams.get('car');
  if (slug && bySlug(slug)) openSheet(slug, { push: false });
  else { pushed = false; closeSheet({ fromHistory: true }); }
});

// Any link to a car opens the sheet instead of leaving the page
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[data-car]');
  if (!a || !a.dataset.car || e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0) return;
  if (openSheet(a.dataset.car)) e.preventDefault();
});

/* Swipe down to close (phones): from the handle, or anywhere once the sheet is scrolled to the top */
function setupSwipe() {
  let startY = 0, startX = 0, dy = 0, t0 = 0, active = false, decided = false, vertical = false;
  const atTop = () => scroller.scrollTop <= 0;
  sheet.addEventListener('touchstart', (e) => {
    if (innerWidth >= 1024) return;
    const fromGrab = e.target.closest('[data-grab]');
    if (!fromGrab && !atTop()) return;
    active = true; decided = false; vertical = false; dy = 0;
    startY = e.touches[0].clientY; startX = e.touches[0].clientX; t0 = performance.now();
  }, { passive: true });
  sheet.addEventListener('touchmove', (e) => {
    if (!active) return;
    const y = e.touches[0].clientY - startY, x = e.touches[0].clientX - startX;
    if (!decided && (Math.abs(y) > 6 || Math.abs(x) > 6)) { decided = true; vertical = Math.abs(y) > Math.abs(x) && y > 0; }
    if (!vertical) { active = false; return; }
    if (!atTop() && !e.target.closest('[data-grab]')) { active = false; return; }
    dy = Math.max(0, y);
    sheet.classList.add('is-dragging');
    sheet.style.setProperty('--drag', `${dy * (dy > 260 ? 0.85 : 1)}px`);
    if (e.cancelable) e.preventDefault();
  }, { passive: false });
  sheet.addEventListener('touchend', () => {
    if (!active) return;
    active = false;
    sheet.classList.remove('is-dragging');
    const v = dy / Math.max(1, performance.now() - t0);
    if (dy > 140 || (v > 0.6 && dy > 40)) closeSheet();
    else sheet.style.setProperty('--drag', '0px');
  });
}

/* ── Data: start from the snapshot, then refresh from Sanity ─────────────── */
function renderAll() { renderHome(); renderStock(); watchReveals(); }

async function refresh() {
  try {
    const res = await fetch(liveUrl(), { headers: { accept: 'application/json' } });
    if (!res.ok) return;
    const { result } = await res.json();
    if (!result?.cars) return;
    if (JSON.stringify(result) === JSON.stringify({ settings: data.settings, cars: data.cars })) return;
    data = result;
    renderAll();
    if (current) { const c = bySlug(current.slug); if (c) openSheet(c.slug, { push: false }); }
  } catch { /* offline or blocked: the snapshot stays */ }
}

renderAll();
const startSlug = new URL(location.href).searchParams.get('car');
if (startSlug) { if (!openSheet(startSlug, { push: false })) refresh().then(() => openSheet(startSlug, { push: false })); }
refresh();
