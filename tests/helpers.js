import { expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

export function trackErrors(page) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text()}`); });
  page.on('requestfailed', (r) => { if (!r.url().includes('fonts.')) errors.push(`requestfailed: ${r.url()}`); });
  page.on('response', (r) => { if (r.status() >= 400 && r.url().startsWith('http://127.0.0.1')) errors.push(`${r.status()}: ${r.url()}`); });
  return errors;
}

export async function noOverflow(page) {
  const o = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(o, 'horizontal overflow (px)').toBeLessThanOrEqual(1);
}

export async function axe(page, label) {
  const r = await new AxeBuilder({ page }).disableRules(['region']).analyze();
  const bad = r.violations.filter((v) => ['serious', 'critical'].includes(v.impact));
  expect(bad.map((v) => `${label}: ${v.id} (${v.impact}) x${v.nodes.length}: ${v.nodes[0]?.target}`), 'serious/critical axe violations').toEqual([]);
}

// Fill every visible, required, empty field of the checkout form with test values.
export async function fillCheckout(page) {
  const values = { name: 'Test Buyer', email: 'buyer@example.test', phone: '081234567890', address: 'Jl. Contoh No. 1', city: 'Jakarta', postal: '12190', country: 'Indonesia', company: 'Test Co' };
  for (const [k, v] of Object.entries(values)) {
    const el = page.locator(`form [name="${k}"]`).first();
    if (!(await el.count()) || !(await el.isVisible())) continue;
    const tag = await el.evaluate((e) => e.tagName);
    if (tag === 'SELECT') { const opts = await el.locator('option').allTextContents(); const pick = opts.find((o) => /indonesia/i.test(o)) || opts[1]; await el.selectOption({ label: pick }); }
    else await el.fill(v);
  }
  // any other required, empty inputs
  for (const el of await page.locator('form input[required]:visible, form textarea[required]:visible').all()) {
    const type = await el.getAttribute('type');
    if (['radio', 'checkbox'].includes(type)) continue;
    if (!(await el.inputValue())) await el.fill(type === 'email' ? 'buyer@example.test' : type === 'number' ? '1' : 'Test');
  }
  for (const el of await page.locator('form input[type=checkbox][required]:visible').all()) await el.check();
}
