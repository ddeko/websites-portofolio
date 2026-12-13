import { boot, $, $$, esc, openDrawer } from '../ui.js';
import { store, fmt } from '../store.js';
import { param } from '/shared/commerce.js';

const Q = [
  { key: 'skin', q: 'By mid afternoon, my skin feels', a: [['oily', 'Shiny all over'], ['combination', 'Shiny in the T-zone, fine elsewhere'], ['dry', 'Tight or flaky'], ['sensitive', 'Red, warm or itchy']] },
  { key: 'concern', q: 'The first thing I would change', a: [['dull', 'Dullness and dark marks'], ['breakouts', 'Breakouts and clogged pores'], ['redness', 'Redness after heat or sun'], ['texture', 'Rough, uneven texture']] },
  { key: 'sun', q: 'On a weekday I am outdoors for', a: [['low', 'Under 30 minutes'], ['mid', 'One to two hours'], ['high', 'Most of the day']] },
  { key: 'steps', q: 'Steps I will honestly do', a: [['few', 'Four in the morning, that is it'], ['full', 'Morning and night, I enjoy it']] },
];

const ans = {};
if (param('skin')) ans.skin = param('skin');
let step = ans.skin ? 1 : 0;

function routine() {
  const oily = ['oily', 'combination'].includes(ans.skin);
  const sens = ans.skin === 'sensitive';
  const out = [];
  out.push(['Cleanse', oily ? 'pandan-gel-cleanser' : 'rice-milk-cleanser']);
  out.push(['Tone', oily && ['dull', 'texture'].includes(ans.concern) ? 'kunyit-essence' : 'dew-toner']);
  const treat = { dull: 'kasturi-c-serum', breakouts: sens ? 'pegagan-serum' : 'asam-night-serum', redness: 'pegagan-serum', texture: sens ? 'pegagan-serum' : 'asam-night-serum' }[ans.concern] || 'pegagan-serum';
  const morningTreat = treat === 'asam-night-serum' ? 'pegagan-serum' : treat;
  out.push(['Treat', morningTreat]);
  out.push(['Protect', 'hujan-sunscreen']);
  if (ans.steps === 'full') out.push(['At night', treat !== morningTreat ? treat : treat === 'pegagan-serum' ? 'kemiri-body-oil' : 'pegagan-serum']);
  return out.map(([label, id]) => ({ label, p: store.getProduct(id) }));
}

function why() {
  const s = { oily: 'oily skin', combination: 'combination skin', dry: 'dry skin', sensitive: 'sensitive skin' }[ans.skin];
  const c = { dull: 'brighter, more even tone', breakouts: 'fewer clogged pores', redness: 'calmer skin', texture: 'smoother texture' }[ans.concern];
  const sun = { low: 'Two finger lengths of sunscreen each morning is enough.', mid: 'Reapply sunscreen at lunch.', high: 'Reapply sunscreen every two hours outside.' }[ans.sun];
  return `Built for ${s} chasing ${c}. ${sun}`;
}

function renderQuestion() {
  const card = $('#quiz-card');
  const q = Q[step];
  card.innerHTML = `<div class="progress" aria-hidden="true">${Q.map((_, i) => `<i class="${i <= step ? 'on' : ''}"></i>`).join('')}</div>
    <p class="kicker">Question ${step + 1} of ${Q.length}</p>
    <form id="qform"><fieldset><legend>${esc(q.q)}</legend><div class="opts">
      ${q.a.map(([v, l]) => `<label class="opt"><input type="radio" name="${q.key}" value="${v}"${ans[q.key] === v ? ' checked' : ''}><span class="opt__t">${esc(l)}</span></label>`).join('')}
    </div></fieldset>
    <div class="quiz__nav">${step ? '<button type="button" class="btn btn--glass" id="back"><span>Back</span></button>' : '<span></span>'}
      <button type="submit" class="btn" id="next"${ans[q.key] ? '' : ' disabled'}><span>${step === Q.length - 1 ? 'See my routine' : 'Next'}</span><span class="arrow" aria-hidden="true">→</span></button></div></form>`;
  const f = $('#qform');
  f.addEventListener('change', (e) => { ans[q.key] = e.target.value; $('#next').disabled = false; });
  f.addEventListener('submit', (e) => { e.preventDefault(); if (!ans[q.key]) return; step = Math.min(step + 1, Q.length); go(); });
  $('#back')?.addEventListener('click', () => { step--; go(); });
}

function renderResult() {
  const res = $('#quiz-result');
  const done = step >= Q.length;
  if (!done) {
    res.innerHTML = `<h2 id="res-title" class="h-m">Your routine appears here</h2><p class="muted about">No sign-up and no email: answers stay on this page. We match a cleanser, toner, serum and sunscreen to your answers, with doses you can check on each product page. ${Object.keys(ans).length} of ${Q.length} answered.</p>`;
    return;
  }
  const r = routine();
  const total = r.reduce((s, x) => s + x.p.price, 0);
  const subTotal = r.reduce((s, x) => s + (store.getProduct(`${x.p.id}--sub`)?.price ?? x.p.price), 0);
  res.innerHTML = `<h2 id="res-title" class="h-l">Your routine</h2><p class="muted about">${esc(why())}</p>
    <ol class="routine">${r.map((x, i) => `<li><span>${i + 1}</span><img src="${x.p.image}" alt="" width="64" height="80"><span><span class="small muted">${x.label}</span><br><a href="product.html?id=${x.p.id}">${esc(x.p.name)}</a></span><span class="small">${fmt(x.p.price)}</span></li>`).join('')}</ol>
    <label class="check"><input type="checkbox" id="as-sub"> Subscribe to the routine and save 10% (${fmt(subTotal)} every 6 weeks instead of ${fmt(total)})</label>
    <div class="hero__ctas"><button type="button" class="btn" id="add-all"><span>Add all ${r.length} to bag</span><span class="arrow" aria-hidden="true">→</span></button><button type="button" class="btn btn--glass" id="restart"><span>Start over</span></button></div>`;
  $('#add-all').addEventListener('click', () => {
    const sub = $('#as-sub').checked;
    r.forEach((x) => {
      const s = store.getProduct(`${x.p.id}--sub`);
      if (sub && s) store.cart.add(s.id, { qty: 1, options: { plan: 'Every 6 weeks' } });
      else store.cart.add(x.p.id, { qty: 1 });
    });
    openDrawer();
  });
  $('#restart').addEventListener('click', () => { Object.keys(ans).forEach((k) => delete ans[k]); step = 0; go(); });
}

function go() {
  if (step < Q.length) renderQuestion();
  else $('#quiz-card').innerHTML = `<div class="progress" aria-hidden="true">${Q.map(() => '<i class="on"></i>').join('')}</div><p class="kicker">All four answered</p><p class="h-m about">Your answers</p><ul class="stack about">${Q.map((q) => `<li><span class="small muted">${esc(q.q)}</span><br><b>${esc(q.a.find(([v]) => v === ans[q.key])[1])}</b></li>`).join('')}</ul>`;
  renderResult();
  const target = step < Q.length ? $('#quiz-card legend') : $('#res-title');
  if (document.activeElement !== document.body) { target?.setAttribute('tabindex', '-1'); target?.focus(); }
}
go();
store.on(() => { if (step >= Q.length) renderResult(); });
boot({ current: 'quiz', fog: 0.86 });
