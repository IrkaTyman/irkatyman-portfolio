import { defineConfig } from '@playwright/test';

const port = '4183';
const baseURL = `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: './tests',
  use: {
    baseURL,
    browserName: 'chromium',
    viewport: { width: 1200, height: 840 },
    deviceScaleFactor: 1,
    reducedMotion: 'no-preference',
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'node server.mjs',
    env: { PORT: port },
    url: `${baseURL}/ru`,
  },
});
