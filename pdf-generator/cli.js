#!/usr/bin/env node
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const PDFDocument = require("pdfkit");
const fontkit = require("fontkit");

const ROOT = __dirname;
const CATALOG = JSON.parse(fs.readFileSync(path.join(ROOT, "catalog.json"), "utf8"));
const catalogById = new Map(CATALOG.fonts.map((font) => [font.fontId, font]));
const CONTRACT = {
  contractVersion: 1,
  lengthUnit: "mm",
  fontSizeUnit: "pt",
  lineBreak: "unicode-linebreak-ja-v1",
  kinsoku: "ja-standard-v1",
  columnFlow: "top-to-bottom-left-to-right",
  blockFlow: "keep-block-with-caption-v1",
  pageOrder: "document-order-v1",
  bleedBox: "trim-plus-bleed-all-sides-v1",
};
const MM_TO_PT = 72 / 25.4;
const OPENING = new Set(Array.from("([{｛〈《「『【〔〖〘〚‘“〝﹙﹛"));
const CLOSING = new Set(Array.from(")]},.!?:;、。，．・：；？！ー…‥)]｝〉》」』】〕〗〙〛’”〟﹚﹜"));

class PackageError extends Error {
  constructor(code, message, file = "", pointer = "") {
    super(message);
    this.code = code;
    this.file = file;
    this.pointer = pointer;
  }
}

function fail(code, message, pointer = "") {
  throw new PackageError(code, message, "", pointer);
}

function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function expect(condition, code, message, pointer = "") {
  if (!condition) fail(code, message, pointer);
}

function isImageDataURL(value) {
  return typeof value === "string" && /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]*={0,2}$/i.test(value);
}

function dataURLBuffer(value, pointer) {
  expect(isImageDataURL(value), "INVALID_IMAGE", "画像は埋め込みPNG/JPEG/WebPデータURLである必要があります。", pointer);
  const [header, encoded] = value.split(",", 2);
  const data = Buffer.from(encoded, "base64");
  expect(data.length > 0 && data.toString("base64").replace(/=+$/, "") === encoded.replace(/=+$/, ""), "INVALID_IMAGE", "画像データURLのBase64が壊れています。", pointer);
  expect(data.length <= 8 * 1024 * 1024, "IMAGE_TOO_LARGE", "画像は8MiB以下にしてください。", pointer);
  const mime = header.slice(5, header.indexOf(";")).toLowerCase();
  const signatureValid = mime === "image/png" ? data.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
    : mime === "image/jpeg" ? data[0] === 0xff && data[1] === 0xd8 && data[data.length - 2] === 0xff && data[data.length - 1] === 0xd9
      : mime === "image/webp" ? data.toString("ascii", 0, 4) === "RIFF" && data.toString("ascii", 8, 12) === "WEBP"
        : false;
  expect(signatureValid, "INVALID_IMAGE", "画像のMIME形式と実データが一致しません。", pointer);
  const dimensions = imageDimensions(data, mime, pointer);
  return { data, mime, ...dimensions };
}

function imageDimensions(data, mime, pointer) {
  let width = 0;
  let height = 0;
  if (mime === "image/png" && data.length >= 24) {
    width = data.readUInt32BE(16);
    height = data.readUInt32BE(20);
  } else if (mime === "image/jpeg") {
    let offset = 2;
    while (offset + 4 < data.length) {
      if (data[offset] !== 0xff) { offset++; continue; }
      const marker = data[offset + 1];
      if (marker === 0xd8 || marker === 0xd9 || (marker >= 0xd0 && marker <= 0xd7)) { offset += 2; continue; }
      const length = data.readUInt16BE(offset + 2);
      if ([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf].includes(marker) && length >= 7) {
        height = data.readUInt16BE(offset + 5);
        width = data.readUInt16BE(offset + 7);
        break;
      }
      offset += 2 + length;
    }
  } else if (mime === "image/webp" && data.length >= 30) {
    const chunk = data.toString("ascii", 12, 16);
    if (chunk === "VP8X") {
      width = 1 + data.readUIntLE(24, 3);
      height = 1 + data.readUIntLE(27, 3);
    } else if (chunk === "VP8 ") {
      width = data.readUInt16LE(26) & 0x3fff;
      height = data.readUInt16LE(28) & 0x3fff;
    } else if (chunk === "VP8L" && data[20] === 0x2f) {
      width = 1 + data[21] + ((data[22] & 0x3f) << 8);
      height = 1 + (data[22] >> 6) + (data[23] << 2) + ((data[24] & 0x0f) << 10);
    }
  }
  expect(Number.isInteger(width) && Number.isInteger(height) && width > 0 && height > 0, "INVALID_IMAGE_DIMENSIONS", "画像のピクセル寸法を読み取れません。", pointer);
  return { width, height };
}

function effectiveDpi(image, boxWidthMm, boxHeightMm, fit = "contain") {
  const scaleX = boxWidthMm / image.width;
  const scaleY = boxHeightMm / image.height;
  const mmPerPixel = fit === "cover" ? Math.max(scaleX, scaleY) : Math.min(scaleX, scaleY);
  return 25.4 / mmPerPixel;
}

function roundDpi(value) {
  return Math.round(value * 10) / 10;
}

function validatePackage(pkg) {
  expect(isObject(pkg), "INVALID_PACKAGE", "ルートはJSONオブジェクトである必要があります。");
  expect(pkg.packageType === "tqdon-publication", "UNSUPPORTED_PACKAGE", "packageTypeはtqdon-publicationである必要があります。", "/packageType");
  expect(pkg.packageVersion === 1, "UNSUPPORTED_PACKAGE_VERSION", `packageVersion ${String(pkg.packageVersion)} は未対応です。`, "/packageVersion");
  expect(pkg.sourceFormatVersion === 6, "UNSUPPORTED_SOURCE_VERSION", `sourceFormatVersion ${String(pkg.sourceFormatVersion)} は未対応です。`, "/sourceFormatVersion");
  expect(isObject(pkg.document) && pkg.document.formatVersion === 6, "UNSUPPORTED_DOCUMENT_VERSION", "document.formatVersion 6 が必要です。", "/document/formatVersion");
  expect(isObject(pkg.document.document) && isObject(pkg.document.document.pageSettings), "INVALID_DOCUMENT", "文書設定とpageSettingsが必要です。", "/document/document");
  expect(Array.isArray(pkg.document.sections) && pkg.document.sections.length > 0, "EMPTY_DOCUMENT", "PDFにするセクションがありません。", "/document/sections");
  expect(Array.isArray(pkg.document.customDesignTemplates), "INVALID_DOCUMENT", "customDesignTemplatesは配列である必要があります。", "/document/customDesignTemplates");
  for (const [index, template] of pkg.document.customDesignTemplates.entries()) {
    expect(isObject(template) && template.schemaVersion === 2 && template.type === "doujin-page-design", "UNSUPPORTED_DESIGN", "customDesignTemplatesはschemaVersion 2である必要があります。", `/document/customDesignTemplates/${index}`);
  }

  const settings = pkg.document.document.pageSettings;
  const { trimSize, marginsMm } = settings;
  expect(isObject(trimSize) && Number.isFinite(trimSize.widthMm) && Number.isFinite(trimSize.heightMm)
    && trimSize.widthMm >= 50 && trimSize.widthMm <= 500 && trimSize.heightMm >= 50 && trimSize.heightMm <= 500,
  "INVALID_PAGE_SIZE", "仕上がり寸法は幅・高さとも50〜500mmにしてください。", "/document/document/pageSettings/trimSize");
  expect(Number.isFinite(settings.bleedMm) && settings.bleedMm >= 0 && settings.bleedMm <= 20, "INVALID_BLEED", "bleedMmは0〜20mmにしてください。", "/document/document/pageSettings/bleedMm");
  expect(isObject(marginsMm) && [marginsMm.inside, marginsMm.outside, marginsMm.top, marginsMm.bottom].every((v) => Number.isFinite(v) && v >= 0 && v <= 100), "INVALID_MARGINS", "ページ余白が正しくありません。", "/document/document/pageSettings/marginsMm");
  expect(["left", "right"].includes(settings.binding), "INVALID_BINDING", "bindingはleftまたはrightにしてください。", "/document/document/pageSettings/binding");
  expect(["unspecified", "color", "monochrome"].includes(settings.colorMode), "INVALID_COLOR_MODE", "colorModeが正しくありません。", "/document/document/pageSettings/colorMode");
  expect(Number.isInteger(settings.colorResolutionDpi) && settings.colorResolutionDpi >= 72 && settings.colorResolutionDpi <= 1200, "INVALID_IMAGE_RESOLUTION", "colorResolutionDpiは72〜1200の整数にしてください。", "/document/document/pageSettings/colorResolutionDpi");
  expect(Number.isInteger(settings.monochromeResolutionDpi) && settings.monochromeResolutionDpi >= 72 && settings.monochromeResolutionDpi <= 1200, "INVALID_IMAGE_RESOLUTION", "monochromeResolutionDpiは72〜1200の整数にしてください。", "/document/document/pageSettings/monochromeResolutionDpi");
  expect(Number.isInteger(settings.startPage) && settings.startPage >= 1, "INVALID_START_PAGE", "startPageは1以上の整数にしてください。", "/document/document/pageSettings/startPage");

  expect(isObject(pkg.design) && pkg.design.schemaVersion === 2 && pkg.design.type === "doujin-page-design", "UNSUPPORTED_DESIGN", "解決済みschemaVersion 2デザインが必要です。", "/design");
  expect(pkg.design.defaultsVersion === "design-v2-defaults-1", "UNSUPPORTED_DESIGN_DEFAULTS", "design.defaultsVersionが未対応です。", "/design/defaultsVersion");
  expect(typeof pkg.document.document.designTemplateId === "string" && pkg.document.document.designTemplateId === pkg.design.id, "DESIGN_ID_MISMATCH", "文書の選択デザインIDと解決済みデザインIDが一致しません。", "/design/id");
  expect(isObject(pkg.design.layout) && isObject(pkg.design.typography) && isObject(pkg.design.tokens) && isObject(pkg.design.components), "INVALID_DESIGN", "デザインのlayout/typography/tokens/componentsが不足しています。", "/design");
  expect(["rule", "centered", "banner"].includes(pkg.design.layout.header) && Number.isFinite(pkg.design.layout.columnGapMm), "INVALID_DESIGN_LAYOUT", "デザインのページ見出しまたは列間隔が正しくありません。", "/design/layout");
  expect(isObject(pkg.design.geometry) && ["headerHeightMm", "contentInsetMm", "componentGapMm", "reviewGridGapMm", "footerHeightMm"].every((key) => Number.isFinite(pkg.design.geometry[key]) && pkg.design.geometry[key] >= 0 && pkg.design.geometry[key] <= 500), "INVALID_DESIGN_GEOMETRY", "デザインの寸法値が不足または範囲外です。", "/design/geometry");
  expect(Number.isFinite(pkg.design.layout.articleColumns) && [1, 2].includes(pkg.design.layout.articleColumns), "INVALID_DESIGN", "記事段数は1または2である必要があります。", "/design/layout/articleColumns");

  expect(isObject(pkg.renderContract), "INVALID_RENDER_CONTRACT", "renderContractがありません。", "/renderContract");
  for (const [key, value] of Object.entries(CONTRACT)) {
    expect(pkg.renderContract[key] === value, "UNSUPPORTED_RENDER_CONTRACT", `renderContract.${key}=${String(pkg.renderContract[key])} は未対応です。`, `/renderContract/${key}`);
  }
  expect(Array.isArray(pkg.renderContract.requiredFeatures), "INVALID_RENDER_CONTRACT", "requiredFeaturesは配列である必要があります。", "/renderContract/requiredFeatures");
  const featureSet = new Set(pkg.renderContract.requiredFeatures);
  const supportedFeatures = new Set(["review", "column", "interview", "feature", "one-column", "two-column", "embedded-raster-image", "explicit-page-break", "continued-article", "left-binding", "right-binding"]);
  for (const feature of featureSet) expect(supportedFeatures.has(feature), "UNSUPPORTED_FEATURE", `機能「${feature}」は未対応です。`, "/renderContract/requiredFeatures");

  expect(Array.isArray(pkg.fontManifest) && pkg.fontManifest.length > 0, "INVALID_FONT_MANIFEST", "fontManifestが空です。", "/fontManifest");
  const fonts = new Map();
  for (const [index, manifest] of pkg.fontManifest.entries()) {
    const pointer = `/fontManifest/${index}`;
    expect(isObject(manifest) && typeof manifest.fontId === "string", "INVALID_FONT_MANIFEST", "fontIdが必要です。", pointer);
    expect(!fonts.has(manifest.fontId), "DUPLICATE_FONT", `書体ID「${manifest.fontId}」が重複しています。`, pointer);
    const catalog = catalogById.get(manifest.fontId);
    expect(catalog, "UNKNOWN_FONT", `書体ID「${manifest.fontId}」は生成器のカタログにありません。代替書体は使いません。`, pointer);
    for (const key of ["family", "style", "version", "license", "licenseUrl", "sha256"]) {
      expect(manifest[key] === catalog[key], "FONT_MANIFEST_MISMATCH", `${manifest.fontId} の ${key} が生成器カタログと一致しません。`, `${pointer}/${key}`);
    }
    expect(manifest.embedding === "subset", "UNSUPPORTED_FONT_EMBEDDING", "embeddingはsubsetを指定してください。", `${pointer}/embedding`);
    const fontPath = path.join(ROOT, catalog.file);
    expect(fs.existsSync(fontPath), "FONT_MISSING", `生成器の書体ファイルがありません: ${catalog.file}`, pointer);
    const hash = crypto.createHash("sha256").update(fs.readFileSync(fontPath)).digest("hex");
    expect(hash === catalog.sha256, "FONT_HASH_MISMATCH", `同梱書体 ${catalog.file} のSHA-256がカタログと一致しません。`, pointer);
    const fontData = fontkit.openSync(fontPath);
    const weightAxis = fontData.variationAxes?.wght;
    expect(weightAxis && weightAxis.min === catalog.minWeight && weightAxis.max === catalog.maxWeight, "UNSUPPORTED_FONT_AXIS", `${manifest.fontId} のwght可変軸がカタログと一致しません。`, pointer);
    fonts.set(manifest.fontId, { ...catalog, path: fontPath, fontData });
  }

  const roleMap = new Map();
  for (const [role, style] of Object.entries(pkg.design.typography)) {
    expect(isObject(style) && typeof style.fontId === "string", "INVALID_TYPOGRAPHY", `書体ロール「${role}」にfontIdがありません。`, `/design/typography/${role}`);
    expect(fonts.has(style.fontId), "UNRESOLVED_FONT", `ロール「${role}」の書体「${style.fontId}」がfontManifestにありません。`, `/design/typography/${role}/fontId`);
    const weightAxis = fonts.get(style.fontId).fontData.variationAxes.wght;
    expect(Number.isInteger(style.weight) && style.weight % 100 === 0 && style.weight >= weightAxis.min && style.weight <= weightAxis.max, "UNSUPPORTED_FONT_WEIGHT", `書体ロール「${role}」のweight ${String(style.weight)} はSchemaで定めた100刻みかつ${weightAxis.min}〜${weightAxis.max}の範囲である必要があります。`, `/design/typography/${role}/weight`);
    expect(Number.isFinite(style.sizePt) && style.sizePt > 0 && Number.isFinite(style.lineHeightPt) && style.lineHeightPt >= style.sizePt, "INVALID_TYPOGRAPHY", `ロール「${role}」のサイズまたは行送りが不正です。`, `/design/typography/${role}`);
    expect(Number.isFinite(style.letterSpacingPt) && style.letterSpacingPt >= -10 && style.letterSpacingPt <= 20 && ["start", "center", "end", "justify"].includes(style.align), "INVALID_TYPOGRAPHY", `ロール「${role}」の字間または揃えが不正です。`, `/design/typography/${role}`);
    roleMap.set(role, style);
  }
  for (const [token, value] of Object.entries(pkg.design.tokens)) {
    if (typeof value === "string" && value.startsWith("#")) expect(/^#[0-9a-f]{6}$/i.test(value), "INVALID_COLOR", `色トークン「${token}」は#RRGGBB形式にしてください。`, `/design/tokens/${token}`);
  }
  const monochromeColor = (hex) => {
    const channels = hex.slice(1).match(/../g).map((channel) => Number.parseInt(channel, 16));
    const gray = Math.round(channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722).toString(16).padStart(2, "0");
    return `#${gray}${gray}${gray}`;
  };
  const resolveToken = (value, pointer) => {
    if (typeof value === "string" && value.startsWith("#")) return settings.colorMode === "monochrome" ? monochromeColor(value) : value;
    expect(Object.hasOwn(pkg.design.tokens, value), "UNRESOLVED_TOKEN", `デザイントークン「${String(value)}」が定義されていません。`, pointer);
    const token = pkg.design.tokens[value];
    expect(typeof token === "string" && /^#[0-9a-f]{6}$/i.test(token), "INVALID_TOKEN_TYPE", `「${value}」は色トークンではありません。`, pointer);
    return settings.colorMode === "monochrome" ? monochromeColor(token) : token;
  };
  const requiredComponents = ["pageHeader", "reviewCard", "heading", "body", "quote", "image", "caption", "qa", "footer"];
  for (const name of requiredComponents) expect(isObject(pkg.design.components[name]), "MISSING_COMPONENT", `デザイン部品「${name}」がありません。`, `/design/components/${name}`);
  for (const [name, component] of Object.entries(pkg.design.components)) {
    expect(isObject(component), "INVALID_COMPONENT", `部品「${name}」が正しくありません。`, `/design/components/${name}`);
    expect(roleMap.has(component.textRole), "UNRESOLVED_TYPE_ROLE", `部品「${name}」の書体ロール「${component.textRole}」が定義されていません。`, `/design/components/${name}/textRole`);
    const variants = {
      pageHeader: ["rule", "centered", "banner"], reviewCard: ["rail", "plain", "poster"], heading: ["rule", "index", "banner"],
      body: ["plain"], quote: ["rail", "pull", "boxed"], image: ["frame", "captioned", "rounded"],
      caption: ["plain"], qa: ["card", "minimal", "tagged"], footer: ["line", "quiet", "accent"],
    };
    expect((variants[name] ?? []).includes(component.variant), "UNSUPPORTED_COMPONENT_VARIANT", `部品「${name}」のvariant「${String(component.variant)}」は未対応です。`, `/design/components/${name}/variant`);
    resolveToken(component.background, `/design/components/${name}/background`);
    resolveToken(component.foreground, `/design/components/${name}/foreground`);
    resolveToken(component.borderColor, `/design/components/${name}/borderColor`);
    for (const key of ["borderWidthMm", "paddingMm", "marginMm"]) expect(Number.isFinite(component[key]) && component[key] >= 0, "INVALID_COMPONENT", `${name}.${key}が正しくありません。`, `/design/components/${name}/${key}`);
    if (name === "image") expect(["contain", "cover"].includes(component.fit) && [component.positionX, component.positionY].every((value) => Number.isFinite(value) && value >= 0 && value <= 1), "INVALID_IMAGE_FIT", "画像fitと基準位置が正しくありません。", "/design/components/image");
  }

  const imageWarnings = [];
  const targetDpi = settings.colorMode === "monochrome" ? settings.monochromeResolutionDpi : settings.colorResolutionDpi;
  const contentWidthMm = trimSize.widthMm - marginsMm.inside - marginsMm.outside;
  const checkDpi = (image, pointer, label, boxWidthMm, boxHeightMm, fit = "contain") => {
    const actualDpi = effectiveDpi(image, boxWidthMm, boxHeightMm, fit);
    if (actualDpi < targetDpi) imageWarnings.push({ code: "LOW_IMAGE_RESOLUTION", path: pointer, label, actualDpi: roundDpi(actualDpi), targetDpi, message: `${label}: 実効約${roundDpi(actualDpi)} dpi（設定目安${targetDpi} dpi未満）。` });
  };
  const requiredFeatures = new Set([pkg.design.layout.articleColumns === 1 ? "one-column" : "two-column", `${settings.binding}-binding`]);
  const ids = new Set();
  const addId = (id, pointer) => {
    expect(typeof id === "string" && id.length > 0, "INVALID_ID", "IDが空です。", pointer);
    expect(!ids.has(id), "DUPLICATE_ID", `ID「${id}」が重複しています。`, pointer);
    ids.add(id);
  };
  for (const [sectionIndex, section] of pkg.document.sections.entries()) {
    const pointer = `/document/sections/${sectionIndex}`;
    expect(isObject(section) && typeof section.id === "string" && typeof section.title === "string", "INVALID_SECTION", "セクションIDとタイトルが必要です。", pointer);
    addId(section.id, `${pointer}/id`);
    if (section.type === "review") {
      requiredFeatures.add("review");
      expect(isObject(section.reviewLayout) && Number.isInteger(section.reviewLayout.rows) && section.reviewLayout.rows >= 2 && section.reviewLayout.rows <= 4 && Number.isInteger(section.reviewLayout.columns) && [1, 2].includes(section.reviewLayout.columns), "INVALID_REVIEW_LAYOUT", "レビュー行数・列数が正しくありません。", `${pointer}/reviewLayout`);
      expect(["grid", "feature"].includes(section.reviewLayout.pattern), "INVALID_REVIEW_LAYOUT", "レビュー紙面パターンが未対応です。", `${pointer}/reviewLayout/pattern`);
      expect(Array.isArray(section.items), "INVALID_REVIEW", "レビューitemsは配列である必要があります。", `${pointer}/items`);
      for (const [itemIndex, item] of section.items.entries()) {
        if (item.id !== undefined) addId(item.id, `${pointer}/items/${itemIndex}/id`);
        if (item.qrImage) {
          requiredFeatures.add("embedded-raster-image");
          const image = dataURLBuffer(item.qrImage, `${pointer}/items/${itemIndex}/qrImage`);
          const boxMm = Math.min(18, contentWidthMm * 0.2);
          checkDpi(image, `${pointer}/items/${itemIndex}/qrImage`, `レビューQR「${item.title || itemIndex + 1}」`, boxMm, boxMm);
        }
      }
    } else if (section.type === "article") {
      expect(["column", "interview", "feature"].includes(section.template), "UNKNOWN_TEMPLATE", `記事テンプレート「${String(section.template)}」は未対応です。`, `${pointer}/template`);
      requiredFeatures.add(section.template);
      requiredFeatures.add("continued-article");
      expect(Array.isArray(section.blocks), "INVALID_ARTICLE", "記事blocksは配列である必要があります。", `${pointer}/blocks`);
      for (const [blockIndex, block] of section.blocks.entries()) {
        const blockPointer = `${pointer}/blocks/${blockIndex}`;
        expect(isObject(block) && ["heading", "paragraph", "quote", "image", "caption", "qa"].includes(block.type), "UNKNOWN_BLOCK", `ブロック種別「${String(block?.type)}」は未対応です。`, blockPointer);
        addId(block.id, `${blockPointer}/id`);
        if (block.breakBefore) requiredFeatures.add("explicit-page-break");
        if (block.type === "caption") expect(section.blocks[blockIndex - 1]?.type === "image", "ORPHAN_CAPTION", "キャプションは画像ブロックの直後に必要です。", blockPointer);
        if (block.type === "image") {
          requiredFeatures.add("embedded-raster-image");
          const image = dataURLBuffer(block.src, `${blockPointer}/src`);
          const component = pkg.design.components.image;
          const boxWidthMm = Math.max(1, contentWidthMm - component.paddingMm * 2);
          checkDpi(image, `${blockPointer}/src`, `記事画像「${block.alt || block.id || blockIndex + 1}」`, boxWidthMm, 100, component.fit);
        }
      }
    } else fail("UNKNOWN_SECTION", `セクション種別「${String(section.type)}」は未対応です。`, `${pointer}/type`);
  }
  const missingFeatures = [...requiredFeatures].filter((feature) => !featureSet.has(feature));
  const extraFeatures = [...featureSet].filter((feature) => !requiredFeatures.has(feature));
  expect(missingFeatures.length === 0, "FEATURE_NOT_DECLARED", `文書が使う機能「${missingFeatures[0]}」がrenderContract.requiredFeaturesにありません。`, "/renderContract/requiredFeatures");
  expect(extraFeatures.length === 0, "FEATURE_SET_MISMATCH", `requiredFeaturesの「${extraFeatures[0]}」は文書で使われていません。`, "/renderContract/requiredFeatures");
  expect(Array.isArray(pkg.migrationWarnings), "INVALID_MIGRATION_WARNINGS", "migrationWarningsは配列である必要があります。", "/migrationWarnings");
  for (const [index, warning] of pkg.migrationWarnings.entries()) expect(isObject(warning) && [warning.code, warning.path, warning.message].every((value) => typeof value === "string"), "INVALID_MIGRATION_WARNING", "migrationWarningはcode/path/messageが必要です。", `/migrationWarnings/${index}`);
  return { settings, fonts, typography: roleMap, color: resolveToken, imageWarnings };
}

function points(mm) { return mm * MM_TO_PT; }
function fontAlias(style) { return `${style.fontId}-w${style.weight}`; }

function color(doc, value) {
  doc.fillColor(value);
}

function wrapText(doc, text, width, fontStyle) {
  const size = fontStyle.sizePt;
  doc.font(fontAlias(fontStyle)).fontSize(size);
  const lineGap = Math.max(0, fontStyle.lineHeightPt - size);
  const spacing = fontStyle.letterSpacingPt ?? 0;
  const lines = [];
  for (const paragraph of String(text ?? "").split(/\r?\n/)) {
    let line = "";
    for (const character of Array.from(paragraph)) {
      const candidate = line + character;
      const measurement = doc.widthOfString(candidate, { characterSpacing: spacing });
      if (line && measurement > width) {
        let carry = "";
        const last = Array.from(line).at(-1);
        if (OPENING.has(last)) carry = last;
        line = carry ? line.slice(0, -last.length) : line;
        if (CLOSING.has(character) && line) {
          const before = Array.from(line).at(-1);
          line = line.slice(0, -before.length);
          carry = before + carry;
        }
        lines.push(line || character);
        line = carry ? carry + (CLOSING.has(character) ? character : "") : (CLOSING.has(character) ? character : "");
        if (carry && !CLOSING.has(character)) line += character;
      } else line = candidate;
    }
    if (line || paragraph === "") lines.push(line);
  }
  return { lines, lineGap, lineHeight: size + lineGap, spacing };
}

function drawWrapped(doc, text, role, style, rect, colorHex, { align = "start", after = 0 } = {}) {
  const textStyle = style.typography.get(role);
  if (!textStyle) fail("UNRESOLVED_TYPE_ROLE", `書体ロール「${role}」がありません。`);
  const { lines, lineGap, lineHeight, spacing } = wrapText(doc, text, rect.width, textStyle);
  if (rect.y + lines.length * lineHeight > rect.bottom) return { y: rect.y + lines.length * lineHeight, overflow: true };
  doc.font(fontAlias(textStyle)).fontSize(textStyle.sizePt).fillColor(colorHex);
  const alignMode = align === "start" ? "left" : align === "end" ? "right" : align;
  let y = rect.y;
  for (const line of lines) {
    doc.text(line, rect.x, y, { width: rect.width, lineBreak: false, characterSpacing: spacing, align: alignMode });
    y += lineHeight;
  }
  return { y: y + after, overflow: false };
}

function drawComponentBox(doc, kind, x, y, width, height, component, style) {
  const background = style.color(component.background, `/design/components/${kind}/background`);
  const border = style.color(component.borderColor, `/design/components/${kind}/borderColor`);
  const accent = () => style.color("accent", "/design/tokens/accent");
  const weight = points(Math.max(component.borderWidthMm, 0.2));
  const fill = (hex = background) => doc.rect(x, y, width, height).fill(hex);
  const line = (x1, y1, x2, y2, hex = border, lineWidth = weight) => doc.moveTo(x1, y1).lineTo(x2, y2).lineWidth(lineWidth).strokeColor(hex).stroke();
  const outline = (hex = border) => doc.lineWidth(weight).strokeColor(hex).rect(x, y, width, height).stroke();
  switch (kind) {
    case "pageHeader":
      if (component.variant === "banner") fill();
      else if (component.variant === "rule") line(x, y + height, x + width, y + height);
      else line(x, y + height - weight, x + width, y + height - weight, accent(), weight);
      break;
    case "reviewCard":
      if (component.variant === "poster") { fill(); outline(); }
      else if (component.variant === "rail") {
        const cardBorder = style.color("line", "/design/tokens/line");
        const railColor = style.color(component.borderColor, "/design/components/reviewCard/borderColor");
        doc.roundedRect(x, y, width, height, points(1.7)).fill(background);
        doc.lineWidth(points(0.2)).strokeColor(cardBorder).roundedRect(x, y, width, height, points(1.7)).stroke();
        doc.rect(x, y, points(2.1), height).fill(railColor || accent());
      }
      else line(x, y, x + width, y, border, weight);
      break;
    case "heading":
      if (component.variant === "banner") fill();
      else if (component.variant === "index") { line(x, y, x, y + height, accent(), Math.max(weight * 2, points(0.8))); }
      else line(x, y + height, x + width, y + height, border, weight);
      break;
    case "quote":
      if (component.variant === "boxed") { fill(); outline(); }
      else if (component.variant === "rail") { doc.rect(x, y, weight * 2, height).fill(accent()); }
      else { line(x, y, x + width, y); line(x, y + height, x + width, y + height); }
      break;
    case "image":
      if (component.variant === "rounded") {
        fill();
        doc.lineWidth(weight).strokeColor(border).roundedRect(x, y, width, height, points(2)).stroke();
      } else {
        fill(); outline();
        if (component.variant === "captioned") line(x, y + height - weight, x + width, y + height - weight, accent(), weight);
      }
      break;
    case "qa":
      if (component.variant === "minimal") { line(x, y, x + width, y); line(x, y + height, x + width, y + height); }
      else if (component.variant === "tagged") { fill(); outline(accent()); }
      else { fill(); outline(); }
      break;
    case "footer":
      if (component.variant === "line") line(x, y, x + width, y, border, weight);
      else if (component.variant === "accent") line(x, y, x + width, y, accent(), Math.max(weight * 2, points(0.8)));
      break;
    case "body":
    case "caption":
      break;
    default:
      fail("UNSUPPORTED_COMPONENT", `部品「${kind}」の描画は未対応です。`, `/design/components/${kind}`);
  }
  doc.fillColor(style.color(component.foreground, `/design/components/${kind}/foreground`));
}

function drawTextLines(doc, lines, textStyle, x, y, width, colorHex) {
  const lineHeight = textStyle.lineHeightPt;
  doc.font(fontAlias(textStyle)).fontSize(textStyle.sizePt).fillColor(colorHex);
  const align = textStyle.align === "start" ? "left" : textStyle.align === "end" ? "right" : textStyle.align;
  for (const line of lines) {
    const lineWidth = doc.widthOfString(line, { characterSpacing: textStyle.letterSpacingPt });
    expect(lineWidth <= width + 0.25, "LINE_WIDTH_OVERFLOW", "本文行が列幅を超えています。出力を止めました。");
    doc.text(line, x, y, { width, lineBreak: false, characterSpacing: textStyle.letterSpacingPt, align });
    y += lineHeight;
  }
  return y;
}

function createRenderer(pkg, validation, outputPath) {
  const { settings, fonts, typography } = validation;
  const documentInfo = pkg.document.document;
  const page = settings.trimSize;
  const bleed = points(settings.bleedMm);
  const mediaWidth = points(page.widthMm) + 2 * bleed;
  const mediaHeight = points(page.heightMm) + 2 * bleed;
  const doc = new PDFDocument({ autoFirstPage: false, compress: true, info: { Title: documentInfo.title || "", Author: "TQDON PDF Generator", Subject: "TQDON publication" } });
  const registeredFonts = new Set();
  for (const textStyle of typography.values()) {
    const alias = fontAlias(textStyle);
    if (registeredFonts.has(alias)) continue;
    const font = fonts.get(textStyle.fontId);
    const instance = font.fontData.getVariation({ wght: textStyle.weight });
    doc.registerFont(alias, instance);
    registeredFonts.add(alias);
  }
  const style = { ...validation, color: validation.color };
  const pages = [];
  const imageWarnings = [];
  const sectionPageCounts = new Map();
  let currentPage = null;
  const sectionPointer = (section) => `/document/sections/${pkg.document.sections.indexOf(section)}`;

  function warnPlacedImage(image, pathPointer, label, widthPt, heightPt, fit = "contain") {
    const actualDpi = effectiveDpi(image, widthPt / MM_TO_PT, heightPt / MM_TO_PT, fit);
    const targetDpi = settings.colorMode === "monochrome" ? settings.monochromeResolutionDpi : settings.colorResolutionDpi;
    if (actualDpi < targetDpi) imageWarnings.push({ code: "LOW_IMAGE_RESOLUTION", path: pathPointer, label, actualDpi: roundDpi(actualDpi), targetDpi, message: `${label}: 実効約${roundDpi(actualDpi)} dpi（設定目安${targetDpi} dpi未満）。` });
  }

  function startPage(section) {
    const pageNumber = settings.startPage + pages.length;
    if (process.env.TQDON_DEBUG) process.stderr.write(`page ${pageNumber}: ${section.id}\n`);
    const pageOffset = pageNumber - settings.startPage;
    const insideOnLeft = settings.binding === "left" ? pageOffset % 2 === 1 : pageOffset % 2 === 0;
    const leftMm = insideOnLeft ? settings.marginsMm.inside : settings.marginsMm.outside;
    const rightMm = insideOnLeft ? settings.marginsMm.outside : settings.marginsMm.inside;
    const leftInset = points(leftMm);
    const rightInset = points(rightMm);
    const x = bleed + leftInset;
    const width = mediaWidth - x - bleed - rightInset;
    const top = bleed + points(settings.marginsMm.top);
    const bottom = mediaHeight - bleed - points(settings.marginsMm.bottom);
    const previousSectionPages = sectionPageCounts.get(section.id) ?? 0;
    const isFirst = previousSectionPages === 0;
    sectionPageCounts.set(section.id, previousSectionPages + 1);
    doc.addPage({ size: [mediaWidth, mediaHeight], margin: 0 });
    const header = pkg.design.components.pageHeader;
    const headerHeight = points(pkg.design.geometry.headerHeightMm);
    if (section.type !== "review") {
      drawComponentBox(doc, "pageHeader", x, top, width, headerHeight, header, style);
      const title = isFirst ? section.title : `${section.title}　続き`;
      const headRole = header.textRole;
      const headColor = validation.color(header.foreground, "/design/components/pageHeader/foreground");
      const headPadding = points(header.paddingMm);
      const headerAlign = pkg.design.layout.header === "centered" ? "center" : typography.get(headRole)?.align;
      const headerResult = drawWrapped(doc, title, headRole, style, { x: x + headPadding, y: top + headPadding, width: width - headPadding * 2, bottom: top + headerHeight - headPadding }, headColor, { align: headerAlign });
      expect(!headerResult.overflow, "HEADER_OVERFLOW", `ページ見出し「${title}」が見出し領域に収まりません。`, `${sectionPointer(section)}/title`);
    }
    const footerY = bottom - points(pkg.design.geometry.footerHeightMm);
    const footer = pkg.design.components.footer;
    drawComponentBox(doc, "footer", x, footerY, width, points(pkg.design.geometry.footerHeightMm), footer, style);
    const footerPadding = points(footer.paddingMm);
    const footerColor = validation.color(footer.foreground, "/design/components/footer/foreground");
    const footerRect = { x: x + footerPadding, y: footerY + footerPadding, width: width - footerPadding * 2, bottom };
    const footerLeft = drawWrapped(doc, `${documentInfo.title}　${documentInfo.volume}`, footer.textRole, style, footerRect, footerColor);
    const sectionLabel = section.type === "review" ? "REVIEW" : "ARTICLE";
    const footerRight = drawWrapped(doc, `${sectionLabel}　/　${pageNumber}${!isFirst && section.type === "article" ? "　続き" : ""}`, footer.textRole, style, { ...footerRect, x: footerRect.x + footerRect.width * 0.55, width: footerRect.width * 0.45 }, footerColor, { align: "right" });
    expect(!footerLeft.overflow && !footerRight.overflow, "FOOTER_OVERFLOW", `ページ番号${pageNumber}がフッター領域に収まりません。`, "/design/components/footer");
    const contentInset = points(pkg.design.geometry.contentInsetMm);
    const contentX = x + contentInset;
    const contentWidth = width - contentInset * 2;
    const bodyY = section.type === "review" ? top : top + headerHeight + points(pkg.design.geometry.componentGapMm);
    const bodyBottom = footerY - points(pkg.design.geometry.componentGapMm);
    const columnCount = section.type === "article" ? pkg.design.layout.articleColumns : 1;
    const columnGap = columnCount > 1 ? points(pkg.design.layout.columnGapMm) : 0;
    const columnWidth = (contentWidth - columnGap * (columnCount - 1)) / columnCount;
    currentPage = { x, width, contentX, contentWidth, bodyY, columnStartY: bodyY, y: bodyY, bottom: bodyBottom, footerY, number: pageNumber, columnCount, columnGap, columnWidth, columnIndex: 0 };
    pages.push(currentPage);
    return currentPage;
  }

  function columnRect(pg = currentPage) {
    const x = pg.contentX + pg.columnIndex * (pg.columnWidth + pg.columnGap);
    return { x, y: pg.y, width: pg.columnWidth, bottom: pg.bottom };
  }

  function advanceColumn(section) {
    if (!currentPage) { startPage(section); return; }
    if (currentPage.columnIndex + 1 < currentPage.columnCount) {
      currentPage.columnIndex++;
      currentPage.y = currentPage.columnStartY;
    } else startPage(section);
  }

  function advancePage(section) {
    startPage(section);
  }

  function flowText(section, text, role, colorHex, component, pointer) {
    const textStyle = typography.get(role);
    if (!textStyle) fail("UNRESOLVED_TYPE_ROLE", `書体ロール「${role}」がありません。`, pointer);
    let remaining = String(text ?? "");
    if (!remaining) return;
    while (remaining.length) {
      const rect = columnRect();
      const wrapped = wrapText(doc, remaining, rect.width, textStyle);
      const lineHeight = wrapped.lineHeight;
      const availableLines = Math.floor((rect.bottom - currentPage.y + 0.001) / lineHeight);
      if (availableLines < 1) { advanceColumn(section); continue; }
      const lineCount = Math.min(availableLines, wrapped.lines.length);
      const lines = wrapped.lines.slice(0, lineCount);
      const y = drawTextLines(doc, lines, textStyle, rect.x, currentPage.y, rect.width, colorHex);
      currentPage.y = y;
      if (lineCount < wrapped.lines.length) {
        remaining = wrapped.lines.slice(lineCount).join("\n");
        advanceColumn(section);
      } else break;
    }
    currentPage.y += points(component.marginMm + pkg.design.geometry.componentGapMm);
  }

  function atomicTextBlock(section, entries, componentName, component, pointer, { fullWidth = false, indexLabel = "" } = {}) {
    const pad = points(component.paddingMm);
    const indexIndent = indexLabel && component.variant === "index" ? points(8) : 0;
    const prepared = entries.filter((entry) => entry.text !== "").map((entry) => {
      const textStyle = typography.get(entry.role);
      if (!textStyle) fail("UNRESOLVED_TYPE_ROLE", `書体ロール「${entry.role}」がありません。`, pointer);
      const labelIndent = entry.label ? points(8) : 0;
      const width = (fullWidth ? currentPage.contentWidth : columnRect().width) - pad * 2 - indexIndent - labelIndent;
      const wrapped = wrapText(doc, entry.text, width, textStyle);
      return { ...entry, textStyle, lines: wrapped.lines, lineHeight: wrapped.lineHeight };
    });
    const interiorWidth = fullWidth ? currentPage.contentWidth : columnRect().width;
    const textHeight = prepared.reduce((sum, entry) => sum + entry.lines.length * entry.lineHeight, 0);
    const innerGaps = Math.max(0, prepared.length - 1) * points(pkg.design.geometry.componentGapMm);
    const totalHeight = Math.max(points(2), pad * 2 + textHeight + innerGaps);
    const maxHeight = currentPage.bottom - currentPage.bodyY;
    if (totalHeight > maxHeight) fail("CONTENT_OVERFLOW", `ブロックが本文の${fullWidth ? "ページ" : "列"}領域に収まりません。`, pointer);
    if (!fullWidth && currentPage.y + totalHeight > currentPage.bottom) advanceColumn(section);
    if (fullWidth && (currentPage.columnIndex > 0 || currentPage.y > currentPage.bodyY + 0.5)) advancePage(section);
    const rect = fullWidth
      ? { x: currentPage.contentX, y: currentPage.y, width: currentPage.contentWidth }
      : columnRect();
    drawComponentBox(doc, componentName, rect.x, rect.y, rect.width, totalHeight, component, style);
    let textY = rect.y + pad;
    for (const entry of prepared) {
      const fg = entry.color ?? validation.color(component.foreground, `/design/components/${componentName}/foreground`);
      if (entry.label) {
        doc.font(fontAlias(entry.textStyle)).fontSize(entry.textStyle.sizePt).fillColor(style.color("accent", "/design/tokens/accent"));
        doc.text(entry.label, rect.x + pad, textY, { width: Math.min(points(7), rect.width * 0.16), lineBreak: false });
      }
      const textX = rect.x + pad + indexIndent + (entry.label ? points(8) : 0);
      const textWidth = rect.width - pad * 2 - indexIndent - (entry.label ? points(8) : 0);
      textY = drawTextLines(doc, entry.lines, entry.textStyle, textX, textY, textWidth, fg);
      if (entry !== prepared.at(-1)) textY += points(pkg.design.geometry.componentGapMm);
    }
    currentPage.y = rect.y + totalHeight + points(component.marginMm + pkg.design.geometry.componentGapMm);
    if (fullWidth) currentPage.columnStartY = currentPage.y;
    if (indexLabel && component.variant === "index") {
      doc.font(fontAlias(typography.get(component.textRole))).fontSize(typography.get(component.textRole).sizePt).fillColor(style.color("accent", "/design/tokens/accent"));
      doc.text(indexLabel, rect.x + pad, rect.y + pad, { width: Math.min(points(8), rect.width * 0.15), lineBreak: false });
    }
  }

  function reviewTextRole(...roles) {
    return roles.find((role) => role && typography.has(role)) ?? pkg.design.components.reviewCard.textRole;
  }

  function drawReviewHeading(section, pg, cellWidth, cellHeight) {
    const heading = pkg.design.components.heading;
    const x = pg.contentX;
    const y = pg.bodyY;
    const background = style.color(heading.background, "/design/components/heading/background");
    const border = style.color(heading.borderColor, "/design/components/heading/borderColor");
    const accent = style.color("accent", "/design/tokens/accent");
    const feature = section.reviewLayout.pattern === "feature";
    const warm = Object.hasOwn(pkg.design.tokens, "warm") ? style.color("warm", "/design/tokens/warm") : "#c96745";
    const soft = Object.hasOwn(pkg.design.tokens, "accentSoft") ? style.color("accentSoft", "/design/tokens/accentSoft") : "#eaf3ef";
    const line = feature ? warm : border;
    doc.rect(x, y, cellWidth, cellHeight).fill(feature ? soft : background);
    doc.lineWidth(points(Math.max(0.2, heading.borderWidthMm))).strokeColor(line).rect(x, y, cellWidth, cellHeight).stroke();
    if (heading.variant === "index") doc.rect(x, y, points(1), cellHeight).fill(accent);
    if (heading.variant === "banner") doc.rect(x, y, cellWidth, points(1)).fill(accent);
    if (feature) doc.rect(x, y, cellWidth, points(1.4)).fill(line);

    const pad = points(Math.max(3.2, heading.paddingMm));
    const kickerRole = reviewTextRole("label", "caption", heading.textRole);
    const titleRole = reviewTextRole("heading1", heading.textRole);
    const introRole = reviewTextRole("caption", heading.textRole);
    const kicker = section.header?.kicker || "LISTENING NOTES";
    const title = section.title || "レビュー";
    const intro = section.header?.intro || "";
    const kickerLines = wrapText(doc, kicker, cellWidth - pad * 2 - points(11), typography.get(kickerRole));
    const titleBaseStyle = typography.get(titleRole);
    const titleStyle = titleRole === "heading1" ? titleBaseStyle : { ...titleBaseStyle, sizePt: Math.min(15, titleBaseStyle.sizePt), lineHeightPt: Math.min(20, Math.max(18, titleBaseStyle.lineHeightPt)) };
    const titleLines = wrapText(doc, title, cellWidth - pad * 2, titleStyle);
    const introLines = intro ? wrapText(doc, intro, cellWidth - pad * 2, typography.get(introRole)) : null;
    const kickerGap = points(2);
    const titleGap = points(intro ? 1.5 : 0);
    const totalHeight = kickerLines.lines.length * kickerLines.lineHeight + kickerGap
      + titleLines.lines.length * titleLines.lineHeight
      + (introLines ? titleGap + introLines.lines.length * introLines.lineHeight : 0);
    expect(totalHeight <= cellHeight - pad * 2, "CONTENT_OVERFLOW", `レビュー見出し「${title}」がグリッド枠に収まりません。`, `${sectionPointer(section)}/title`);
    let textY = y + (cellHeight - totalHeight) / 2;
    const kickerX = x + pad + points(11);
    const kickerWidth = cellWidth - pad * 2 - points(11);
    doc.lineWidth(points(0.3)).strokeColor(accent).moveTo(x + pad, textY + typography.get(kickerRole).sizePt * 0.65).lineTo(x + pad + points(8), textY + typography.get(kickerRole).sizePt * 0.65).stroke();
    drawTextLines(doc, kickerLines.lines, typography.get(kickerRole), kickerX, textY, kickerWidth, accent);
    textY += kickerLines.lines.length * kickerLines.lineHeight + kickerGap;
    drawTextLines(doc, titleLines.lines, titleStyle, x + pad, textY, cellWidth - pad * 2, style.color(heading.foreground, "/design/components/heading/foreground"));
    textY += titleLines.lines.length * titleLines.lineHeight;
    if (introLines) {
      textY += titleGap;
      drawTextLines(doc, introLines.lines, typography.get(introRole), x + pad, textY, cellWidth - pad * 2, style.color("muted", "/design/tokens/muted"));
    }
  }

  function drawReviewTags(tags, x, y, width) {
    const role = reviewTextRole("caption");
    const textStyle = typography.get(role);
    const accent = style.color("accent", "/design/tokens/accent");
    const soft = Object.hasOwn(pkg.design.tokens, "accentSoft")
      ? style.color("accentSoft", "/design/tokens/accentSoft")
      : "#eaf3ef";
    const horizontalPad = points(1.7);
    const verticalPad = points(0.65);
    const gap = points(1);
    let cursorX = x;
    let cursorY = y;
    let rowHeight = 0;
    for (const tag of tags) {
      doc.font(fontAlias(textStyle)).fontSize(textStyle.sizePt);
      const textWidth = doc.widthOfString(tag, { characterSpacing: textStyle.letterSpacingPt });
      const pillWidth = Math.min(width, Math.max(points(5), textWidth + horizontalPad * 2 + points(0.5)));
      const lines = wrapText(doc, tag, pillWidth - horizontalPad * 2, textStyle).lines;
      const pillHeight = lines.length * textStyle.lineHeightPt + verticalPad * 2;
      if (cursorX > x && cursorX + pillWidth > x + width) {
        cursorX = x;
        cursorY += rowHeight + gap;
        rowHeight = 0;
      }
      doc.roundedRect(cursorX, cursorY, pillWidth, pillHeight, pillHeight / 2).fill(soft);
      drawTextLines(doc, lines, textStyle, cursorX + horizontalPad, cursorY + verticalPad, pillWidth - horizontalPad * 2, accent);
      cursorX += pillWidth + gap;
      rowHeight = Math.max(rowHeight, pillHeight);
    }
    return cursorY + rowHeight;
  }

  function drawReviewCard(section, item, itemIndex, x, y, cellWidth, cellHeight) {
    const component = pkg.design.components.reviewCard;
    const pointer = `${sectionPointer(section)}/items/${itemIndex}`;
    drawComponentBox(doc, "reviewCard", x, y, cellWidth, cellHeight, component, style);
    const padding = points(3.2);
    const qrSize = Math.min(points(16), cellWidth * 0.2);
    const qrGap = points(3);
    const mainX = x + padding;
    const mainWidth = cellWidth - padding * 2 - qrSize - qrGap;
    const numberRole = reviewTextRole("label", "caption");
    const titleRole = reviewTextRole("heading2", component.textRole);
    const detailsRole = reviewTextRole("caption", component.textRole);
    const bodyRole = reviewTextRole("body", component.textRole);
    const numberStyle = typography.get(numberRole);
    const titleBaseStyle = typography.get(titleRole);
    const titleStyle = titleRole === "heading2" ? titleBaseStyle : { ...titleBaseStyle, sizePt: Math.max(12, titleBaseStyle.sizePt), lineHeightPt: Math.max(16, titleBaseStyle.lineHeightPt) };
    const detailsStyle = typography.get(detailsRole);
    const topY = y + padding;
    const numberWidth = points(7);
    const titleX = mainX + numberWidth;
    const titleWidth = mainWidth - numberWidth;
    const number = String(itemIndex + 1).padStart(2, "0");
    const numberColor = Object.hasOwn(pkg.design.tokens, "warm") ? style.color("warm", "/design/tokens/warm") : "#c96745";
    drawTextLines(doc, [number], numberStyle, mainX, topY + Math.max(0, (titleStyle.lineHeightPt - numberStyle.lineHeightPt) / 2), numberWidth - points(1), numberColor);
    const title = item.title || `レビュー ${itemIndex + 1}`;
    const titleLines = wrapText(doc, title, titleWidth, titleStyle);
    let cursorY = drawTextLines(doc, titleLines.lines, titleStyle, titleX, topY, titleWidth, style.color(component.foreground, "/design/components/reviewCard/foreground"));
    cursorY += points(0.6);

    const artistLine = [item.artist, item.circle].filter(Boolean).join(" · ");
    if (artistLine) {
      const artistResult = drawWrapped(doc, artistLine, detailsRole, style, { x: titleX, y: cursorY, width: titleWidth, bottom: y + cellHeight - padding }, style.color("muted", "/design/tokens/muted"));
      expect(!artistResult.overflow, "CONTENT_OVERFLOW", `レビュー「${title}」のアーティスト情報が枠に収まりません。`, pointer);
      cursorY = artistResult.y + points(0.8);
    }

    const factParts = [];
    if (item.event) factParts.push(`EVENT  ${item.event}`);
    if (item.album) factParts.push(`ALBUM  ${item.album}`);
    const facts = factParts.join("　");
    const difficulty = item.difficulty && item.difficulty !== "—" ? item.difficulty : "";
    const factsColor = style.color("muted", "/design/tokens/muted");
    const warmColor = Object.hasOwn(pkg.design.tokens, "warm") ? style.color("warm", "/design/tokens/warm") : "#c96745";
    if (facts || difficulty) {
      doc.font(fontAlias(detailsStyle)).fontSize(detailsStyle.sizePt);
      const spacing = detailsStyle.letterSpacingPt ?? 0;
      const factsWidth = facts ? doc.widthOfString(facts, { characterSpacing: spacing }) : 0;
      const difficultyWidth = difficulty
        ? doc.widthOfString("入手　", { characterSpacing: spacing }) + doc.widthOfString(difficulty, { characterSpacing: spacing })
        : 0;
      const inlineWidth = factsWidth + (facts && difficulty ? points(2) : 0) + difficultyWidth;
      const fitsInline = difficulty && (!facts || wrapText(doc, facts, titleWidth, detailsStyle).lines.length === 1) && inlineWidth <= titleWidth;
      if (facts && fitsInline) {
        drawTextLines(doc, [facts], detailsStyle, titleX, cursorY, titleWidth, factsColor);
        const difficultyX = titleX + factsWidth + points(2);
        const labelWidth = doc.widthOfString("入手　", { characterSpacing: spacing });
        drawTextLines(doc, ["入手　"], detailsStyle, difficultyX, cursorY, labelWidth, factsColor);
        drawTextLines(doc, [difficulty], detailsStyle, difficultyX + labelWidth, cursorY, difficultyWidth - labelWidth, warmColor);
        cursorY += detailsStyle.lineHeightPt + points(0.8);
      } else {
        if (facts) {
          const factResult = drawWrapped(doc, facts, detailsRole, style, { x: titleX, y: cursorY, width: titleWidth, bottom: y + cellHeight - padding }, factsColor);
          expect(!factResult.overflow, "CONTENT_OVERFLOW", `レビュー「${title}」の作品情報が枠に収まりません。`, pointer);
          cursorY = factResult.y;
        }
        if (difficulty) {
          const difficultyResult = drawWrapped(doc, `入手　${difficulty}`, detailsRole, style, { x: titleX, y: cursorY, width: titleWidth, bottom: y + cellHeight - padding }, factsColor);
          expect(!difficultyResult.overflow, "CONTENT_OVERFLOW", `レビュー「${title}」の難易度が枠に収まりません。`, pointer);
          const starsWidth = doc.widthOfString(difficulty, { characterSpacing: spacing });
          doc.font(fontAlias(detailsStyle)).fontSize(detailsStyle.sizePt).fillColor(warmColor);
          doc.text(difficulty, titleX + titleWidth - starsWidth, cursorY, { width: starsWidth, lineBreak: false, characterSpacing: spacing });
          cursorY = difficultyResult.y;
        }
        cursorY += points(0.8);
      }
    }

    if (item.tags?.length) cursorY = drawReviewTags(item.tags, titleX, cursorY, titleWidth);
    if (item.tags?.length || facts || difficulty || artistLine) cursorY += points(1.2);

    const boxX = x + cellWidth - padding - qrSize;
    const boxY = y + padding;
    if (item.qrImage) {
      const image = dataURLBuffer(item.qrImage, `${pointer}/qrImage`);
      if (image.mime === "image/webp") fail("UNSUPPORTED_IMAGE", "WebP画像のPDF配置は未対応です。PNGまたはJPEGに変換してください。", `${pointer}/qrImage`);
      doc.image(image.data, boxX, boxY, { fit: [qrSize, qrSize] });
      warnPlacedImage(image, `${pointer}/qrImage`, `レビューQR「${title}」`, qrSize, qrSize);
    } else {
      const qrBackground = "#f6f9f6";
      const qrBorder = "#c5d2ca";
      doc.roundedRect(boxX, boxY, qrSize, qrSize, points(1)).fill(qrBackground);
      doc.lineWidth(points(0.25)).strokeColor(qrBorder).roundedRect(boxX, boxY, qrSize, qrSize, points(1)).stroke();
      const qrRole = reviewTextRole("caption", component.textRole);
      const qrStyle = typography.get(qrRole);
      doc.font(fontAlias(qrStyle)).fontSize(qrStyle.sizePt).fillColor(style.color("accent", "/design/tokens/accent"));
      doc.text("QR", boxX, boxY + points(4.1), { width: qrSize, lineBreak: false, align: "center" });
      const fallback = drawWrapped(doc, "画像未設定", qrRole, style, { x: boxX + points(1), y: boxY + points(7), width: qrSize - points(2), bottom: boxY + qrSize - points(1) }, style.color("muted", "/design/tokens/muted"), { align: "center" });
      expect(!fallback.overflow, "CONTENT_OVERFLOW", `レビュー「${title}」のQR枠表示が収まりません。`, pointer);
    }

    const comment = String(item.comment ?? "");
    if (comment) {
      const ruleY = Math.max(cursorY, boxY + qrSize) + points(1.2);
      const commentX = x + points(8);
      const commentWidth = cellWidth - points(8) - padding;
      const commentRole = reviewTextRole("body", component.textRole);
      const commentStyle = typography.get(commentRole);
      doc.lineWidth(points(0.2)).strokeColor(style.color("line", "/design/tokens/line")).moveTo(x + padding, ruleY).lineTo(x + cellWidth - padding, ruleY).stroke();
      const result = drawWrapped(doc, comment, commentRole, style, { x: commentX, y: ruleY + points(2.1), width: commentWidth, bottom: y + cellHeight - padding }, style.color(component.foreground, "/design/components/reviewCard/foreground"));
      expect(!result.overflow, "CONTENT_OVERFLOW", `レビュー「${title}」がページ枠に収まりません。`, pointer);
      if (!commentStyle) fail("UNRESOLVED_TYPE_ROLE", "レビュー本文の書体ロールがありません。", pointer);
    }
  }

  function renderReview(section) {
    const { rows, columns, pattern } = section.reviewLayout;
    const slotGap = points(pkg.design.geometry.reviewGridGapMm);
    const cardComponent = pkg.design.components.reviewCard;
    const firstCapacity = Math.max(1, rows * columns - 1);
    const continuationCapacity = rows * columns;
    const perPage = [Math.min(section.items.length, firstCapacity)];
    let remaining = Math.max(0, section.items.length - firstCapacity);
    while (remaining > 0) { const count = Math.min(remaining, continuationCapacity); perPage.push(count); remaining -= count; }
    for (let pageIndex = 0; pageIndex < perPage.length; pageIndex++) {
      const pg = startPage(section);
      const slots = rows * columns;
      const cellWidth = (pg.contentWidth - slotGap * (columns - 1)) / columns;
      const cellHeight = (pg.bottom - pg.bodyY - slotGap * (rows - 1)) / rows;
      const includeHeading = pageIndex === 0;
      let itemIndex = pageIndex === 0 ? 0 : firstCapacity + (pageIndex - 1) * continuationCapacity;
      const firstSlot = includeHeading ? 1 : 0;
      if (includeHeading) {
        drawReviewHeading(section, pg, cellWidth, cellHeight);
      }
      const slotsToFill = Math.min(perPage[pageIndex], slots - firstSlot);
      for (let slot = 0; slot < slotsToFill; slot++, itemIndex++) {
        const slotIndex = slot + firstSlot;
        const row = Math.floor(slotIndex / columns);
        const column = slotIndex % columns;
        const x = pg.contentX + column * (cellWidth + slotGap);
        const y = pg.bodyY + row * (cellHeight + slotGap);
        const item = section.items[itemIndex];
        drawReviewCard(section, item, itemIndex, x, y, cellWidth, cellHeight);
      }
      if (!Number.isFinite(slots) || slots > rows * columns) fail("INVALID_REVIEW_LAYOUT", `レビュー配置パターン「${pattern}」に対応できません。`);
    }
  }

  function renderImageGroup(section, block, index, captionBlock) {
    const pointer = `${sectionPointer(section)}/blocks/${index}`;
    const image = dataURLBuffer(block.src, `${pointer}/src`);
    if (image.mime === "image/webp") fail("UNSUPPORTED_IMAGE", "WebP画像のPDF配置は未対応です。PNGまたはJPEGに変換してください。", `${pointer}/src`);
    if (captionBlock) expect(!captionBlock.breakBefore, "INVALID_CAPTION_BREAK", "画像キャプションは画像から改ページできません。", `${sectionPointer(section)}/blocks/${index + 1}/breakBefore`);
    const component = pkg.design.components.image;
    const caption = pkg.design.components.caption;
    const captionStyle = typography.get(caption.textRole);
    const rect = columnRect();
    const imagePad = points(component.paddingMm);
    const captionPad = points(caption.paddingMm);
    const captionLines = captionBlock ? wrapText(doc, captionBlock.text, rect.width - captionPad * 2, captionStyle) : null;
    const captionHeight = captionLines ? captionLines.lines.length * captionLines.lineHeight + captionPad * 2 : 0;
    const gap = points(pkg.design.geometry.componentGapMm);
    const width = rect.width - imagePad * 2;
    const naturalHeight = width * image.height / image.width;
    const columnCapacity = currentPage.bottom - currentPage.bodyY;
    const fixedHeight = imagePad * 2 + captionHeight + (captionBlock ? gap : 0) + points(component.marginMm);
    const maxImageHeight = columnCapacity - fixedHeight;
    if (maxImageHeight < points(5)) fail("CONTENT_OVERFLOW", `画像「${block.alt || index + 1}」とキャプションが一列に収まりません。`, pointer);
    const requestedHeight = Math.min(points(100), naturalHeight, maxImageHeight);
    const needed = requestedHeight + fixedHeight;
    if (currentPage.y + needed > currentPage.bottom) advanceColumn(section);
    let placement = columnRect();
    let remainingHeight = placement.bottom - placement.y;
    let availableImageHeight = remainingHeight - captionHeight - (captionBlock ? gap : 0) - points(component.marginMm) - imagePad * 2;
    if (availableImageHeight < points(5)) {
      advanceColumn(section);
      placement = columnRect();
      remainingHeight = placement.bottom - placement.y;
      availableImageHeight = remainingHeight - captionHeight - (captionBlock ? gap : 0) - points(component.marginMm) - imagePad * 2;
    }
    if (availableImageHeight < points(5)) fail("CONTENT_OVERFLOW", `画像「${block.alt || index + 1}」とキャプションを本文領域に配置できません。`, pointer);
    const imageBoxHeight = Math.min(requestedHeight, availableImageHeight);
    const box = { x: placement.x, y: placement.y, width: placement.width, height: imageBoxHeight + imagePad * 2 };
    drawComponentBox(doc, "image", box.x, box.y, box.width, box.height + captionHeight + (captionBlock ? gap : 0), component, style);
    const imageBox = { x: box.x + imagePad, y: box.y + imagePad, width: box.width - imagePad * 2, height: imageBoxHeight };
    const horizontal = component.positionX <= 0.25 ? "left" : component.positionX >= 0.75 ? "right" : "center";
    const vertical = component.positionY <= 0.25 ? "top" : component.positionY >= 0.75 ? "bottom" : "center";
    const fit = component.fit === "cover"
      ? { cover: [imageBox.width, imageBox.height], align: horizontal, valign: vertical }
      : { fit: [imageBox.width, imageBox.height], align: horizontal, valign: vertical };
    doc.image(image.data, imageBox.x, imageBox.y, fit);
    warnPlacedImage(image, `${pointer}/src`, `記事画像「${block.alt || block.id || index + 1}」`, imageBox.width, imageBox.height, component.fit);
    let endY = box.y + box.height;
    if (captionBlock) {
      endY += gap;
      const captionColor = validation.color(caption.foreground, "/design/components/caption/foreground");
      drawComponentBox(doc, "caption", placement.x, endY, placement.width, captionHeight, caption, style);
      endY = drawTextLines(doc, captionLines.lines, captionStyle, placement.x + captionPad, endY + captionPad, placement.width - captionPad * 2, captionColor);
      endY += points(caption.marginMm);
    }
    currentPage.y = endY + points(component.marginMm + pkg.design.geometry.componentGapMm);
  }

  function renderArticleBlock(section, block, index, captionBlock = null) {
    const pointer = `${sectionPointer(section)}/blocks/${index}`;
    if (!currentPage) startPage(section);
    if (block.type === "image") return renderImageGroup(section, block, index, captionBlock);
    const componentName = ({ heading: "heading", paragraph: "body", quote: "quote", caption: "caption", qa: "qa" })[block.type];
    const component = pkg.design.components[componentName];
    const componentColor = validation.color(component.foreground, `/design/components/${componentName}/foreground`);
    if (block.type === "paragraph") {
      flowText(section, block.text, component.textRole, componentColor, component, pointer);
      return;
    }
    if (block.type === "caption") fail("ORPHAN_CAPTION", "画像に属さないキャプションは出力できません。", pointer);
    if (block.type === "heading") {
      const role = block.level === 1 && typography.has("heading1") ? "heading1" : block.level === 2 && typography.has("heading2") ? "heading2" : component.textRole;
      const fullWidth = section.template === "feature" && block.level === 1;
      if (fullWidth && (currentPage.columnIndex > 0 || currentPage.y > currentPage.bodyY + 0.5)) advancePage(section);
      atomicTextBlock(section, [{ text: block.text, role }], "heading", component, pointer, { fullWidth, indexLabel: String(index + 1).padStart(2, "0") });
      return;
    }
    if (block.type === "quote") {
      const entries = [{ text: block.text, role: component.textRole }];
      if (block.attribution) entries.push({ text: `— ${block.attribution}`, role: pkg.design.components.caption.textRole });
      atomicTextBlock(section, entries, "quote", component, pointer);
      return;
    }
    if (block.type === "qa") {
      const qaRole = component.textRole;
      const entries = section.template === "interview"
        ? [{ label: "Q", text: block.question, role: qaRole }, { label: "A", text: block.answer, role: qaRole }]
        : [{ text: `Q　${block.question}`, role: qaRole }, { text: `A　${block.answer}`, role: qaRole }];
      atomicTextBlock(section, entries, "qa", component, pointer);
    }
  }

  function renderArticle(section) {
    currentPage = null;
    if (!section.blocks.length) { startPage(section); return; }
    for (let index = 0; index < section.blocks.length; index++) {
      const block = section.blocks[index];
      if (block.breakBefore && currentPage) advancePage(section);
      const caption = block.type === "image" && section.blocks[index + 1]?.type === "caption" ? section.blocks[index + 1] : null;
      renderArticleBlock(section, block, index, caption);
      if (caption) index++;
    }
  }

  async function finish() {
    expect(!fs.existsSync(outputPath), "OUTPUT_EXISTS", "出力先のPDFがすでにあります。別のパスを指定してください。", outputPath);
    const directory = path.dirname(outputPath);
    expect(fs.existsSync(directory), "OUTPUT_DIRECTORY_MISSING", `出力先フォルダーがありません: ${directory}`, outputPath);
    const tempPath = `${outputPath}.${process.pid}.tmp`;
    const out = fs.createWriteStream(tempPath, { flags: "wx" });
    const complete = new Promise((resolve, reject) => { out.on("finish", resolve); out.on("error", reject); doc.on("error", reject); });
    try {
      doc.pipe(out);
      for (const section of pkg.document.sections) {
        currentPage = null;
        if (section.type === "review") renderReview(section);
        else renderArticle(section);
      }
      doc.end();
      await complete;
      fs.renameSync(tempPath, outputPath);
    } catch (error) {
      out.destroy();
      if (fs.existsSync(tempPath)) fs.unlinkSync(tempPath);
      throw error;
    }
    return pages.length;
  }

  return { finish, imageWarnings };
}

function usage() {
  return [
    "Usage:",
    "  node pdf-generator/cli.js validate <input.tqpub.json>",
    "  node pdf-generator/cli.js render <input.tqpub.json> --output <output.pdf>",
  ].join("\n");
}

function emit(record, error = false) {
  const stream = error ? process.stderr : process.stdout;
  stream.write(`${JSON.stringify(record)}\n`);
}

async function readPackage(inputPath) {
  const resolved = path.resolve(inputPath);
  let source;
  try { source = fs.readFileSync(resolved, "utf8"); }
  catch (error) { throw new PackageError("INPUT_READ_ERROR", error.message, resolved); }
  let pkg;
  try { pkg = JSON.parse(source); }
  catch (error) { throw new PackageError("INVALID_JSON", `JSONを解析できません: ${error.message}`, resolved); }
  const validation = validatePackage(pkg);
  return { pkg, validation, resolved };
}

async function main(args) {
  const [command, inputPath, ...rest] = args;
  if (!command || command === "--help" || command === "-h") {
    process.stdout.write(`${usage()}\n`);
    return;
  }
  if (!["validate", "render"].includes(command) || !inputPath) throw new PackageError("USAGE", usage());
  const { pkg, validation, resolved } = await readPackage(inputPath);
  if (command === "validate") {
    emit({ event: "validated", input: resolved, packageVersion: pkg.packageVersion, sourceFormatVersion: pkg.sourceFormatVersion, sections: pkg.document.sections.length, fonts: [...validation.fonts.keys()], warnings: pkg.migrationWarnings, imagePreflightWarnings: validation.imageWarnings });
    return;
  }
  const outputIndex = rest.indexOf("--output");
  if (outputIndex < 0 || !rest[outputIndex + 1]) throw new PackageError("USAGE", usage());
  const outputPath = path.resolve(rest[outputIndex + 1]);
  if (path.extname(outputPath).toLowerCase() !== ".pdf") throw new PackageError("INVALID_OUTPUT", "出力先の拡張子は.pdfにしてください。", outputPath);
  const renderer = createRenderer(pkg, validation, outputPath);
  const pages = await renderer.finish();
  emit({ event: "rendered", input: resolved, output: outputPath, pages, warnings: pkg.migrationWarnings, imagePreflightWarnings: renderer.imageWarnings, limitations: ["PDF/Xなし", "CMYK変換なし", "日本語禁則は初期近似ルール", "WebP画像は未対応"] });
}

main(process.argv.slice(2)).catch((error) => {
  if (process.env.TQDON_DEBUG) process.stderr.write(`${error.stack}\n`);
  const record = { event: "error", code: error.code ?? "GENERATOR_ERROR", message: error.message, file: error.file ?? "", path: error.pointer ?? "" };
  emit(record, true);
  process.exitCode = error.code === "USAGE" ? 1 : 2;
});
