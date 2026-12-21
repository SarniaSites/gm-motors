// Fetches the latest editable content from Sanity and swaps it into the page,
// so price and text changes in the Studio show up without a rebuild.
import { cmsUrl, texts, list, listItems, LISTS, valetsHTML, reviewsHTML, repairsHTML } from './content.js?v=10';
import { watchReveals } from './main.js?v=10';

const $$ = (s) => [...document.querySelectorAll(s)];
if ($$('[data-cms],[data-cms-text],[data-cms-list]').length) {
  fetch(cmsUrl()).then((r) => (r.ok ? r.json() : null)).then((res) => {
    const c = res?.result;
    if (!c) return;
    const t = texts(c);
    $$('[data-cms-text]').forEach((el) => { const v = t[el.dataset.cmsText]; if (v && el.textContent !== v) el.textContent = v; });
    $$('[data-cms-list]').forEach((el) => { const k = el.dataset.cmsList; if (LISTS[k] && listItems(c, k).length) { const h = list(c, k); if (el.innerHTML.trim() !== h.trim()) el.innerHTML = h; } });
    $$('[data-cms="valets"]').forEach((el) => {
      if (!c.valets?.length) return;
      const imgs = [...el.querySelectorAll('[data-valet-img]')].map((d) => d.innerHTML);
      el.innerHTML = valetsHTML(c.valets, imgs);
      el.querySelectorAll('[data-reveal],[data-reveal-img]').forEach((n) => n.classList.add('is-in'));
      const sel = document.querySelector('[data-reason-select]');
      if (sel) sel.innerHTML = [...c.valets.map((v) => `${v.name} valet`), 'Not sure yet'].map((o) => `<option>${o.replace(/</g, '&lt;')}</option>`).join('');
    });
    $$('[data-cms="repairs"]').forEach((el) => {
      if (!c.servicing?.repairs?.length) return;
      const imgs = [...el.querySelectorAll('[data-repair-img]')].map((d) => d.innerHTML);
      el.innerHTML = repairsHTML(c.servicing.repairs, imgs);
      el.querySelectorAll('[data-reveal],[data-reveal-img]').forEach((n) => n.classList.add('is-in'));
    });
    $$('[data-cms="reviews"]').forEach((el) => {
      if (!c.reviews?.length) return;
      el.innerHTML = reviewsHTML(c.reviews);
      watchReveals(el);
    });
  }).catch(() => {});
}
