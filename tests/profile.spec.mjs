import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('kir-welcome-seen', '1'));
});

test('the playful role is visible only in the Swag theme', async ({ page }) => {
  await page.goto('/ru');
  const hero = page.locator('.hero');
  const role = hero.getByText('Фронтенд-разработчица · Middle', { exact: true });
  const playful = hero.getByText('Middle AI Backend Fullstack Ultra Frontend developer', { exact: true });
  await expect(role).toBeVisible();
  await expect(playful).toBeHidden();

  await page.getByRole('button', { name: /^Тема — / }).click();
  await page.getByRole('button', { name: 'Светлая', exact: true }).click();
  await expect(role).toBeVisible();
  await expect(playful).toBeHidden();

  await page.getByRole('button', { name: 'Свэг', exact: true }).click();
  await expect(playful).toBeVisible();
  await expect(role).toBeHidden();
});

test('the Russian résumé downloads from the Russian pages', async ({ page, request }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/ru');
  const heroLink = page.locator('.hero').getByRole('link', { name: 'Скачать резюме' });
  await expect(heroLink).toBeVisible();
  const pendingDownload = page.waitForEvent('download');
  await heroLink.click();
  const download = await pendingDownload;
  expect(download.suggestedFilename()).toBe('resume-ru.pdf');
  expect(await download.failure()).toBeNull();

  const pdf = await request.get('/assets/resume-ru.pdf');
  expect(pdf.ok()).toBe(true);
  expect(pdf.headers()['content-type']).toBe('application/pdf');

  for (const section of ['about', 'contact']) {
    await page.goto(`/ru/${section}`);
    await expect(page.getByRole('link', { name: 'Скачать резюме' })).toBeVisible();
    await page.goto(`/en/${section}`);
    await expect(page.locator('a[download]')).toHaveCount(0);
  }

  await page.goto('/en');
  await expect(page.locator('.hero').getByText('Middle Frontend Developer', { exact: true })).toBeVisible();
  await expect(page.locator('a[download]')).toHaveCount(0);
});
