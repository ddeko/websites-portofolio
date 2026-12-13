// Inquiry form: inline validation on blur and submit, success state. Demo only: nothing is sent.
export function startForm() {
  const form = document.querySelector('[data-testid="contact-form"]');
  if (!form) return;
  const success = document.querySelector('[data-testid="form-success"]');
  const messages = {
    name: 'Please tell us your name.',
    email: 'We need an email address to reply to, like name@example.com.',
    type: 'Choose the kind of building, or "Something else".',
    site: 'A village or town is enough.',
    message: 'A few lines about the project, please.',
    consent: 'Tick this so we may keep your details to reply.',
  };
  const fields = [...form.querySelectorAll('[required]')];

  function check(el) {
    const ok = el.type === 'checkbox' ? el.checked : el.type === 'email' ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim()) : el.value.trim() !== '';
    const err = document.getElementById(el.getAttribute('aria-describedby'));
    el.setAttribute('aria-invalid', String(!ok));
    if (err) err.textContent = ok ? '' : messages[el.name] || 'Required.';
    return ok;
  }
  fields.forEach((el) => {
    el.addEventListener('blur', () => { if (el.value || el.type === 'checkbox' || el.hasAttribute('aria-invalid')) check(el); });
    el.addEventListener(el.tagName === 'SELECT' || el.type === 'checkbox' ? 'change' : 'input', () => { if (el.getAttribute('aria-invalid') === 'true') check(el); });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const bad = fields.filter((el) => !check(el));
    if (bad.length) { bad[0].focus(); return; }
    const name = form.elements.name.value.trim().split(/\s+/)[0];
    success.querySelector('[data-who]').textContent = name ? `, ${name}` : '';
    form.hidden = true;
    success.hidden = false;
    success.focus();
  });
}
