const { test, expect } = require("@playwright/test");

async function readSpreadLabels(page) {
  const spreads = page.locator("#preview-spreads .spread-pair");
  const labels = [];
  for (let spreadIndex = 0; spreadIndex < await spreads.count(); spreadIndex += 1) {
    labels.push(await spreads.nth(spreadIndex).locator(".sheet-shell .sheet").evaluateAll((sheets) =>
      sheets.map((sheet) => sheet.getAttribute("aria-label")),
    ));
  }
  return labels;
}

test("レビューを追加すると各見開きが左ページから右ページへ埋まる", async ({ page }) => {
  await page.goto("editor/index.html");
  await expect(page.locator("#notice")).toContainText("このブラウザー内で処理");
  await page.locator('[data-page-setting="startPage"]').fill("1");
  const reviewSection = page.locator(".section-editor").first();
  const addReview = reviewSection.getByRole("button", { name: "＋ 作品" });
  for (let index = 0; index < 8; index += 1) await addReview.click();

  await expect(page.locator("#page-count")).toContainText("4ページ");
  await expect(page.locator(".preview-hint")).toContainText("左ページから右ページ");
  const spreads = page.locator("#preview-spreads .spread-pair");
  await expect(spreads).toHaveCount(2);
  const pageLabels = (start) => [
    [`おすすめ楽曲紹介 ${start}ページ`, `おすすめ楽曲紹介 ${start + 1}ページ`],
    [`おすすめ楽曲紹介 ${start + 2}ページ`, `おすすめ楽曲紹介 ${start + 3}ページ`],
  ];
  expect(await readSpreadLabels(page)).toEqual(pageLabels(1));

  await page.locator('[data-page-setting="startPage"]').fill("12");
  await expect(page.locator("#page-count")).toContainText("4ページ");
  expect(await readSpreadLabels(page)).toEqual(pageLabels(12));
  const firstReviewPage = page.locator('#preview-spreads .sheet[aria-label="おすすめ楽曲紹介 12ページ"]');
  const continuedReviewPage = page.locator('#preview-spreads .sheet[aria-label="おすすめ楽曲紹介 13ページ"]');
  await expect(firstReviewPage.locator(".paper-grid-heading")).toContainText("おすすめ楽曲紹介");
  await expect(firstReviewPage.locator(".paper-review")).toHaveCount(2);
  await expect(continuedReviewPage.locator(".paper-review")).toHaveCount(3);
  await expect(continuedReviewPage.locator(".paper-grid-heading")).toHaveCount(0);
  const firstCards = await firstReviewPage.locator(".paper-cards").boundingBox();
  const continuedCards = await continuedReviewPage.locator(".paper-cards").boundingBox();
  expect(Math.abs(firstCards.y - continuedCards.y)).toBeLessThan(1);
  const printPageLabels = await page.locator("#print-pages .sheet").evaluateAll((sheets) => sheets.map((sheet) => sheet.getAttribute("aria-label")));
  expect(printPageLabels).toEqual(pageLabels(12).flat());
});
