# Independent PDF generator

This CLI reads a versioned `.tqpub.json` package without opening the editor. It validates package/render-contract versions, document structure, image data, design references, required features, and every bundled font hash before writing output.

For the integrated workflow, start the project with `npm run dev`, open `http://127.0.0.1:4173/editor/index.html`, then use **PDF生成器で検証** or **PDFを生成** in the editor toolbar. The local server passes the current in-memory document to this CLI; the PDF is returned as a download. The standalone commands below remain available for saved packages.

```powershell
node pdf-generator/cli.js validate .\examples\sample.tqpub.json
node pdf-generator/cli.js render .\examples\sample.tqpub.json --output .\out\sample.pdf
```

`npm run pdf:validate -- .\examples\sample.tqpub.json` and `npm run pdf:render -- .\examples\sample.tqpub.json --output .\out\sample.pdf` are equivalent. Each command emits one JSON record to stdout. Errors emit a JSON record to stderr with `code`, `file`, and JSON pointer `path`; exit codes are 1 for usage and 2 for package or render errors.

## Font catalog

The catalog accepts only the four checked-in Japanese font files listed in `catalog.json`. SHA-256, family, version, style, and license URL must match the package manifest. No operating system font lookup or fallback is allowed. Noto fonts are covered by `LICENSE-OFL.txt`; M PLUS fonts are covered by `fonts/MPLUS-FONTS-OFL.txt`.

## Layout support and limits

- Article layouts support one or two columns. In two-column mode, text flows down the left column and then the right, continuing onto later pages. A paragraph can continue across columns and pages.
- Headings, quotes, and Q&A blocks stay together and move to the next column or page when needed. A block with `breakBefore: true` starts on a new page. An image and its immediately following caption stay together; the image scales down when required to fit the column.
- Feature article level-one headings span the page width. Interview Q&A blocks use separate Q/A labels. Column articles use the regular Q/A prefix style. Component variants control the page header, heading, quote, image, Q&A, footer, and review-card treatments.
- Each page gets a running section heading, a continuation label after the section's first page, and a footer with publication title, volume, and page number. Inside/outside margins alternate by page offset from `startPage`, matching the editor: the first page is left for left binding and right for right binding.
- PNG/JPEG images are supported. WebP is validated but rejected at render time with a conversion message. Blocks taller than the available page region fail explicitly rather than being clipped.
- Japanese line breaking includes a small opening/closing punctuation guard; it is not a full Unicode line-breaking implementation.
- Image resolution uses the package's color DPI setting, or its monochrome DPI setting when `colorMode` is `monochrome`. `validate` estimates article-image DPI using a 100mm maximum placement box; `render` reports DPI from the actual placed box. Low-resolution images produce nonfatal warnings with a JSON pointer, actual DPI, and target DPI.
- `colorMode: "monochrome"` converts design colors to grayscale. The editor also converts embedded images in the generated package while retaining the source images in the editable document.
- Requested font weights are applied through the bundled variable-font `wght` axis. The catalog includes Noto Sans JP, Noto Serif JP, M PLUS 2, and M PLUS 1 Code. Weights outside the schema's 100-step values or a font's supported axis range fail before rendering.
- PDF/X, CMYK conversion, printer-specific guarantees, and a complete glyph/preflight audit are not implemented.

PDFKit creates the PDF and embeds subset fonts and PNG/JPEG images. Fontkit is a direct dependency because the generator uses its `wght` variation API to instantiate the selected font weights before PDFKit subsets them. The editor remains dependency-free at runtime.
