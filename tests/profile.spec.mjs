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

for (const { locale, label, role } of [
  { locale: 'ru', label: 'Скачать резюме', role: 'Фронтенд-разработчица · Middle' },
  { locale: 'en', label: 'Download résumé', role: 'Middle Frontend Developer' },
]) {
  test(`the ${locale} pages link to the matching résumé`, async ({ page, request }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/${locale}`);
    const hero = page.locator('.hero');
    await expect(hero.getByText(role, { exact: true })).toBeVisible();
    const heroLink = hero.getByRole('link', { name: label });
    const filename = `resume-${locale}.pdf`;
    const path = `/assets/${filename}`;
    await expect(heroLink).toBeVisible();
    await expect(heroLink).toHaveAttribute('href', path);
    const pendingDownload = page.waitForEvent('download');
    await heroLink.click();
    const download = await pendingDownload;
    expect(download.suggestedFilename()).toBe(filename);
    expect(await download.failure()).toBeNull();

    const pdf = await request.get(path);
    expect(pdf.ok()).toBe(true);
    expect(pdf.headers()['content-type']).toBe('application/pdf');

    for (const section of ['about', 'contact']) {
      await page.goto(`/${locale}/${section}`);
      const link = page.getByRole('link', { name: label });
      await expect(link).toBeVisible();
      await expect(link).toHaveAttribute('href', path);
    }
  });
}
