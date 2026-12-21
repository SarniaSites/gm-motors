# GM Motors: where the work is up to

Repo: SarniaSites/gm-motors · live draft: https://sarniasites.github.io/gm-motors/
All pages are built from `src/site.mjs` → `npm run all` (pages + CSS). Push to main = deploy (GitHub Pages, ~1 min).

## Round 4 (21 Dec, from Toby's feedback). Tick as done
- [ ] Home hero: remove "St Sampsons" kicker, "Open now" chip, in-stock car card, scrolling marquee
- [ ] Home hero: bigger "Used cars. Servicing. Valeting.", better background image, slightly thicker outline mark, fix spacing
- [ ] Hero subtext rewritten in plain words (humanizer pass)
- [ ] Inner page heroes (servicing, valeting, parts, about): no facts row, no buttons, useful plain titles, shorter height
- [ ] Replace AI-cliche headings everywhere ("We fix. You drive.", "Reliable service. Honest advice...", "Four packages, one standard", etc.)
- [ ] Mobile-first layout pass (research mobile patterns): app-like service list, swipe reviews, compact stats, call button in header, full-width CTAs, tighter section spacing
- [ ] Type-check + slop-lint, QA live at 390 and 1440, push

## How to check
- Local: `python3 -m http.server 8080` in the repo, screenshots with playwright + /usr/bin/google-chrome (see /home/claude/qa/shot.mjs if the workspace still exists)
- QA tools: tobygregg/design-references `tools/type-check.py` and `tools/slop-lint.mjs`
- Sanity images (cdn.sanity.io) don't load from the workspace shell; check them live in a browser

## Still open with Mike
- Opening hours: Google says Mon–Fri 9–5, Sat 9–3; van sign looks like Mon–Sat 9–5:30, Sun by appointment
- Maintenance and Bronze valets both "from £45" on their current site
- sarniasites.com/gm-motors preview and "Like it?" bubble need the sarniasites.com repo
