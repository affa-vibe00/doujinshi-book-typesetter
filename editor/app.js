const legacyDefault = {
  formatVersion: 1,
  settings: {
    bookTitle: "同人音楽派！",
    volume: "VOL.3",
    sectionTitle: "おすすめ楽曲紹介",
    season: "2025 WINTER",
    intro: "イベントで出会った作品から、耳に残った音や聴きどころを紹介します。",
    itemsPerPage: 3,
    startPage: 12,
  },
  reviews: [
    {
      title: "The Candy House", artist: "mew", circle: "mew", event: "M3-2025秋",
      album: "Sweet Nightmare", difficulty: "★☆☆", tags: ["中毒性", "エレクトロポップ", "ホーリーライズ"],
      comment: "甘い夢みたいな旋律の奥に、少し危ういエレクトロポップが覗く一枚。ツインボーカルの掛け合いと、ループするリズムが心地よく、気づけば何度も再生してしまいます。",
      url: "", qrImage: "",
    },
    {
      title: "ふしぎ巡り合う旅", artist: "水里 feat. ruha", circle: "Aqua Piece", event: "M3-2025秋",
      album: "見習い魔法使いの旅", difficulty: "★☆☆", tags: ["ケルト音楽", "ファンタジー", "軽快"],
      comment: "ケルト音楽の軽やかな旋律と、ファンタジーらしい笛の音色が印象的。旅の始まりを思わせる弾むリズムに、物語の景色がすっと広がります。ゲーム音楽が好きな人にもすすめたい一曲です。",
      url: "", qrImage: "",
    },
    {
      title: "あの夏の日", artist: "NO.1P", circle: "stellaris.", event: "M3-2025秋",
      album: "Recollection", difficulty: "★☆☆", tags: ["ポップス", "男性ボーカル", "ノスタルジック"],
      comment: "ギターとピアノを中心に描かれる、懐かしく澄んだミドルチューン。丁寧に重ねられた音が、夏の記憶をそっと呼び起こします。派手さよりも、曲の世界に自然と浸れるところが魅力です。",
      url: "", qrImage: "",
    },
  ],
};

const defaultPageSettings = {
  trimSize: { widthMm: 148, heightMm: 210 },
  bleedMm: 3,
  marginsMm: { inside: 12, outside: 12, top: 10, bottom: 10 },
  binding: "left",
  colorMode: "unspecified",
  startPage: 1,
  printProfileId: "standard",
  minSafeMarginMm: 5,
  colorResolutionDpi: 350,
  monochromeResolutionDpi: 600,
};
const PRINT_PROFILES = {
  standard: { name: "標準 (3mm / 5mm安全域)", description: "各社の代表的な推奨値を参考にした一般設定です。", bleedMm: 3, minSafeMarginMm: 5, colorResolutionDpi: 350, monochromeResolutionDpi: 600 },
  eikou: { name: "栄光", description: "A5本文は3mm塗り足し、カラー350dpi・モノクロ600dpi。縦式案内のノド17〜20mmを参考に内側余白18mmを設定します。", bleedMm: 3, minSafeMarginMm: 0, insideMarginMm: 18, colorResolutionDpi: 350, monochromeResolutionDpi: 600, source: "https://eikou.com/making/tateshiki/" },
  printon: { name: "プリントオン", description: "3mm塗り足し、カラー350dpi・モノクロ600dpi。安全域10mmは案内にある文字配置の目安です。", bleedMm: 3, minSafeMarginMm: 10, colorResolutionDpi: 350, monochromeResolutionDpi: 600, source: "https://www.print-on.jp/doujin/company/kisochishiki/kaizoudo.html" },
  starbooks: { name: "STARBOOKS", description: "塗り足し3mm。切れて困る文字・図柄は断裁線から5mm内側を推奨。", bleedMm: 3, minSafeMarginMm: 5, colorResolutionDpi: 350, monochromeResolutionDpi: 600, source: "https://www.starbooks.jp/manual/pdf/check_temp.pdf" },
  hope21: { name: "ホープツーワン", description: "塗り足し5mm推奨（3mmも受付）、断裁線から2mm以上、カラー350dpi・グレー/モノクロ600dpi。", bleedMm: 5, minSafeMarginMm: 2, colorResolutionDpi: 350, monochromeResolutionDpi: 600, source: "https://hope21.jp/creative-guide/data-guide/" },
  custom: { name: "カスタム設定", description: "数値を編集して保存できます。" },
};
const DESIGN_TEMPLATE_SCHEMA_VERSION = 2;
const PACKAGE_VERSION = 1;
const DESIGN_V2_DEFAULTS_VERSION = "design-v2-defaults-1";
const TYPOGRAPHY_DEFAULTS = {
  body: { fontId: "noto-sans-jp", weight: 400 },
  title: { fontId: "noto-serif-jp", weight: 700 },
  heading1: { fontId: "noto-serif-jp", weight: 700 },
  heading2: { fontId: "noto-sans-jp", weight: 600 },
  label: { fontId: "noto-sans-jp", weight: 600 },
  caption: { fontId: "noto-sans-jp", weight: 400 },
  folio: { fontId: "noto-sans-jp", weight: 400 },
};
const TYPOGRAPHY_ROLE_LABELS = {
  body: "本文", title: "ページタイトル", heading1: "大見出し", heading2: "小見出し",
  label: "ラベル", caption: "補足・キャプション", folio: "ノンブル",
};
const FONT_CATALOG = [
  { fontId: "noto-sans-jp", family: "Noto Sans JP", style: "Regular", version: "2.04;241114210129;non-release", license: "SIL-OFL-1.1", licenseUrl: "https://scripts.sil.org/OFL", sha256: "5113756f8a3b5d01b2211025e267c50121e3b36f465b7bbaf3cdaf4c3430bfd0", embedding: "subset", minWeight: 100, maxWeight: 900, file: "fonts/NotoSansJP-VF.ttf" },
  { fontId: "noto-serif-jp", family: "Noto Serif JP", style: "Regular", version: "2.02;241114204555;non-release", license: "SIL-OFL-1.1", licenseUrl: "https://scripts.sil.org/OFL", sha256: "b7e0d299a21bd2009eff27aca5e9508c75ab494de222f96bd0bbe355a8d8ced5", embedding: "subset", minWeight: 200, maxWeight: 900, file: "fonts/NotoSerifJP-VF.ttf" },
  { fontId: "mplus-2", family: "M PLUS 2", style: "Variable", version: "1.100;4bf69824e45a175b9121b248c46abff103569051", license: "SIL-OFL-1.1", licenseUrl: "https://scripts.sil.org/OFL", sha256: "0d9d9dd6e218900be7f1390ff6aae73686877f77c70a7e97466d94dfad3ddf59", embedding: "subset", minWeight: 100, maxWeight: 900, file: "fonts/MPLUS2-VF.ttf" },
  { fontId: "mplus-1-code", family: "M PLUS 1 Code", style: "Variable", version: "1.100;4bf69824e45a175b9121b248c46abff103569051", license: "SIL-OFL-1.1", licenseUrl: "https://scripts.sil.org/OFL", sha256: "ff68678c5bd7e9d9d6ab6d57e4355aabe30f6b8f8bff9bd59baf6a7807dcfd36", embedding: "subset", minWeight: 100, maxWeight: 700, file: "fonts/MPLUS1Code-VF.ttf" },
];
const BUILTIN_DESIGN_TEMPLATES = [
  {
    schemaVersion: 1, type: "doujin-page-design", id: "literary-editorial", name: "文芸誌・縦の流れ",
    description: "細い罫線と余白を使う、読み物中心の一段組デザイン。",
    layout: { header: "rule", articleColumns: 1 },
    components: { reviewCard: "rail", heading: "rule", quote: "rail", image: "frame", qa: "card", footer: "line" },
    colors: { ink: "#202523", muted: "#65716a", line: "#d8dfda", paper: "#FFFFFF", canvas: "#eef1ee", accent: "#267669", accentSoft: "#eaf3ef", warm: "#c96745", danger: "#a34333" },
  },
  {
    schemaVersion: 1, type: "doujin-page-design", id: "field-notes", name: "フィールドノート・二段組",
    description: "中央見出しと二段組で情報を整理する、ノート風デザイン。",
    layout: { header: "centered", articleColumns: 2 },
    components: { reviewCard: "plain", heading: "index", quote: "pull", image: "captioned", qa: "minimal", footer: "quiet" },
    colors: { ink: "#26313b", muted: "#62717b", line: "#cbd4d8", paper: "#FFFFFF", canvas: "#edf1f2", accent: "#315e78", accentSoft: "#e5eef2", warm: "#ad7232", danger: "#9e3d3d" },
  },
  {
    schemaVersion: 1, type: "doujin-page-design", id: "festival-poster", name: "フェスティバル・ポスター",
    description: "色面の見出しとカード型レビューを使う、イベント誌風デザイン。",
    layout: { header: "banner", articleColumns: 1 },
    components: { reviewCard: "poster", heading: "banner", quote: "boxed", image: "rounded", qa: "tagged", footer: "accent" },
    colors: { ink: "#342338", muted: "#746277", line: "#e4cddd", paper: "#FFFFFF", canvas: "#f5eaf4", accent: "#a62a78", accentSoft: "#f8e5f1", warm: "#e47739", danger: "#9c2840" },
  },
];
const BUILTIN_DESIGN_TEMPLATE_IDS = new Set(BUILTIN_DESIGN_TEMPLATES.map((template) => template.id));
const DEFAULT_DESIGN_TEMPLATE_ID = "literary-editorial";
const REVIEW_LAYOUT_DEFAULTS = {
  grid: { rows: 3, columns: 1 },
  feature: { rows: 3, columns: 2 },
};
const REVIEW_LAYOUT_LABELS = {
  grid: "A・見出しを1枠使う",
  feature: "C・大見出し＋グリッド",
};
const REVIEW_LAYOUT_DESCRIPTIONS = {
  grid: "初ページは左上の1枠に見出し、残りにレビューを置きます。続きはn×m枠すべてがレビューです。",
  feature: "初ページの左上に大きな見出し枠を置きます。枠線は各レビュー枠と同じグリッドに揃います。",
};
const DESIGN_TEMPLATE_CHOICES = {
  header: ["rule", "centered", "banner"],
  reviewCard: ["rail", "plain", "poster"],
  heading: ["rule", "index", "banner"],
  quote: ["rail", "pull", "boxed"],
  image: ["frame", "captioned", "rounded"],
  qa: ["card", "minimal", "tagged"],
  footer: ["line", "quiet", "accent"],
};
const DESIGN_OPTION_LABELS = {
  reviewCard: { rail: "左帯付き", plain: "上罫線のみ", poster: "色面カード" },
  heading: { rule: "下罫線", index: "番号付き", banner: "色面見出し" },
  quote: { rail: "左帯", pull: "上下罫線", boxed: "囲み" },
  image: { frame: "細枠", captioned: "キャプション強調", rounded: "角丸" },
  qa: { card: "カード", minimal: "罫線のみ", tagged: "丸ラベル" },
  footer: { line: "上罫線", quiet: "控えめ", accent: "アクセント帯" },
};
const sectionList = document.querySelector("#section-list");
const previewSpreads = document.querySelector("#preview-spreads");
const printPages = document.querySelector("#print-pages");
const previewFrame = document.querySelector("#preview-frame");
const notice = document.querySelector("#notice");
const importFile = document.querySelector("#import-file");
const flowMeasure = document.createElement("div");
flowMeasure.className = "flow-measure";
flowMeasure.setAttribute("aria-hidden", "true");
document.body.append(flowMeasure);
const printButton = document.querySelector("#print-button");
const designTemplateSelect = document.querySelector("#design-template-select");
const designTemplateEditor = document.querySelector("#design-template-editor");
const designTemplateFile = document.querySelector("#design-template-file");
const preflightList = document.querySelector("#preflight-list");
const preflightStatus = document.querySelector("#preflight-status");
const pdfCliStatus = document.querySelector("#pdf-cli-status");
const validatePdfButton = document.querySelector("#validate-pdf-button");
const generatePdfButton = document.querySelector("#generate-pdf-button");
const stopServerButton = document.querySelector("#stop-server-button");
let project = migrateLegacyProject(legacyDefault);
let projectSourceFormatVersion = 6;
let selectedSectionId = null;
let overflowWarnings = new Map();
let imageWarnings = new Map();
let previewRevision = 0;
const ARTICLE_IMAGE_MAX_BYTES = 8 * 1024 * 1024;

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function makeId(prefix) {
  const token = globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
  return `${prefix}-${token}`;
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
}

function safeURL(value) {
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) ? url.href : "";
  } catch {
    return "";
  }
}

function isImageDataURL(value) {
  return typeof value === "string" && /^data:image\/(png|jpeg|webp);base64,/i.test(value);
}

function imageDataURLSize(value) {
  const payload = value.split(",", 2)[1] ?? "";
  const padding = payload.endsWith("==") ? 2 : payload.endsWith("=") ? 1 : 0;
  return Math.max(0, Math.floor(payload.length * 3 / 4) - padding);
}

const DESIGN_COLOR_KEYS = ["ink", "muted", "line", "paper", "canvas", "accent", "accentSoft", "warm", "danger"];
const DESIGN_COMPONENT_KEYS = Object.keys(DESIGN_TEMPLATE_CHOICES).filter((key) => key !== "header");

function normalizeDesignTemplate(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("デザインテンプレートはJSONオブジェクトにしてください。");
  if (![1, DESIGN_TEMPLATE_SCHEMA_VERSION].includes(value.schemaVersion) || value.type !== "doujin-page-design") {
    throw new Error("デザインテンプレートの形式が違います。schemaVersion 1 または 2 の doujin-page-design を指定してください。");
  }
  const id = String(value.id ?? "").trim();
  const name = String(value.name ?? "").trim();
  if (!/^[a-z0-9][a-z0-9-]{2,63}$/i.test(id)) throw new Error("テンプレートIDは英数字とハイフンで3〜64文字にしてください。");
  if (!name || name.length > 48) throw new Error("テンプレート名は1〜48文字にしてください。");
  if (!value.layout || ![1, 2].includes(Number(value.layout.articleColumns)) || !DESIGN_TEMPLATE_CHOICES.header.includes(value.layout.header)) {
    throw new Error("ページ見出しまたは記事段組の選択肢が正しくありません。");
  }
  if (!value.components || DESIGN_COMPONENT_KEYS.some((key) => !DESIGN_TEMPLATE_CHOICES[key].includes(value.components[key]))) {
    throw new Error("部品の見せ方が定義済みの選択肢ではありません。");
  }
  if (!value.colors || DESIGN_COLOR_KEYS.some((key) => !/^#[0-9a-f]{6}$/i.test(value.colors[key] ?? ""))) {
    throw new Error("色は #RRGGBB 形式で指定してください。");
  }
  const typography = Object.fromEntries(Object.entries(TYPOGRAPHY_DEFAULTS).map(([role, defaults]) => {
    const input = value.typography?.[role] ?? defaults;
    const font = FONT_CATALOG.find((item) => item.fontId === input.fontId);
    const weight = Number(input.weight ?? defaults.weight);
    if (!font || !Number.isInteger(weight) || weight % 100 !== 0 || weight < font.minWeight || weight > font.maxWeight) {
      throw new Error(`書体ロール「${TYPOGRAPHY_ROLE_LABELS[role]}」の書体または太さが正しくありません。`);
    }
    return [role, { fontId: font.fontId, weight }];
  }));
  return {
    schemaVersion: DESIGN_TEMPLATE_SCHEMA_VERSION,
    type: "doujin-page-design",
    id,
    name,
    description: String(value.description ?? "").slice(0, 180),
    layout: { header: value.layout.header, articleColumns: Number(value.layout.articleColumns) },
    components: Object.fromEntries(DESIGN_COMPONENT_KEYS.map((key) => [key, value.components[key]])),
    colors: Object.fromEntries(DESIGN_COLOR_KEYS.map((key) => [key, value.colors[key].toLowerCase()])),
    typography,
  };
}

function normalizeCustomDesignTemplates(values = []) {
  if (!Array.isArray(values)) throw new Error("customDesignTemplatesは配列にしてください。");
  const ids = new Set(BUILTIN_DESIGN_TEMPLATE_IDS);
  return values.map((value) => {
    const template = normalizeDesignTemplate(value);
    if (ids.has(template.id)) throw new Error(`テンプレートID「${template.id}」が重複しています。`);
    ids.add(template.id);
    return template;
  });
}

function designTemplateById(id) {
  return [...BUILTIN_DESIGN_TEMPLATES, ...project.customDesignTemplates].find((template) => template.id === id)
    ?? BUILTIN_DESIGN_TEMPLATES[0];
}

function packageDesignComponent(variant, textRole, values = {}) {
  return {
    variant,
    textRole,
    background: values.background ?? "paper",
    foreground: values.foreground ?? "ink",
    borderColor: values.borderColor ?? "line",
    borderWidthMm: values.borderWidthMm ?? 0,
    paddingMm: values.paddingMm ?? 0,
    marginMm: values.marginMm ?? 0,
  };
}

function resolveDesignTemplateV2(template) {
  if (![1, DESIGN_TEMPLATE_SCHEMA_VERSION].includes(template.schemaVersion)) {
    throw new Error(`デザイン「${template.id}」のschemaVersion ${String(template.schemaVersion)}はパッケージへ変換できません。`);
  }
  const { layout, components, colors } = template;
  const typeStyle = (fontId, weight, sizePt, lineHeightPt, letterSpacingPt = 0, align = "start") => ({
    fontId, weight, sizePt, lineHeightPt, letterSpacingPt, align, kinsoku: "ja-standard-v1",
  });
  const componentGap = 3;
  const componentsV2 = {
    pageHeader: packageDesignComponent(layout.header, "title", {
      background: "paper", borderColor: layout.header === "banner" ? "accent" : "line",
      borderWidthMm: layout.header === "rule" ? 0.2 : 0, paddingMm: layout.header === "banner" ? 3 : 2,
    }),
    reviewCard: packageDesignComponent(components.reviewCard, "body", {
      background: components.reviewCard === "poster" ? "accentSoft" : "paper",
      borderColor: components.reviewCard === "rail" ? "accent" : "line",
      borderWidthMm: components.reviewCard === "rail" ? 0.8 : 0.2, paddingMm: 3,
    }),
    heading: packageDesignComponent(components.heading, "heading1", {
      background: components.heading === "banner" ? "accentSoft" : "paper",
      borderColor: components.heading === "banner" ? "accent" : "line",
      borderWidthMm: components.heading === "index" ? 0.4 : 0.2, paddingMm: 1.5,
    }),
    body: packageDesignComponent("plain", "body"),
    quote: packageDesignComponent(components.quote, "body", {
      background: components.quote === "boxed" ? "accentSoft" : "paper",
      borderColor: "accent", borderWidthMm: components.quote === "rail" ? 0.8 : 0.2, paddingMm: componentGap,
    }),
    image: {
      ...packageDesignComponent(components.image, "caption", {
        borderColor: "line", borderWidthMm: 0.2, paddingMm: 1,
      }),
      fit: "contain", positionX: 0.5, positionY: 0.5,
    },
    caption: packageDesignComponent("plain", "caption", { foreground: "muted" }),
    qa: packageDesignComponent(components.qa, "body", {
      background: components.qa === "card" ? "accentSoft" : "paper", borderColor: "line",
      borderWidthMm: components.qa === "minimal" ? 0.2 : 0.4, paddingMm: components.qa === "minimal" ? 1 : componentGap,
    }),
    footer: packageDesignComponent(components.footer, "folio", {
      background: components.footer === "accent" ? "accentSoft" : "paper",
      borderColor: components.footer === "accent" ? "accent" : "line", borderWidthMm: 0.2, paddingMm: 1,
    }),
  };
  return {
    schemaVersion: 2,
    type: "doujin-page-design",
    id: template.id,
    name: template.name,
    description: template.description,
    defaultsVersion: DESIGN_V2_DEFAULTS_VERSION,
    layout: { header: layout.header, articleColumns: layout.articleColumns, columnGapMm: 6 },
    geometry: { headerHeightMm: 18, contentInsetMm: 0, componentGapMm: componentGap, reviewGridGapMm: 3, footerHeightMm: 8 },
    typography: {
      body: typeStyle(template.typography?.body.fontId ?? "noto-sans-jp", template.typography?.body.weight ?? 400, 9, 14),
      title: typeStyle(template.typography?.title.fontId ?? "noto-serif-jp", template.typography?.title.weight ?? 700, 20, 26, 0.1),
      heading1: typeStyle(template.typography?.heading1.fontId ?? "noto-serif-jp", template.typography?.heading1.weight ?? 700, 16, 22),
      heading2: typeStyle(template.typography?.heading2.fontId ?? "noto-sans-jp", template.typography?.heading2.weight ?? 600, 12, 17),
      label: typeStyle(template.typography?.label.fontId ?? "noto-sans-jp", template.typography?.label.weight ?? 600, 8, 11),
      caption: typeStyle(template.typography?.caption.fontId ?? "noto-sans-jp", template.typography?.caption.weight ?? 400, 7, 10),
      folio: typeStyle(template.typography?.folio.fontId ?? "noto-sans-jp", template.typography?.folio.weight ?? 400, 7, 9),
    },
    tokens: {
      ...colors,
      spaceSmall: 1.5,
      spaceMedium: componentGap,
      spaceLarge: 6,
      borderThin: 0.2,
      borderStrong: 0.8,
    },
    components: componentsV2,
  };
}

function packageFeatures(documentData, design) {
  const features = new Set([
    design.layout.articleColumns === 2 ? "two-column" : "one-column",
    documentData.pageSettings.binding === "right" ? "right-binding" : "left-binding",
  ]);
  for (const section of documentData.sections) {
    if (section.type === "review") features.add("review");
    if (section.type === "article") {
      features.add(section.template);
      features.add("continued-article");
      if (section.blocks.some((block) => block.breakBefore)) features.add("explicit-page-break");
    }
    const images = section.type === "review"
      ? section.items.some((item) => Boolean(item.qrImage))
      : section.blocks.some((block) => block.type === "image" && Boolean(block.src));
    if (images) features.add("embedded-raster-image");
  }
  return [...features].sort();
}

async function createPublicationPackage(sourceFormatVersion = 6) {
  if (!Array.isArray(project.sections) || project.sections.length === 0) {
    throw new Error("パッケージに含めるセクションを1つ以上追加してください。");
  }
  const designSource = [...BUILTIN_DESIGN_TEMPLATES, ...project.customDesignTemplates]
    .find((template) => template.id === project.document.designTemplateId);
  if (!designSource) throw new Error(`選択中デザイン「${project.document.designTemplateId}」を解決できません。`);
  const design = resolveDesignTemplateV2(designSource);
  const documentV6 = {
    formatVersion: 6,
    document: clone(project.document),
    sections: clone(project.sections),
    customDesignTemplates: project.customDesignTemplates.map(resolveDesignTemplateV2),
  };
  await convertPublicationImages(documentV6.document.pageSettings, documentV6.sections);
  const migrationWarnings = sourceFormatVersion < 6
    ? [{ code: "legacy-document-upgraded", path: "$.formatVersion", message: `読み込み元v${sourceFormatVersion}をエディタの既存移行処理でv6へ正規化してからパッケージにしました。` }]
    : [];
  return {
    packageType: "tqdon-publication",
    packageVersion: PACKAGE_VERSION,
    sourceFormatVersion: 6,
    document: documentV6,
    design,
    renderContract: {
      contractVersion: 1,
      lengthUnit: "mm",
      fontSizeUnit: "pt",
      lineBreak: "unicode-linebreak-ja-v1",
      kinsoku: "ja-standard-v1",
      columnFlow: "top-to-bottom-left-to-right",
      blockFlow: "keep-block-with-caption-v1",
      pageOrder: "document-order-v1",
      bleedBox: "trim-plus-bleed-all-sides-v1",
      requiredFeatures: packageFeatures({ ...documentV6.document, sections: documentV6.sections }, design),
    },
    fontManifest: FONT_CATALOG.map(({ minWeight, maxWeight, file, ...manifest }) => manifest),
    migrationWarnings,
  };
}

function applyDesignTemplate(template = designTemplateById(project.document.designTemplateId)) {
  const root = document.documentElement;
  root.dataset.designHeader = template.layout.header;
  root.dataset.designColumns = String(template.layout.articleColumns);
  for (const key of DESIGN_COMPONENT_KEYS) root.dataset[`design${key[0].toUpperCase()}${key.slice(1)}`] = template.components[key];
  for (const key of DESIGN_COLOR_KEYS) root.style.setProperty(`--${key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`, template.colors[key]);
  for (const [role, defaults] of Object.entries(TYPOGRAPHY_DEFAULTS)) {
    const font = FONT_CATALOG.find((entry) => entry.fontId === (template.typography?.[role]?.fontId ?? defaults.fontId)) ?? FONT_CATALOG[0];
    const weight = template.typography?.[role]?.weight ?? defaults.weight;
    root.style.setProperty(`--font-${role}`, `"${font.family}", sans-serif`);
    root.style.setProperty(`--font-weight-${role}`, String(weight));
  }
}

function applyPageSettings() {
  const settings = project.document.pageSettings;
  const root = document.documentElement;
  root.style.setProperty("--trim-width", `${settings.trimSize.widthMm}mm`);
  root.style.setProperty("--trim-height", `${settings.trimSize.heightMm}mm`);
  root.style.setProperty("--bleed-size", `${settings.bleedMm}mm`);
  root.style.setProperty("--inside-margin", `${settings.marginsMm.inside}mm`);
  root.style.setProperty("--outside-margin", `${settings.marginsMm.outside}mm`);
  root.style.setProperty("--top-margin", `${settings.marginsMm.top}mm`);
  root.style.setProperty("--bottom-margin", `${settings.marginsMm.bottom}mm`);
  root.dataset.trimWidthMm = String(settings.trimSize.widthMm);
  root.dataset.trimHeightMm = String(settings.trimSize.heightMm);
  root.dataset.colorMode = settings.colorMode;
  let pageRule = document.querySelector("#print-page-rule");
  if (!pageRule) {
    pageRule = document.createElement("style");
    pageRule.id = "print-page-rule";
    document.head.append(pageRule);
  }
  pageRule.textContent = `@page { size: ${settings.trimSize.widthMm + settings.bleedMm * 2}mm ${settings.trimSize.heightMm + settings.bleedMm * 2}mm; margin: 0; }`;
}

function sheetLayoutStyle(pageNumber) {
  const settings = project.document.pageSettings;
  const side = spreadSide(pageNumber);
  const insideOnLeft = settings.binding === "left" ? side === "right" : side === "left";
  const left = insideOnLeft ? settings.marginsMm.inside : settings.marginsMm.outside;
  const right = insideOnLeft ? settings.marginsMm.outside : settings.marginsMm.inside;
  return `--sheet-left-margin:${left}mm;--sheet-right-margin:${right}mm`;
}

function readImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("画像を読み込めませんでした。"));
    reader.readAsDataURL(file);
  });
}

async function grayscaleImageDataURL(source) {
  const image = new Image();
  image.src = source;
  await image.decode();
  if (image.naturalWidth * image.naturalHeight > 40000000) {
    throw new Error("画像が大きすぎてモノクロ変換できません。40メガピクセル以下にしてください。");
  }
  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const context = canvas.getContext("2d", { alpha: true });
  if (!context) throw new Error("モノクロ画像を作成するためのCanvasを利用できません。");
  context.filter = "grayscale(1)";
  context.drawImage(image, 0, 0);
  const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
  let hasTransparency = false;
  for (let index = 3; index < pixels.length; index += 4) {
    if (pixels[index] < 255) { hasTransparency = true; break; }
  }
  const keepLossless = hasTransparency || source.startsWith("data:image/png;");
  const output = canvas.toDataURL(keepLossless ? "image/png" : "image/jpeg", 0.92);
  if (imageDataURLSize(output) > ARTICLE_IMAGE_MAX_BYTES) {
    throw new Error("モノクロ変換後の画像が8MiBを超えました。画像サイズを小さくしてください。");
  }
  return output;
}

async function convertPublicationImages(pageSettings, sections) {
  if (pageSettings.colorMode !== "monochrome") return;
  for (const section of sections) {
    if (section.type === "review") {
      for (const item of section.items) if (item.qrImage) item.qrImage = await grayscaleImageDataURL(item.qrImage);
    } else {
      for (const block of section.blocks) if (block.type === "image" && block.src) block.src = await grayscaleImageDataURL(block.src);
    }
  }
}

function setNotice(message, isError = false) {
  notice.textContent = message;
  notice.classList.toggle("error", isError);
}

function normalizeReview(value = {}) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("レビュー項目の形式が違います。JSONのレビュー配列を確認してください。");
  }
  const allowedImage = typeof value.qrImage === "string" && /^data:image\/(png|jpeg|webp);base64,/i.test(value.qrImage)
    ? value.qrImage
    : "";
  const tags = Array.isArray(value.tags) ? value.tags : String(value.tags ?? "").split(/[、,，]/);
  return {
    title: String(value.title ?? ""),
    artist: String(value.artist ?? ""),
    circle: String(value.circle ?? ""),
    event: String(value.event ?? ""),
    album: String(value.album ?? ""),
    difficulty: ["★☆☆", "★★☆", "★★★", "—"].includes(value.difficulty) ? value.difficulty : "★☆☆",
    tags: tags.map((tag) => String(tag).trim()).filter(Boolean).slice(0, 10),
    comment: String(value.comment ?? ""),
    url: String(value.url ?? ""),
    qrImage: allowedImage,
  };
}

function normalizeReviewLayout(value = {}) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("レビュー紙面設定の形式が違います。");
  }
  const pattern = value.pattern === "feature" ? "feature" : "grid";
  const rows = Number(value.rows);
  const columns = Number(value.columns);
  if (!Number.isInteger(rows) || rows < 2 || rows > 4 || !Number.isInteger(columns) || columns < 1 || columns > 2 || rows * columns > 8) {
    throw new Error("レビューの行数は2〜4、列数は1〜2、合計8枠以内にしてください。");
  }
  return { pattern, rows, columns };
}

function reviewLayoutHint(reviewLayout) {
  const firstPageCapacity = reviewLayout.rows * reviewLayout.columns - 1;
  return `${REVIEW_LAYOUT_DESCRIPTIONS[reviewLayout.pattern]}（初ページ${firstPageCapacity}件、続きは${reviewLayout.rows * reviewLayout.columns}件/ページ）`;
}

function normalizePageSettings(value = {}) {
  const margins = value.marginsMm ?? {};
  const trimSize = value.trimSize ?? {};
  const numberOr = (candidate, fallback) => Number.isFinite(Number(candidate)) ? Number(candidate) : fallback;
  return {
    trimSize: {
      widthMm: Math.max(50, Math.min(500, numberOr(trimSize.widthMm, defaultPageSettings.trimSize.widthMm))),
      heightMm: Math.max(50, Math.min(500, numberOr(trimSize.heightMm, defaultPageSettings.trimSize.heightMm))),
    },
    bleedMm: Math.max(0, Math.min(20, numberOr(value.bleedMm, defaultPageSettings.bleedMm))),
    marginsMm: {
      inside: Math.max(0, Math.min(100, numberOr(margins.inside, defaultPageSettings.marginsMm.inside))),
      outside: Math.max(0, Math.min(100, numberOr(margins.outside, defaultPageSettings.marginsMm.outside))),
      top: Math.max(0, Math.min(100, numberOr(margins.top, defaultPageSettings.marginsMm.top))),
      bottom: Math.max(0, Math.min(100, numberOr(margins.bottom, defaultPageSettings.marginsMm.bottom))),
    },
    binding: value.binding === "right" ? "right" : "left",
    colorMode: ["unspecified", "monochrome", "color"].includes(value.colorMode) ? value.colorMode : "unspecified",
    startPage: Math.max(1, Math.min(999, Number(value.startPage) || 1)),
    printProfileId: Object.hasOwn(PRINT_PROFILES, value.printProfileId) ? value.printProfileId : defaultPageSettings.printProfileId,
    minSafeMarginMm: Math.max(0, Math.min(50, numberOr(value.minSafeMarginMm, defaultPageSettings.minSafeMarginMm))),
    colorResolutionDpi: Math.max(72, Math.min(1200, numberOr(value.colorResolutionDpi, defaultPageSettings.colorResolutionDpi))),
    monochromeResolutionDpi: Math.max(72, Math.min(1200, numberOr(value.monochromeResolutionDpi, defaultPageSettings.monochromeResolutionDpi))),
  };
}

function migrateLegacyProject(value) {
  if (!value.settings || typeof value.settings !== "object" || Array.isArray(value.settings) || !Array.isArray(value.reviews)) {
    throw new Error("v1 JSONの形式が違います。設定とレビュー配列を確認してください。");
  }
  const settings = value.settings;
  const reviews = value.reviews.map(normalizeReview);
  return {
    document: {
      title: String(settings.bookTitle ?? ""),
      volume: String(settings.volume ?? ""),
      language: "ja",
      designTemplateId: DEFAULT_DESIGN_TEMPLATE_ID,
      pageSettings: normalizePageSettings({ startPage: settings.startPage }),
    },
    sections: [{
      id: "section-reviews-1",
      type: "review",
      title: String(settings.sectionTitle ?? "おすすめ楽曲紹介"),
      template: "review",
      reviewLayout: normalizeReviewLayout({ pattern: "grid", rows: Number(settings.itemsPerPage) === 2 ? 2 : 3, columns: 1 }),
      header: {
        kicker: String(settings.season ?? ""),
        intro: String(settings.intro ?? ""),
      },
      items: reviews,
    }],
    customDesignTemplates: [],
  };
}

function normalizeProjectData(value, formatVersion = 5) {
  if (!value.document || typeof value.document !== "object" || Array.isArray(value.document) || !Array.isArray(value.sections)) {
    throw new Error("JSONにはdocumentとsectionsが必要です。");
  }
  const ids = new Set();
  const reserveId = (id, label) => {
    if (typeof id !== "string" || !id.trim() || ids.has(id)) {
      throw new Error(`${label}のIDが空か重複しています。JSONを確認してください。`);
    }
    ids.add(id);
  };
  const sections = value.sections.map((section, sectionIndex) => {
    if (!section || typeof section !== "object" || Array.isArray(section)) {
      throw new Error(`${sectionIndex + 1}番目のセクションが正しくありません。`);
    }
    reserveId(section.id, `${sectionIndex + 1}番目のセクション`);
    if (section.type === "review") {
      if (!Array.isArray(section.items)) throw new Error(`レビュー「${String(section.title ?? "無題")}」のitemsが配列ではありません。`);
      return {
        id: section.id,
        type: "review",
        title: String(section.title ?? ""),
        template: "review",
        reviewLayout: formatVersion >= 5
          ? normalizeReviewLayout(section.reviewLayout ?? REVIEW_LAYOUT_DEFAULTS.grid)
          : normalizeReviewLayout({ pattern: "grid", rows: Number(section.itemsPerPage) === 2 ? 2 : 3, columns: 1 }),
        header: {
          kicker: String(section.header?.kicker ?? ""),
          intro: String(section.header?.intro ?? ""),
        },
        items: section.items.map(normalizeReview),
      };
    }
    if (section.type === "article") {
      if (!["column", "interview", "feature"].includes(section.template)) {
        throw new Error(`記事「${String(section.title ?? "無題")}」のテンプレートには対応していません。`);
      }
      const template = section.template;
      if (!Array.isArray(section.blocks)) throw new Error(`記事「${String(section.title ?? "無題")}」のblocksが配列ではありません。`);
      const blocks = section.blocks.map((block, blockIndex) => {
        if (!block || typeof block !== "object" || Array.isArray(block)) {
          throw new Error(`記事「${String(section.title ?? "無題")}」の${blockIndex + 1}番目のブロックが正しくありません。`);
        }
        reserveId(block.id, `記事「${String(section.title ?? "無題")}」のブロック`);
        const base = { id: block.id, type: block.type, breakBefore: block.breakBefore === true };
        switch (block.type) {
          case "heading":
            if (![1, 2].includes(Number(block.level))) throw new Error(`見出しブロック「${block.id}」のlevelは1または2にしてください。`);
            return { ...base, type: "heading", level: Number(block.level), text: String(block.text ?? "") };
          case "paragraph": return { ...base, type: "paragraph", text: String(block.text ?? "") };
          case "quote": return { ...base, type: "quote", text: String(block.text ?? ""), attribution: String(block.attribution ?? "") };
          case "image":
            if (block.src && !isImageDataURL(block.src)) throw new Error(`画像ブロック「${block.id}」はPNG/JPEG/WebPの埋め込み画像にしてください。`);
            if (block.src && imageDataURLSize(block.src) > ARTICLE_IMAGE_MAX_BYTES) throw new Error(`画像ブロック「${block.id}」は8MiB以下にしてください。`);
            return { ...base, type: "image", src: String(block.src ?? ""), alt: String(block.alt ?? "") };
          case "caption": return { ...base, type: "caption", text: String(block.text ?? "") };
          case "qa": return { ...base, type: "qa", question: String(block.question ?? ""), answer: String(block.answer ?? "") };
          default: throw new Error(`ブロック「${block.id}」の種別「${String(block.type)}」には対応していません。`);
        }
      });
      blocks.forEach((block, blockIndex) => {
        if (block.type === "caption" && blocks[blockIndex - 1]?.type !== "image") {
          throw new Error(`キャプション「${block.id}」は画像ブロックの直後に配置してください。`);
        }
      });
      return { id: section.id, type: "article", title: String(section.title ?? ""), template, blocks };
    }
    throw new Error(`${sectionIndex + 1}番目のセクション種別には対応していません。`);
  });
  const documentData = value.document;
  const customDesignTemplates = formatVersion >= 4 ? normalizeCustomDesignTemplates(value.customDesignTemplates ?? []) : [];
  const oldPresetToTemplate = { editorial: "literary-editorial", monochrome: "field-notes", festival: "festival-poster" };
  const designTemplateId = formatVersion >= 4
    ? String(documentData.designTemplateId ?? DEFAULT_DESIGN_TEMPLATE_ID)
    : oldPresetToTemplate[documentData.stylePreset] ?? DEFAULT_DESIGN_TEMPLATE_ID;
  const knownDesignIds = new Set([...BUILTIN_DESIGN_TEMPLATES, ...customDesignTemplates].map((template) => template.id));
  return {
    document: {
      title: String(documentData.title ?? ""),
      volume: String(documentData.volume ?? ""),
      language: String(documentData.language ?? "ja"),
      designTemplateId: knownDesignIds.has(designTemplateId) ? designTemplateId : DEFAULT_DESIGN_TEMPLATE_ID,
      pageSettings: normalizePageSettings(documentData.pageSettings),
    },
    sections,
    customDesignTemplates,
  };
}

function normalizeProject(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("JSONの形式が違います。保存した組版データを選んでください。");
  }
  if (value.formatVersion === 1) return migrateLegacyProject(value);
  if ([2, 3, 4, 5, 6].includes(value.formatVersion)) return normalizeProjectData(value, value.formatVersion);
  throw new Error(`formatVersion ${String(value.formatVersion ?? "なし")}には対応していません。v1〜v6のJSONを選んでください。`);
}

function field(label, fieldName, value, options = {}) {
  const { wide = false, multiline = false, type = "text", maxLength = 100, attr = "data-review-field" } = options;
  const control = multiline
    ? `<textarea ${attr}="${fieldName}" maxlength="${maxLength}">${escapeHTML(value)}</textarea>`
    : `<input ${attr}="${fieldName}" type="${type}" maxlength="${maxLength}" value="${escapeHTML(value)}">`;
  return `<label class="field${wide ? " field-wide" : ""}"><span>${label}</span>${control}</label>`;
}

function renderReviewEditor(review, sectionIndex, reviewIndex) {
  return `
    <details class="review-editor" data-review-index="${reviewIndex}" ${reviewIndex === 0 ? "open" : ""}>
      <summary>
        <span class="editor-index">${String(reviewIndex + 1).padStart(2, "0")}</span>
        <span class="editor-summary-title">${escapeHTML(review.title || "新しい作品")}</span>
      </summary>
      <div class="editor-body">
        <div class="editor-actions">
          <button class="button button-small" data-review-action="up" type="button" ${reviewIndex === 0 ? "disabled" : ""}>↑ 上へ</button>
          <button class="button button-small" data-review-action="down" type="button" ${reviewIndex === project.sections[sectionIndex].items.length - 1 ? "disabled" : ""}>↓ 下へ</button>
          <button class="button button-small danger" data-review-action="delete" type="button">削除</button>
        </div>
        <div class="editor-grid">
          ${field("作品名 / 曲名", "title", review.title, { maxLength: 80 })}
          ${field("アーティスト", "artist", review.artist, { maxLength: 60 })}
          ${field("サークル", "circle", review.circle, { maxLength: 60 })}
          ${field("イベント", "event", review.event, { maxLength: 36 })}
          ${field("収録作品", "album", review.album, { maxLength: 60 })}
          <label class="field"><span>入手難易度</span>
            <select data-review-field="difficulty">
              ${["★☆☆", "★★☆", "★★★", "—"].map((value) => `<option value="${value}" ${review.difficulty === value ? "selected" : ""}>${value}</option>`).join("")}
            </select>
          </label>
          ${field("キーワード（読点またはカンマ区切り）", "tags", review.tags.join("、"), { wide: true, maxLength: 100 })}
          ${field("紹介文", "comment", review.comment, { wide: true, multiline: true, maxLength: 500 })}
          ${field("作品ページURL（任意）", "url", review.url, { wide: true, type: "url", maxLength: 500 })}
          <label class="field field-wide">
            <span>QR画像（任意）</span>
            <span class="file-row">
              <input data-qr-file type="file" accept="image/png,image/jpeg,image/webp">
              <span class="qr-status">${review.qrImage ? "QR画像あり" : "画像を読み込むと紙面に配置します"}</span>
              ${review.qrImage ? `<button class="button button-small" data-review-action="remove-qr" type="button">画像を外す</button>` : ""}
            </span>
            <span class="field-hint">PNG・JPEG・WebP、2MB以下。画像はJSONに含めて保存できます。</span>
          </label>
        </div>
      </div>
    </details>`;
}

const articleBlockTypes = [
  ["heading", "見出し"], ["paragraph", "本文段落"], ["quote", "引用"], ["image", "画像"], ["qa", "Q&A"],
];

function renderArticleBlockFields(block) {
  const options = { wide: true, attr: "data-block-field" };
  switch (block.type) {
    case "heading":
      return `<label class="field"><span>見出しレベル</span><select data-block-field="level"><option value="1" ${block.level === 1 ? "selected" : ""}>大見出し</option><option value="2" ${block.level === 2 ? "selected" : ""}>小見出し</option></select></label>${field("見出し", "text", block.text, { ...options, wide: true, maxLength: 160 })}`;
    case "paragraph": return field("本文", "text", block.text, { ...options, multiline: true, maxLength: 5000 });
    case "quote": return `${field("引用", "text", block.text, { ...options, multiline: true, maxLength: 2000 })}${field("出典・話者", "attribution", block.attribution, { ...options, wide: true, maxLength: 100 })}`;
    case "image":
      return `<label class="field field-wide"><span>画像（PNG・JPEG・WebP、8MiB以下）</span><input data-article-image type="file" accept="image/png,image/jpeg,image/webp"><span class="article-image-status">${block.src ? "画像を読み込み済み" : "画像を選択してください"}</span>${block.src ? `<button class="button button-small" data-block-action="remove-image" type="button">画像を外す</button>` : ""}</label>${field("代替テキスト", "alt", block.alt, { ...options, wide: true, maxLength: 240 })}`;
    case "caption": return field("画像キャプション", "text", block.text, { ...options, maxLength: 300 });
    case "qa": return `${field("質問", "question", block.question, { ...options, multiline: true, maxLength: 1000 })}${field("回答", "answer", block.answer, { ...options, multiline: true, maxLength: 3000 })}`;
    default: return "";
  }
}

function renderArticleBlockEditor(block, section, sectionIndex, blockIndex) {
  const typeLabel = [...articleBlockTypes, ["caption", "キャプション"]].find(([type]) => type === block.type)?.[1] ?? block.type;
  const sectionBlockIndex = section.blocks.indexOf(block);
  const pairedWithCaption = block.type === "image" && section.blocks[sectionBlockIndex + 1]?.type === "caption";
  const pairedWithImage = block.type === "caption" && section.blocks[sectionBlockIndex - 1]?.type === "image";
  const groupStart = pairedWithImage ? sectionBlockIndex - 1 : sectionBlockIndex;
  const groupEnd = pairedWithCaption ? sectionBlockIndex + 1 : sectionBlockIndex;
  const canMoveUp = groupStart > 0;
  const canMoveDown = groupEnd < section.blocks.length - 1;
  return `
    <article class="article-block-editor" data-block-index="${blockIndex}" data-block-id="${escapeHTML(block.id)}">
      <div class="article-block-heading"><strong>${String(blockIndex + 1).padStart(2, "0")} · ${escapeHTML(typeLabel)}</strong>
        <div class="editor-actions">
          <button class="button button-small" data-block-action="up" type="button" ${canMoveUp ? "" : "disabled"}>↑</button>
          <button class="button button-small" data-block-action="down" type="button" ${canMoveDown ? "" : "disabled"}>↓</button>
          <button class="button button-small danger" data-block-action="delete" type="button">削除</button>
        </div>
      </div>
      <div class="article-block-fields">${renderArticleBlockFields(block)}</div>
      <label class="break-before-control"><input data-block-field="breakBefore" type="checkbox" ${block.breakBefore ? "checked" : ""}>このブロックの前で改ページ</label>
      <p class="block-overflow-warning" data-overflow-for="${escapeHTML(block.id)}" hidden></p>
    </article>`;
}

function renderSectionEditor(section, index) {
  const orderActions = `
    <button class="button button-small" data-section-action="up" type="button" ${index === 0 ? "disabled" : ""}>↑ 上へ</button>
    <button class="button button-small" data-section-action="down" type="button" ${index === project.sections.length - 1 ? "disabled" : ""}>↓ 下へ</button>
    <button class="button button-small danger" data-section-action="delete" type="button">セクション削除</button>`;
  if (section.type === "review") {
    const rowOptions = [2, 3, 4].map((rows) => `<option value="${rows}" ${section.reviewLayout.rows === rows ? "selected" : ""}>${rows}行</option>`).join("");
    const columnOptions = [1, 2].map((columns) => `<option value="${columns}" ${section.reviewLayout.columns === columns ? "selected" : ""}>${columns}列</option>`).join("");
    return `
      <section class="section-editor" id="selected-section-panel" role="tabpanel" aria-labelledby="section-tab-${index}" tabindex="0" data-section-index="${index}">
        <div class="section-editor-heading">
          <div><span class="section-type">レビュー</span><strong>${escapeHTML(section.title || "無題のレビュー")}</strong></div>
          <div class="section-actions">${orderActions}</div>
        </div>
        <div class="section-settings">
          ${field("セクション見出し", "title", section.title, { maxLength: 40, attr: "data-section-field" })}
          ${field("季節・発行時期", "kicker", section.header.kicker, { maxLength: 24, attr: "data-section-field" })}
          <label class="field"><span>紙面パターン</span>
            <select data-section-field="reviewPattern">${Object.entries(REVIEW_LAYOUT_LABELS).map(([value, label]) => `<option value="${value}" ${section.reviewLayout.pattern === value ? "selected" : ""}>${label}</option>`).join("")}</select>
          </label>
          <label class="field"><span>行数（n）</span><select data-section-field="reviewRows">${rowOptions}</select></label>
          <label class="field"><span>列数（m）</span><select data-section-field="reviewColumns">${columnOptions}</select></label>
          <p class="field-hint field-wide" data-review-layout-hint>${reviewLayoutHint(section.reviewLayout)}</p>
          <label class="field field-wide">
            <span>導入文</span><textarea data-section-field="intro" maxlength="130">${escapeHTML(section.header.intro)}</textarea>
          </label>
        </div>
        <div class="review-list-heading">
          <div><h3>作品 <span class="count-badge">${section.items.length}</span></h3><p>ページ内の空き枠はそのまま残ります。</p></div>
          <button class="button button-small" data-review-action="add" type="button">＋ 作品</button>
        </div>
        <div class="review-list">${section.items.map((review, reviewIndex) => renderReviewEditor(review, index, reviewIndex)).join("")}</div>
      </section>`;
  }
  return `
    <section class="section-editor" id="selected-section-panel" role="tabpanel" aria-labelledby="section-tab-${index}" tabindex="0" data-section-index="${index}">
      <div class="section-editor-heading">
        <div><span class="section-type">記事</span><strong>${escapeHTML(section.title || "無題の記事")}</strong></div>
        <div class="section-actions">${orderActions}</div>
      </div>
      <div class="section-settings article-settings">
        ${field("記事タイトル", "title", section.title, { maxLength: 80, attr: "data-section-field" })}
        <label class="field"><span>テンプレート</span>
          <select data-section-field="template">
            ${[["column", "コラム"], ["interview", "インタビュー"], ["feature", "特集"]].map(([value, label]) => `<option value="${value}" ${section.template === value ? "selected" : ""}>${label}</option>`).join("")}
          </select>
        </label>
      </div>
      <p class="article-editor-note" data-section-overflow="${escapeHTML(section.id)}">ブロック ${section.blocks.length} 件。テンプレートに合わせてページへ組版します。</p>
      <div class="block-toolbar" aria-label="記事ブロックの追加">
        ${articleBlockTypes.map(([type, label]) => `<button class="button button-small" data-add-block="${type}" type="button">＋ ${label}</button>`).join("")}
        ${section.blocks.at(-1)?.type === "image" ? `<button class="button button-small" data-add-block="caption" type="button">＋ キャプション</button>` : ""}
      </div>
      <div class="article-block-list">${section.blocks.map((block, blockIndex) => renderArticleBlockEditor(block, section, index, blockIndex)).join("")}</div>
    </section>`;
}

function renderEditor() {
  const selectedSection = project.sections.find((section) => section.id === selectedSectionId) ?? project.sections[0] ?? null;
  selectedSectionId = selectedSection?.id ?? null;
  sectionList.innerHTML = selectedSection
    ? `<nav class="section-tabs" role="tablist" aria-label="編集する記事・レビュー">
        ${project.sections.map((section, index) => {
          const selected = section.id === selectedSection.id;
          const kind = section.type === "review" ? "レビュー" : "記事";
          return `<button class="section-tab${selected ? " is-active" : ""}" id="section-tab-${index}" role="tab" aria-controls="selected-section-panel" aria-selected="${selected}" tabindex="${selected ? 0 : -1}" data-section-select="${index}" type="button">
            <span class="section-tab-kind">${kind} ${String(index + 1).padStart(2, "0")}</span>
            <span class="section-tab-title">${escapeHTML(section.title || (section.type === "review" ? "無題のレビュー" : "無題の記事"))}</span>
          </button>`;
        }).join("")}
      </nav>${renderSectionEditor(selectedSection, project.sections.indexOf(selectedSection))}`
    : `<p class="empty-sections">セクションがありません。レビューまたは記事を追加してください。</p>`;
  const designs = [...BUILTIN_DESIGN_TEMPLATES, ...project.customDesignTemplates];
  designTemplateSelect.innerHTML = designs.map((template) =>
    `<option value="${escapeHTML(template.id)}">${escapeHTML(template.name)}${BUILTIN_DESIGN_TEMPLATE_IDS.has(template.id) ? " · 内蔵" : " · カスタム"}</option>`,
  ).join("");
  document.querySelector('[data-document-field="title"]').value = project.document.title;
  document.querySelector('[data-document-field="volume"]').value = project.document.volume;
  designTemplateSelect.value = project.document.designTemplateId;
  const pageSettings = project.document.pageSettings;
  const pageControls = {
    startPage: pageSettings.startPage,
    widthMm: pageSettings.trimSize.widthMm,
    heightMm: pageSettings.trimSize.heightMm,
    bleedMm: pageSettings.bleedMm,
    binding: pageSettings.binding,
    colorMode: pageSettings.colorMode,
    printProfileId: pageSettings.printProfileId,
    minSafeMarginMm: pageSettings.minSafeMarginMm,
    colorResolutionDpi: pageSettings.colorResolutionDpi,
    monochromeResolutionDpi: pageSettings.monochromeResolutionDpi,
    insideMm: pageSettings.marginsMm.inside,
    outsideMm: pageSettings.marginsMm.outside,
    topMm: pageSettings.marginsMm.top,
    bottomMm: pageSettings.marginsMm.bottom,
  };
  const profileSelect = document.querySelector("#print-profile-select");
  profileSelect.innerHTML = Object.entries(PRINT_PROFILES).map(([id, profile]) =>
    `<option value="${id}">${escapeHTML(profile.name)}</option>`,
  ).join("");
  for (const [key, value] of Object.entries(pageControls)) document.querySelector(`[data-page-setting="${key}"]`).value = value;
  profileSelect.value = pageSettings.printProfileId;
  const activeProfile = PRINT_PROFILES[pageSettings.printProfileId] ?? PRINT_PROFILES.custom;
  const profileNote = document.querySelector("#print-profile-note");
  profileNote.textContent = activeProfile.source ? `${activeProfile.description} ` : activeProfile.description;
  if (activeProfile.source) {
    const sourceLink = document.createElement("a");
    sourceLink.href = activeProfile.source;
    sourceLink.target = "_blank";
    sourceLink.rel = "noreferrer";
    sourceLink.textContent = "公式仕様";
    profileNote.append(sourceLink);
  }
  renderDesignTemplateEditor();
}

function renderDesignTemplateEditor() {
  const template = designTemplateById(project.document.designTemplateId);
  const isCustom = !BUILTIN_DESIGN_TEMPLATE_IDS.has(template.id);
  const selectField = (label, key, values, current, display = (value) => value) => `
    <label class="field"><span>${label}</span><select data-design-field="${key}" ${isCustom ? "" : "disabled"}>
      ${values.map((value) => `<option value="${value}" ${value === current ? "selected" : ""}>${display(value)}</option>`).join("")}
    </select></label>`;
  designTemplateEditor.innerHTML = `
    <p class="design-template-description">${escapeHTML(template.description)}</p>
    ${isCustom ? `
      <div class="design-template-fields">
        <label class="field"><span>デザイン名</span><input data-design-field="name" maxlength="48" value="${escapeHTML(template.name)}"></label>
        <label class="field"><span>説明</span><input data-design-field="description" maxlength="180" value="${escapeHTML(template.description)}"></label>
        ${selectField("ページ見出し", "header", DESIGN_TEMPLATE_CHOICES.header, template.layout.header, (value) => ({ rule: "罫線", centered: "中央", banner: "色面" })[value])}
        ${selectField("記事の段組", "articleColumns", [1, 2], template.layout.articleColumns, (value) => `${value}段組`)}
        ${DESIGN_COMPONENT_KEYS.map((key) => selectField(
          ({ reviewCard: "レビューカード", heading: "記事見出し", quote: "引用", image: "画像", qa: "Q&A", footer: "ノンブル" })[key],
          key, DESIGN_TEMPLATE_CHOICES[key], template.components[key], (value) => DESIGN_OPTION_LABELS[key][value],
        )).join("")}
      </div>
      <h3 class="design-subheading">書体</h3>
      <p class="settings-note">本文・見出し・補足などの役割ごとに、書体と太さを選べます。日本語対応フォントはPDFにも埋め込みます。</p>
      <div class="design-typography-grid">${Object.entries(TYPOGRAPHY_ROLE_LABELS).map(([role, label]) => {
        const value = template.typography[role];
        const font = FONT_CATALOG.find((entry) => entry.fontId === value.fontId) ?? FONT_CATALOG[0];
        const fontOptions = FONT_CATALOG.map((entry) => `<option value="${entry.fontId}" ${entry.fontId === font.fontId ? "selected" : ""}>${escapeHTML(entry.family)}${entry.fontId === "mplus-1-code" ? " · 等幅" : ""}</option>`).join("");
        const weightOptions = FONT_CATALOG.find((entry) => entry.fontId === value.fontId);
        const weights = Array.from({ length: (weightOptions.maxWeight - weightOptions.minWeight) / 100 + 1 }, (_, index) => weightOptions.minWeight + index * 100);
        return `<div class="design-typography-role"><strong>${label}</strong>
          <label class="field"><span>フォント</span><select data-design-typography="${role}:fontId">${fontOptions}</select></label>
          <label class="field"><span>太さ</span><select data-design-typography="${role}:weight">${weights.map((weight) => `<option value="${weight}" ${weight === value.weight ? "selected" : ""}>${weight}</option>`).join("")}</select></label>
        </div>`;
      }).join("")}</div>
      <div class="design-color-grid">${DESIGN_COLOR_KEYS.map((key) => `
        <label class="design-color"><span>${({ ink: "本文", muted: "補助文字", line: "罫線", paper: "紙面", canvas: "背景", accent: "アクセント", accentSoft: "淡いアクセント", warm: "差し色", danger: "警告" })[key]}</span>
          <input data-design-color="${key}" type="color" value="${template.colors[key]}">
        </label>`).join("")}</div>`
      : `<p class="design-template-readonly">内蔵デザインは直接変更できません。複製すると部品構成と色を編集できます。</p>`}`;
  document.querySelector("#export-design-template").disabled = !template;
}

function replaceSelectedDesignTemplate(update) {
  const index = project.customDesignTemplates.findIndex((template) => template.id === project.document.designTemplateId);
  if (index < 0) return;
  const current = project.customDesignTemplates[index];
  const next = normalizeDesignTemplate({
    ...current,
    ...update,
    layout: { ...current.layout, ...update.layout },
    components: { ...current.components, ...update.components },
    colors: { ...current.colors, ...update.colors },
    typography: { ...current.typography, ...update.typography },
  });
  project.customDesignTemplates[index] = next;
  applyDesignTemplate(next);
  const option = designTemplateSelect.selectedOptions[0];
  if (option && update.name) option.textContent = `${next.name} · カスタム`;
  const description = designTemplateEditor.querySelector(".design-template-description");
  if (description && update.description !== undefined) description.textContent = next.description;
  renderPreview();
}

function renderPaperReview(review, number) {
  const safeLink = safeURL(review.url);
  const qr = review.qrImage && /^data:image\/(png|jpeg|webp);base64,/i.test(review.qrImage)
    ? `<img data-preflight-image="qr" src="${review.qrImage}" alt="${escapeHTML(review.title)}のQRコード">`
    : `<span class="paper-link-fallback">${safeLink ? "LINK" : "QR"}<small>${safeLink ? "作品ページ" : "画像未設定"}</small></span>`;
  const linkStart = safeLink
    ? `<a class="paper-link" href="${escapeHTML(safeLink)}" target="_blank" rel="noreferrer" aria-label="${escapeHTML(review.title)}の作品ページ">`
    : `<div class="paper-link" aria-label="QR画像欄">`;
  const linkEnd = safeLink ? "</a>" : "</div>";
  const tags = review.tags.map((tag) => `<span class="paper-tag">${escapeHTML(tag)}</span>`).join("");
  return `
    <article class="paper-review">
      <div class="paper-review-head"><span class="paper-number">${String(number).padStart(2, "0")}</span><h3 class="paper-work-title">${escapeHTML(review.title || "作品名")}</h3></div>
      <p class="paper-artist">${escapeHTML(review.artist || "アーティスト未入力")}${review.artist && review.circle ? " · " : ""}${escapeHTML(review.circle)}</p>
      <p class="paper-facts">
        ${review.event ? `<span><b>EVENT</b> ${escapeHTML(review.event)}</span>` : ""}
        ${review.album ? `<span><b>ALBUM</b> ${escapeHTML(review.album)}</span>` : ""}
        ${review.difficulty && review.difficulty !== "—" ? `<span><b>入手</b> <i class="paper-difficulty">${escapeHTML(review.difficulty)}</i></span>` : ""}
      </p>
      <div class="paper-tags">${tags}</div>
      <p class="paper-comment">${escapeHTML(review.comment || "紹介文を入力してください。")}</p>
      ${linkStart}${qr}${linkEnd}
    </article>`;
}

function groupArticleBlocks(blocks) {
  const groups = [];
  for (let index = 0; index < blocks.length; index += 1) {
    const group = [blocks[index]];
    if (blocks[index].type === "image" && blocks[index + 1]?.type === "caption") {
      group.push(blocks[index + 1]);
      index += 1;
    }
    groups.push({ blocks: group, breakBefore: group.some((block) => block.breakBefore) });
  }
  return groups;
}

function renderArticleBlock(block, template) {
  const className = `article-block article-block-${block.type}`;
  switch (block.type) {
    case "heading": return `<div class="${className} article-heading-level-${block.level}"><h${block.level}>${escapeHTML(block.text)}</h${block.level}></div>`;
    case "paragraph": return `<div class="${className}"><p>${escapeHTML(block.text)}</p></div>`;
    case "quote": return `<blockquote class="${className}"><p>${escapeHTML(block.text)}</p>${block.attribution ? `<cite>${escapeHTML(block.attribution)}</cite>` : ""}</blockquote>`;
    case "image":
      return `<figure class="${className}">${isImageDataURL(block.src) ? `<img data-preflight-image="article" data-image-block="${escapeHTML(block.id)}" src="${escapeHTML(block.src)}" alt="${escapeHTML(block.alt)}">` : `<div class="article-image-empty">画像を選択してください</div>`}</figure>`;
    case "caption": return `<div class="${className}"><p>${escapeHTML(block.text)}</p></div>`;
    case "qa": return `<section class="${className}"><h3 class="qa-question"><span>Q</span>${escapeHTML(block.question)}</h3><div class="qa-answer"><span class="qa-answer-label">A</span><p>${escapeHTML(block.answer)}</p></div></section>`;
    default: return "";
  }
}

function renderArticleGroup(group, template) {
  const columnStyle = group.columnIndex ? ` style="grid-column:${group.fullWidth ? "1 / -1" : group.columnIndex};grid-row:${group.rowIndex ?? "auto"}"` : "";
  return `<div class="article-flow-group${group.blocks.some((block) => block.type === "image") ? " contains-image" : ""}" data-flow-group="${escapeHTML(group.blocks[0].id)}"${columnStyle}>${group.blocks.map((block) => renderArticleBlock(block, template)).join("")}</div>`;
}

function renderArticlePageGroups(groups, template, columns, isOverflow) {
  if (columns !== 2 || isOverflow) return groups.map((group) => renderArticleGroup(group, template)).join("");
  return [1, 2].map((columnIndex) =>
    `<div class="article-column" data-article-column="${columnIndex}">${groups
      .filter((group) => group.columnIndex === columnIndex)
      .map((group) => renderArticleGroup({ ...group, columnIndex: undefined, rowIndex: undefined }, template)).join("")}</div>`,
  ).join("");
}

function renderArticleHeader(section, sectionPage) {
  const templateNames = { column: "COLUMN", interview: "INTERVIEW", feature: "FEATURE" };
  return `<header class="paper-head article-head"><div class="paper-eyebrow">${templateNames[section.template]}</div><h2 class="paper-title">${escapeHTML(section.title || "記事")}</h2><p class="paper-intro">${sectionPage ? "CONTINUED · 続き" : escapeHTML(templateNames[section.template])}</p></header>`;
}

function waitForFrame() {
  return new Promise((resolve) => requestAnimationFrame(resolve));
}

let measurementQueue = Promise.resolve();

function paginateArticleSection(section) {
  const snapshot = clone(section);
  const design = clone(designTemplateById(project.document.designTemplateId));
  const task = measurementQueue.then(() => measureArticleSection(snapshot, design));
  measurementQueue = task.catch(() => undefined);
  return task;
}

async function measureArticleSection(section, design) {
  const groups = groupArticleBlocks(section.blocks);
  const columnCount = design.layout.articleColumns;
  const measureSheet = document.createElement("article");
  measureSheet.className = `sheet article-sheet template-${section.template}`;
  measureSheet.innerHTML = `${renderArticleHeader(section, 0)}<section class="article-content template-${section.template}" data-columns="${columnCount}">${groups.map((group) => renderArticleGroup(group, section.template)).join("")}</section><footer class="paper-foot"><span></span><span></span></footer>`;
  flowMeasure.replaceChildren(measureSheet);
  if (document.fonts?.ready) await document.fonts.ready;
  const images = [...measureSheet.querySelectorAll("img")];
  const imageWarningBlockIds = new Set(groups.flatMap((group) => group.blocks
    .filter((block) => block.type === "image" && !isImageDataURL(block.src)).map((block) => block.id)));
  await Promise.all(images.map(async (image) => {
    try {
      if (image.decode) await image.decode();
      else if (!image.complete) await new Promise((resolve, reject) => {
        image.onload = resolve;
        image.onerror = reject;
      });
      if (!image.naturalWidth || !image.naturalHeight) imageWarningBlockIds.add(image.dataset.imageBlock);
    } catch {
      imageWarningBlockIds.add(image.dataset.imageBlock);
    }
  }));
  await waitForFrame();
  const content = measureSheet.querySelector(".article-content");
  if (columnCount === 2) [...content.children].forEach((group) => { group.style.gridColumn = "1"; });
  const availableHeight = content.getBoundingClientRect().height;
  if (availableHeight <= 0) throw new Error("記事ページの本文領域を測れませんでした。");
  const blockGap = Number.parseFloat(getComputedStyle(content).rowGap) || 0;
  const heights = [...content.children].map((group) => group.getBoundingClientRect().height);
  const pages = [];
  const overflowBlockIds = new Set();
  let currentPage = [];
  let usedHeights = Array(columnCount).fill(0);
  let groupCounts = Array(columnCount).fill(0);
  const finishPage = () => {
    pages.push(currentPage);
    currentPage = [];
    usedHeights = Array(columnCount).fill(0);
    groupCounts = Array(columnCount).fill(0);
  };

  groups.forEach((group, index) => {
    const height = heights[index];
    if (group.breakBefore && currentPage.length) finishPage();
    if (height > availableHeight + 0.25) {
      if (currentPage.length) finishPage();
      currentPage = [{ ...group, columnIndex: columnCount === 2 ? 1 : undefined, rowIndex: 1, fullWidth: columnCount === 2 }];
      group.blocks.forEach((block) => overflowBlockIds.add(block.id));
      finishPage();
      return;
    }
    if (columnCount === 1) {
      const nextHeight = usedHeights[0] + (groupCounts[0] ? blockGap : 0) + height;
      if (currentPage.length && nextHeight > availableHeight) finishPage();
      usedHeights[0] += (groupCounts[0] ? blockGap : 0) + height;
      groupCounts[0] += 1;
      currentPage.push(group);
      return;
    }
    let columnIndex = groupCounts[0] === 0 || usedHeights[0] + (groupCounts[0] ? blockGap : 0) + height <= availableHeight ? 0 : 1;
    let nextHeight = usedHeights[columnIndex] + (groupCounts[columnIndex] ? blockGap : 0) + height;
    if (columnIndex === 1 && groupCounts[1] && nextHeight > availableHeight) {
      finishPage();
      columnIndex = 0;
      nextHeight = height;
    } else if (columnIndex === 1 && !groupCounts[1] && nextHeight > availableHeight) {
      finishPage();
      columnIndex = 0;
      nextHeight = height;
    }
    const rowIndex = groupCounts[columnIndex] + 1;
    usedHeights[columnIndex] = nextHeight;
    groupCounts[columnIndex] += 1;
    currentPage.push({ ...group, columnIndex: columnIndex + 1, rowIndex });
  });
  if (currentPage.length || !pages.length) finishPage();
  flowMeasure.replaceChildren();
  return { pages, overflowBlockIds, imageWarningBlockIds };
}

function makePageRecords(articleLayouts) {
  const pages = [];
  const startPage = project.document.pageSettings.startPage;
  for (const [sectionIndex, section] of project.sections.entries()) {
    if (section.type === "review") {
      const { pattern, rows, columns } = section.reviewLayout;
      const gridCapacity = rows * columns;
      const firstPageCapacity = gridCapacity - 1;
      let itemStartIndex = 0;
      let sectionPage = 0;
      do {
        const capacity = sectionPage === 0 ? firstPageCapacity : gridCapacity;
        pages.push({
          section,
          sectionIndex,
          sectionPage,
          pageNumber: startPage + pages.length,
          itemStartIndex,
          items: section.items.slice(itemStartIndex, itemStartIndex + capacity),
        });
        itemStartIndex += capacity;
        sectionPage += 1;
      } while (itemStartIndex < section.items.length);
    } else {
      const layout = articleLayouts.get(section.id) ?? { pages: [[]], overflowBlockIds: new Set() };
      layout.pages.forEach((groups, sectionPage) => {
        const pageGroups = groups.map((group) => ({
          ...group,
          overflow: group.blocks.some((block) => layout.overflowBlockIds.has(block.id)),
        }));
        pages.push({
          section,
          sectionIndex,
          sectionPage,
          pageNumber: startPage + pages.length,
          items: [],
          groups: pageGroups,
          overflow: pageGroups.some((group) => group.overflow),
        });
      });
    }
  }
  return pages;
}

function renderSheet(page) {
  const { section, sectionPage, pageNumber } = page;
  const isFirst = sectionPage === 0;
  let heading = section.type === "article" ? renderArticleHeader(section, sectionPage) : "";
  let body;
  if (section.type === "review") {
    const { pattern, rows, columns } = section.reviewLayout;
    const gridCapacity = rows * columns;
    const hasGridHeading = isFirst;
    const slots = Array.from({ length: gridCapacity }, (_, slotIndex) => {
      const isHeadingSlot = hasGridHeading && slotIndex === 0;
      if (isHeadingSlot) {
        const headingStyle = pattern === "feature" ? " paper-grid-heading-feature" : " paper-grid-heading-simple";
        return `<div class="paper-review-slot paper-grid-slot" data-grid-slot="${slotIndex}"><header class="paper-grid-heading${headingStyle}"><div class="paper-eyebrow">${escapeHTML(section.header.kicker || "LISTENING NOTES")}</div><h2 class="paper-title">${escapeHTML(section.title || "レビュー")}</h2><p class="paper-intro">${escapeHTML(section.header.intro)}</p></header></div>`;
      }
      const itemIndex = slotIndex - (hasGridHeading ? 1 : 0);
      const item = page.items[itemIndex];
      const itemNumber = page.itemStartIndex + itemIndex + 1;
      return `<div class="paper-review-slot paper-grid-slot" data-grid-slot="${slotIndex}">${item ? renderPaperReview(item, itemNumber) : ""}</div>`;
    }).join("");
    const headingClass = pattern === "feature" ? " paper-cards-feature" : pattern === "grid" ? " paper-cards-grid-heading" : "";
    body = `<section class="paper-cards${headingClass}" data-grid-rows="${rows}" data-grid-columns="${columns}" style="--grid-rows:${rows};--grid-columns:${columns}" aria-label="作品レビュー">${slots}</section>`;
  } else {
    const columns = designTemplateById(project.document.designTemplateId).layout.articleColumns;
    body = `<section class="article-content template-${section.template}${page.overflow ? " is-overflow" : ""}" data-columns="${columns}">${renderArticlePageGroups(page.groups ?? [], section.template, columns, page.overflow)}</section>`;
  }
  const label = section.type === "review" ? "REVIEW" : "ARTICLE";
  const articleClass = section.type === "article" ? ` article-sheet template-${section.template}${page.overflow ? " overflow-sheet" : ""}` : "";
  return `<article class="sheet${articleClass}" data-page-number="${pageNumber}" style="${sheetLayoutStyle(pageNumber)}" aria-label="${escapeHTML(section.title)} ${pageNumber}ページ">${heading}${body}<footer class="paper-foot"><span><strong>${escapeHTML(project.document.title)}</strong>　${escapeHTML(project.document.volume)}</span><span>${label}　/　${pageNumber}${!isFirst && section.type === "article" ? "　続き" : ""}</span></footer></article>`;
}

function spreadIndex(pageNumber) {
  const pageOffset = pageNumber - project.document.pageSettings.startPage;
  return Math.floor(pageOffset / 2);
}

function spreadSide(pageNumber) {
  const pageOffset = pageNumber - project.document.pageSettings.startPage;
  const firstPageIsLeft = project.document.pageSettings.binding === "left";
  if (pageOffset % 2 === 0) return firstPageIsLeft ? "left" : "right";
  return firstPageIsLeft ? "right" : "left";
}

function applyOverflowWarnings(articleLayouts) {
  overflowWarnings = new Map([...articleLayouts.entries()].map(([sectionId, layout]) => [sectionId, layout.overflowBlockIds]));
  imageWarnings = new Map([...articleLayouts.entries()].map(([sectionId, layout]) => [sectionId, layout.imageWarningBlockIds]));
  document.querySelectorAll("[data-overflow-for]").forEach((warning) => {
    const blockId = warning.dataset.overflowFor;
    const overflowing = [...overflowWarnings.values()].some((ids) => ids.has(blockId));
    const invalidImage = [...imageWarnings.values()].some((ids) => ids.has(blockId));
    warning.hidden = !overflowing && !invalidImage;
    warning.textContent = overflowing
      ? "このブロックは本文領域に収まりません。内容を短くするか、画像の高さを抑えてください。"
      : invalidImage ? "画像を読み込めていません。画像ファイルを選ぶか、この画像ブロックを削除してください。" : "";
  });
  document.querySelectorAll("[data-section-overflow]").forEach((note) => {
    const ids = overflowWarnings.get(note.dataset.sectionOverflow) ?? new Set();
    const missingImages = imageWarnings.get(note.dataset.sectionOverflow) ?? new Set();
    const section = project.sections.find((item) => item.id === note.dataset.sectionOverflow);
    note.classList.toggle("has-overflow-warning", ids.size > 0 || missingImages.size > 0);
    note.textContent = ids.size || missingImages.size
      ? `領域超過 ${ids.size}件、画像未設定・読込エラー ${missingImages.size}件。修正してください。`
      : `ブロック ${section?.blocks.length ?? 0} 件。ページへ組版しています。`;
  });
}

function updatePreflight() {
  const settings = project.document.pageSettings;
  const activeProfile = PRINT_PROFILES[settings.printProfileId] ?? PRINT_PROFILES.custom;
  const checks = [];
  const width = settings.trimSize.widthMm;
  const height = settings.trimSize.heightMm;
  const margins = settings.marginsMm;
  const contentWidth = width - margins.inside - margins.outside;
  const contentHeight = height - margins.top - margins.bottom;
  checks.push({
    level: contentWidth > 0 && contentHeight > 0 ? "ok" : "error",
    text: `仕上がり ${width} × ${height} mm。本文領域 ${contentWidth} × ${contentHeight} mm。`,
  });
  checks.push({
    level: settings.bleedMm > 0 ? "warning" : "ok",
    text: settings.bleedMm > 0
      ? `塗り足し ${settings.bleedMm} mmをページ寸法に含めています。本文内容は裁ち落とし領域まで延びません。`
      : "塗り足し 0 mm。",
  });
  const shortMargins = Object.entries({
    内側: margins.inside, 外側: margins.outside, 上: margins.top, 下: margins.bottom,
  }).filter(([, value]) => value < settings.minSafeMarginMm);
  checks.push({
    level: shortMargins.length ? "warning" : "ok",
    text: `プロファイル「${activeProfile.name}」の断裁安全域目安は${settings.minSafeMarginMm} mm。${shortMargins.length ? `${shortMargins.map(([label, value]) => `${label}${value}mm`).join("・")}が目安未満です。` : "各余白は目安以上です。"}`,
  });
  checks.push({
    level: settings.colorMode === "unspecified" ? "warning" : "ok",
    text: settings.colorMode === "unspecified"
      ? "カラー方式が未指定です。印刷所の指定を確認してください。"
      : settings.colorMode === "monochrome"
        ? "カラー方式: モノクロ。プレビュー・印刷・PDF用画像をグレースケール化します。"
        : "カラー方式: カラー。デザイン色と配置画像の色を保持します。",
  });
  const images = [...previewSpreads.querySelectorAll("img[data-preflight-image]")];
  const imageResolutionDpi = settings.colorMode === "monochrome" ? settings.monochromeResolutionDpi : settings.colorResolutionDpi;
  if (!images.length) checks.push({ level: "ok", text: "配置画像なし。" });
  for (const image of images) {
    const css = getComputedStyle(image);
    const widthMm = Number.parseFloat(css.width) * 25.4 / 96;
    const heightMm = Number.parseFloat(css.height) * 25.4 / 96;
    const dpi = Math.min(image.naturalWidth / widthMm, image.naturalHeight / heightMm) * 25.4;
    const label = image.dataset.preflightImage === "qr" ? "レビューQR画像" : `記事画像「${image.alt || "代替テキストなし"}」`;
    checks.push({
      level: !image.complete || !image.naturalWidth || !Number.isFinite(dpi) ? "error" : dpi < imageResolutionDpi ? "warning" : "ok",
      text: `${label}: ${Number.isFinite(dpi) ? `実効約${Math.round(dpi)} dpi` : "解像度を確認できません"}（選択設定の目安${imageResolutionDpi} dpi以上）。`,
    });
  }
  preflightList.innerHTML = checks.map((check) => `<li class="preflight-${check.level}">${escapeHTML(check.text)}</li>`).join("");
  const hasError = checks.some((check) => check.level === "error");
  const hasWarning = checks.some((check) => check.level === "warning");
  preflightStatus.textContent = hasError ? "要修正" : hasWarning ? "要確認" : "確認済み";
  preflightStatus.dataset.level = hasError ? "error" : hasWarning ? "warning" : "ok";
}

async function renderPreview() {
  const revision = ++previewRevision;
  printButton.disabled = true;
  applyPageSettings();
  try {
    const articleLayouts = new Map();
    for (const section of project.sections) {
      if (section.type === "article") articleLayouts.set(section.id, await paginateArticleSection(section));
    }
    if (revision !== previewRevision) return;
    const pages = makePageRecords(articleLayouts);
    const spreads = new Map();
    for (const page of pages) {
      const index = spreadIndex(page.pageNumber);
      if (!spreads.has(index)) spreads.set(index, { left: null, right: null });
      const spread = spreads.get(index);
      spread[spreadSide(page.pageNumber)] = page;
    }
    previewSpreads.innerHTML = [...spreads.values()].map((spread) => `
      <div class="spread-pair">
        ${spread.left ? `<div class="sheet-shell${spread.left.overflow ? " is-overflow" : ""}">${renderSheet(spread.left)}</div>` : `<div class="spread-blank" aria-label="組版対象外">対象外</div>`}
        ${spread.right ? `<div class="sheet-shell${spread.right.overflow ? " is-overflow" : ""}">${renderSheet(spread.right)}</div>` : `<div class="spread-blank" aria-label="組版対象外">対象外</div>`}
      </div>`).join("");
    printPages.innerHTML = pages.map((page) => `<div class="sheet-shell${page.overflow ? " is-overflow" : ""}">${renderSheet(page)}</div>`).join("");
    updatePreflight();
    document.querySelector("#page-count").textContent = `${pages.length}ページ · ${spreads.size}見開き`;
    const bindingLabel = project.document.pageSettings.binding === "left" ? "左綴じ" : "右綴じ";
    document.querySelector("#preview-heading").textContent = `${bindingLabel}見開き`;
    document.querySelector(".preview-hint").textContent = project.document.pageSettings.binding === "left"
      ? "文書のページ順に、左ページから右ページへ配置します。記事はブロック単位で改ページします。"
      : "文書のページ順に、右ページから左ページへ配置します。記事はブロック単位で改ページします。";
    updatePreviewScale();
    applyOverflowWarnings(articleLayouts);
    const overflowCount = [...articleLayouts.values()].reduce((total, layout) => total + layout.overflowBlockIds.size, 0);
    const imageWarningCount = [...articleLayouts.values()].reduce((total, layout) => total + layout.imageWarningBlockIds.size, 0);
    const longCount = project.sections.filter((section) => section.type === "review")
      .flatMap((section) => section.items).filter((review) => review.comment.length > 180).length;
    if (overflowCount) setNotice(`${overflowCount}個の記事ブロックが本文領域を超えています。修正するまで印刷できません。`, true);
    else if (imageWarningCount) setNotice(`${imageWarningCount}個の記事画像が未設定か読み込めません。修正するまで印刷できません。`, true);
    else if (longCount) setNotice(`紹介文が180字を超える作品が${longCount}件あります。各枠内の収まりをご確認ください。`);
    else setNotice("入力内容はこのブラウザー内で処理されます。");
    printButton.disabled = false;
  } catch (error) {
    if (revision === previewRevision) {
      setNotice(`プレビューを組版できませんでした: ${error.message}`, true);
    }
  }
}

function updatePreviewScale() {
  if (!previewFrame) return;
  const naturalSpreadWidth = (project.document.pageSettings.trimSize.widthMm * 2 / 25.4) * 96;
  const scale = Math.min(1, previewFrame.clientWidth / naturalSpreadWidth);
  previewFrame.style.setProperty("--preview-scale", String(scale));
  requestAnimationFrame(() => {
    previewSpreads.querySelectorAll(".sheet-shell.is-overflow").forEach((shell) => {
      const sheet = shell.querySelector(".sheet");
      if (sheet) shell.style.height = `${sheet.scrollHeight * scale}px`;
    });
  });
}

function moveSection(index, offset) {
  const target = index + offset;
  if (target < 0 || target >= project.sections.length) return;
  [project.sections[index], project.sections[target]] = [project.sections[target], project.sections[index]];
  renderEditor();
  renderPreview();
}

function addReviewSection() {
  const section = {
    id: makeId("section-review"), type: "review", title: "おすすめ楽曲紹介", template: "review",
    reviewLayout: { pattern: "grid", rows: 3, columns: 1 }, header: { kicker: "", intro: "" }, items: [],
  };
  project.sections.push(section);
  selectedSectionId = section.id;
  renderEditor();
  renderPreview();
}

function addArticleSection() {
  const section = { id: makeId("section-article"), type: "article", title: "新しい記事", template: "column", blocks: [] };
  project.sections.push(section);
  selectedSectionId = section.id;
  renderEditor();
  renderPreview();
}

function makeArticleBlock(type) {
  const base = { id: makeId("block"), type, breakBefore: false };
  switch (type) {
    case "heading": return { ...base, level: 1, text: "新しい見出し" };
    case "paragraph": return { ...base, text: "本文を入力してください。" };
    case "quote": return { ...base, text: "引用文を入力してください。", attribution: "" };
    case "image": return { ...base, src: "", alt: "" };
    case "caption": return { ...base, text: "画像の説明" };
    case "qa": return { ...base, question: "質問を入力してください。", answer: "回答を入力してください。" };
    default: throw new Error(`ブロック種別 ${type} には対応していません。`);
  }
}

function moveArticleBlock(section, blockId, offset) {
  const groups = groupArticleBlocks(section.blocks);
  const index = groups.findIndex((group) => group.blocks.some((block) => block.id === blockId));
  const target = index + offset;
  if (index < 0 || target < 0 || target >= groups.length) return;
  [groups[index], groups[target]] = [groups[target], groups[index]];
  section.blocks = groups.flatMap((group) => group.blocks);
}

function readDocumentControl(control) {
  if (control.matches("[data-document-field]")) {
    project.document[control.dataset.documentField] = control.value;
  } else if (control.matches("[data-page-setting]")) {
    const settings = project.document.pageSettings;
    const number = Number(control.value);
    switch (control.dataset.pageSetting) {
      case "startPage": settings.startPage = Math.max(1, Math.min(999, number || 1)); break;
      case "widthMm": settings.trimSize.widthMm = Math.max(50, Math.min(500, number || 148)); break;
      case "heightMm": settings.trimSize.heightMm = Math.max(50, Math.min(500, number || 210)); break;
      case "bleedMm": settings.bleedMm = Math.max(0, Math.min(20, number || 0)); break;
      case "insideMm": settings.marginsMm.inside = Math.max(0, Math.min(100, number || 0)); break;
      case "outsideMm": settings.marginsMm.outside = Math.max(0, Math.min(100, number || 0)); break;
      case "topMm": settings.marginsMm.top = Math.max(0, Math.min(100, number || 0)); break;
      case "bottomMm": settings.marginsMm.bottom = Math.max(0, Math.min(100, number || 0)); break;
      case "binding": settings.binding = control.value === "right" ? "right" : "left"; break;
      case "colorMode": settings.colorMode = ["monochrome", "color"].includes(control.value) ? control.value : "unspecified"; break;
      case "printProfileId": settings.printProfileId = Object.hasOwn(PRINT_PROFILES, control.value) ? control.value : "custom"; break;
      case "minSafeMarginMm": settings.minSafeMarginMm = Math.max(0, Math.min(50, number || 0)); settings.printProfileId = "custom"; break;
      case "colorResolutionDpi": settings.colorResolutionDpi = Math.max(72, Math.min(1200, number || 350)); settings.printProfileId = "custom"; break;
      case "monochromeResolutionDpi": settings.monochromeResolutionDpi = Math.max(72, Math.min(1200, number || 600)); settings.printProfileId = "custom"; break;
    }
    if (["bleedMm", "minSafeMarginMm", "colorResolutionDpi", "monochromeResolutionDpi"].includes(control.dataset.pageSetting)) {
      settings.printProfileId = "custom";
      document.querySelector("#print-profile-select").value = settings.printProfileId;
      document.querySelector("#print-profile-note").textContent = PRINT_PROFILES.custom.description;
    }
  }
}

document.querySelectorAll("[data-document-field], [data-page-setting]").forEach((control) => {
  control.addEventListener("input", () => {
    readDocumentControl(control);
    renderPreview();
  });
});

document.querySelector("#print-profile-select").addEventListener("change", (event) => {
  const profileId = event.currentTarget.value;
  if (profileId === "custom") return;
  const profile = PRINT_PROFILES[profileId];
  Object.assign(project.document.pageSettings, {
    printProfileId: profileId,
    bleedMm: profile.bleedMm,
    minSafeMarginMm: profile.minSafeMarginMm,
    colorResolutionDpi: profile.colorResolutionDpi,
    monochromeResolutionDpi: profile.monochromeResolutionDpi,
  });
  if (Number.isFinite(profile.insideMarginMm)) project.document.pageSettings.marginsMm.inside = profile.insideMarginMm;
  renderEditor();
  renderPreview();
});

designTemplateSelect.addEventListener("change", () => {
  project.document.designTemplateId = designTemplateSelect.value;
  applyDesignTemplate();
  renderDesignTemplateEditor();
  renderPreview();
});

designTemplateEditor.addEventListener("input", (event) => {
  const control = event.target.closest("[data-design-field], [data-design-color], [data-design-typography]");
  if (!control) return;
  if (control.matches("[data-design-color]")) {
    replaceSelectedDesignTemplate({ colors: { [control.dataset.designColor]: control.value } });
    return;
  }
  if (control.matches("[data-design-typography]")) {
    const [role, key] = control.dataset.designTypography.split(":");
    const current = designTemplateById(project.document.designTemplateId).typography[role];
    const font = FONT_CATALOG.find((entry) => entry.fontId === (key === "fontId" ? control.value : current.fontId));
    const value = key === "weight" ? Number(control.value) : control.value;
    const nextRole = key === "fontId"
      ? { fontId: font.fontId, weight: Math.min(font.maxWeight, Math.max(font.minWeight, Math.round(current.weight / 100) * 100)) }
      : { ...current, weight: value };
    replaceSelectedDesignTemplate({ typography: { [role]: nextRole } });
    renderDesignTemplateEditor();
    return;
  }
  const key = control.dataset.designField;
  if (key === "name" || key === "description") replaceSelectedDesignTemplate({ [key]: control.value });
  else if (key === "header") replaceSelectedDesignTemplate({ layout: { header: control.value } });
  else if (key === "articleColumns") replaceSelectedDesignTemplate({ layout: { articleColumns: Number(control.value) } });
  else replaceSelectedDesignTemplate({ components: { [key]: control.value } });
});

document.querySelector("#duplicate-design-template").addEventListener("click", () => {
  const source = designTemplateById(project.document.designTemplateId);
  const copy = clone(source);
  copy.id = makeId("custom").toLowerCase();
  copy.name = `${source.name}・カスタム`.slice(0, 48);
  project.customDesignTemplates.push(normalizeDesignTemplate(copy));
  project.document.designTemplateId = copy.id;
  renderEditor();
  applyDesignTemplate(copy);
  renderPreview();
});

document.querySelector("#import-design-template").addEventListener("click", () => designTemplateFile.click());
designTemplateFile.addEventListener("change", async () => {
  const file = designTemplateFile.files?.[0];
  if (!file) return;
  try {
    const template = normalizeDesignTemplate(JSON.parse(await file.text()));
    if ([...BUILTIN_DESIGN_TEMPLATES, ...project.customDesignTemplates].some((item) => item.id === template.id)) {
      throw new Error(`テンプレートID「${template.id}」はすでに使われています。JSONのidを変更してください。`);
    }
    project.customDesignTemplates.push(template);
    project.document.designTemplateId = template.id;
    renderEditor();
    applyDesignTemplate(template);
    renderPreview();
    setNotice(`「${template.name}」を読み込みました。`);
  } catch (error) {
    setNotice(error instanceof SyntaxError ? "テンプレートJSONを読み込めませんでした。" : error.message, true);
  } finally {
    designTemplateFile.value = "";
  }
});

document.querySelector("#export-design-template").addEventListener("click", () => {
  const template = designTemplateById(project.document.designTemplateId);
  const blob = new Blob([JSON.stringify(template, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${template.id}.design-template.json`;
  link.click();
  URL.revokeObjectURL(url);
  setNotice(`「${template.name}」をテンプレートJSONに保存しました。`);
});

document.querySelector("#add-review-section").addEventListener("click", addReviewSection);
document.querySelector("#add-article-section").addEventListener("click", addArticleSection);

sectionList.addEventListener("keydown", (event) => {
  const currentTab = event.target.closest('[role="tab"][data-section-select]');
  if (!currentTab || !["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
  const tabs = [...sectionList.querySelectorAll('[role="tab"][data-section-select]')];
  const currentIndex = tabs.indexOf(currentTab);
  const nextIndex = event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1
    : (currentIndex + (event.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
  event.preventDefault();
  tabs[nextIndex].click();
});

sectionList.addEventListener("input", (event) => {
  const control = event.target.closest("[data-section-field]");
  if (!control) return;
  if (["reviewPattern", "reviewRows", "reviewColumns"].includes(control.dataset.sectionField)) return;
  const section = project.sections[Number(control.closest("[data-section-index]").dataset.sectionIndex)];
  if (control.dataset.sectionField === "intro") section.header.intro = control.value;
  else if (control.dataset.sectionField === "kicker") section.header.kicker = control.value;
  else section[control.dataset.sectionField] = control.value;
  const summary = control.closest(".section-editor").querySelector(".section-editor-heading strong");
  summary.textContent = section.title || (section.type === "review" ? "無題のレビュー" : "無題の記事");
  const sectionIndex = control.closest(".section-editor").dataset.sectionIndex;
  const tabTitle = sectionList.querySelector(`[data-section-select="${sectionIndex}"] .section-tab-title`);
  if (tabTitle) tabTitle.textContent = section.title || (section.type === "review" ? "無題のレビュー" : "無題の記事");
  renderPreview();
});

sectionList.addEventListener("input", (event) => {
  const control = event.target.closest("[data-block-field]");
  if (!control) return;
  const editor = control.closest(".section-editor");
  const section = project.sections[Number(editor.dataset.sectionIndex)];
  const block = section.blocks[Number(control.closest("[data-block-index]").dataset.blockIndex)];
  const name = control.dataset.blockField;
  block[name] = name === "breakBefore"
    ? control.checked
    : name === "level"
      ? Number(control.value)
      : control.value;
  renderPreview();
});

sectionList.addEventListener("change", (event) => {
  const blockControl = event.target.closest("[data-block-field]");
  if (blockControl) {
    const editor = blockControl.closest(".section-editor");
    const section = project.sections[Number(editor.dataset.sectionIndex)];
    const block = section.blocks[Number(blockControl.closest("[data-block-index]").dataset.blockIndex)];
    const name = blockControl.dataset.blockField;
    block[name] = name === "breakBefore"
      ? blockControl.checked
      : name === "level" ? Number(blockControl.value) : blockControl.value;
    renderPreview();
    return;
  }
  const control = event.target.closest("[data-section-field]");
  if (!control) return;
  const section = project.sections[Number(control.closest("[data-section-index]").dataset.sectionIndex)];
  if (control.dataset.sectionField === "reviewPattern") {
    section.reviewLayout.pattern = control.value;
    Object.assign(section.reviewLayout, REVIEW_LAYOUT_DEFAULTS[control.value] ?? REVIEW_LAYOUT_DEFAULTS.grid);
    renderEditor();
    renderPreview();
  } else if (control.dataset.sectionField === "reviewRows") {
    section.reviewLayout.rows = Number(control.value);
    control.closest(".section-editor").querySelector("[data-review-layout-hint]").textContent = reviewLayoutHint(section.reviewLayout);
    renderPreview();
  } else if (control.dataset.sectionField === "reviewColumns") {
    section.reviewLayout.columns = Number(control.value);
    control.closest(".section-editor").querySelector("[data-review-layout-hint]").textContent = reviewLayoutHint(section.reviewLayout);
    renderPreview();
  } else if (control.dataset.sectionField === "template") {
    section.template = ["column", "interview", "feature"].includes(control.value) ? control.value : "column";
    renderPreview();
  }
});

sectionList.addEventListener("input", (event) => {
  const control = event.target.closest("[data-review-field]");
  if (!control) return;
  const editor = control.closest(".section-editor");
  const sectionIndex = Number(editor.dataset.sectionIndex);
  const reviewIndex = Number(control.closest("[data-review-index]").dataset.reviewIndex);
  const review = project.sections[sectionIndex].items[reviewIndex];
  const name = control.dataset.reviewField;
  review[name] = name === "tags"
    ? control.value.split(/[、,，]/).map((tag) => tag.trim()).filter(Boolean).slice(0, 10)
    : control.value;
  control.closest(".review-editor").querySelector(".editor-summary-title").textContent = review.title || "新しい作品";
  renderPreview();
});

sectionList.addEventListener("change", async (event) => {
  const reviewInput = event.target.closest("[data-qr-file]");
  if (reviewInput?.files?.[0]) {
    const file = reviewInput.files[0];
    const card = reviewInput.closest(".review-editor");
    const sectionIndex = Number(card.closest(".section-editor").dataset.sectionIndex);
    const review = project.sections[sectionIndex].items[Number(card.dataset.reviewIndex)];
    if (!/^image\/(png|jpeg|webp)$/.test(file.type) || file.size > 2 * 1024 * 1024) {
      setNotice("レビューQR画像はPNG・JPEG・WebP、2MB以下にしてください。", true);
      reviewInput.value = "";
      return;
    }
    try {
      review.qrImage = await readImageFile(file);
      renderEditor();
      renderPreview();
      setNotice("QR画像を追加しました。JSONに含めて保存できます。");
    } catch (error) {
      setNotice(error.message, true);
    }
    return;
  }

  const imageInput = event.target.closest("[data-article-image]");
  if (!imageInput?.files?.[0]) return;
  const file = imageInput.files[0];
  const card = imageInput.closest("[data-block-index]");
  const section = project.sections[Number(card.closest(".section-editor").dataset.sectionIndex)];
  const block = section.blocks[Number(card.dataset.blockIndex)];
  if (!/^image\/(png|jpeg|webp)$/.test(file.type) || file.size > ARTICLE_IMAGE_MAX_BYTES) {
    setNotice("記事画像はPNG・JPEG・WebP、8MiB以下にしてください。", true);
    imageInput.value = "";
    return;
  }
  try {
    block.src = await readImageFile(file);
    renderEditor();
    renderPreview();
    setNotice("記事画像を追加しました。画像はJSONに埋め込まれます。");
  } catch (error) {
    setNotice(error.message, true);
  }
});

sectionList.addEventListener("click", (event) => {
  const sectionTab = event.target.closest("[data-section-select]");
  if (sectionTab) {
    selectedSectionId = project.sections[Number(sectionTab.dataset.sectionSelect)]?.id ?? null;
    renderEditor();
    sectionList.querySelector('[role="tab"][aria-selected="true"]')?.focus();
    return;
  }
  const sectionButton = event.target.closest("[data-section-action]");
  if (sectionButton) {
    const index = Number(sectionButton.closest("[data-section-index]").dataset.sectionIndex);
    switch (sectionButton.dataset.sectionAction) {
      case "up": moveSection(index, -1); break;
      case "down": moveSection(index, 1); break;
      case "delete":
        if (project.sections[index]?.id === selectedSectionId) {
          selectedSectionId = project.sections[index + 1]?.id ?? project.sections[index - 1]?.id ?? null;
        }
        project.sections.splice(index, 1);
        renderEditor();
        renderPreview();
        break;
    }
    return;
  }
  const addBlockButton = event.target.closest("[data-add-block]");
  if (addBlockButton) {
    const editor = addBlockButton.closest(".section-editor");
    const section = project.sections[Number(editor.dataset.sectionIndex)];
    const type = addBlockButton.dataset.addBlock;
    if (type !== "caption" || section.blocks.at(-1)?.type === "image") section.blocks.push(makeArticleBlock(type));
    renderEditor();
    renderPreview();
    return;
  }
  const blockButton = event.target.closest("[data-block-action]");
  if (blockButton) {
    const editor = blockButton.closest(".section-editor");
    const section = project.sections[Number(editor.dataset.sectionIndex)];
    const block = section.blocks[Number(blockButton.closest("[data-block-index]").dataset.blockIndex)];
    if (blockButton.dataset.blockAction === "up") moveArticleBlock(section, block.id, -1);
    else if (blockButton.dataset.blockAction === "down") moveArticleBlock(section, block.id, 1);
    else if (blockButton.dataset.blockAction === "delete") {
      const index = section.blocks.findIndex((item) => item.id === block.id);
      const removeCaption = block.type === "image" && section.blocks[index + 1]?.type === "caption";
      section.blocks.splice(index, removeCaption ? 2 : 1);
    } else if (blockButton.dataset.blockAction === "remove-image") block.src = "";
    renderEditor();
    renderPreview();
    return;
  }
  const reviewButton = event.target.closest("[data-review-action]");
  if (!reviewButton) return;
  const editor = reviewButton.closest(".section-editor");
  const sectionIndex = Number(editor.dataset.sectionIndex);
  const section = project.sections[sectionIndex];
  if (reviewButton.dataset.reviewAction === "add") {
    section.items.push(normalizeReview());
    renderEditor();
    renderPreview();
    return;
  }
  const reviewIndex = Number(reviewButton.closest("[data-review-index]").dataset.reviewIndex);
  switch (reviewButton.dataset.reviewAction) {
    case "up":
      if (reviewIndex > 0) [section.items[reviewIndex - 1], section.items[reviewIndex]] = [section.items[reviewIndex], section.items[reviewIndex - 1]];
      break;
    case "down":
      if (reviewIndex < section.items.length - 1) [section.items[reviewIndex + 1], section.items[reviewIndex]] = [section.items[reviewIndex], section.items[reviewIndex + 1]];
      break;
    case "delete": section.items.splice(reviewIndex, 1); break;
    case "remove-qr": section.items[reviewIndex].qrImage = ""; break;
    default: return;
  }
  renderEditor();
  renderPreview();
});

document.querySelector("#print-button").addEventListener("click", () => {
  const overflowCount = [...overflowWarnings.values()].reduce((total, ids) => total + ids.size, 0);
  const imageWarningCount = [...imageWarnings.values()].reduce((total, ids) => total + ids.size, 0);
  if (overflowCount) {
    setNotice(`${overflowCount}個の記事ブロックが本文領域を超えています。内容を調整してから印刷してください。`, true);
    return;
  }
  if (imageWarningCount) {
    setNotice(`${imageWarningCount}個の記事画像が未設定か読み込めません。修正してから印刷してください。`, true);
    return;
  }
  if (!project.sections.length) {
    setNotice("印刷するセクションがありません。", true);
    return;
  }
  const settings = project.document.pageSettings;
  if (settings.trimSize.widthMm <= settings.marginsMm.inside + settings.marginsMm.outside
    || settings.trimSize.heightMm <= settings.marginsMm.top + settings.marginsMm.bottom) {
    setNotice("仕上がり寸法と余白が重なっています。出力前チェックに合わせて設定を修正してください。", true);
    return;
  }
  window.print();
});

stopServerButton.addEventListener("click", async () => {
  const shouldStop = window.confirm("TQDONのローカルサーバーを停止します。未保存の編集内容は保存されません。停止しますか？");
  if (!shouldStop) return;
  stopServerButton.disabled = true;
  try {
    const response = await fetch("/api/shutdown", {
      method: "POST",
      headers: { Accept: "application/json" },
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.message ?? "サーバーを停止できませんでした。");
    stopServerButton.textContent = "停止しました";
    setNotice("TQDONサーバーを停止しました。このタブは閉じて構いません。");
    pdfCliStatus.textContent = "ローカルサーバーは停止しています。再開するには起動ショートカットを押してください。";
  } catch (error) {
    stopServerButton.disabled = false;
    setNotice(error.message, true);
  }
});

document.querySelector("#export-button").addEventListener("click", () => {
  const payload = JSON.stringify({ formatVersion: 6, ...project }, null, 2);
  const blob = new Blob([payload], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "interior-layout-v6.json";
  link.click();
  URL.revokeObjectURL(url);
  setNotice("v6 JSONを保存しました。");
});
document.querySelector("#export-package-button").addEventListener("click", async () => {
  try {
    const publicationPackage = await createPublicationPackage(projectSourceFormatVersion);
    const payload = JSON.stringify(publicationPackage, null, 2);
    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "publication.tqpub.json";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setNotice("PDF用パッケージ(.tqpub.json)を保存しました。");
  } catch (error) {
    setNotice(error.message, true);
  }
});

async function checkPdfGenerator() {
  try {
    const response = await fetch("/api/status", { headers: { Accept: "application/json" } });
    if (!response.ok) throw new Error("ローカルサーバーに接続できません。");
    const status = await response.json();
    if (!status.available) throw new Error("PDF生成器を利用できません。");
    validatePdfButton.disabled = false;
    generatePdfButton.disabled = false;
    stopServerButton.disabled = false;
    pdfCliStatus.textContent = "独立PDF生成器に接続済みです。編集内容をこの画面から検証・PDF出力できます。";
  } catch {
    stopServerButton.disabled = true;
    pdfCliStatus.textContent = "画面内PDF出力は npm run dev で起動した場合に使えます。HTMLを直接開く場合は「PDF用パッケージ」を保存し、CLIを実行してください。";
  }
}

async function sendPackageToGenerator(action) {
  const buttons = [validatePdfButton, generatePdfButton];
  buttons.forEach((button) => { button.disabled = true; });
  try {
    const publicationPackage = await createPublicationPackage(projectSourceFormatVersion);
    setNotice(action === "validate" ? "PDF生成器で検証しています…" : "PDFを組版しています…");
    const response = await fetch(`/api/pdf/${action}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: action === "render" ? "application/pdf" : "application/json" },
      body: JSON.stringify(publicationPackage),
    });
    if (!response.ok) {
      const failure = await response.json().catch(() => ({}));
      throw new Error(failure.message ?? `PDF生成器でエラーが発生しました (${response.status})。`);
    }
    if (action === "validate") {
      const report = await response.json();
      const warningCount = (report.warnings?.length ?? 0) + (report.imagePreflightWarnings?.length ?? 0);
      setNotice(`PDF生成器の検証に成功しました。${report.sections}セクション、書体 ${report.fonts.length}種。${warningCount ? `警告 ${warningCount}件。` : "警告はありません。"}`);
      return;
    }
    const pdfBlob = await response.blob();
    const objectUrl = URL.createObjectURL(pdfBlob);
    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = "publication.pdf";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    const encodedReport = response.headers.get("X-Pdf-Report");
    const report = encodedReport
      ? JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(encodedReport), (character) => character.charCodeAt(0))))
      : null;
    setNotice(report ? `PDFを生成しました（${report.pages}ページ）。PDF/X・CMYK変換は未対応です。` : "PDFを生成しました。");
  } catch (error) {
    setNotice(error.message, true);
  } finally {
    const available = pdfCliStatus.textContent.startsWith("独立PDF生成器に接続済み");
    buttons.forEach((button) => { button.disabled = !available; });
  }
}

validatePdfButton.addEventListener("click", () => sendPackageToGenerator("validate"));
generatePdfButton.addEventListener("click", () => sendPackageToGenerator("render"));
checkPdfGenerator();

document.querySelector("#import-button").addEventListener("click", () => importFile.click());
importFile.addEventListener("change", async () => {
  const file = importFile.files?.[0];
  if (!file) return;
  try {
    const parsed = JSON.parse(await file.text());
    const normalized = normalizeProject(parsed);
    project = normalized;
    selectedSectionId = null;
    projectSourceFormatVersion = parsed.formatVersion;
    applyDesignTemplate();
    renderEditor();
    renderPreview();
    setNotice(parsed.formatVersion < 6
      ? `v${parsed.formatVersion} JSONを読み込み、v6形式へ移行しました。`
      : "v6 JSONを読み込みました。");
  } catch (error) {
    setNotice(error instanceof SyntaxError ? "JSONを読み込めませんでした。ファイルの内容を確認してください。" : error.message, true);
  } finally {
    importFile.value = "";
  }
});

if (typeof ResizeObserver !== "undefined") {
  const resizeObserver = new ResizeObserver(updatePreviewScale);
  resizeObserver.observe(previewFrame);
} else {
  window.addEventListener("resize", updatePreviewScale);
}

try {
  applyDesignTemplate();
  applyPageSettings();
  renderEditor();
  renderPreview();
  document.body.classList.add("app-ready");
} catch (error) {
  setNotice(`プレビューを作れませんでした: ${error.message}`, true);
}
