const { test, expect } = require("@playwright/test");
const fs = require("node:fs");

async function readExportedJson(page) {
  return page.evaluate(async () => JSON.parse(await window.__capturedDownloads.at(-1).text()));
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    window.__capturedDownloads = [];
    const createObjectURL = URL.createObjectURL.bind(URL);
    URL.createObjectURL = (blob) => {
      window.__capturedDownloads.push(blob);
      return createObjectURL(blob);
    };
  });
  await page.goto("editor/index.html");
  await expect(page.locator("#notice")).toContainText("このブラウザー内で処理");
  await page.getByRole("button", { name: "＋ 記事" }).click();
});

test("構成の違うデザインを複製・編集し、テンプレートJSONとv5文書に保存する", async ({ page }) => {
  const selector = page.locator("#design-template-select");
  await selector.selectOption("field-notes");
  await expect(page.locator("html")).toHaveAttribute("data-design-header", "centered");
  await expect(page.locator("html")).toHaveAttribute("data-design-columns", "2");
  await expect.poll(() => page.locator("#print-pages .paper-cards").first().evaluate((element) => getComputedStyle(element.querySelector(".paper-review")).borderLeftStyle)).toBe("none");

  await selector.selectOption("festival-poster");
  await page.getByRole("button", { name: "選択デザインを複製して編集" }).click();
  const editor = page.locator("#design-template-editor");
  await editor.locator('[data-design-field="name"]').fill("カスタム特集");
  await editor.locator('[data-design-field="header"]').selectOption("banner");
  await editor.locator('[data-design-field="articleColumns"]').selectOption("2");
  await editor.locator('[data-design-field="quote"]').selectOption("pull");
  await editor.locator('[data-design-color="accent"]').fill("#235f78");
  await expect(page.locator("html")).toHaveAttribute("data-design-header", "banner");
  await expect(page.locator("html")).toHaveAttribute("data-design-columns", "2");
  await expect.poll(() => page.evaluate(() => getComputedStyle(document.body).getPropertyValue("--accent").trim())).toBe("#235f78");
  await expect.poll(() => page.locator("#print-pages .paper-head").first().evaluate((element) => getComputedStyle(element).backgroundColor)).toBe("rgb(35, 95, 120)");

  const section = page.locator(".section-editor").last();
  const texts = Array.from({ length: 6 }, (_, index) => `段落${index + 1}。二段組のページ送りを確認します。`.repeat(18));
  for (const text of texts) {
    await section.getByRole("button", { name: "＋ 本文段落" }).click();
    await section.locator(".article-block-editor").last().locator('[data-block-field="text"]').fill(text);
  }
  const columns = page.locator("#preview-spreads .article-content[data-columns='2']").first();
  await expect(columns).toBeVisible();
  await expect.poll(() => columns.evaluate((element) => getComputedStyle(element).gridTemplateColumns.split(" ").length)).toBe(2);
  for (const text of texts) await expect(page.locator("#print-pages")).toContainText(text);
  await expect.poll(() => page.locator("#print-pages .article-sheet").count()).toBeGreaterThan(1);
  await expect(page.locator("#print-pages .article-sheet").nth(1)).toContainText("CONTINUED");

  await page.getByRole("button", { name: "テンプレートJSONを書出" }).click();
  const designPackage = await readExportedJson(page);
  expect(designPackage.schemaVersion).toBe(1);
  expect(designPackage.type).toBe("doujin-page-design");
  expect(designPackage.layout.articleColumns).toBe(2);
  expect(designPackage.components.quote).toBe("pull");

  const roundtripPackage = { ...designPackage, id: "custom-template-roundtrip" };
  await selector.selectOption("literary-editorial");
  await page.locator("#design-template-file").setInputFiles({
    name: "custom.design-template.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(roundtripPackage)),
  });
  await expect(selector).toHaveValue("custom-template-roundtrip");

  await page.getByRole("button", { name: "JSONを保存" }).click();
  const savedProject = await readExportedJson(page);
  expect(savedProject.formatVersion).toBe(5);
  expect(savedProject.document.designTemplateId).toBe("custom-template-roundtrip");
  expect(savedProject.customDesignTemplates).toHaveLength(2);
  await selector.selectOption("literary-editorial");
  await page.locator("#import-file").setInputFiles({ name: "saved-v5.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(savedProject)) });
  await expect(selector).toHaveValue("custom-template-roundtrip");
  await expect(page.locator("html")).toHaveAttribute("data-design-header", "banner");
  await page.getByRole("button", { name: "選択デザインを複製して編集" }).click();
  await expect(selector.locator("option")).toHaveCount(6);
  await expect(page.locator("html")).toHaveAttribute("data-design-header", "banner");
});

test("v1/v2/v3データをv5へ移行し、旧スタイルIDを内蔵デザインへ対応づける", async ({ page }) => {
  const selector = page.locator("#design-template-select");
  for (const filename of ["document-v2.json", "legacy-review-v1.json"]) {
    await page.locator("#import-file").setInputFiles({
      name: filename,
      mimeType: "application/json",
      buffer: fs.readFileSync(`examples/${filename}`),
    });
    await expect(selector).toHaveValue("literary-editorial");
  }
  const oldVersion = {
    formatVersion: 3,
    document: { title: "旧文書", volume: "", language: "ja", stylePreset: "monochrome", pageSettings: { startPage: 1 } },
    sections: [],
  };
  await page.locator("#import-file").setInputFiles({ name: "v3.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(oldVersion)) });
  await expect(selector).toHaveValue("field-notes");
  await expect(page.locator("html")).toHaveAttribute("data-design-columns", "2");
});
