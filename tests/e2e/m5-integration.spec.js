const { test, expect } = require("@playwright/test");

test.beforeEach(async ({ page }) => {
  await page.goto("editor/index.html");
  await expect(page.locator("#notice")).toContainText("このブラウザー内で処理");
});

async function pdfPageCount(page) {
  const pdf = await page.pdf({ preferCSSPageSize: true });
  return (pdf.toString("latin1").match(/\/Type\s*\/Page\b/g) ?? []).length;
}

test("右綴じ見開きは右から始まり、単ページPDFは文書順で出力する", async ({ page }) => {
  await page.locator('[data-page-setting="startPage"]').fill("1");
  await page.locator('[data-page-setting="binding"]').selectOption("right");

  const spreadPages = await page.locator("#preview-spreads .spread-pair").first().locator(".sheet").evaluateAll((sheets) =>
    sheets.map((sheet) => sheet.getAttribute("aria-label")),
  );
  expect(spreadPages).toEqual(["おすすめ楽曲紹介 2ページ", "おすすめ楽曲紹介 1ページ"]);
  const printPages = await page.locator("#print-pages .sheet").evaluateAll((sheets) =>
    sheets.map((sheet) => sheet.getAttribute("aria-label")),
  );
  expect(printPages).toEqual(["おすすめ楽曲紹介 1ページ", "おすすめ楽曲紹介 2ページ"]);
  expect(await pdfPageCount(page)).toBe(2);
});

test("見開きの対象外枠はプレビューだけに表示し、PDFに空白ページを足さない", async ({ page }) => {
  await page.locator('[data-page-setting="startPage"]').fill("1");
  await page.locator('[data-page-setting="binding"]').selectOption("right");
  await page.locator(".section-editor").first().locator(".review-editor").first().getByRole("button", { name: "削除" }).click();
  await expect(page.locator("#preview-spreads .spread-blank")).toHaveCount(1);
  await expect(page.locator("#print-pages .sheet")).toHaveCount(1);
  await expect(page.locator("#print-pages .spread-blank")).toHaveCount(0);
  expect(await pdfPageCount(page)).toBe(1);
});

test("最終レビュー頁の空き枠は詰めず、枠線なしのまま残す", async ({ page }) => {
  const reviewSection = page.locator(".section-editor").first();
  await reviewSection.locator('[data-section-field="reviewRows"]').selectOption("2");
  await reviewSection.locator('[data-section-field="reviewColumns"]').selectOption("2");
  await reviewSection.getByRole("button", { name: "＋ 作品" }).click();
  const lastPage = page.locator('#print-pages .sheet[aria-label="おすすめ楽曲紹介 13ページ"]');
  await expect(lastPage).toHaveCount(1);
  await expect(lastPage.locator(".paper-grid-slot")).toHaveCount(4);
  await expect(lastPage.locator(".paper-review")).toHaveCount(1);
  const emptySlots = lastPage.locator(".paper-review-slot").filter({ hasNot: page.locator(".paper-review, .paper-grid-heading") });
  await expect(emptySlots).toHaveCount(3);
  expect(await emptySlots.evaluateAll((slots) => slots.every((slot) => getComputedStyle(slot).borderStyle === "none"))).toBe(true);
  expect(await pdfPageCount(page)).toBe(2);
});
