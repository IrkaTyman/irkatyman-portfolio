import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';

const fixture = fileURLToPath(new URL('./fixtures/surface.html', import.meta.url));

async function openSurface(page, layout, tool) {
  const start = Date.UTC(2026, 0, 1);
  await page.clock.install({ time: start });
  await page.addInitScript(() => {
    // Keep stray grains and strand trajectories repeatable.
    let seed = 12633;
    Math.random = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  });
  await page.route(/\/__test\/surface\?/, route => route.fulfill({ path: fixture, contentType: 'text/html' }));
  await page.goto(`/__test/surface?layout=${layout}&tool=${tool}`);
  await page.evaluate(() => document.fonts.ready);
  await page.clock.pauseAt(start + 60_000);
}

async function draw(page, x) {
  await page.mouse.move(x, 190);
  await page.mouse.down();
  for (let step = 1; step <= 25; step++) {
    await page.mouse.move(x - step * .48, 190 + step * .7);
    await page.clock.runFor(32);
  }
  await page.mouse.up();
  await page.mouse.move(10, 10);
  await page.clock.runFor(7000);
}

async function resize(page, width) {
  await page.setViewportSize({ width, height: 840 });
  await expect(page.locator('#surface')).toHaveAttribute('width', String(width));
  await page.clock.runFor(7000);
}

async function scrollSurface(page, top) {
  await page.evaluate(top => new Promise(resolve => {
    if (window.scrollY === top) {
      resolve();
      return;
    }
    window.addEventListener('scroll', () => resolve(), { once: true });
    window.scrollTo({ top, behavior: 'instant' });
  }), top);
  await page.clock.runFor(48);
}

function countVisiblePixels(page, top, bottom, left = 0, right) {
  return page.locator('#surface').evaluate((canvas, { top, bottom, left, right }) => {
    const width = (right ?? canvas.width) - left;
    const { data } = canvas.getContext('2d').getImageData(left, top, width, bottom - top);
    let visible = 0;
    for (let index = 3; index < data.length; index += 4) {
      if (data[index] > 45) visible++;
    }
    return visible;
  }, { top, bottom, left, right });
}

for (const tool of ['sand', 'string']) {
  test(`${tool} falls when a smaller heading loses contact after resize`, async ({ page }) => {
    await openSurface(page, 'heading', tool);
    await draw(page, 206);
    expect(await countVisiblePixels(page, 265, 380)).toBeGreaterThan(20);

    await resize(page, 390);

    expect(await countVisiblePixels(page, 0, 810)).toBe(0);
    expect(await countVisiblePixels(page, 810, 840)).toBeGreaterThan(20);
  });

  test(`${tool} passes the old viewport edge and lands at the document floor`, async ({ page }) => {
    await openSurface(page, 'tall', tool);
    await draw(page, 575);

    await scrollSurface(page, 330);
    expect(await countVisiblePixels(page, 0, 840)).toBe(0);

    await scrollSurface(page, 2900 - 840);
    expect(await countVisiblePixels(page, 805, 840)).toBeGreaterThan(20);
  });
}

test('a strand stays attached to the edge of a resized photo', async ({ page }) => {
  await openSurface(page, 'photo', 'string');
  await draw(page, 265);
  expect(await countVisiblePixels(page, 305, 316, 20, 360)).toBeGreaterThan(5);

  await resize(page, 390);

  expect(await countVisiblePixels(page, 255, 266, 20, 115)).toBeGreaterThan(5);
});
