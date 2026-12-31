const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  workers: 4,
  timeout: 60000,
  use: { baseURL: 'http://localhost:8123/lfslf-app/', serviceWorkers: 'block', actionTimeout: 5000 },
  webServer: { command: 'node tests/serveur.js', url: 'http://localhost:8123/lfslf-app/', reuseExistingServer: false },
});
