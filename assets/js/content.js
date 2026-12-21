// Editable page content from Sanity (prices, valet packages, reviews, About text).
// Shared by the build (pre-renders it into the HTML) and the browser (swaps in the latest version on load).
import { SANITY } from './render.js?v=10';

export const CMS_QUERY = `{
  "settings": *[_id == "siteSettings"][0]{partsList, mikeQuote, aboutHeading, aboutText, sponsorshipText},
  "servicing": *[_id == "servicing"][0]{price, priceNote, includes, advice, repairsIntro, "repairs": repairs[]{title, text}, alsoLine},
  "valets": *[_type == "valetPackage"] | order(order asc){name, price, description, includesFrom, items},
  "reviews": *[_type == "review"] | order(order asc){name, quote, featured}
}`;
export const cmsUrl = () => `https://${SANITY.projectId}.apicdn.sanity.io/v${SANITY.apiVersion}/data/query/${SANITY.dataset}?perspective=published&query=${encodeURIComponent(CMS_QUERY)}`;

const esc = (s = '') => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const ARR = '<span class="arr" aria-hidden="true">→</span>';
const money = (n) => (n == null || n === '' ? '' : `£${Number(n).toLocaleString('en-GB')}`);

/** Single text values, by key */
export function texts(c) {
  const s = c.settings || {};
  const sv = c.servicing || {};
  const prices = (c.valets || []).map((v) => v.price).filter((p) => p != null);
  return {
    servicePrice: money(sv.price),
    serviceNote: sv.priceNote || '',
    serviceAdvice: sv.advice || '',
    repairsIntro: sv.repairsIntro || '',
    alsoLine: sv.alsoLine || '',
    valetFrom: prices.length ? money(Math.min(...prices)) : '',
    valetCount: { 1: 'One', 2: 'Two', 3: 'Three', 4: 'Four', 5: 'Five', 6: 'Six' }[(c.valets || []).length] || String((c.valets || []).length),
    mikeQuote: s.mikeQuote || '',
    aboutHeading: s.aboutHeading || '',
    sponsorshipText: s.sponsorshipText || '',
  };
}

/** Lists, by key: how each item is drawn */
export const LISTS = {
  serviceIncludes: (x) => `<li class="tick">${esc(x)}</li>`,
  partsList: (x) => `<li class="tick border-b border-line py-3.5">${esc(x)}</li>`,
  aboutText: (x) => `<p>${esc(x)}</p>`,
};
const SOURCE = { serviceIncludes: ['servicing', 'includes'] };
export const listItems = (c, key) => { const [doc, field] = SOURCE[key] || ['settings', key]; return (c[doc] || {})[field] || []; };
export const list = (c, key) => listItems(c, key).map(LISTS[key]).join('');

/** "What we fix" cards. imgs = photo per card, in order */
export function repairsHTML(repairs = [], imgs = []) {
  return repairs.map((x, i) => `<article class="${i === 0 ? 'col-span-2' : ''}" data-reveal style="--d:${(i % 4) * 0.05}s"><div data-reveal-img data-repair-img class="overflow-hidden rounded-[6px] ${i === 0 ? '[&>img]:aspect-[4/3] lg:[&>img]:aspect-[2/1.02]' : ''}">${imgs[i % imgs.length] || ''}</div><h3 class="h3 mt-4 ${i === 0 ? '' : '!text-[1.05rem] sm:!text-[1.15rem]'}">${esc(x.title)}</h3><p class="mt-2 text-[15px] leading-relaxed text-ink-soft sm:text-[15.5px]">${esc(x.text)}</p></article>`).join('\n          ');
}

/** Valet packages. imgs = the photo for each row, in order (they repeat if there are more packages than photos) */
export function valetsHTML(valets = [], imgs = []) {
  return valets.map((v, i) => `<article class="grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
            <div class="overflow-hidden rounded-[6px] ${i % 2 ? 'lg:order-2' : ''}" data-reveal-img data-valet-img>${imgs[i % imgs.length] || ''}</div>
            <div data-reveal style="--d:.06s">
              <p class="text-[15px] font-semibold text-blue tnum">${String(i + 1).padStart(2, '0')}${i === valets.length - 1 && valets.length > 1 ? ' · Full valet' : ''}</p>
              <h3 class="mt-3 text-[clamp(1.6rem,1.2rem+1.2vw,2.2rem)] leading-tight">${esc(v.name)}</h3>
              <p class="mt-3 text-[2rem] font-semibold leading-none tracking-[-0.03em]"><span class="mr-2 text-base font-medium tracking-normal text-ink-faint">from</span>${money(v.price)}</p>
              ${v.description ? `<p class="mt-5 max-w-[30rem] text-ink-soft">${esc(v.description)}</p>` : ''}
              ${v.includesFrom ? `<p class="mt-6 text-[15px] font-semibold">${esc(v.includesFrom)}</p>` : ''}
              <ul class="${v.includesFrom ? 'mt-3' : 'mt-6'} grid gap-x-6 gap-y-2.5 text-[16px] sm:grid-cols-2">${(v.items || []).map((x) => `<li class="tick">${esc(x)}</li>`).join('')}</ul>
              <a href="#book" class="btn btn-line mt-8" data-reason="${esc(v.name)} valet">Book ${esc(v.name)} ${ARR}</a>
            </div>
          </article>`).join('\n          ');
}

const reviewer = (name) => name
  ? `<figcaption class="mt-7 flex items-center gap-3"><span class="avatar">${esc(name.trim()[0])}</span><span class="font-semibold">${esc(name)}</span></figcaption>`
  : `<figcaption class="mt-5 text-[15px] opacity-60">GM Motors customer</figcaption>`;

/** Reviews: the featured one big and blue, the rest beside it */
export function reviewsHTML(reviews = []) {
  if (!reviews.length) return '';
  const big = reviews.find((r) => r.featured) || reviews[0];
  const rest = reviews.filter((r) => r !== big);
  const skins = ['bg-white', 'bg-ink text-white'];
  return `<figure class="review review-blue flex flex-col justify-between" data-reveal>
          <span class="quote-mark" aria-hidden="true">“</span>
          <blockquote class="mt-4 text-[clamp(1.2rem,1rem+.7vw,1.55rem)] font-medium leading-[1.45] tracking-[-0.01em]">${esc(big.quote)}</blockquote>
          ${reviewer(big.name)}
        </figure>
        <div class="contents lg:grid lg:gap-4">
          ${rest.map((r, i) => {
            const skin = skins[i % 2];
            const short = (r.quote || '').length < 90;
            return `<figure class="review flex flex-col justify-between ${skin}" data-reveal style="--d:${0.06 * (i + 1)}s">
            <span class="quote-mark ${skin.includes('ink') ? '!text-blue-light' : '!text-blue'}" aria-hidden="true">“</span>
            <blockquote class="mt-3 ${short ? 'text-lg font-semibold leading-snug' : `text-[16px] leading-relaxed ${skin.includes('ink') ? 'text-white/80' : 'text-ink-soft'}`}">${esc(r.quote)}</blockquote>
            ${reviewer(r.name)}
          </figure>`;
          }).join('\n          ')}
        </div>`;
}
