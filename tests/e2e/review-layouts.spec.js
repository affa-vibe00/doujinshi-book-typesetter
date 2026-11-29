const { test, expect } = require("@playwright/test");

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
});

test("レビュー紙面パターンとn×mを切り替え、見出し枠と罫線をグリッドに揃える", async ({ page }) => {
  await page.locator('[data-page-setting="startPage"]').fill("1");
  const section = page.locator(".section-editor").first();
  const pattern = section.locator('[data-section-field="reviewPattern"]');
  const rows = section.locator('[data-section-field="reviewRows"]');
  const columns = section.locator('[data-section-field="reviewColumns"]');
  const addReview = section.getByRole("button", { name: "＋ 作品" });
  for (let index = 0; index < 9; index += 1) await addReview.click();

  await expect(pattern).toHaveValue("grid");
  await expect(page.locator('#preview-spreads .sheet[aria-label="おすすめ楽曲紹介 1ページ"] .paper-review')).toHaveCount(2);
  await expect(page.locator('#preview-spreads .sheet[aria-label="おすすめ楽曲紹介 2ページ"] .paper-review')).toHaveCount(3);
  await expect(page.locator('#preview-spreads .sheet[aria-label="おすすめ楽曲紹介 1ページ"] .paper-grid-heading')).toContainText("おすすめ楽曲紹介");

  await rows.selectOption("2");
  await columns.selectOption("2");
  await expect(page.locator('#preview-spreads .sheet[aria-label="おすすめ楽曲紹介 1ページ"] .paper-review')).toHaveCount(3);
  await expect(page.locator('#preview-spreads .sheet[aria-label="おすすめ楽曲紹介 2ページ"] .paper-review')).toHaveCount(4);

  await rows.selectOption("4");
  await columns.selectOption("2");
  const denseGridPage = page.locator('#preview-spreads .sheet[aria-label="おすすめ楽曲紹介 1ページ"]');
  await expect(denseGridPage.locator(".paper-review")).toHaveCount(7);
  await expect(denseGridPage.locator(".paper-cards")).toHaveAttribute("data-grid-rows", "4");
  await expect(denseGridPage.locator(".paper-cards")).toHaveAttribute("data-grid-columns", "2");

  await pattern.selectOption("feature");
  await expect(rows).toHaveValue("3");
  await expect(columns).toHaveValue("2");
  const featurePage = page.locator('#preview-spreads .sheet[aria-label="おすすめ楽曲紹介 1ページ"]');
  const continuedPage = page.locator('#preview-spreads .sheet[aria-label="おすすめ楽曲紹介 2ページ"]');
  await expect(featurePage.locator(".paper-review")).toHaveCount(5);
  await expect(continuedPage.locator(".paper-review")).toHaveCount(6);
  const firstSlots = await featurePage.locator(".paper-grid-slot").evaluateAll((slots) => slots.map((slot) => {
    const { x, y, width, height } = slot.getBoundingClientRect();
    const sheet = slot.closest(".sheet").getBoundingClientRect();
    return { x: x - sheet.x, y: y - sheet.y, width, height };
  }));
  const continuedSlots = await continuedPage.locator(".paper-grid-slot").evaluateAll((slots) => slots.map((slot) => {
    const { x, y, width, height } = slot.getBoundingClientRect();
    const sheet = slot.closest(".sheet").getBoundingClientRect();
    return { x: x - sheet.x, y: y - sheet.y, width, height };
  }));
  expect(firstSlots).toHaveLength(6);
  expect(continuedSlots).toHaveLength(6);
  for (const [index, firstSlot] of firstSlots.entries()) {
    for (const dimension of ["x", "y", "width", "height"]) {
      expect(Math.abs(firstSlot[dimension] - continuedSlots[index][dimension])).toBeLessThan(0.1);
    }
  }
  await expect(page.locator("#print-pages .paper-grid-heading")).toHaveCount(1);
  await expect(page.locator("#print-pages .paper-review")).toHaveCount(12);
  await expect(page.locator('#preview-spreads .sheet[aria-label="おすすめ楽曲紹介 2ページ"] .paper-number').first()).toHaveText("06");

  await page.getByRole("button", { name: "JSONを保存" }).click();
  const savedProject = await readExportedJson(page);
  expect(savedProject.formatVersion).toBe(6);
  expect(savedProject.sections[0].reviewLayout).toEqual({ pattern: "feature", rows: 3, columns: 2 });
  await page.locator("#import-file").setInputFiles({
    name: "saved-current.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(savedProject)),
  });
  const restoredSection = page.locator(".section-editor").first();
  await expect(restoredSection.locator('[data-section-field="reviewPattern"]')).toHaveValue("feature");
  await expect(restoredSection.locator('[data-section-field="reviewRows"]')).toHaveValue("3");
  await expect(restoredSection.locator('[data-section-field="reviewColumns"]')).toHaveValue("2");
});
