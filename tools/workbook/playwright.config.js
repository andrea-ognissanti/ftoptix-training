const { defineConfig } = require('@playwright/test');
module.exports = defineConfig({
  testDir: './tests/browser',
  workers: 1,
  timeout: 120000,
  use: { browserName: 'chromium', viewport: { width: 1440, height: 1000 }, screenshot: 'only-on-failure' },
  webServer: {
    command: 'node tests/serve_course.js',
    url: 'http://127.0.0.1:18374/training/index.html',
    reuseExistingServer: false,
    timeout: 15000,
  },
});
