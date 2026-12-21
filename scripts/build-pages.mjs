// Builds every page of the site from src/site.mjs, then pre-renders the car stock into it.
//   npm run pages            use data/cars.json
//   npm run pages -- --fetch fetch the latest cars from Sanity first (on Cloudflare Pages)
import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises';
import sharp from 'sharp';
import { liveUrl, sortCars, cardHTML, carsJsonLd, heroCarHTML } from '../assets/js/render.js';

// Image sizes, so every <img> gets an accurate srcset, width and height
const IMG = {};
for (const f of (await readdir('images/work')).filter((f) => f.endsWith('.webp'))) {
  const m = f.match(/^(.*?)(-sm|-md)?\.webp$/);
  const { width, height } = await sharp(`images/work/${f}`).metadata();
  (IMG[m[1]] ||= []).push([m[2] || '', width, height]);
}
Object.values(IMG).forEach((a) => a.sort((x, y) => x[1] - y[1]));
globalThis.IMG = IMG;
globalThis.CONTENT = JSON.parse(await readFile('data/content.json', 'utf8'));
if (process.argv.includes('--fetch')) {
  const { cmsUrl } = await import('../assets/js/content.js');
  const res = await fetch(cmsUrl());
  if (res.ok) { globalThis.CONTENT = (await res.json()).result; await writeFile('data/content.json', JSON.stringify(globalThis.CONTENT, null, 1)); }
}
const { default: pages, SITE } = await import('../src/site.mjs');

let data;
if (process.argv.includes('--fetch')) {
  const res = await fetch(liveUrl());
  if (!res.ok) throw new Error(`Sanity answered ${res.status}`);
  data = (await res.json()).result;
  await writeFile('data/cars.json', JSON.stringify(data, null, 1));
} else data = JSON.parse(await readFile('data/cars.json', 'utf8'));

const logo = (await readFile('images/brand/logo-white.svg', 'utf8')).match(/<svg[^>]*>([\s\S]*)<\/svg>/)[1];
const markD = (await readFile('images/brand/mark.svg', 'utf8')).match(/ d="([^"]+)"/)[1];
const safeJson = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
const between = (html, name, content) => html.replace(new RegExp(`(<!--cars:${name}:start-->)[\\s\\S]*?(<!--cars:${name}:end-->)`), `$1\n${content}\n$2`);
const forSale = sortCars(data.cars).filter((c) => c.status !== 'sold');
const heroCar = forSale.find((c) => c.slug === data.settings?.heroCar && c.status === 'available') || forSale.find((c) => c.status === 'available');
const featured = forSale.filter((c) => c.featured !== false).slice(0, 8);
const jsonld = {
  '@context': 'https://schema.org', '@type': ['AutoDealer', 'AutoRepair'], name: 'GM Motors', url: SITE,
  logo: `${SITE}images/brand/logo-navy.svg`, image: `${SITE}images/og-image.jpg`, telephone: '+44 7781 129999', email: 'info@gmmotors.gg',
  address: { '@type': 'PostalAddress', streetAddress: 'Unit 5, The Yard, Guernsey Press Complex', addressLocality: 'St Sampson', postalCode: 'GY2 4WX', addressCountry: 'GG' },
  geo: { '@type': 'GeoCoordinates', latitude: 49.4863565, longitude: -2.5305706 },
  openingHoursSpecification: [
    { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '09:00', closes: '17:00' },
    { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Saturday', opens: '09:00', closes: '15:00' },
  ],
  priceRange: '££', areaServed: 'Guernsey', sameAs: ['https://www.facebook.com/profile.php?id=100063549273335'],
};

for (const p of pages) {
  const depth = p.file ? 0 : p.path.split('/').filter(Boolean).length;
  const r = '../'.repeat(depth);
  let html = p.render(r)
    .replace(/\{\{LOGO:([^}]+)\}\}/g, (_, cls) => `<svg class="${cls}" viewBox="0 0 212 38" fill="currentColor" role="img" aria-label="GM Motors">${logo}</svg>`)
    .replace(/\{\{MARK:([^}]+)\}\}/g, (_, cls) => `<svg class="${cls}" viewBox="0 0 38 38" fill="currentColor" aria-hidden="true"><path d="${markD}"/></svg>`)
    .replace(/\{\{GHOST:([^}]+)\}\}/g, (_, cls) => `<svg class="ghost ${cls}" viewBox="-1 -1 40 40" fill="none" aria-hidden="true" data-reveal><path d="${markD}" pathLength="1" stroke="currentColor" stroke-width="1" vector-effect="non-scaling-stroke"/></svg>`)
    .replace('{{HEROCAR}}', heroCar ? heroCarHTML(heroCar, 'cars/') : '')
    .replace('{{JSONLD}}', `<script type="application/ld+json">${safeJson(jsonld)}</script>`)
    .replace('{{SNAPSHOT}}', `<script type="application/json" id="cars-data">${safeJson(data)}</script>`);
  if (p.path === '') {
    html = between(html, 'featured', (featured.length ? featured : forSale.slice(0, 8)).map((c, i) => cardHTML(c, { base: 'cars/', eager: i < 2 })).join('\n'));
    html = html.replace('<span class="tnum" data-stock-count></span>', `<span class="tnum" data-stock-count>(${forSale.length})</span>`);
  }
  if (p.path === 'cars/') {
    html = between(html, 'grid', sortCars(data.cars).map((c, i) => cardHTML(c, { base: '', eager: i < 3 })).join('\n'));
    html = between(html, 'jsonld', `  <script type="application/ld+json">${safeJson(carsJsonLd(data.cars, SITE + 'cars/'))}</script>`);
    html = html.replace('<span data-count>Cars for sale</span>', `<span data-count>${forSale.length} ${forSale.length === 1 ? 'car' : 'cars'} for sale</span>`);
  }
  const out = p.file || `${p.path}index.html`;
  if (depth) await mkdir(p.path, { recursive: true });
  await writeFile(out, html);
  console.log('built', out, Math.round(html.length / 1024) + 'KB');
}
