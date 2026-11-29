const { test, expect } = require("@playwright/test");

test.beforeEach(async ({ page }) => {
  await page.goto("editor/index.html");
  await expect(page.locator("#notice")).toContainText("このブラウザー内で処理");
});

test("用紙設定がプレビュー、出力前チェック、v5 JSONへ反映される", async ({ page }) => {
  await page.locator('[data-page-setting="widthMm"]').fill("170");
  await page.locator('[data-page-setting="heightMm"]').fill("240");
  await page.locator('[data-page-setting="bleedMm"]').fill("3");
  await page.locator('[data-page-setting="insideMm"]').fill("15");
  await page.locator('[data-page-setting="outsideMm"]').fill("11");
  await page.locator('[data-page-setting="topMm"]').fill("12");
  await page.locator('[data-page-setting="bottomMm"]').fill("14");
  await page.locator('[data-page-setting="binding"]').selectOption("right");
  await page.locator('[data-page-setting="colorMode"]').selectOption("monochrome");

  const sheet = page.locator("#print-pages .sheet").first();
  await expect(sheet).toHaveCSS("width", "642.52px");
  await expect(sheet).toHaveCSS("height", "907.087px");
  const pdfBytes = await page.pdf({ preferCSSPageSize: true });
  const mediaBox = pdfBytes.toString("latin1").match(/\/MediaBox\s*\[\s*0\s+0\s+([\d.]+)\s+([\d.]+)\s*\]/);
  expect(mediaBox).not.toBeNull();
  expect(Number(mediaBox[1])).toBeCloseTo(((170 + 6) / 25.4) * 72, 0);
  expect(Number(mediaBox[2])).toBeCloseTo(((240 + 6) / 25.4) * 72, 0);
  await expect(page.locator("#preflight-list")).toContainText("本文領域 144 × 214 mm");
  await expect(page.locator("#preflight-list")).toContainText("塗り足し 3 mm");
  await expect(page.locator("#preflight-list")).toContainText("モノクロ");

  await page.evaluate(() => {
    window.__capturedDownloads = [];
    const createObjectURL = URL.createObjectURL.bind(URL);
    URL.createObjectURL = (blob) => {
      window.__capturedDownloads.push(blob);
      return createObjectURL(blob);
    };
  });
  await page.getByRole("button", { name: "JSONを保存" }).click();
  const saved = await page.evaluate(async () => JSON.parse(await window.__capturedDownloads.at(-1).text()));
  expect(saved.formatVersion).toBe(5);
  expect(saved.document.pageSettings).toMatchObject({
    trimSize: { widthMm: 170, heightMm: 240 },
    bleedMm: 3,
    marginsMm: { inside: 15, outside: 11, top: 12, bottom: 14 },
    binding: "right",
    colorMode: "monochrome",
  });
});

test("本文領域がなくなる余白設定は印刷を止める", async ({ page }) => {
  await page.locator('[data-page-setting="insideMm"]').fill("80");
  await page.locator('[data-page-setting="outsideMm"]').fill("80");
  await page.getByRole("button", { name: "印刷 / PDF" }).click();
  await expect(page.locator("#preflight-status")).toHaveText("要修正");
  await expect(page.locator("#notice")).toContainText("仕上がり寸法と余白が重なっています");
});

test("配置画像の実効解像度がプロファイル目安未満なら出力前に知らせる", async ({ page }) => {
  await page.getByRole("button", { name: "＋ 記事" }).click();
  const section = page.locator(".section-editor").last();
  await section.getByRole("button", { name: "＋ 画像" }).click();
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/pVQAAAAASUVORK5CYII=", "base64");
  await section.locator("[data-article-image]").setInputFiles({ name: "pixel.png", mimeType: "image/png", buffer: png });
  await expect(page.locator("#preflight-list")).toContainText("記事画像");
  await expect(page.locator("#preflight-list")).toContainText("実効約");
  await expect(page.locator("#preflight-status")).toHaveText("要確認");
});

test("印刷所プリセットの推奨値を反映し、安全域や解像度を上書きできる", async ({ page }) => {
  const profile = page.locator("#print-profile-select");
  await profile.selectOption("hope21");
  await expect(page.locator('[data-page-setting="bleedMm"]')).toHaveValue("5");
  await expect(page.locator('[data-page-setting="minSafeMarginMm"]')).toHaveValue("2");
  await expect(page.locator('[data-page-setting="colorResolutionDpi"]')).toHaveValue("350");
  await expect(page.locator('#print-profile-note a')).toHaveAttribute("href", "https://hope21.jp/creative-guide/data-guide/");
  const profilePdf = await page.pdf({ preferCSSPageSize: true });
  const profileMediaBox = profilePdf.toString("latin1").match(/\/MediaBox\s*\[\s*0\s+0\s+([\d.]+)\s+([\d.]+)\s*\]/);
  expect(profileMediaBox).not.toBeNull();
  expect(Number(profileMediaBox[1])).toBeCloseTo((158 / 25.4) * 72, 0);
  expect(Number(profileMediaBox[2])).toBeCloseTo((220 / 25.4) * 72, 0);

  await page.locator('[data-page-setting="topMm"]').fill("1");
  await expect(profile).toHaveValue("hope21");
  await expect(page.locator("#preflight-list")).toContainText("上1mmが目安未満");
  await page.locator('[data-page-setting="colorResolutionDpi"]').fill("400");
  await page.evaluate(() => {
    window.__capturedDownloads = [];
    const createObjectURL = URL.createObjectURL.bind(URL);
    URL.createObjectURL = (blob) => {
      window.__capturedDownloads.push(blob);
      return createObjectURL(blob);
    };
  });
  await page.getByRole("button", { name: "JSONを保存" }).click();
  const saved = await page.evaluate(async () => JSON.parse(await window.__capturedDownloads.at(-1).text()));
  expect(saved.document.pageSettings).toMatchObject({ printProfileId: "custom", bleedMm: 5, minSafeMarginMm: 2, colorResolutionDpi: 400 });
});
