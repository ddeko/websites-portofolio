// Project index: a louvred preview follows the pointer (fine pointers only); touch gets the
// inline thumbnails from CSS. Work page: type filters.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export function startIndex({ reduced, touch }) {
  const lists = document.querySelectorAll('[data-index]');
  if (!lists.length) return;

  // ----- filters
  const filters = document.querySelectorAll('[data-filter]');
  const count = document.querySelector('[data-count]');
  filters.forEach((b) => b.addEventListener('click', () => {
    const f = b.dataset.filter;
    filters.forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
    const rows = [...document.querySelectorAll('[data-index] li')];
    let n = 0;
    rows.forEach((li) => { const show = f === 'all' || li.dataset.type === f; li.hidden = !show; if (show) n++; });
    if (count) count.textContent = `Showing ${n} project${n === 1 ? '' : 's'}${f === 'all' ? '' : `: ${f.toLowerCase()}`}`;
    const shown = rows.filter((r) => !r.hidden);
    if (!reduced) gsap.fromTo(shown, { clipPath: 'inset(0 0 100% 0)', y: 20 }, { clipPath: 'inset(0 0 0% 0)', y: 0, duration: 0.8, ease: 'expo.out', stagger: 0.05, overwrite: true });
    ScrollTrigger.refresh();
  }));

  // ----- floating preview
  const box = document.querySelector('.preview');
  if (!box || touch || matchMedia('(max-width: 760px)').matches) return;
  const im = box.querySelector('img');
  const cap = box.querySelector('figcaption');
  // warm the cache so the first hover is not empty
  document.querySelectorAll('[data-index] a[data-preview]').forEach((a) => { const i = new Image(); i.src = a.dataset.preview; });

  // The preview lives in the empty slot column (6 to 7) of the hovered row: it slides along that
  // column with the pointer and never covers the title or the metadata.
  const x = gsap.quickTo(box, 'x', { duration: reduced ? 0 : 0.6, ease: 'power3.out' });
  const y = gsap.quickTo(box, 'y', { duration: reduced ? 0 : 0.6, ease: 'power3.out' });
  let px = -999, py = -999, on = false, slot = null;
  gsap.set(box, { xPercent: -50, yPercent: -50, autoAlpha: 0, '--o': 0 });

  const place = (snap) => {
    if (!slot) return;
    const r = slot.getBoundingClientRect();
    box.style.setProperty('--pw', `${Math.round(r.width)}px`);
    const h = r.width * 1.25;
    const cy = py > 0 && !snap ? py : r.top + r.height / 2;
    const ty = Math.max(h / 2 + 8, Math.min(innerHeight - h / 2 - 8, cy));
    if (snap) gsap.set(box, { x: r.left + r.width / 2, y: ty }); else { x(r.left + r.width / 2); y(ty); }
  };
  const show = (a, fromFocus) => {
    if (im.getAttribute('src') !== a.dataset.preview) im.src = a.dataset.preview;
    cap.textContent = a.dataset.caption || '';
    slot = a.querySelector('.index__slot');
    place(!on || fromFocus);
    on = true;
    gsap.to(box, { autoAlpha: 1, '--o': 1, duration: reduced ? 0 : 0.55, ease: 'expo.out', overwrite: 'auto' });
  };
  const hide = () => {
    if (!on) return;
    on = false; slot = null;
    gsap.to(box, { '--o': 0, autoAlpha: 0, duration: reduced ? 0 : 0.35, ease: 'expo.out', overwrite: 'auto' });
  };
  lists.forEach((list) => {
    list.querySelectorAll('a[data-preview]').forEach((a) => {
      a.addEventListener('pointerenter', () => show(a));
      a.addEventListener('focus', () => show(a, true));
      a.addEventListener('blur', hide);
    });
    list.addEventListener('pointerleave', hide);
  });
  addEventListener('pointermove', (e) => {
    px = e.clientX; py = e.clientY;
    if (!on) return;
    if (!e.target.closest?.('[data-index] a')) hide(); else place(false);
  }, { passive: true });
  // the page can scroll out from under a still pointer
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: () => {
    if (!on) return;
    const el = document.elementFromPoint(px, py);
    if (!el || !el.closest('[data-index] a')) hide(); else place(false);
  } });
}
