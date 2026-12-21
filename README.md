# GM Motors — website

Static HTML and Tailwind, with the car stock managed in Sanity (Mike adds cars at **https://gmmotors.sanity.studio**). The pages load straight away from a snapshot of the stock that is built into the HTML, then refresh themselves from Sanity in the browser, so a car Mike publishes shows up within about a minute without anyone touching the code.

Draft: https://sarniasites.github.io/gm-motors/ · preview link: https://sarniasites.com/gm-motors

## Folder layout

```
index.html            Home: hero, cars in stock, services (tabs), workshop strip, about, reviews, map, contact
cars/index.html       All cars, with body type / gearbox / fuel filters, search and sort
thanks.html, 404.html Form thank-you page and not-found page (404 uses <base href="/gm-motors/">, change it to "/" on the real domain)
assets/css/styles.css Compiled Tailwind (built from src/input.css — don't edit by hand)
assets/js/render.js   How a car card looks + the Sanity query. Shared by the browser and the build script
assets/js/cars.js     Loads the stock, filters, and the car pop-up (sheet) with gallery, specs, test-drive form, share
assets/js/main.js     Header, menu, scroll reveals, service tabs, draggable rails, the scroll-drawn logo, map, form, opening hours
assets/fonts/         Unbounded + Wix Madefor Text (self-hosted, OFL licences included)
images/brand/         Logo (white and navy) and the diamond mark, as SVG, from GM Motors' own vector logo
images/work/          Workshop photos from their Facebook page, WebP in two sizes
data/cars.json        Snapshot of the stock used to pre-render the HTML
scripts/build-cars.mjs  Re-renders the cars into the HTML (see "Cars and Sanity")
scripts/images.mjs    One-off script that made images/work from the Facebook pack
_fb-pack/             The Facebook source pack (not published: GitHub Pages skips folders starting with _)
```

## Brand

| Name | Hex | Used for |
|---|---|---|
| navy-900 | `#070939` | Logo navy (sampled from their logo file). Brand panels, buttons, prices |
| navy-950 | `#04051C` | Darkest ground: hero overlay, about, footer |
| steel | `#B7B9C8` | The silver-grey in the logo. Muted text on navy |
| paper | `#F3F2EE` | Warm off-white page background |
| ink | `#0C0E2B` | Body text on paper |
| amber | `#FF8A1F` | Action colour only (Call, Browse, Book), like an indicator against the navy |

Fonts: **Unbounded** (headings; wide and rounded like the "gm motors" wordmark) and **Wix Madefor Text** (body). The logo was not redrawn: it is their own vector logo from gmmotors.gg.

## Cars and Sanity

- Studio: https://gmmotors.sanity.studio (project `mmat5c91`, dataset `production`, organisation "Sarnia Sites"). Invite Mike as an Administrator.
- **Car** documents: name, web address (slug), status (For sale / Reserved / In preparation / Sold), show on home page, price, was price, finance, summary, photos (first one is the main photo, hotspot cropping), make, model, year, mileage, engine, power, fuel, gearbox, body type, colour, interior, doors, features, work carried out, anything else.
- **Website settings** (one document): the home page hero photo, the car in that photo (shows the "Pictured" link) and an optional one-line notice.
- CORS origins allowed: sarniasites.github.io, gmmotors.gg, www.gmmotors.gg, *.pages.dev, localhost:8080. Add the final domain if it's different.
- Every car gets its own link: `/cars/?car=<slug>` opens it in the pop-up. Good for sharing on Facebook.
- `npm run cars` fetches the latest stock and re-renders it into the HTML (for Google). On Cloudflare Pages set the build command to `npm install && npm run cars && npm run build`, output = repo root, then add a Sanity webhook (manage.sanity.io → API → Webhooks, on create/update/delete of `car`) pointing at a Pages deploy hook. Batch edits are fine: 500 builds a month is plenty.
- Keep it free: Sanity's free plan has a 10,000 document limit and every photo counts. Delete sold cars (and their photos in Media) after a few weeks.

## Editing

- Text: edit `index.html` / `cars/index.html` directly.
- Colours or fonts: `tailwind.config.cjs`, then `npm install && npm run build`.
- Valet prices and services: the "What we do" section in `index.html` (four tabs).
- Opening hours: the "Opening hours" list in `index.html`, the `hours` numbers in `assets/js/main.js` (Open now), and the JSON-LD at the top of `index.html`.
- Workshop photos: add a WebP pair to `images/work/` and copy one of the `<figure class="job">` blocks.

## Checks

`tools/type-check.py` passes on both pages at 390, 768 and 1440. `tools/slop-lint.mjs` has no fails on the stock page; on the home page it counts the workshop photo strip as a second "card grid". It's a horizontal photo gallery (a strip of real job photos with alternating heights), not a grid of identical feature cards, so it stays.

## Going live — checklist

- [ ] Confirm the address and hours with Mike: Google lists **Unit 5, The Yard, GY2 4WX** with Mon–Fri 9am–5pm and Sat 9am–3pm; the old site only says "Guernsey Press Complex, St Sampsons" and a Facebook post says Mon–Fri
- [ ] Confirm the valet prices: the old site lists both Maintenance and Bronze "from £45"
- [ ] Confirm the Abarth price (listed at £4,495, but its old description mentioned £5,995 / £6,395 with the wheel upgrade) and the Audi's colour
- [ ] Check the three reviews are OK to use (from the old site's testimonials; Wendy's wording lightly tidied)
- [ ] Client buys their domain in their own name, or keep gmmotors.gg and move it (roughly £30–40 a year for .gg)
- [ ] Help the client create a free Cloudflare account in their name; connect this repo to Cloudflare Pages (production branch main, build as above) and add the domain
- [ ] Swap `https://sarniasites.github.io/gm-motors/` for the real domain everywhere: canonical, og tags, JSON-LD, sitemap, robots, `_next` in the forms, `SITE` in assets/js/cars.js and scripts/build-cars.mjs, and the 404 `<base>`
- [ ] Switch both forms (contact and test drive) from the team's email to Mike's (`FORM_EMAIL` in cars.js and the form in index.html) and activate FormSubmit
- [ ] Transfer the Sanity project to an organisation the client owns (or add them as admin)
- [ ] Optional: transfer the repo to the client's GitHub

Source: built from the Facebook pack in `_fb-pack/` and the content of the old gmmotors.gg site.
