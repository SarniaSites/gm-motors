# GM Motors — website

Static HTML and Tailwind, with the car stock managed in Sanity (Mike adds cars at **https://gmmotors.sanity.studio**). The pages load straight away from a snapshot of the stock that is built into the HTML, then refresh themselves from Sanity in the browser, so a car Mike publishes shows up within about a minute without anyone touching the code.

Draft: https://sarniasites.github.io/gm-motors/ · preview link: https://sarniasites.com/gm-motors

## Folder layout

Every page is generated from one file, `src/site.mjs`, by `npm run pages`. The output is plain HTML that's committed, so hosting needs no build step.

```
index.html              Home: hero, cars in stock, the four services (each links to its page), workshop band, about, reviews, find us
cars/index.html         All cars, with body type / gearbox / fuel filters, search and sort, and the car pop-up
servicing/index.html    Servicing from £129, what we fix (with real job photos), commercial and fleet, recent jobs, booking form
valeting/index.html     The four valet packages, mobile valeting, booking form
parts/index.html        Commercial parts through 3G Truck & Trailer Parts, how ordering works, parts enquiry form
about/index.html        Mike, the business, local sponsorship, reviews
contact/index.html      Map, address, hours (with "Open now"), contact form
thanks.html, 404.html   Form thank-you page and not-found page (404 uses <base href="/gm-motors/">, change it to "/" on the real domain)
src/site.mjs            ALL page content and layout (header, footer, every page). Edit text here, then npm run all
src/input.css           Design system (Tailwind source). assets/css/styles.css is built from it
assets/js/render.js     How a car card looks + the Sanity query. Shared by the browser and the build
assets/js/cars.js       Loads the stock, filters, and the car pop-up (gallery, specs, test-drive form, share, swipe down to close)
assets/js/main.js       Header, menu, reveals, rails, map (loads when near), forms, opening hours. No scroll-linked effects, so it stays smooth
assets/fonts/           Mona Sans variable (self-hosted, OFL licence included)
images/brand/           Logo (white and navy) and the diamond mark, as SVG, from GM Motors' own vector logo
images/work/            Their photos (Facebook + the van and red Focus Toby sent), WebP in up to three sizes
data/cars.json          Snapshot of the stock used to pre-render the HTML
scripts/build-pages.mjs Builds every page and pre-renders the cars into them
scripts/images*.mjs     One-off scripts that made images/work
_fb-pack/               The Facebook source pack (not published: GitHub Pages skips folders starting with _)
```

Stock photos (valeting, oil, under-car) are free Unsplash photos stored in the Sanity project's media and listed in `STOCK` in `src/site.mjs`. Swap them for Mike's own photos when he has some.

## Brand

Black and white with a blue accent, square-cornered buttons.

| Name | Hex | Used for |
|---|---|---|
| ink | `#0B0B0D` | Text, dark buttons, dark sections |
| paper / mist | `#FFFFFF` / `#F4F4F1` | Page ground / alternate sections |
| line | `#E4E4E0` | Hairlines and borders |
| navy | `#262B4C` | The blue of their van and sign |
| blue | `#2E3BB2` | Accent: kickers, ticks, numbers, finance, focus (light `#9BA4FF` on dark) |

The diamond from their logo is the recurring graphic: kicker markers, the marquee separators, numbered tiles, and the big outlined mark that draws itself in the hero, the navy band and the footer.

Font: **Mona Sans** (variable, headings set slightly wide at 108%). The logo was not redrawn: it is their own vector logo from gmmotors.gg.

## Cars and Sanity

- Studio: https://gmmotors.sanity.studio (project `mmat5c91`, dataset `production`, organisation "Sarnia Sites"). Invite Mike as an Administrator.
- **Car** documents: name, web address (slug), status (For sale / Reserved / In preparation / Sold), show on home page, price, was price, finance, summary, photos (first one is the main photo, hotspot cropping), make, model, year, mileage, engine, power, fuel, gearbox, body type, colour, interior, doors, features, work carried out, anything else.
- **Website settings** (one document): the home page hero photo, the car in that photo (shows the "Pictured" link) and an optional one-line notice.
- CORS origins allowed: sarniasites.github.io, gmmotors.gg, www.gmmotors.gg, *.pages.dev, localhost:8080. Add the final domain if it's different.
- Every car gets its own link: `/cars/?car=<slug>` opens it in the pop-up. Good for sharing on Facebook.
- `npm run cars` fetches the latest stock, rebuilds every page with it (for Google) and builds the CSS. On Cloudflare Pages set the build command to `npm install && npm run cars`, output = repo root, then add a Sanity webhook (manage.sanity.io → API → Webhooks, on create/update/delete of `car`) pointing at a Pages deploy hook. Batch edits are fine: 500 builds a month is plenty.
- Keep it free: Sanity's free plan has a 10,000 document limit and every photo counts. Delete sold cars (and their photos in Media) after a few weeks.

## What Mike can edit in the Studio (https://gmmotors.sanity.studio)

- **Cars**: stock, photos, prices, specs (as before)
- **Valet package**: one per package. Name, "from" price, description, the line above the list ("Everything in Bronze, plus"), what's included, and the order. The "Four packages from £45" lines on the site update from these automatically.
- **Review**: one per review. Tick "Show as the big blue review" for the one to feature.
- **Servicing page**: the "from" price (also used on the home page), its note, what a service includes, the paragraph under it, the "What we fix" intro, cards (photos stay in order) and the line under them.
- **Website settings**: the parts list, Mike's quote (home and About), the About heading and paragraphs, and the sponsorship text.

How it updates: the HTML is pre-rendered from `data/content.json` (and `data/cars.json`), and `assets/js/cms.js` fetches the latest published content from Sanity on every page load and swaps it in, so edits show straight away on GitHub Pages. On Cloudflare Pages, `npm run cars` re-fetches both files at build time so the HTML is fresh for Google too. The shared templates are in `assets/js/content.js`.

## Editing

- Text, prices, packages, opening hours: `src/site.mjs`, then `npm install` (once) and `npm run all`. Opening hours also live in `assets/js/main.js` ("Open now") and the JSON-LD in `scripts/build-pages.mjs`.
- Colours or type: `tailwind.config.cjs` / `src/input.css`, then `npm run all`.
- Bump `V` in `src/site.mjs` after changing CSS or JS so browsers fetch the new files.

## Checks

`tools/type-check.py` passes on every page at 390, 768 and 1440. `tools/slop-lint.mjs` has no fails on valeting, about or cars. On home it counts the three stats in the navy band as a second card grid (it's a stat row). It flags the servicing page (the "what we fix" photos plus the recent-jobs photo rail), the parts page (photo strip plus the three order steps on phones) and the contact page (the Facebook link is on the contact page itself). Those are photo galleries and a contact link, so they stay.

## Going live — checklist

- [ ] Confirm the address and hours with Mike: Google lists **Unit 5, The Yard, GY2 4WX** with Mon–Fri 9am–5pm and Sat 9am–3pm; the old site only says "Guernsey Press Complex, St Sampsons" and a Facebook post says Mon–Fri
- [ ] Confirm the valet prices: the old site lists both Maintenance and Bronze "from £45"
- [ ] Confirm the Abarth price (listed at £4,495, but its old description mentioned £5,995 / £6,395 with the wheel upgrade) and the Audi's colour
- [ ] Check the three reviews are OK to use (from the old site's testimonials; Wendy's wording lightly tidied)
- [ ] Client buys their domain in their own name, or keep gmmotors.gg and move it (roughly £30–40 a year for .gg)
- [ ] Help the client create a free Cloudflare account in their name; connect this repo to Cloudflare Pages (production branch main, build as above) and add the domain
- [ ] Swap `https://sarniasites.github.io/gm-motors/` for the real domain everywhere: canonical, og tags, JSON-LD, sitemap, robots, `_next` in the forms, `SITE` in assets/js/cars.js and src/site.mjs, and the 404 `<base>`
- [ ] Switch all forms (contact, booking, valet, parts and test drive) from the team's email to Mike's (`FORM_EMAIL` in cars.js and `FORM` in src/site.mjs) and activate FormSubmit
- [ ] Transfer the Sanity project to an organisation the client owns (or add them as admin)
- [ ] Optional: transfer the repo to the client's GitHub

Source: built from the Facebook pack in `_fb-pack/` and the content of the old gmmotors.gg site.
