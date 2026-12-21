// Pre-renders the car stock into index.html and cars/index.html (for Google and a fast first paint).
// The pages still refresh themselves from Sanity in the browser, so this only needs to run now and then.
//
//   node scripts/build-cars.mjs --fetch   fetch the latest cars from Sanity, save data/cars.json, update the pages
//   node scripts/build-cars.mjs           use data/cars.json as it is
//
// On Cloudflare Pages, set the build command to `node scripts/build-cars.mjs --fetch` and add a Sanity
// webhook that calls the Pages deploy hook, so the pre-rendered HTML updates whenever Mike saves a car.
import { readFile, writeFile } from 'node:fs/promises';
import { liveUrl, sortCars, cardHTML, carsJsonLd } from '../assets/js/render.js';

const SITE = 'https://sarniasites.github.io/gm-motors/';
let data;
if (process.argv.includes('--fetch')) {
  const res = await fetch(liveUrl());
  if (!res.ok) throw new Error(`Sanity answered ${res.status}`);
  data = (await res.json()).result;
  await writeFile('data/cars.json', JSON.stringify(data, null, 1));
  console.log(`Fetched ${data.cars.length} cars from Sanity`);
} else {
  data = JSON.parse(await readFile('data/cars.json', 'utf8'));
}

const between = (html, name, content) => {
  const re = new RegExp(`(<!--cars:${name}:start-->)[\\s\\S]*?(<!--cars:${name}:end-->)`);
  if (!re.test(html)) throw new Error(`Missing <!--cars:${name}:start/end--> markers`);
  return html.replace(re, `$1\n${content}\n$2`);
};
const safeJson = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
const snapshot = `<script type="application/json" id="cars-data">${safeJson(data)}</script>`;

const forSale = sortCars(data.cars).filter((c) => c.status !== 'sold');
const featured = forSale.filter((c) => c.featured !== false).slice(0, 8);

let home = await readFile('index.html', 'utf8');
home = between(home, 'featured', (featured.length ? featured : forSale.slice(0, 8)).map((c, i) => cardHTML(c, { base: 'cars/', eager: i < 2 })).join('\n'));
home = between(home, 'snapshot', snapshot);
home = home.replace(/(<span data-stock-count>)[^<]*(<\/span>)/, `$1${forSale.length} ${forSale.length === 1 ? 'car' : 'cars'}$2`);
await writeFile('index.html', home);

let stock = await readFile('cars/index.html', 'utf8');
stock = between(stock, 'grid', sortCars(data.cars).map((c, i) => cardHTML(c, { base: '', eager: i < 3 })).join('\n'));
stock = between(stock, 'jsonld', `  <script type="application/ld+json">${safeJson(carsJsonLd(data.cars, SITE + 'cars/'))}</script>`);
stock = between(stock, 'snapshot', snapshot);
stock = stock.replace(/(<span data-count>)[^<]*(<\/span>)/, `$1${forSale.length} ${forSale.length === 1 ? 'car' : 'cars'} for sale$2`);
await writeFile('cars/index.html', stock);

console.log(`Pre-rendered ${featured.length} featured and ${data.cars.length} total cars`);
