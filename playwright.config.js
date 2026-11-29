const { defineConfig, devices } = require("@playwright/test");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const browserChannel = process.env.E2E_BROWSER_CHANNEL;
const baseURL = pathToFileURL(`${__dirname}${path.sep}`).href;

module.exports = defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  reporter: "list",
  use: {
    baseURL,
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"], ...(browserChannel ? { channel: browserChannel } : {}) } }],
});
