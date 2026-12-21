// GM Motors: every page of the site, as small template functions.
// `npm run pages` turns this into plain HTML files (index.html, cars/index.html, servicing/index.html …).
// The output is committed, so the site needs no build step to host, and small text edits can be made in the HTML.

export const SITE = 'https://sarniasites.github.io/gm-motors/';
export const V = '6'; // bump to refresh cached CSS/JS
const PHONE = '07781 129999', TEL = 'tel:+447781129999', EMAIL = 'info@gmmotors.gg';
const FB = 'https://www.facebook.com/profile.php?id=100063549273335';
const FORM = 'https://formsubmit.co/toby1@greggs.org'; // drafts post to the studio; switch to Mike's email at go-live
const MAPS_DIR = 'https://www.google.com/maps/dir/?api=1&destination=GM+Motors+Guernsey&destination_place_id=ChIJ705l5NVzDUgRUTuMb222TpE';
const SANITY = 'https://cdn.sanity.io/images/mmat5c91/production/';

// Stock photos (Unsplash, free for commercial use), stored in the Sanity project so they're served sized and in modern formats
const STOCK = {
  foam: ['3c1b0b7b7e08d5d05b523d2c9bf643a52e9f98a1-2400x3600', 'Black Mercedes covered in snow foam during a wash'],
  foamGrey: ['784079e26952fc1ccf334d112bb0167326a5e24f-2400x3600', 'Car covered in snow foam'],
  polish: ['d8075e8ed224ab27e8ee06b6044cb843b7f3abbf-2400x1047', 'Polishing a car bonnet with a dual-action buffer'],
  wheel: ['b807302abe6dba7e0eb824aca3e19355ebe70c90-2400x3200', 'Cleaning a tyre wall with a brush'],
  dash: ['73370b656a67bee85cb3db2110f74bb8bfeac0c4-2400x1349', 'Cleaning a car dashboard'],
  dashBrush: ['ef829ab4c06857c6244c9613de422b1aad602bfd-2400x1349', 'Detailing a dashboard with a brush'],
  sponge: ['c0963a1212ee0e5039a09bd59c6735088974752d-2400x1600', 'Hand washing a car with a sponge'],
  oil: ['ffac6c1f431e61366d6cb0420664b8ae8faaaf68-2400x1600', 'Mechanic topping up engine oil'],
  under: ['2e8761e13f8186d7935d3e48442f0903d5197a2c-2400x1600', 'Working underneath a car'],
  slk: ['90f13ca986c096d8a8b6715a0c9f29b511b30084-1600x1200', 'Silver Mercedes-Benz SLK350 on the Guernsey coast'],
};

/* ── Building blocks ─────────────────────────────────────────────────────── */
const ARR = '<span class="arr" aria-hidden="true">→</span>';
const I = {
  phone: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
  fb: '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M22 12a10 10 0 1 0-11.6 9.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.2.2 2.2.2v2.5h-1.3c-1.2 0-1.6.8-1.6 1.6V12h2.8l-.4 2.9h-2.3v7A10 10 0 0 0 22 12z"/></svg>',
  menu: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3 8h18M3 16h18" stroke="currentColor" stroke-width="2"/></svg>',
  close: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="2"/></svg>',
  left: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" stroke="currentColor" stroke-width="2"/></svg>',
  right: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" stroke-width="2"/></svg>',
};

/** Local photo from images/work (made by scripts/images*.mjs), with every size that exists */
export function local(r, name, alt, { sizes = '100vw', cls = '', eager = false } = {}) {
  const set = (globalThis.IMG || {})[name];
  if (!set) throw new Error(`Missing image ${name}`);
  const srcset = set.map(([s, w]) => `${r}images/work/${name}${s}.webp ${w}w`).join(', ');
  const mid = set.find(([s]) => s === '-md') || set[set.length - 1];
  const [, w, h] = set[set.length - 1];
  return `<img src="${r}images/work/${name}${mid[0]}.webp" srcset="${srcset}" sizes="${sizes}" width="${w}" height="${h}" alt="${alt}" class="${cls}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
}
/** Stock or Sanity photo, cropped to a ratio around a focal point */
export function stock(key, { ratio = 4 / 3, sizes = '100vw', cls = '', eager = false, fx = 0.5, fy = 0.5, alt } = {}) {
  const [id, a] = STOCK[key];
  const u = (w) => `${SANITY}${id}.jpg?w=${w}&h=${Math.round(w / ratio)}&fit=crop&crop=focalpoint&fp-x=${fx}&fp-y=${fy}&auto=format&q=72`;
  return `<img src="${u(1200)}" srcset="${[640, 960, 1400, 2000].map((w) => `${u(w)} ${w}w`).join(', ')}" sizes="${sizes}" width="1200" height="${Math.round(1200 / ratio)}" alt="${alt || a}" class="${cls}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
}

const NAV = [['cars/', 'Cars for sale'], ['servicing/', 'Servicing'], ['valeting/', 'Valeting'], ['parts/', 'Parts'], ['about/', 'About'], ['contact/', 'Contact']];

function head({ r, title, desc, path, image = `${SITE}images/og-image.jpg`, preload = '' }) {
  return `<!doctype html>
<html lang="en-GB">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${title}</title>
  <meta name="description" content="${desc}">
  <link rel="canonical" href="${SITE}${path}">
  <meta name="theme-color" content="#0B0B0D">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="en_GB">
  <meta property="og:site_name" content="GM Motors">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${desc}">
  <meta property="og:url" content="${SITE}${path}">
  <meta property="og:image" content="${image}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${title}">
  <meta name="twitter:description" content="${desc}">
  <meta name="twitter:image" content="${image}">
  <link rel="icon" href="${r}images/favicon.svg" type="image/svg+xml">
  <link rel="icon" href="${r}images/favicon-32.png" sizes="32x32" type="image/png">
  <link rel="apple-touch-icon" href="${r}images/apple-touch-icon.png">
  <link rel="manifest" href="${r}images/site.webmanifest">
  <link rel="preconnect" href="https://cdn.sanity.io" crossorigin>
  <link rel="preload" href="${r}assets/fonts/mona-sans.woff2" as="font" type="font/woff2" crossorigin>
  ${preload}
  <link rel="stylesheet" href="${r}assets/css/styles.css?v=${V}">
  <script>document.documentElement.classList.add('js')</script>`;
}

function header(r, active, solid = false) {
  return `<a href="#main" class="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-white focus:px-5 focus:py-3 focus:font-semibold focus:text-ink">Skip to content</a>
  <header class="site-header${solid ? ' is-solid' : ''}" data-header${solid ? ' data-solid' : ''}>
    <div class="wrap flex h-full items-center justify-between gap-6">
      <a href="${r || './'}" class="flex items-center" aria-label="GM Motors home">{{LOGO:h-[24px] w-auto md:h-[28px]}}</a>
      <nav aria-label="Main" class="hidden items-center xl:flex">
        ${NAV.map(([h, t]) => `<a class="nav-link" href="${r}${h}"${active === h ? ' aria-current="page"' : ''}>${t}</a>`).join('\n        ')}
      </nav>
      <div class="flex items-center gap-1.5">
        <a href="${FB}" target="_blank" rel="noopener" class="grid h-11 w-11 place-items-center opacity-85 transition-opacity hover:opacity-100" aria-label="GM Motors on Facebook">${I.fb}</a>
        <a href="${TEL}" class="btn hdr-btn ml-1 hidden !min-h-[44px] !px-4 !text-[15px] sm:inline-flex">${I.phone}<span class="tnum">${PHONE}</span></a>
        <button type="button" class="grid h-11 w-11 place-items-center xl:hidden" aria-label="Open menu" aria-expanded="false" aria-controls="menu" data-menu-open>${I.menu}</button>
      </div>
    </div>
  </header>
  <div class="menu" id="menu" role="dialog" aria-modal="true" aria-label="Menu" data-menu>
    <a href="${r || './'}" class="absolute left-[var(--gutter)] top-[26px]" aria-label="GM Motors home">{{LOGO:h-[24px] w-auto}}</a>
    <button type="button" class="absolute right-[var(--gutter)] top-4 grid h-11 w-11 place-items-center" aria-label="Close menu" data-menu-close>${I.close}</button>
    <nav aria-label="Mobile" class="border-t border-white/10">
      ${NAV.map(([h, t]) => `<a class="menu-big" href="${r}${h}">${t}<span class="text-white/40">${I.right}</span></a>`).join('\n      ')}
    </nav>
    <div class="mt-auto grid gap-2 pt-8">
      <a href="${TEL}" class="btn btn-light">${I.phone} Call ${PHONE}</a>
      <a href="${FB}" target="_blank" rel="noopener" class="btn btn-line-light">${I.fb} Facebook</a>
    </div>
  </div>`;
}

function footer(r, bar = ['Cars in stock', `${r}cars/`], cta = true) {
  return `<footer class="on-dark relative overflow-hidden bg-coal pb-24 pt-16 text-white lg:pb-10">
    {{GHOST:footer-ghost}}
    <div class="wrap relative">
      ${cta ? `<div class="mb-14 flex flex-wrap items-end justify-between gap-8 border-b border-white/10 pb-14">
        <div class="max-w-[40rem]">
          <div class="kicker text-white/70" data-reveal>Get in touch</div>
          <p class="band-title mt-5 !text-[clamp(2rem,1.3rem+2.6vw,3.25rem)]" data-lines>${lines(['Come and see us', 'at The Yard.'])}</p>
        </div>
        <div class="hero-btns" data-reveal style="--d:.1s"><a href="${TEL}" class="btn btn-blue">${I.phone} Call ${PHONE}</a><a href="${MAPS_DIR}" target="_blank" rel="noopener" class="btn btn-line-light">Get directions ${ARR}</a></div>
      </div>` : ''}
      <div class="grid gap-10 border-b border-white/10 pb-12 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          {{LOGO:h-[28px] w-auto}}
          <p class="mt-5 max-w-[22rem] text-[15px] leading-relaxed text-white/60">Used cars, servicing and repairs, mobile valeting and commercial parts at the Guernsey Press Complex, St Sampsons.</p>
          <a href="${FB}" target="_blank" rel="noopener" class="mt-6 inline-flex items-center gap-2 text-[15px] font-semibold text-white/85 hover:text-white">${I.fb} Facebook</a>
        </div>
        <div>
          <p class="text-sm font-semibold text-white/50">Visit</p>
          <p class="mt-3 text-[15px] leading-relaxed text-white/85">Unit 5, The Yard<br>Guernsey Press Complex<br>St Sampsons, GY2 4WX</p>
          <p class="mt-3 text-[15px] leading-relaxed text-white/60">Mon to Fri 9am to 5pm<br>Sat 9am to 3pm</p>
        </div>
        <div>
          <p class="text-sm font-semibold text-white/50">Contact</p>
          <ul class="mt-3 space-y-1.5 text-[15px] text-white/85">
            <li><a class="hover:text-white tnum" href="${TEL}">${PHONE}</a></li>
            <li><a class="hover:text-white" href="mailto:${EMAIL}">${EMAIL}</a></li>
            <li><a class="hover:text-white" href="${r}contact/">Send a message</a></li>
          </ul>
        </div>
        <div>
          <p class="text-sm font-semibold text-white/50">Pages</p>
          <ul class="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 text-[15px] text-white/85 lg:grid-cols-1">
            ${NAV.map(([h, t]) => `<li><a class="hover:text-white" href="${r}${h}">${t}</a></li>`).join('')}
          </ul>
        </div>
      </div>
      <p class="pt-7 text-[13px] text-white/45">© <span data-year>2026</span> GM Motors. All rights reserved.</p>
    </div>
  </footer>
  <div class="actionbar xl:hidden" data-actionbar>
    <a href="${TEL}" class="bg-blue text-white">${I.phone} Call us</a>
    <a href="${bar[1]}" class="text-ink">${bar[0]}</a>
  </div>
  <div class="toast" role="status" aria-live="polite" data-toast></div>`;
}

/** Headline lines, each revealed from behind a mask. A trailing full stop turns blue. */
const lines = (arr) => arr.map((l, i) => `<span class="ln"><span style="--i:${i}">${l.replace(/\.$/, '<i class="dot">.</i>')}</span></span>`).join(' ');

/** The big photo hero used on every page */
function bandHero({ img, kicker, title, text, buttons, home = false, facts = [], aside = '', after = '' }) {
  return `<section class="band band-hero${home ? ' is-home' : ''}">
      <div class="band-img zoom">${img}</div>
      ${home ? '{{GHOST:hero-ghost}}' : ''}
      <div class="wrap relative pb-[calc(2.75rem+env(safe-area-inset-bottom))] pt-32 md:pb-14 ${home ? '!pb-[calc(5.75rem+env(safe-area-inset-bottom))] md:!pb-28' : ''}">
        <div class="flex items-end justify-between gap-10">
          <div class="hero-in max-w-[46rem]">
            <div class="flex flex-wrap items-center gap-x-4 gap-y-2"><div class="kicker text-white/85">${kicker}</div><span class="status-chip" data-status-chip hidden><span class="status-dot"></span><span></span></span></div>
            <h1 class="${home ? 'h1-hero' : 'h1'} mt-5">${Array.isArray(title) ? lines(title) : title}</h1>
            <p class="mt-5 max-w-[34rem] text-[1.0625rem] leading-relaxed text-white/80 md:text-lg">${text}</p>
            <div class="hero-btns mt-8">${buttons}</div>
          </div>
          ${aside}
        </div>
        ${facts.length ? `<dl class="hero-facts mt-10 md:mt-12">${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>` : ''}
      </div>
      ${after}
    </section>`;
}

const MARQUEE = ['Used cars', 'Servicing from £129', 'Repairs and diagnostics', 'Mobile valeting from £45', 'Commercial parts', 'Cars, vans, trucks and motorhomes', 'Fleet and trade welcome'];
const marquee = () => `<div class="marquee" aria-hidden="true"><div class="marquee-track">${[0, 1].map(() => `<span>${MARQUEE.map((m) => `${m}<i></i>`).join('')}</span>`).join('')}</div></div>`;

/** "We fix. You drive." style band: photo behind, text on the left */
function photoBand({ img, title, text, cta, id = '' }) {
  return `<section class="band"${id ? ` id="${id}"` : ''}>
      <div class="band-img">${img}</div>
      <div class="wrap py-[clamp(5rem,12vw,9rem)]">
        <h2 class="band-title max-w-[14ch]" data-lines>${lines(title.split(/(?<=\.)\s+/))}</h2>
        <p class="mt-6 max-w-[30rem] text-lg text-white/80" data-reveal style="--d:.08s">${text}</p>
        <div class="mt-8 flex flex-wrap gap-3" data-reveal style="--d:.14s">${cta}</div>
      </div>
    </section>`;
}

function sectionHead({ kicker, title, text = '', right = '', dark = false }) {
  return `<div class="flex flex-wrap items-end justify-between gap-6">
        <div class="max-w-[44rem]" data-reveal>
          ${kicker ? `<p class="kicker ${dark ? 'text-blue-light' : 'text-blue'}">${kicker}</p>` : ''}
          <h2 class="h2 ${kicker ? 'mt-4' : ''}">${title}</h2>
          ${text ? `<p class="lede mt-4 ${dark ? '!text-white/70' : ''}">${text}</p>` : ''}
        </div>
        ${right}
      </div>`;
}

function form({ r, id = 'book', title, text, subject, reason, options, extra = '' }) {
  return `<section class="section bg-mist" id="${id}">
      <div class="wrap grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
        <div data-reveal>
          <h2 class="h2">${title}</h2>
          <p class="lede mt-4">${text}</p>
          <div class="mt-8 space-y-3 text-[16px]">
            <a href="${TEL}" class="flex items-center gap-3 font-semibold">${I.phone}<span class="tnum">${PHONE}</span></a>
            <a href="mailto:${EMAIL}" class="flex items-center gap-3 text-ink-soft hover:text-ink"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3 6h18v12H3zM3 7l9 6 9-6" stroke="currentColor" stroke-width="2"/></svg>${EMAIL}</a>
          </div>
        </div>
        <form action="${FORM}" method="POST" class="grid gap-4 sm:grid-cols-2" novalidate data-form data-reveal style="--d:.08s">
          <input type="hidden" name="_subject" value="${subject} – GM Motors (website draft)">
          <input type="hidden" name="_template" value="table"><input type="hidden" name="_captcha" value="false">
          <input type="hidden" name="_next" value="${SITE}thanks.html">
          <input type="text" name="_honey" tabindex="-1" autocomplete="off" class="hidden" aria-hidden="true">
          <div class="field"><label for="${id}-name">Name</label><input id="${id}-name" name="name" autocomplete="name" required><p class="err">Please add your name.</p></div>
          <div class="field"><label for="${id}-phone">Phone</label><input id="${id}-phone" name="phone" type="tel" autocomplete="tel" inputmode="tel" required><p class="err">Please add a phone number.</p></div>
          <div class="field sm:col-span-2"><label for="${id}-email">Email <span class="font-normal text-ink-faint">(optional)</span></label><input id="${id}-email" name="email" type="email" autocomplete="email"><p class="err">That email doesn't look right.</p></div>
          <div class="field sm:col-span-2"><label for="${id}-reason">${reason}</label><select id="${id}-reason" name="${reason.toLowerCase().replace(/[^a-z]+/g, '_')}" data-reason-select>${options.map((o) => `<option>${o}</option>`).join('')}</select></div>
          ${extra}
          <div class="field sm:col-span-2"><label for="${id}-message">Message</label><textarea id="${id}-message" name="message" required></textarea><p class="err">Please add a short message.</p></div>
          <div class="flex flex-wrap items-center justify-between gap-4 sm:col-span-2">
            <p class="text-sm text-ink-faint">We only use your details to reply to you.</p>
            <button type="submit" class="btn btn-blue" data-submit>Send ${ARR}</button>
          </div>
        </form>
      </div>
    </section>`;
}

const vehicleFields = (id) => `<div class="field"><label for="${id}-vehicle">Vehicle <span class="font-normal text-ink-faint">(make and model)</span></label><input id="${id}-vehicle" name="vehicle"></div>
          <div class="field"><label for="${id}-date">Preferred date <span class="font-normal text-ink-faint">(optional)</span></label><input id="${id}-date" name="preferred_date" type="date"></div>`;

const reviews = (cls = '') => `<div class="grid gap-4 lg:grid-cols-[1.3fr_1fr] ${cls}">
        <figure class="flex flex-col justify-between border border-line bg-white p-8 md:p-12" data-reveal>
          <span class="quote-mark" aria-hidden="true">“</span>
          <blockquote class="mt-6 text-[clamp(1.2rem,1rem+.7vw,1.5rem)] font-medium leading-[1.45] tracking-[-0.01em]">I am so impressed with GM Motors, excellent service and the most honest garage I've ever dealt with. I wanted to trade my car in for a cheaper one. Mike went above and beyond to find me a suitable car and made sure it was fully serviced before we did the switch.</blockquote>
          <figcaption class="mt-8 font-semibold">Julie O</figcaption>
        </figure>
        <div class="grid gap-4">
          <figure class="flex flex-col border border-line bg-white p-7" data-reveal style="--d:.06s">
            <blockquote class="text-[16px] leading-relaxed text-ink-soft">Myself and my daughter bought another car from GM Motors today. Mike, you went above and beyond to help us out, from a full service to having the car in tip top condition before collection. I would highly recommend GM Motors to anyone looking for an excellent second hand vehicle and excellent service.</blockquote>
            <figcaption class="mt-5 font-semibold">Wendy B</figcaption>
          </figure>
          <figure class="flex items-center bg-ink p-7 text-white" data-reveal style="--d:.12s">
            <blockquote class="text-lg font-semibold leading-snug">Brilliant service, I couldn't be more pleased with my vehicle!</blockquote>
          </figure>
        </div>
      </div>`;

const hours = (dark = false) => `<dl class="space-y-2 text-[16px] tnum" data-hours>
            <div class="flex justify-between gap-4 border-b ${dark ? 'border-white/10' : 'border-line'} pb-2" data-day="1-5"><dt>Monday to Friday</dt><dd class="font-semibold">9am to 5pm</dd></div>
            <div class="flex justify-between gap-4 border-b ${dark ? 'border-white/10' : 'border-line'} pb-2" data-day="6"><dt>Saturday</dt><dd class="font-semibold">9am to 3pm</dd></div>
            <div class="flex justify-between gap-4" data-day="0"><dt>Sunday</dt><dd class="${dark ? 'text-white/50' : 'text-ink-faint'}">Closed</dd></div>
          </dl>`;

const mapBlock = (cls = 'min-h-[380px]') => `<div class="relative overflow-hidden rounded-[6px] bg-mist ${cls}" data-map>
          <a href="${MAPS_DIR}" target="_blank" rel="noopener" class="absolute inset-0 grid place-items-center text-[15px] font-semibold text-ink-soft">Open in Google Maps</a>
        </div>`;

const jobs = (r) => [
  ['evoque', 'Brakes before the Alps', 'Booked in two days before a road trip to the Alps. New brakes fitted in time.'],
  ['abarth', 'Modified Abarth', 'New cylinder head, timing belt and water pump, a new rear axle and the suspension set up.'],
  ['panel', 'Rust cut out, panel welded in', 'Told elsewhere it was unroadworthy. New panel welded in and the underside undersealed.'],
  ['bmw-x5', 'BMW X5 non-start', 'Recovered to the workshop, diagnosed a faulty starter motor, replaced and tested.'],
  ['aj-removals', 'Back to work by Monday', 'New clutch, dual mass flywheel and slave cylinder for a local removals van.'],
  ['sump', 'Oil leak found', 'The sump had given up. New sump fitted and sealed, fresh oil and filter.'],
  ['vitara', 'Road-trip ready Vitara', "Service, rear brakes, a health check report, and a noise another garage couldn't find, fixed."],
  ['motorhome', 'Motorhome clutch', 'New clutch, dual mass flywheel and master cylinder, ready for its next adventure.'],
].map(([img, t, d]) => `<figure class="job"><img src="${r}images/work/${img}-sm.webp" width="800" height="1000" alt="${t}" loading="lazy" decoding="async"><figcaption><p class="text-[1.05rem] font-semibold">${t}</p><p class="mt-1.5 text-[15px] leading-snug text-white/75">${d}</p></figcaption></figure>`).join('\n          ');

const railHead = (name, title, text, extra = '') => sectionHead({ title, text, right: `<div class="flex items-center gap-2" data-reveal style="--d:.08s">
          <button type="button" class="sq-btn" aria-label="Previous" data-rail-prev="${name}">${I.left}</button>
          <button type="button" class="sq-btn" aria-label="Next" data-rail-next="${name}">${I.right}</button>${extra}
        </div>` });

/* ── Pages ───────────────────────────────────────────────────────────────── */
const pages = [];

// Home
pages.push({ path: '', active: '', cars: true, render: (r) => `${head({ r, path: '', title: 'GM Motors | Used cars, servicing and valeting in Guernsey', desc: 'Used cars, servicing and repairs, mobile valeting and commercial parts at the Guernsey Press Complex, St Sampsons. Call 07781 129999.', preload: `<link rel="preload" as="image" href="images/work/hero-focus-md.webp" imagesrcset="images/work/hero-focus-sm.webp 800w, images/work/hero-focus-md.webp 1200w, images/work/hero-focus.webp 2000w" imagesizes="100vw" fetchpriority="high">` })}
  {{JSONLD}}
</head>
<body>
  ${header(r, '')}
  <main id="main">
    ${bandHero({
      home: true,
      img: local(r, 'hero-focus', 'A red Ford Focus with the bonnet up in the GM Motors workshop', { eager: true, cls: 'object-[80%_50%] md:object-[60%_50%]' }),
      kicker: 'St Sampsons, Guernsey',
      title: ['Used cars.', 'Servicing.', 'Valeting.'],
      text: 'Quality used cars and a full workshop at the Guernsey Press Complex. Cars, vans and trucks serviced and repaired, and valeting that comes to you.',
      buttons: `<a href="cars/" class="btn btn-blue">See the cars ${ARR}</a><a href="servicing/#book" class="btn btn-line-light">Book a service</a>`,
      aside: `<div class="hero-aside hidden lg:block">{{HEROCAR}}</div>`,
      after: marquee(),
    })}

    <section class="section overflow-hidden" aria-labelledby="stock-title">
      <div class="wrap">
        ${railHead('cars', '<span id="stock-title">In stock now</span>', 'Prepared in our own workshop before they go on sale, with finance available on selected cars.', `<a href="cars/" class="btn btn-dark ml-2">All cars <span class="tnum" data-stock-count></span></a>`)}
      </div>
      <div class="mt-10" data-reveal style="--d:.1s">
        <div class="rail rail-cars" data-rail="cars" data-featured-rail aria-label="Cars in stock">
<!--cars:featured:start-->
<!--cars:featured:end-->
        </div>
        <div class="wrap"><div class="rail-progress" data-rail-progress="cars"><span></span></div></div>
      </div>
    </section>

    <section class="navy-band on-dark relative overflow-hidden text-white">
      {{GHOST:navy-ghost}}
      <div class="wrap relative grid gap-12 py-[clamp(4.5rem,9vw,8rem)] lg:grid-cols-[0.9fr_1.2fr] lg:items-end lg:gap-16">
        <div>
          <div class="kicker text-white/75" data-reveal>Why GM Motors</div>
          <h2 class="band-title mt-5 !text-[clamp(2rem,1.3rem+2.4vw,3.4rem)]" data-lines>${lines(['Reliable service.', 'Honest advice.', 'Great results.'])}</h2>
          <p class="mt-6 max-w-[30rem] text-lg text-white/70" data-reveal style="--d:.15s">That's Mike's aim for every customer, whether you're buying a car, booking a service or ordering a part.</p>
        </div>
        <dl class="stats">
          <div data-reveal><dt>Years servicing and repairing</dt><dd><span data-count-to="20">20</span>+</dd></div>
          <div data-reveal style="--d:.08s"><dt>Years in valeting</dt><dd><span data-count-to="7">7</span>+</dd></div>
          <div data-reveal style="--d:.16s"><dt>Commercial parts available</dt><dd><span data-count-to="25000">25,000</span>+</dd></div>
        </dl>
      </div>
    </section>

    <section class="section overflow-hidden" aria-labelledby="services-title">
      <div class="wrap">
        ${sectionHead({ kicker: 'What we do', title: '<span id="services-title">Everything your vehicle needs, in one place</span>', text: 'Whether it needs a deep clean, routine maintenance, repairs or commercial parts, or you\'re looking for your next car.' })}
        <div class="tiles mt-10 md:grid md:grid-cols-12 md:gap-4" data-tiles>
          ${[
            ['servicing/', local(r, 'servicing', 'Jaguar on the ramp in the GM Motors workshop', { sizes: '(min-width: 768px) 58vw, 100vw' }), 'Servicing and repairs', 'Servicing from £129. Cars, vans, trucks and motorhomes.', 'md:col-span-7 md:min-h-[460px]'],
            ['valeting/', stock('foam', { ratio: 4 / 5, fy: 0.42, sizes: '(min-width: 768px) 42vw, 100vw' }), 'Mobile valeting', 'Four packages from £45, and we can come to you.', 'md:col-span-5 md:min-h-[460px]'],
            ['parts/', local(r, 'parts', 'Commercial vehicle parts laid out on the workshop floor', { sizes: '(min-width: 768px) 42vw, 100vw' }), 'Commercial parts', 'Light and heavy commercial parts through 3G Truck & Trailer Parts.', 'md:col-span-5 md:min-h-[400px]'],
            ['cars/', stock('slk', { ratio: 16 / 10, fx: 0.55, sizes: '(min-width: 768px) 58vw, 100vw' }), 'Cars for sale', 'Prepared in our workshop, with finance on selected cars.', 'md:col-span-7 md:min-h-[400px]'],
          ].map(([h, img, t, d, c], i) => `<a href="${r}${h}" class="tile ${c}" data-reveal style="--d:${(i % 2) * 0.06}s">${img}<span class="tile-num">0${i + 1}</span><div class="mt-auto w-full p-6 md:p-8"><h3 class="h3 md:text-[1.6rem]">${t}</h3><p class="mt-2 max-w-[26rem] text-[15.5px] text-white/75">${d}</p><span class="more mt-5">Learn more ${ARR}</span></div></a>`).join('\n          ')}
        </div>
      </div>
    </section>

    ${photoBand({ img: local(r, 'workshop', '', { w: 2000, h: 1125 }), title: 'We fix. You drive.', text: 'No vehicle too big, no job too hard. Servicing, diagnostics and repairs for cars, vans, trucks and motorhomes.', cta: `<a href="servicing/" class="btn btn-light">Servicing and repairs ${ARR}</a><a href="${TEL}" class="btn btn-line-light">Call ${PHONE}</a>` })}

    <section class="section">
      <div class="wrap grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <div class="overflow-hidden rounded-[6px]" data-reveal-img>${local(r, 'van', 'The GM Motors van outside Unit 5 at the Guernsey Press Complex', { sizes: '(min-width: 1024px) 50vw, 100vw', cls: 'aspect-[4/3] w-full object-cover', w: 1600, h: 1200 })}</div>
        <div>
          <div data-reveal><p class="kicker text-blue">About us</p><h2 class="h2 mt-4">A local garage, run by Mike</h2></div>
          <p class="lede mt-5" data-reveal style="--d:.06s">GM Motors is a used car dealer and workshop at Unit 5, The Yard, on the Guernsey Press Complex. Our aim is simple: reliable service, honest advice and great results for every customer.</p>
          <ul class="mt-7 space-y-3 text-[17px]" data-reveal style="--d:.1s">
            <li class="tick">Cars prepared in our own workshop before sale</li>
            <li class="tick">Cars, vans, trucks, motorhomes and caravans</li>
            <li class="tick">Fleet discounts and trade welcome</li>
          </ul>
          <a href="about/" class="tlink mt-8" data-reveal>More about us ${ARR}</a>
        </div>
      </div>
    </section>

    <section class="section bg-mist">
      <div class="wrap">
        ${sectionHead({ title: 'What customers say', right: `<a href="${FB}&sk=reviews" target="_blank" rel="noopener" class="tlink" data-reveal>Leave a review ${ARR}</a>` })}
        ${reviews('mt-10')}
      </div>
    </section>

    <section class="section">
      <div class="wrap grid gap-10 lg:grid-cols-[1fr_1.3fr] lg:gap-16">
        <div data-reveal>
          <p class="kicker text-blue">Find us</p>
          <h2 class="h2 mt-4">Unit 5, The Yard</h2>
          <p class="mt-3 text-lg text-ink-soft">Guernsey Press Complex, St Sampsons, GY2 4WX</p>
          <div class="mt-8 max-w-[26rem]">${hours()}</div>
          <div class="mt-8 flex flex-wrap gap-3"><a href="${MAPS_DIR}" target="_blank" rel="noopener" class="btn btn-dark">Get directions ${ARR}</a><a href="contact/" class="btn btn-line">Contact us</a></div>
        </div>
        <div data-reveal style="--d:.08s">${mapBlock('min-h-[340px] lg:min-h-full')}</div>
      </div>
    </section>
  </main>
  ${footer(r, undefined, false)}
{{SNAPSHOT}}
  <script type="module" src="assets/js/cars.js?v=${V}"></script>
</body>
</html>` });

// Servicing and repairs
pages.push({ path: 'servicing/', active: 'servicing/', render: (r) => `${head({ r, path: 'servicing/', title: 'Servicing and repairs in Guernsey | GM Motors', desc: 'Servicing from £129, diagnostics, brakes, clutches, welding and repairs for cars, vans, trucks and motorhomes at GM Motors, St Sampsons.', preload: `<link rel="preload" as="image" imagesrcset="../images/work/workshop-sm.webp 800w, ../images/work/workshop-md.webp 1200w, ../images/work/workshop.webp 2000w" imagesizes="100vw" fetchpriority="high">` })}
</head>
<body>
  ${header(r, 'servicing/')}
  <main id="main">
    ${bandHero({
      img: local(r, 'workshop', 'A Land Rover Discovery on the lift in the GM Motors workshop', { eager: true, w: 2000, h: 1125 }),
      kicker: 'Servicing and repairs',
      title: ['We fix.', 'You drive.'],
      facts: [['Servicing from', '£129'], ['Turnaround', 'Same-day service available'], ['We work on', 'Cars, vans, trucks and motorhomes']],
      text: 'Servicing, diagnostics and repairs for cars, vans, trucks and motorhomes. Over 20 years of experience with most makes and models.',
      buttons: `<a href="#book" class="btn btn-blue">Book a service ${ARR}</a><a href="${TEL}" class="btn btn-line-light">Call ${PHONE}</a>`,
    })}

    <section class="section">
      <div class="wrap grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <div>
          <p class="kicker text-blue" data-reveal>Servicing</p>
          <p class="mt-5 text-[clamp(3rem,2rem+3vw,4.5rem)] font-semibold leading-none tracking-[-0.04em] [font-stretch:110%]" data-reveal><span class="mb-2 block text-lg font-medium tracking-normal text-ink-soft [font-stretch:100%]">Servicing from</span>£129</p>
          <p class="mt-4 text-[15px] text-ink-faint" data-reveal>Price may vary depending on vehicle.</p>
          <ul class="mt-8 space-y-3 text-[17px]" data-reveal style="--d:.06s">
            <li class="tick">Oil and filter change</li>
            <li class="tick">Full vehicle health check at the same time</li>
            <li class="tick">Cars and vans covered</li>
            <li class="tick">Full and major servicing packages too</li>
          </ul>
          <p class="mt-8 max-w-[34rem] text-ink-soft" data-reveal>We recommend changing your oil and filter at least once a year, or as your manufacturer's service schedule says. Clean oil is one of the most important things for protecting your engine.</p>
          <div class="mt-8 flex flex-wrap gap-3" data-reveal><a href="#book" class="btn btn-dark">Book a service ${ARR}</a></div>
        </div>
        <div class="overflow-hidden rounded-[6px]" data-reveal-img>${stock('oil', { ratio: 4 / 5, fx: 0.6, sizes: '(min-width: 1024px) 50vw, 100vw', cls: 'aspect-[4/5] w-full object-cover' })}</div>
      </div>
    </section>

    <section class="section bg-mist">
      <div class="wrap">
        ${sectionHead({ kicker: 'Repairs', title: 'What we fix', text: 'From a warning light or a strange noise to a vehicle that won\'t start. Same-day service is often available.' })}
        <div class="mt-12 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 sm:gap-y-10 lg:grid-cols-4">
          ${[
            [local(r, 'engine', 'Tuned engine bay of a modified Abarth', { sizes: '(min-width: 1024px) 25vw, 50vw', cls: 'aspect-[4/3] w-full object-cover' }), 'Engine faults and diagnostics', 'Warning lights, limp mode, non-starts and knocks traced and fixed. Call-outs available, and we do health checks before you travel.'],
            [local(r, 'brakes', 'Worn brake discs removed from a car', { sizes: '(min-width: 1024px) 25vw, 50vw', cls: 'aspect-[4/3] w-full object-cover' }), 'Brakes', 'Discs, pads and shoes, brake pipes and hoses.'],
            [local(r, 'clutch', 'A worn clutch on the bench', { sizes: '(min-width: 1024px) 25vw, 50vw', cls: 'aspect-[4/3] w-full object-cover' }), 'Clutches and gearboxes', 'Clutches, dual mass flywheels, gearbox seals and rebuilds.'],
            [local(r, 'rear-axle', 'New uprated rear axle next to the old one', { sizes: '(min-width: 1024px) 25vw, 50vw', cls: 'aspect-[4/3] w-full object-cover' }), 'Suspension and steering', 'Wheel bearings, arms and links, and uprated rear axles for the Fiat 500, Abarth 500 and Ford Ka.'],
            [local(r, 'timing', 'Worn timing chain guides', { sizes: '(min-width: 1024px) 25vw, 50vw', cls: 'aspect-[4/3] w-full object-cover' }), 'Timing belts and chains', 'Timing belts, water pumps, chains and guides.'],
            [local(r, 'panel', 'A rusted panel next to its new replacement', { sizes: '(min-width: 1024px) 25vw, 50vw', cls: 'aspect-[4/3] w-full object-cover' }), 'Welding and corrosion', 'Rusted sections cut out, new panels welded in and the underside undersealed.'],
            [stock('under', { sizes: '(min-width: 1024px) 25vw, 50vw', cls: 'aspect-[4/3] w-full object-cover' }), 'Exhausts, emissions and DPF', 'Exhaust repairs, emissions faults and DPF issues.'],
          ].map(([img, t, d], i) => `<article class="${i === 0 ? 'col-span-2' : ''}" data-reveal style="--d:${(i % 4) * 0.05}s"><div data-reveal-img class="overflow-hidden rounded-[6px] ${i === 0 ? '[&>img]:aspect-[4/3] lg:[&>img]:aspect-[2/1.02]' : ''}">${img}</div><h3 class="h3 mt-4 ${i === 0 ? '' : '!text-[1.05rem] sm:!text-[1.15rem]'}">${t}</h3><p class="mt-2 text-[15px] leading-relaxed text-ink-soft sm:text-[15.5px]">${d}</p></article>`).join('\n          ')}
        </div>
        <p class="mt-12 border-t border-line pt-6 text-ink-soft" data-reveal>Also: batteries and electrical repairs, oil leaks, head gaskets, starter motors, roadworthy prep and small fabrication jobs.</p>
      </div>
    </section>

    <section class="section">
      <div class="wrap grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <div class="overflow-hidden rounded-[6px] lg:order-2" data-reveal-img>${local(r, 'truck-lift', 'A removals lorry up on the lift in the workshop', { sizes: '(min-width: 1024px) 50vw, 100vw', cls: 'aspect-[4/3] w-full object-cover' })}</div>
        <div>
          <p class="kicker text-blue" data-reveal>Commercial and fleet</p>
          <h2 class="h2 mt-4" data-reveal>No vehicle too big</h2>
          <p class="lede mt-5" data-reveal style="--d:.06s">Vans, trucks, motorhomes and caravans, private and business. We know how important it is for local businesses to keep moving, so we aim for a quick turnaround where we can.</p>
          <ul class="mt-8 space-y-3 text-[17px]" data-reveal style="--d:.1s">
            <li class="tick">Fleet discounts and trade welcome</li>
            <li class="tick">Same-day service available</li>
            <li class="tick">Commercial parts supplied through <a href="../parts/" class="underline underline-offset-4 hover:text-blue">3G Truck &amp; Trailer Parts</a></li>
          </ul>
        </div>
      </div>
    </section>

    <section class="overflow-hidden pb-[clamp(4rem,8vw,7.5rem)]">
      <div class="wrap">${railHead('jobs', 'Recently in the workshop', 'A few of the jobs that have come through our doors.')}</div>
      <div class="mt-10" data-reveal style="--d:.1s">
        <div class="rail rail-jobs" data-rail="jobs" aria-label="Recent workshop jobs">
          ${jobs(r)}
        </div>
        <div class="wrap"><div class="rail-progress" data-rail-progress="jobs"><span></span></div></div>
      </div>
    </section>

    ${form({ r, title: 'Book a service or repair', text: 'Tell us about your vehicle and what it needs. We\'ll get back to you to confirm a time, or give us a call.', subject: 'Service booking', reason: 'What do you need?', options: ['Service', 'Repair or fault', 'Diagnostics', 'Pre-trip health check', 'Commercial or fleet vehicle', 'Something else'], extra: vehicleFields('book') })}
  </main>
  ${footer(r, ['Book a service', '#book'])}
  <script type="module" src="../assets/js/main.js?v=${V}"></script>
</body>
</html>` });

// Valeting
const tiers = [
  ['Maintenance', '£45', 'Our most basic package, for anyone looking for a quick and cost-effective deep clean.', null, ['Wheels cleaned', 'Bodywork hand washed', 'Tyre walls cleaned', 'Wheel arches flushed', 'Door shuts and sills flushed', 'Grills, badges, filler cap area and window sills'], stock('sponge', { ratio: 4 / 3, sizes: '(min-width: 1024px) 45vw, 100vw', cls: 'aspect-[4/3] w-full object-cover' })],
  ['Bronze', '£45', 'An affordable deep clean, inside and out.', 'Everything in Maintenance, plus', ['Bodywork washed using snow foam', 'Wheels dried and tyres dressed', 'Interior surfaces cleaned', 'Interior dusted and thoroughly vacuumed', 'Floor mats thoroughly cleaned', 'Interior glass cleaned', 'Professional air freshener and deodoriser'], stock('dashBrush', { ratio: 4 / 3, fx: 0.6, sizes: '(min-width: 1024px) 45vw, 100vw', cls: 'aspect-[4/3] w-full object-cover' })],
  ['Silver', '£90', 'For vehicles that need a more extensive interior deep clean.', 'Everything in Bronze, plus', ['All leather areas thoroughly cleaned', 'Fabric seats thoroughly cleaned', 'Interior plastic surfaces dressed'], stock('dash', { ratio: 4 / 3, fx: 0.45, sizes: '(min-width: 1024px) 45vw, 100vw', cls: 'aspect-[4/3] w-full object-cover' })],
  ['Gold', '£190', 'A complete inside and out valet for a vehicle that needs extra attention on both the interior and exterior.', 'Everything in Silver, plus', ['Two-stage chemical decontamination', 'Carpets thoroughly cleaned', 'All exterior plastic trims dressed'], stock('polish', { ratio: 4 / 3, fx: 0.4, sizes: '(min-width: 1024px) 45vw, 100vw', cls: 'aspect-[4/3] w-full object-cover' })],
];
pages.push({ path: 'valeting/', active: 'valeting/', render: (r) => `${head({ r, path: 'valeting/', title: 'Mobile car valeting in Guernsey | GM Motors', desc: 'Mobile car valeting from £45. Maintenance, Bronze, Silver and Gold packages from GM Motors, St Sampsons, and we can come to you.' })}
</head>
<body>
  ${header(r, 'valeting/')}
  <main id="main">
    ${bandHero({
      img: stock('foam', { ratio: 16 / 9, fy: 0.4, eager: true, alt: 'A black car covered in snow foam' }),
      kicker: 'Valeting',
      title: ['Mobile valeting.', 'From £45.'],
      facts: [['Packages', 'Maintenance, Bronze, Silver, Gold'], ['Where', 'We come to you'], ['Experience', '7+ years']],
      text: 'Over 7 years in the valeting industry. From a basic wash and dry to a full gold valet, and every package can come to you.',
      buttons: `<a href="#book" class="btn btn-blue">Book a valet ${ARR}</a><a href="#packages" class="btn btn-line-light">See the packages</a>`,
    })}

    <section class="section" id="packages">
      <div class="wrap">
        ${sectionHead({ kicker: 'Packages', title: 'Four packages, one standard', text: 'Each package builds on the one before. We can also tailor a package to suit you, so give us a call to talk it through.' })}
        <div class="mt-14 space-y-[clamp(3.5rem,7vw,6rem)]">
          ${tiers.map(([n, p, d, plus, inc, img], i) => `<article class="grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
            <div class="overflow-hidden rounded-[6px] ${i % 2 ? 'lg:order-2' : ''}" data-reveal-img>${img}</div>
            <div data-reveal style="--d:.06s">
              <p class="text-[15px] font-semibold text-blue tnum">0${i + 1}${n === 'Gold' ? ' · Full valet' : ''}</p>
              <h3 class="mt-3 text-[clamp(1.6rem,1.2rem+1.2vw,2.2rem)] leading-tight">${n}</h3>
              <p class="mt-3 text-[2rem] font-semibold leading-none tracking-[-0.03em]"><span class="mr-2 text-base font-medium tracking-normal text-ink-faint">from</span>${p}</p>
              <p class="mt-5 max-w-[30rem] text-ink-soft">${d}</p>
              ${plus ? `<p class="mt-6 text-[15px] font-semibold">${plus}</p>` : ''}
              <ul class="${plus ? 'mt-3' : 'mt-6'} grid gap-x-6 gap-y-2.5 text-[16px] sm:grid-cols-2">${inc.map((x) => `<li class="tick">${x}</li>`).join('')}</ul>
              <a href="#book" class="btn btn-line mt-8" data-reason="${n} valet">Book ${n} ${ARR}</a>
            </div>
          </article>`).join('\n          ')}
        </div>
      </div>
    </section>

    ${photoBand({ img: stock('foamGrey', { ratio: 16 / 9, fy: 0.5, alt: '' }), title: 'We come to you.', text: 'All valet options are mobile, so we can come to your home or work if that suits you better.', cta: `<a href="#book" class="btn btn-light">Book a valet ${ARR}</a><a href="${TEL}" class="btn btn-line-light">Call ${PHONE}</a>` })}

    ${form({ r, title: 'Book a valet', text: 'Pick a package and tell us where and when suits you. We\'ll get back to you to confirm, or call us to talk prices.', subject: 'Valet booking', reason: 'Package', options: ['Maintenance valet', 'Bronze valet', 'Silver valet', 'Gold valet', 'Not sure yet'], extra: vehicleFields('book') })}
  </main>
  ${footer(r, ['Book a valet', '#book'])}
  <script type="module" src="../assets/js/main.js?v=${V}"></script>
</body>
</html>` });

// Parts
pages.push({ path: 'parts/', active: 'parts/', render: (r) => `${head({ r, path: 'parts/', title: 'Commercial vehicle parts in Guernsey | GM Motors', desc: 'Light and heavy commercial vehicle parts in Guernsey, supplied with 3G Truck & Trailer Parts. Access to over 25,000 parts. Ask GM Motors for a part or a catalogue.' })}
</head>
<body>
  ${header(r, 'parts/')}
  <main id="main">
    ${bandHero({
      img: local(r, 'parts-hero', 'Commercial vehicle parts laid out on the workshop floor', { eager: true, w: 2000, h: 1125 }),
      kicker: 'Commercial parts',
      title: ['Light and heavy', 'commercial parts.'],
      facts: [['Parts and products', '25,000+'], ['Supplied with', '3G Truck & Trailer Parts'], ['Customers', 'Fleet and trade welcome']],
      text: 'Supplied with our friends at 3G Truck & Trailer Parts. Access to over 25,000 parts and products, both genuine and 3G\'s own brand.',
      buttons: `<a href="#book" class="btn btn-blue">Ask about a part ${ARR}</a><a href="mailto:${EMAIL}?subject=Parts%20catalogue" class="btn btn-line-light">Request a catalogue</a>`,
    })}

    <section class="section">
      <div class="wrap grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
        <div>
          <p class="kicker text-blue" data-reveal>What we can supply</p>
          <h2 class="h2 mt-4" data-reveal>If you need a part, just ask</h2>
          <p class="lede mt-5" data-reveal style="--d:.06s">We supply parts to keep commercial vehicles moving, for vans, trucks and trailers. Here's a small selection of what we can get.</p>
          <a href="#book" class="btn btn-dark mt-8" data-reveal>Send a parts enquiry ${ARR}</a>
        </div>
        <ul class="grid gap-x-8 text-[16.5px] sm:grid-cols-2" data-reveal style="--d:.08s">
          ${['Brake discs and pads', 'Oil, air and fuel filters', 'Air bags', 'ABS sensors', 'Control arms', 'Engine mounts', 'Thermostats', 'Mirrors and door handles', 'Bulbs and work lamps', 'Ratchet straps and tie-downs', 'Gear selectors and foot valves', 'Door sliders and spring locks', 'Under-chassis ladders', 'Electric window switches'].map((x) => `<li class="tick border-b border-line py-3.5">${x}</li>`).join('')}
        </ul>
      </div>
    </section>

    <section class="pb-[clamp(4rem,8vw,7.5rem)]">
      <div class="wrap grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        ${[['parts-discs', 'Brake discs and pads'], ['parts-filters', 'Filters'], ['parts-delivery', 'A delivery from 3G'], ['parts-3g', '3G Truck & Trailer Parts']].map(([n, t], i) => `<figure data-reveal style="--d:${i * 0.05}s"><div class="overflow-hidden rounded-[6px]">${local(r, n, t, { sizes: '(min-width: 1024px) 25vw, 50vw', cls: 'aspect-[4/5] w-full object-cover' })}</div><figcaption class="mt-3 text-[15px] text-ink-soft">${t}</figcaption></figure>`).join('\n        ')}
      </div>
    </section>

    <section class="section bg-coal text-white on-dark">
      <div class="wrap">
        ${sectionHead({ kicker: 'How it works', title: 'Three steps to the part you need', dark: true })}
        <ol class="mt-10 border-t border-white/25">
          ${[['Tell us what you need', 'Call, email or send the form with the part, or the vehicle it\'s for.'], ['We order it in', 'We source it through 3G, genuine or their own brand.'], ['Collect or fit', 'Pick it up from Unit 5, or book your vehicle in and we\'ll fit it.']].map(([t, d], i) => `<li class="grid gap-2 border-b border-white/15 py-6 md:grid-cols-[5rem_1fr_1.3fr] md:items-baseline md:gap-8" data-reveal style="--d:${i * 0.06}s"><span class="text-[15px] font-semibold text-blue-light tnum">0${i + 1}</span><h3 class="text-[1.35rem] font-semibold tracking-[-0.02em]">${t}</h3><p class="text-white/65">${d}</p></li>`).join('')}
        </ol>
      </div>
    </section>

    ${form({ r, title: 'Ask about a part', text: 'Tell us the part you need, or the vehicle it\'s for, and we\'ll come back to you. You can also ask for a catalogue.', subject: 'Parts enquiry', reason: 'What do you need?', options: ['A specific part', 'A parts catalogue', 'Parts fitted', 'Something else'], extra: `<div class="field sm:col-span-2"><label for="book-vehicle">Vehicle <span class="font-normal text-ink-faint">(optional)</span></label><input id="book-vehicle" name="vehicle"></div>` })}
  </main>
  ${footer(r, ['Parts enquiry', '#book'])}
  <script type="module" src="../assets/js/main.js?v=${V}"></script>
</body>
</html>` });

// About
pages.push({ path: 'about/', active: 'about/', render: (r) => `${head({ r, path: 'about/', title: 'About GM Motors | Used cars and garage in St Sampsons, Guernsey', desc: 'GM Motors is a used car dealer and workshop at the Guernsey Press Complex, St Sampsons, run by Mike. Sales, servicing, valeting and commercial parts.' })}
</head>
<body>
  ${header(r, 'about/')}
  <main id="main">
    ${bandHero({
      img: local(r, 'van', 'The GM Motors van outside Unit 5 at the Guernsey Press Complex', { eager: true, w: 1600, h: 1200, cls: 'object-[50%_60%]' }),
      kicker: 'About us',
      title: ['A local garage,', 'run by Mike.'],
      facts: [['Servicing and repairs', '20+ years'], ['Valeting', '7+ years'], ['Find us', 'The Yard, St Sampsons']],
      text: 'GM Motors is a used car dealer and workshop at Unit 5, The Yard, on the Guernsey Press Complex in St Sampsons.',
      buttons: `<a href="../contact/" class="btn btn-blue">Get in touch ${ARR}</a><a href="../cars/" class="btn btn-line-light">See our cars</a>`,
    })}

    <section class="section">
      <div class="wrap grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
        <div>
          <h2 class="h2" data-reveal>Sales, servicing and repairs, valeting and parts, all in one place</h2>
          <div class="mt-6 space-y-4 text-lg leading-relaxed text-ink-soft" data-reveal style="--d:.06s">
            <p>We sell quality used cars, each prepared in our own workshop before it goes on sale. The same workshop services and repairs everything from a little Fiat 500 to a Land Rover Discovery, and vans, trucks and motorhomes too, with over 20 years of experience behind it.</p>
            <p>We've spent over 7 years in the valeting industry, and every valet can come to you. And through our friends at 3G Truck &amp; Trailer Parts, we can get hold of over 25,000 commercial vehicle parts.</p>
          </div>
          <blockquote class="mt-10 border-l-2 border-blue pl-6" data-reveal>
            <p class="text-[clamp(1.25rem,1rem+.8vw,1.6rem)] font-medium leading-snug tracking-[-0.015em]">“Our aim is simple: reliable service, honest advice and great results for every customer.”</p>
            <footer class="mt-3 text-[15px] text-ink-faint">Mike, GM Motors</footer>
          </blockquote>
        </div>
        <div class="grid grid-cols-2 gap-4 self-start" data-reveal style="--d:.08s">
          <div class="col-span-2 overflow-hidden rounded-[6px]">${local(r, 'workshop', 'Inside the GM Motors workshop', { sizes: '(min-width: 1024px) 45vw, 100vw', cls: 'aspect-[16/10] w-full object-cover', w: 1200, h: 675 })}</div>
          <div class="overflow-hidden rounded-[6px]">${local(r, 'servicing', 'A Jaguar on the ramp', { sizes: '(min-width: 1024px) 22vw, 50vw', cls: 'aspect-square w-full object-cover' })}</div>
          <div class="overflow-hidden rounded-[6px]">${stock('slk', { ratio: 1, fx: 0.55, sizes: '(min-width: 1024px) 22vw, 50vw', cls: 'aspect-square w-full object-cover' })}</div>
        </div>
      </div>
    </section>

    <section class="pb-[clamp(4rem,8vw,7.5rem)]">
      <div class="wrap">
        ${sectionHead({ title: 'What we do' })}
        <div class="mt-8 border-t border-ink">
          ${[['cars/', 'Cars for sale', 'Prepared in our workshop, finance on selected cars'], ['servicing/', 'Servicing and repairs', 'From £129, for cars, vans, trucks and motorhomes'], ['valeting/', 'Mobile valeting', 'Four packages from £45, and we come to you'], ['parts/', 'Commercial parts', 'Over 25,000 parts through 3G Truck & Trailer Parts']].map(([h, t, d], i) => `<a href="${r}${h}" class="group grid items-center gap-2 border-b border-line py-6 md:grid-cols-[5rem_1fr_1.2fr_auto] md:gap-8" data-reveal style="--d:${i * 0.04}s"><span class="text-[15px] font-semibold text-blue tnum">0${i + 1}</span><span class="text-[1.4rem] font-semibold tracking-[-0.02em] [font-stretch:108%] group-hover:text-blue">${t}</span><span class="text-ink-soft">${d}</span><span class="hidden h-11 w-11 place-items-center rounded-[3px] border border-ink/15 transition-colors group-hover:border-ink group-hover:bg-ink group-hover:text-white md:grid">${I.right}</span></a>`).join('\n          ')}
        </div>
      </div>
    </section>

    <section class="section bg-mist">
      <div class="wrap grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <div class="overflow-hidden rounded-[6px]" data-reveal-img>${local(r, 'racing', 'A sponsored race car on a Guernsey hill climb', { sizes: '(min-width: 1024px) 50vw, 100vw', cls: 'aspect-[4/3] w-full object-cover' })}</div>
        <div>
          <p class="kicker text-blue" data-reveal>Local</p>
          <h2 class="h2 mt-4" data-reveal>Supporting the island</h2>
          <p class="lede mt-5" data-reveal style="--d:.06s">We're proud to back local events and people. We sponsor a local racer through the season, and we sponsor our own race, the GM Motors Grand Prix, at the Lions Club of Guernsey Donkey Derby, with all the money raised going to the Lions' work in the community.</p>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="wrap">
        ${sectionHead({ title: 'What customers say', right: `<a href="${FB}&sk=reviews" target="_blank" rel="noopener" class="tlink" data-reveal>Leave a review ${ARR}</a>` })}
        ${reviews('mt-10')}
      </div>
    </section>
  </main>
  ${footer(r, ['Get in touch', '../contact/'])}
  <script type="module" src="../assets/js/main.js?v=${V}"></script>
</body>
</html>` });

// Contact
pages.push({ path: 'contact/', active: 'contact/', render: (r) => `${head({ r, path: 'contact/', title: 'Contact GM Motors | St Sampsons, Guernsey', desc: 'Contact GM Motors on 07781 129999 or info@gmmotors.gg. Unit 5, The Yard, Guernsey Press Complex, St Sampsons, GY2 4WX. Open Monday to Saturday.' })}
</head>
<body>
  ${header(r, 'contact/', true)}
  <main id="main">
    <section class="pb-12 pt-[calc(var(--header-h)+4rem)] md:pt-[calc(var(--header-h)+6rem)]">
      <div class="wrap">
        <div class="hero-in max-w-[44rem]">
          <div class="kicker text-blue">Contact</div>
          <h1 class="h1 mt-5">${lines(['Get in touch.'])}</h1>
          <p class="lede mt-5">Call, message or come and see us at Unit 5, The Yard, on the Guernsey Press Complex.</p>
        </div>
        <div class="mt-12 grid gap-px overflow-hidden rounded-[6px] border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          ${[[TEL, 'Call', PHONE, ''], [`mailto:${EMAIL}`, 'Email', EMAIL, ''], [FB, 'Facebook', 'GM Motors', ' target="_blank" rel="noopener"'], [MAPS_DIR, 'Directions', 'Unit 5, The Yard', ' target="_blank" rel="noopener"']].map(([h, t, v, x], i) => `<a href="${h}"${x} class="group bg-white p-6 transition-colors hover:bg-ink hover:text-white" data-reveal style="--d:${i * 0.04}s"><p class="text-sm text-ink-faint group-hover:text-white/60">${t}</p><p class="mt-1 flex items-center justify-between gap-3 text-[1.1rem] font-semibold tnum">${v}<span class="arr">→</span></p></a>`).join('')}
        </div>
      </div>
    </section>
    <section class="pb-[clamp(4rem,8vw,7.5rem)]">
      <div class="wrap grid gap-10 lg:grid-cols-[1.4fr_1fr]">
        <div data-reveal>${mapBlock('min-h-[420px] lg:min-h-[520px]')}</div>
        <div data-reveal style="--d:.08s">
          <h2 class="h3">Address</h2>
          <address class="mt-3 text-lg not-italic leading-relaxed text-ink-soft">GM Motors<br>Unit 5, The Yard<br>Guernsey Press Complex<br>St Sampsons, GY2 4WX</address>
          <div class="mt-8 flex items-center justify-between gap-3"><h2 class="h3">Opening hours</h2><p class="flex items-center gap-2 text-[15px] font-semibold" data-open-now hidden><span class="h-2 w-2 rounded-full"></span><span></span></p></div>
          <div class="mt-4">${hours()}</div>
          <a href="${MAPS_DIR}" target="_blank" rel="noopener" class="btn btn-dark mt-8 w-full">Get directions ${ARR}</a>
        </div>
      </div>
    </section>
    ${form({ r, id: 'message', title: 'Send us a message', text: 'Ask about a car, book a test drive, a service or a valet, or ask about a part. We\'ll get back to you as soon as we can.', subject: 'New enquiry', reason: 'What\'s it about?', options: ['Buying a car', 'Test drive', 'Service or repair', 'Valet', 'Parts', 'Something else'] })}
  </main>
  ${footer(r, ['Message us', '#message'], false)}
  <script type="module" src="../assets/js/main.js?v=${V}"></script>
</body>
</html>` });

// All cars
pages.push({ path: 'cars/', active: 'cars/', cars: true, render: (r) => `${head({ r, path: 'cars/', title: 'Used cars for sale in Guernsey | GM Motors', desc: 'Used cars for sale at GM Motors, St Sampsons. Prepared in our own workshop, with finance on selected cars. See photos and specs and book a test drive.' })}
<!--cars:jsonld:start-->
<!--cars:jsonld:end-->
</head>
<body data-page="cars">
  ${header(r, 'cars/', true)}
  <main id="main">
    <section class="pb-8 pt-[calc(var(--header-h)+3.5rem)] md:pt-[calc(var(--header-h)+5rem)]">
      <div class="wrap flex flex-wrap items-end justify-between gap-6">
        <div class="hero-in max-w-[44rem]">
          <div class="kicker text-blue"><span data-count>Cars for sale</span></div>
          <h1 class="h1 mt-5">${lines(['Used cars for sale.'])}</h1>
          <p class="lede mt-5">Prepared in our own workshop in St Sampsons, with finance on selected cars. Tap a car for photos, the full spec and the work we've done.</p>
        </div>
        <a href="${TEL}" class="btn btn-line">${I.phone} Call ${PHONE}</a>
      </div>
    </section>
    <div class="sticky top-0 z-40 border-y border-line bg-white py-3 transition-[top] duration-300" data-filterbar>
      <div class="wrap flex flex-col gap-3 2xl:flex-row 2xl:items-center 2xl:justify-between">
        <div class="-mx-[var(--gutter)] flex gap-2 overflow-x-auto px-[var(--gutter)] [scrollbar-width:none] md:mx-0 md:px-0" data-body-chips role="group" aria-label="Body type"><button type="button" class="filter-chip" aria-pressed="true" data-body="All">All cars</button></div>
        <div class="-mx-[var(--gutter)] flex items-center gap-2 overflow-x-auto px-[var(--gutter)] [scrollbar-width:none] md:mx-0 md:overflow-visible md:px-0">
          <label class="relative min-w-[13rem] shrink-0 md:flex-1 2xl:min-w-[15rem] 2xl:flex-none"><span class="sr-only">Search cars</span><input type="search" placeholder="Search make or model" class="min-h-[42px] w-full rounded-[3px] border border-ink/20 bg-white px-4 text-[15px] text-ink focus:border-blue focus:outline-none" data-search></label>
          <label class="relative shrink-0"><span class="sr-only">Gearbox</span><select class="select" data-gearbox data-label="Any gearbox"><option value="Any">Any gearbox</option></select></label>
          <label class="relative shrink-0"><span class="sr-only">Fuel</span><select class="select" data-fuel data-label="Any fuel"><option value="Any">Any fuel</option></select></label>
          <label class="relative shrink-0"><span class="sr-only">Sort by</span><select class="select" data-sort><option value="featured">Featured</option><option value="price-asc">Price, low to high</option><option value="price-desc">Price, high to low</option><option value="mileage">Lowest mileage</option><option value="newest">Newest year</option></select></label>
        </div>
      </div>
    </div>
    <section class="py-10 md:py-14" aria-label="Cars for sale">
      <div class="wrap">
        <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" data-grid>
<!--cars:grid:start-->
<!--cars:grid:end-->
        </div>
        <div class="mx-auto max-w-md py-16 text-center" data-empty hidden>
          <p class="text-xl font-semibold">No cars match those filters</p>
          <p class="mt-2 text-ink-soft">Try a different body type or gearbox, or give us a call. Stock changes often.</p>
          <button type="button" class="btn btn-dark mt-6" data-reset>Show all cars</button>
        </div>
      </div>
    </section>
    ${photoBand({ img: stock('slk', { ratio: 16 / 9, fx: 0.6, alt: '' }), title: 'Book a test drive.', text: 'Seen one you like? Give us a call or send a message and we\'ll arrange a time for you to come and see it.', cta: `<a href="${TEL}" class="btn btn-light">Call ${PHONE}</a><a href="../contact/" class="btn btn-line-light">Send a message</a>` })}
  </main>
  ${footer(r, ['Message us', '../contact/'])}
{{SNAPSHOT}}
  <script type="module" src="../assets/js/cars.js?v=${V}"></script>
</body>
</html>` });

// Thanks + 404 (root level)
const simple = (title, h1, text, btns, base = '') => (r) => `${head({ r, path: '', title, desc: text }).replace('<link rel="canonical"', `${base}<meta name="robots" content="noindex">\n  <link rel="canonical"`)}
</head>
<body>
  ${header(r, '', true)}
  <main id="main" class="flex min-h-[80svh] items-center pt-[var(--header-h)]">
    <div class="wrap py-20">
      <div class="hero-in max-w-[40rem]">
        <div class="kicker text-blue">GM Motors</div>
        <h1 class="h1 mt-5">${h1}</h1>
        <p class="lede mt-5">${text}</p>
        <div class="mt-8 flex flex-wrap gap-3">${btns}</div>
      </div>
    </div>
  </main>
  ${footer(r)}
  <script type="module" src="${r}assets/js/main.js?v=${V}"></script>
</body>
</html>`;
pages.push({ path: 'thanks.html', file: 'thanks.html', render: simple('Thanks for your message | GM Motors', "Thanks, we've got your message", "We'll get back to you as soon as we can. If it's urgent, give us a call on 07781 129999.", `<a href="./" class="btn btn-dark">Back to the home page ${ARR}</a><a href="cars/" class="btn btn-line">Browse cars</a>`) });
pages.push({ path: '404.html', file: '404.html', render: simple('Page not found | GM Motors', 'Page not found', "The page you were looking for isn't here. It may have moved, or the car may have been sold.", `<a href="./" class="btn btn-dark">Go to the home page ${ARR}</a><a href="cars/" class="btn btn-line">See cars for sale</a>`, '<base href="/gm-motors/">\n  ') });

export default pages;
