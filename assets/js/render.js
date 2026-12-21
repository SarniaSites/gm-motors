// Shared by the browser (cars.js) and the build script (scripts/build-cars.mjs).
// Everything about how a car is shown lives here, so the pre-built HTML and the live update match.

export const SANITY = { projectId: 'mmat5c91', dataset: 'production', apiVersion: '2025-02-19' };

export const QUERY = `{
  "settings": *[_id == "siteSettings"][0]{
    "hero": heroPhoto{alt, hotspot, "url": asset->url, "lqip": asset->metadata.lqip, "w": asset->metadata.dimensions.width, "h": asset->metadata.dimensions.height},
    "heroCar": heroCar->slug.current,
    notice
  },
  "cars": *[_type == "car" && defined(slug.current) && count(photos) > 0] | order(_createdAt desc){
    _id, title, "slug": slug.current, status, featured, price, wasPrice, finance, summary, make, model, year, mileage,
    engine, power, fuel, transmission, bodyType, colour, interior, doors, features, workCarriedOut, notes, order, _createdAt,
    "photos": photos[]{_key, alt, hotspot, "url": asset->url, "lqip": asset->metadata.lqip, "w": asset->metadata.dimensions.width, "h": asset->metadata.dimensions.height}
  }
}`;

export const liveUrl = () =>
  `https://${SANITY.projectId}.apicdn.sanity.io/v${SANITY.apiVersion}/data/query/${SANITY.dataset}?perspective=published&query=${encodeURIComponent(QUERY)}`;

const STATUS = { available: '', reserved: 'Reserved', prep: 'Coming soon', sold: 'Sold' };
export const statusLabel = (s) => STATUS[s] ?? '';

export const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const money = (n) => (typeof n === 'number' ? '£' + n.toLocaleString('en-GB', { maximumFractionDigits: 0 }) : '');
export const miles = (n) => (typeof n === 'number' ? n.toLocaleString('en-GB') + ' miles' : '');

/** Sort: available first, then reserved/prep, sold last; within that by Sort order, then newest. */
export function sortCars(cars) {
  const rank = { available: 0, reserved: 1, prep: 1, sold: 3 };
  return [...cars].sort((a, b) =>
    (rank[a.status] ?? 0) - (rank[b.status] ?? 0) ||
    (a.order ?? 9999) - (b.order ?? 9999) ||
    String(b._createdAt).localeCompare(String(a._createdAt)));
}

/** Sanity image URL, cropped around the hotspot when there is one. */
export function img(photo, w, h) {
  if (!photo?.url) return '';
  const p = new URLSearchParams({ w: String(w), auto: 'format', q: '75' });
  if (h) {
    p.set('h', String(h));
    p.set('fit', 'crop');
    if (photo.hotspot) { p.set('crop', 'focalpoint'); p.set('fp-x', photo.hotspot.x.toFixed(3)); p.set('fp-y', photo.hotspot.y.toFixed(3)); }
  }
  return `${photo.url}?${p}`;
}
export function srcset(photo, ratio, widths = [480, 720, 960, 1280]) {
  return widths.map((w) => `${img(photo, w, ratio ? Math.round(w / ratio) : 0)} ${w}w`).join(', ');
}

export function specBits(car) {
  return [car.year, miles(car.mileage), car.transmission, car.fuel].filter(Boolean);
}

const ARROW = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/** One car card. base = path to the cars page from this page ('cars/' or ''). */
export function cardHTML(car, { base = 'cars/', eager = false } = {}) {
  const photo = car.photos?.[0];
  const label = statusLabel(car.status);
  const bits = specBits(car).map((b, i) => `<span class="${i ? 'spec-dot' : ''}">${esc(b)}</span>`).join('');
  const lqip = photo?.lqip ? ` style="background-image:url('${photo.lqip}')"` : '';
  return `<article class="car-card" data-status="${esc(car.status)}" data-slug="${esc(car.slug)}">
  <a href="${base}?car=${encodeURIComponent(car.slug)}" data-car="${esc(car.slug)}" aria-label="${esc(car.title)}, ${esc(money(car.price))}${label ? ', ' + esc(label) : ''}">
    <div class="car-media"${lqip}>
      <img src="${esc(img(photo, 720, 540))}" srcset="${esc(srcset(photo, 4 / 3))}" sizes="(min-width: 1024px) 380px, 82vw" width="720" height="540" alt="${esc(photo?.alt || car.title)}" loading="${eager ? 'eager' : 'lazy'}" decoding="async">
      ${label ? `<span class="car-badge" data-status="${esc(car.status)}">${esc(label)}</span>` : ''}
    </div>
    <div class="flex flex-1 flex-col p-5">
      <h3 class="text-[1.1rem] font-semibold leading-snug tracking-[-0.015em]">${esc(car.title).replace(/-/g, '\u2011')}</h3>
      <p class="mt-1.5 flex flex-wrap items-center text-[15px] text-ink-faint tnum">${bits}</p>
      <div class="mt-auto flex items-end justify-between gap-3 border-t border-line pt-4 mt-5">
        <div>
          <span class="flex items-baseline gap-2"><span class="text-[1.45rem] font-semibold leading-none tracking-[-0.02em] tnum">${esc(money(car.price))}</span>${car.wasPrice && car.wasPrice > car.price ? `<span class="text-sm text-ink-faint line-through tnum">${esc(money(car.wasPrice))}</span>` : ''}</span>
          ${car.finance ? '<span class="mt-1.5 block text-sm font-medium text-blue">Finance available</span>' : ''}
        </div>
        <span class="car-go">${ARROW}</span>
      </div>
    </div>
  </a>
</article>`;
}

/** schema.org data for search engines (cars page). */
export function carsJsonLd(cars, pageUrl) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: sortCars(cars).filter((c) => c.status !== 'sold').map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      url: `${pageUrl}?car=${c.slug}`,
      item: {
        '@type': 'Car',
        name: c.title,
        brand: c.make ? { '@type': 'Brand', name: c.make } : undefined,
        model: c.model || undefined,
        vehicleModelDate: c.year ? String(c.year) : undefined,
        mileageFromOdometer: c.mileage ? { '@type': 'QuantitativeValue', value: c.mileage, unitCode: 'SMI' } : undefined,
        fuelType: c.fuel || undefined,
        vehicleTransmission: c.transmission || undefined,
        bodyType: c.bodyType || undefined,
        color: c.colour || undefined,
        image: c.photos?.[0] ? img(c.photos[0], 1200, 900) : undefined,
        description: c.summary || undefined,
        offers: {
          '@type': 'Offer', price: c.price, priceCurrency: 'GBP',
          availability: c.status === 'available' ? 'https://schema.org/InStock' : 'https://schema.org/LimitedAvailability',
          seller: { '@type': 'AutoDealer', name: 'GM Motors' },
        },
      },
    })),
  };
}

/** The small "in stock" card that sits in the home page hero */
export function heroCarHTML(car, base = 'cars/') {
  const photo = car.photos?.[0];
  return `<a href="${base}?car=${encodeURIComponent(car.slug)}" data-car="${esc(car.slug)}" class="hero-car" data-hero-car>
      <span class="hero-car-img"><img src="${esc(img(photo, 320, 240))}" width="160" height="120" alt="" decoding="async"></span>
      <span class="min-w-0 flex-1">
        <span class="flex items-center gap-2 text-[14px] font-semibold text-blue"><span class="hero-car-dot"></span>In stock now</span>
        <span class="mt-1 block truncate text-[1.05rem] font-semibold leading-snug">${esc(car.title)}</span>
        <span class="mt-0.5 block text-[15px] text-ink-soft tnum">${esc(money(car.price))}${car.finance ? ' · Finance available' : ''}</span>
      </span>
      <span class="car-go shrink-0">${ARROW}</span>
    </a>`;
}
