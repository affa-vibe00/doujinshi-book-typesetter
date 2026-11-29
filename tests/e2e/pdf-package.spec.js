const { test, expect } = require("@playwright/test");
const { execFileSync } = require("node:child_process");
const fs = require("node:fs/promises");
const path = require("node:path");

test("PDF用パッケージを書き出して独立PDF CLIで検査できる", async ({ page }) => {
  await page.goto("editor/index.html");
  await expect(page.locator("#notice")).toContainText("このブラウザー内で処理");

  const downloadPromise = page.waitForEvent("download", { timeout: 5000 }).catch(() => null);
  await page.locator("#export-package-button").click();
  const download = await downloadPromise;
  if (!download) throw new Error(`ダウンロードされませんでした。画面通知: ${await page.locator("#notice").innerText()}`);
  expect(download.suggestedFilename()).toBe("publication.tqpub.json");
  await expect(page.locator("#notice")).toContainText("PDF用パッケージ(.tqpub.json)を保存しました");

  const packagePath = await download.path();
  const publicationPackage = JSON.parse(await fs.readFile(packagePath, "utf8"));
  expect(publicationPackage.document.document.pageSettings.binding).toBe("left");
  expect(publicationPackage.renderContract.requiredFeatures).toContain("left-binding");

  const cliPath = path.resolve(__dirname, "../../pdf-generator/cli.js");
  const output = execFileSync(process.execPath, [cliPath, "validate", packagePath], { encoding: "utf8" });
  expect(JSON.parse(output).event).toBe("validated");
});