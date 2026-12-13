import { test, expect } from '@playwright/test';
import { STORES, exists } from './sites.js';
import { trackErrors, noOverflow, axe, fillCheckout } from './helpers.js';

async function addFirstProduct(page, base) {
  await page.goto(`${base}shop.html`);
  await page.getByTestId('product-card').first().click();
  await expect(page).toHaveURL(/product\.html/);
  await page.getByTestId('add-to-cart').click();
  await expect(page.getByTestId('cart-count').first()).not.toHaveText(/^0?$/);
}

async function checkoutWith(page, base, method) {
  await page.goto(`${base}cart.html`);
  await expect(page.getByTestId('cart-item').first()).toBeVisible();
  await page.getByTestId('checkout-btn').click();
  await expect(page).toHaveURL(/checkout\.html/);
  await fillCheckout(page);
  const ship = page.getByTestId('shipping-option').first();
  if (await ship.count()) await ship.click();
  await page.getByTestId(`pay-method-${method}`).click();
  await page.getByTestId('place-order').click();
  await expect(page).toHaveURL(/payment\.html\?order=/);
}

for (const store of STORES.filter(exists)) {
  const base = `/sites/${store.slug}/`;
  test.describe(store.name, () => {
    test('pages load clean, no overflow', async ({ page }) => {
      const errors = trackErrors(page);
      for (const p of ['', 'shop.html', 'cart.html', 'checkout.html']) {
        await page.goto(base + p); await page.waitForLoadState('networkidle');
        await noOverflow(page);
        await expect(page.locator('h1'), `${p || 'home'} has one h1`).toHaveCount(1);
      }
      expect(errors).toEqual([]);
    });

    test('accessibility: home, product, checkout', async ({ page }, info) => {
      test.skip(info.project.name !== 'desktop');
      await page.goto(base); await page.waitForTimeout(1500); await axe(page, 'home');
      await addFirstProduct(page, base); await axe(page, 'product');
      await page.goto(`${base}checkout.html`); await axe(page, 'checkout');
    });

    test('QRIS end to end: pay, track to delivered, post-order actions', async ({ page }) => {
      const errors = trackErrors(page);
      await addFirstProduct(page, base);
      await checkoutWith(page, base, 'qris');
      await expect(page.getByTestId('qr-code')).toBeVisible();
      await page.getByTestId('simulate-paid').click();
      await expect(page).toHaveURL(/order\.html\?id=/, { timeout: 10_000 });
      const status = page.getByTestId('order-status');
      await expect(status).toHaveAttribute('data-status', 'paid');
      await expect(page.getByTestId('tracking-timeline')).toBeVisible();
      for (let i = 0; i < 10; i++) {
        if ((await status.getAttribute('data-status')) === 'delivered') break;
        await page.getByTestId('advance-status').click();
      }
      await expect(status).toHaveAttribute('data-status', 'delivered');
      await expect(page.getByTestId('return-btn')).toBeVisible();
      await expect(page.getByTestId('reorder-btn')).toBeVisible();
      expect(errors).toEqual([]);
    });

    test('card: success, decline message, 3DS', async ({ page }, info) => {
      test.skip(info.project.name !== 'desktop');
      for (const [num, expectPaid] of [['4000 0000 0000 0002', false], ['4242 4242 4242 4242', true]]) {
        await addFirstProduct(page, base);
        await checkoutWith(page, base, 'card');
        await page.locator('[name=cardNumber]').fill(num);
        await page.locator('[name=cardExpiry]').fill('12/30');
        await page.locator('[name=cardCvc]').fill('123');
        const nm = page.locator('[name=cardName]'); if (await nm.count()) await nm.fill('Test Buyer');
        await page.getByTestId('pay-now').click();
        if (expectPaid) await expect(page.getByTestId('order-status')).toHaveAttribute('data-status', 'paid', { timeout: 10_000 });
        else await expect(page.getByTestId('pay-error')).toContainText(/declined/i, { timeout: 10_000 });
      }
      await addFirstProduct(page, base);
      await checkoutWith(page, base, 'card');
      await page.locator('[name=cardNumber]').fill('4000 0027 6000 3184');
      await page.locator('[name=cardExpiry]').fill('12/30');
      await page.locator('[name=cardCvc]').fill('123');
      const nm = page.locator('[name=cardName]'); if (await nm.count()) await nm.fill('Test Buyer');
      await page.getByTestId('pay-now').click();
      await page.locator('[name=otp]').fill('123456');
      await page.getByTestId('otp-submit').click();
      await expect(page.getByTestId('order-status')).toHaveAttribute('data-status', 'paid', { timeout: 10_000 });
    });

    test('virtual account shows a 16-digit number and pays', async ({ page }, info) => {
      test.skip(info.project.name !== 'desktop');
      await addFirstProduct(page, base);
      await checkoutWith(page, base, 'va_bca');
      await expect(page.getByTestId('va-number')).toHaveText(/\d{4}\s?\d{4}\s?\d{4}\s?\d{4}/);
      await page.getByTestId('simulate-paid').click();
      await expect(page.getByTestId('order-status')).toHaveAttribute('data-status', 'paid', { timeout: 10_000 });
    });

    test('global wallet (PayPal) pays', async ({ page }, info) => {
      test.skip(info.project.name !== 'desktop');
      await addFirstProduct(page, base);
      await checkoutWith(page, base, 'paypal');
      await page.getByTestId('simulate-paid').click();
      await expect(page.getByTestId('order-status')).toHaveAttribute('data-status', 'paid', { timeout: 10_000 });
    });

    test('404 page exists', async ({ page }) => {
      const r = await page.goto(`${base}404.html`);
      expect(r.status()).toBe(200);
      await expect(page.locator('a[href]').first()).toBeVisible();
    });
  });
}
