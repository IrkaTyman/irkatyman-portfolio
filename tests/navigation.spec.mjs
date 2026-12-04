import { expect, test } from '@playwright/test';

test('Back and Forward restore each page’s scroll position', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('kir-welcome-seen', '1'));
  await page.goto('/ru');

  const scrollY = () => page.evaluate(() => window.scrollY);
  const scroll = top => page.evaluate(top => window.scrollTo({ top, behavior: 'instant' }), top);
  const about = page.locator('.site-nav a[href="/ru/about"]');
  await expect(about).toBeVisible();
  await scroll(900);
  await expect.poll(scrollY).toBe(900);

  await about.click();
  await expect(page).toHaveURL(/\/ru\/about$/);
  await expect.poll(scrollY).toBe(0);
  await scroll(320);
  await expect.poll(scrollY).toBe(320);

  await page.goBack();
  await expect(page).toHaveURL(/\/ru$/);
  await expect.poll(scrollY).toBe(900);

  await page.goForward();
  await expect(page).toHaveURL(/\/ru\/about$/);
  await expect.poll(scrollY).toBe(320);
});
