const { test, expect } = require("@playwright/test");
const fs = require("node:fs");

test.beforeEach(async ({ page }) => {
  await page.goto("editor/index.html");
  await expect(page.locator("#notice")).toContainText("このブラウザー内で処理");
  await page.getByRole("button", { name: "＋ 記事" }).click();
});

test("記事ブロックの編集、並べ替え、削除を反映する", async ({ page }) => {
  const section = page.locator(".section-editor").last();
  await section.getByRole("button", { name: "＋ 本文段落" }).click();
  await section.getByRole("button", { name: "＋ 見出し" }).click();

  const blocks = section.locator(".article-block-editor");
  await blocks.nth(0).locator('[data-block-field="text"]').fill("最初の本文");
  await blocks.nth(1).locator('[data-block-field="text"]').fill("記事の見出し");
  await blocks.nth(1).getByRole("button", { name: "↑" }).click();

  await expect(blocks.first().locator('[data-block-field="text"]')).toHaveValue("記事の見出し");
  await expect(page.locator("#preview-spreads")).toContainText("最初の本文");
  await expect(page.locator("#preview-spreads")).toContainText("記事の見出し");
  await blocks.last().getByRole("button", { name: "削除" }).click();
  await expect(section.locator(".article-block-editor")).toHaveCount(1);
});

test("画像未設定は印刷を止め、画像を選ぶと解除する", async ({ page }) => {
  await page.evaluate(() => { window.__printCalled = false; window.print = () => { window.__printCalled = true; }; });
  const section = page.locator(".section-editor").last();
  await section.getByRole("button", { name: "＋ 画像" }).click();
  await expect(section.locator("[data-section-overflow]")).toContainText("画像未設定");
  await page.getByRole("button", { name: "印刷 / PDF" }).click();
  await expect.poll(() => page.evaluate(() => window.__printCalled)).toBe(false);

  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/pVQAAAAASUVORK5CYII=", "base64");
  await section.locator("[data-article-image]").setInputFiles({ name: "pixel.png", mimeType: "image/png", buffer: png });
  await expect(section.locator("[data-section-overflow]")).toContainText("ページへ組版");
  await section.getByRole("button", { name: "＋ キャプション" }).click();
  await section.locator(".article-block-editor").last().locator('[data-block-field="text"]').fill("画像のキャプション");
  await section.getByRole("button", { name: "＋ Q&A" }).click();
  const printPages = page.locator("#print-pages");
  const imageGroup = printPages.locator(".article-flow-group.contains-image");
  const qaGroup = printPages.locator(".article-flow-group:has(.article-block-qa)");
  await expect(imageGroup.locator(".article-block-image")).toHaveCount(1);
  await expect(imageGroup.locator(".article-block-caption")).toHaveCount(1);
  await expect(qaGroup.locator(".qa-question")).toHaveCount(1);
  await expect(qaGroup.locator(".qa-answer")).toHaveCount(1);
  await page.getByRole("button", { name: "印刷 / PDF" }).click();
  await expect.poll(() => page.evaluate(() => window.__printCalled)).toBe(true);
});

test("長文は複数ページへ続き、収まらない単一ブロックは警告して印刷を止める", async ({ page }) => {
  await page.evaluate(() => { window.__printCalled = false; window.print = () => { window.__printCalled = true; }; });
  const section = page.locator(".section-editor").last();
  const paragraphTexts = Array.from({ length: 4 }, (_, index) => `段落${index + 1}を流し込みます。`.repeat(45));
  let paragraph;
  for (let index = 0; index < 4; index += 1) {
    await section.getByRole("button", { name: "＋ 本文段落" }).click();
    paragraph = section.locator(".article-block-editor").last().locator('[data-block-field="text"]');
    await paragraph.fill(paragraphTexts[index]);
  }
  await expect(page.locator("#page-count")).toContainText("ページ");
  await expect.poll(() => page.locator("#print-pages .article-sheet").count()).toBeGreaterThanOrEqual(2);
  await expect(page.locator("#print-pages .article-head").nth(1)).toContainText("CONTINUED");
  for (const text of paragraphTexts) await expect(page.locator("#print-pages")).toContainText(text);
  const previewPageLabels = await page.locator("#preview-spreads .sheet").evaluateAll((sheets) => sheets.map((sheet) => sheet.getAttribute("aria-label")));
  const printPageLabels = await page.locator("#print-pages .sheet").evaluateAll((sheets) => sheets.map((sheet) => sheet.getAttribute("aria-label")));
  const pageNumber = (label) => Number(label.match(/(\d+)ページ$/)?.[1]);
  expect(previewPageLabels.map(pageNumber).sort((left, right) => left - right)).toEqual(printPageLabels.map(pageNumber));
  expect(printPageLabels.map(pageNumber)).toEqual(Array.from(
    { length: printPageLabels.length },
    (_, index) => pageNumber(printPageLabels[0]) + index,
  ));

  await section.getByRole("button", { name: "＋ 本文段落" }).click();
  paragraph = section.locator(".article-block-editor").last().locator('[data-block-field="text"]');
  const overflowText = "超過を検知します。".repeat(250);
  await paragraph.fill(overflowText);
  await expect(paragraph.locator("xpath=../../..").locator(".block-overflow-warning")).toBeVisible();
  await expect(page.locator("#print-pages .overflow-sheet")).toContainText(overflowText);
  await page.getByRole("button", { name: "印刷 / PDF" }).click();
  await expect.poll(() => page.evaluate(() => window.__printCalled)).toBe(false);
});

test("コラム、インタビュー、特集のテンプレート表示を切り替える", async ({ page }) => {
  const section = page.locator(".section-editor").last();
  const template = section.locator('[data-section-field="template"]');
  for (const [value, className] of [["column", "template-column"], ["interview", "template-interview"], ["feature", "template-feature"]]) {
    await template.selectOption(value);
    await expect(page.locator(`#preview-spreads .${className}`).first()).toBeVisible();
  }
});

test("改ページ指定したブロックを次ページ先頭へ送る", async ({ page }) => {
  const section = page.locator(".section-editor").last();
  await section.getByRole("button", { name: "＋ 本文段落" }).click();
  await section.locator(".article-block-editor").last().locator('[data-block-field="text"]').fill("1ページ目の本文");
  await section.getByRole("button", { name: "＋ 本文段落" }).click();
  const secondBlock = section.locator(".article-block-editor").last();
  await secondBlock.locator('[data-block-field="text"]').fill("改ページ後の本文");
  await secondBlock.getByLabel("このブロックの前で改ページ").check();

  await expect(page.locator("#print-pages .article-sheet")).toHaveCount(2);
  await expect(page.locator("#print-pages .article-sheet").nth(0)).toContainText("1ページ目の本文");
  await expect(page.locator("#print-pages .article-sheet").nth(0)).not.toContainText("改ページ後の本文");
  await expect(page.locator("#print-pages .article-sheet").nth(1)).toContainText("改ページ後の本文");
});
