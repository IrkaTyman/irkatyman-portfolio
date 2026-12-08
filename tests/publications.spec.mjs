import { expect, test } from '@playwright/test';

test('the Russian sections feature the article cover and link to the talk', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('kir-welcome-seen', '1'));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/ru');

  await expect(page.getByRole('heading', { name: 'Рассказываю', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Делюсь', exact: true })).toBeVisible();
  const featured = page.locator('.hero-art .postcard');
  await expect(featured).toHaveCount(3);
  const expected = [
    ['https://habr.com/ru/companies/yandex/articles/1019008/', 1672],
    ['https://habr.com/ru/articles/795823/', 700],
    ['https://www.youtube.com/watch?v=SER4n689vW0', 1280],
  ];
  for (const [index, [href, imageWidth]] of expected.entries()) {
    const card = featured.nth(index);
    await expect(card).toHaveAttribute('href', href);
    await expect.poll(() => card.locator('img').evaluate(img => img.naturalWidth)).toBe(imageWidth);
  }

  await page.goto('/ru/create');
  const writing = page.locator('#writing');
  const videos = page.locator('#videos');
  await expect(writing.getByRole('link', { name: /как мы потеряли 3500 ключей/i }))
    .toHaveAttribute('href', 'https://habr.com/ru/companies/yandex/articles/1019008/');
  await expect(videos.getByRole('heading', { name: '3500 ключей спустя: автоматизируем переводы' })).toBeVisible();
  await expect(videos.getByRole('link', { name: 'Смотреть на YouTube' }))
    .toHaveAttribute('href', 'https://www.youtube.com/watch?v=SER4n689vW0');
  await expect(videos.locator('img')).toHaveAttribute('src', '/assets/yandex-subbotnik.webp');
});
