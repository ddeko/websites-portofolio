// Quote request: inline validation on submit, then live per field; demo receipt on success.
import { gsap } from 'gsap';
import { motion } from './main.js';

const MSG = {
  valueMissing: { name: 'Tell us who to reply to.', company: 'Add the company, or your own name if you ship privately.', email: 'We need an email to send the quote to.', service: 'Pick a service, or choose Not sure yet.', from: 'Pick the port it leaves from.', to: 'Pick the port it goes to.', message: 'Describe the cargo in a line or two.', consent: 'Tick this so we can reply to you.' },
  typeMismatch: 'That email address is missing something, like the @ or the domain.',
};

export function quoteForm() {
  const form = document.querySelector('[data-quote-form]');
  const ok = document.querySelector('[data-testid="form-success"]');
  if (!form || !ok) return;
  const fields = [...form.querySelectorAll('[required]')];
  let tried = false;

  function check(el) {
    const wrap = el.closest('.field');
    const out = wrap.querySelector('.field__error');
    let msg = '';
    if (el.type === 'email' && el.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value)) msg = MSG.typeMismatch;
    if (el.type === 'checkbox' ? !el.checked : !el.value.trim()) msg = MSG.valueMissing[el.name] || 'This field is needed.';
    wrap.classList.toggle('is-invalid', !!msg);
    if (msg) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
    out.textContent = msg;
    return !msg;
  }
  fields.forEach((el) => {
    const ev = el.tagName === 'SELECT' || el.type === 'checkbox' ? 'change' : 'input';
    el.addEventListener(ev, () => tried && check(el));
    el.addEventListener('blur', () => tried && check(el));
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    tried = true;
    const bad = fields.filter((el) => !check(el));
    if (bad.length) { bad[0].focus(); return; }
    const data = new FormData(form);
    const ref = `QTE-${String(Date.now()).slice(-5)}`;
    ok.querySelector('[data-rc="ref"]').textContent = ref;
    ok.querySelector('[data-rc="service"]').textContent = data.get('service');
    ok.querySelector('[data-rc="route"]').textContent = `${String(data.get('from')).slice(0, 3)} to ${String(data.get('to')).slice(0, 3)}`;
    form.hidden = true;
    ok.hidden = false;
    ok.focus();
    if (!motion.reduce) gsap.from(ok, { y: 60, opacity: 0, duration: 0.9, ease: 'expo.out', clearProps: 'transform,opacity' });
    if (!motion.reduce) gsap.from(ok.querySelector('.stamp'), { scale: 2.2, opacity: 0, duration: 0.5, delay: 0.35, ease: 'power4.in' });
  });
}
