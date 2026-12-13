import { test, expect } from '@playwright/test';
import { PROFILES, exists } from './sites.js';
import { trackErrors, noOverflow, axe } from './helpers.js';

for (const site of PROFILES.filter(exists)) {
  const base = `/sites/${site.slug}/`;
  test.describe(site.name, () => {
    test('every internal page loads clean', async ({ page }, info) => {
      const errors = trackErrors(page);
      await page.goto(base); await page.waitForLoadState('networkidle');
      const hrefs = await page.$$eval('a[href]', (as) => [...new Set(as.map((a) => a.href).filter((h) => h.startsWith(location.origin + location.pathname.replace(/[^/]*$/, '')) && !h.includes('#')))]);
      expect(hrefs.length, 'site has inner pages').toBeGreaterThanOrEqual(2);
      for (const h of hrefs) {
        const r = await page.goto(h); expect(r.status(), h).toBe(200);
        await page.waitForLoadState('networkidle');
        await noOverflow(page);
        await expect(page.locator('h1'), `${h} has one h1`).toHaveCount(1);
        if (info.project.name === 'desktop') await axe(page, h);
      }
      expect(errors).toEqual([]);
    });

    test('contact form validates and confirms', async ({ page }) => {
      await page.goto(`${base}contact.html`);
      const form = page.getByTestId('contact-form');
      await form.locator('[type=submit]').click();
      await expect(page.getByTestId('form-success')).toBeHidden();
      for (const el of await form.locator('input[required]:visible, textarea[required]:visible').all()) {
        const t = await el.getAttribute('type');
        if (t === 'checkbox') await el.check(); else await el.fill(t === 'email' ? 'hello@example.test' : 'Test message for the studio');
      }
      for (const el of await form.locator('select[required]:visible').all()) await el.selectOption({ index: 1 });
      await form.locator('[type=submit]').click();
      await expect(page.getByTestId('form-success')).toBeVisible();
    });

    test('mobile menu or nav reachable', async ({ page }) => {
      await page.goto(base);
      await expect(page.locator('nav').first()).toBeAttached();
      const skip = page.locator('a[href^="#"]').first();
      await expect(skip).toBeAttached();
    });
  });
}
