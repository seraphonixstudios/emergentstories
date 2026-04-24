module.exports = {
  testDir: './tests',
  timeout: 30000,
  fullyParallel: true,
  webServer: {
    command: 'npm run dev',
    port: 3000,
    reuseExistingServer: true
  },
  use: {
    baseURL: 'http://localhost:3000',
    headless: true
  },
  projects: [
    { name: 'Chromium', use: { browserName: 'chromium' } },
    { name: 'Firefox', use: { browserName: 'firefox' } },
    { name: 'WebKit', use: { browserName: 'webkit' } }
  ]
};
