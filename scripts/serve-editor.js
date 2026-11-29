"use strict";

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const { execFile } = require("node:child_process");
const { promisify } = require("node:util");

const execFileAsync = promisify(execFile);
const root = path.resolve(__dirname, "..");
const cliPath = path.join(root, "pdf-generator", "cli.js");
const maxPackageBytes = 64 * 1024 * 1024;
const openEditorOnStart = process.argv.includes("--open");
const editorUrl = "http://127.0.0.1:4173/editor/index.html";
const contentTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".ttf": "font/ttf",
};

function sendJson(response, status, payload) {
  response.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  response.end(JSON.stringify(payload));
}

async function readPackageBody(request) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > maxPackageBytes) throw Object.assign(new Error("パッケージは64MiB以下にしてください。"), { status: 413 });
    chunks.push(chunk);
  }
  let value;
  try { value = JSON.parse(Buffer.concat(chunks).toString("utf8")); }
  catch { throw Object.assign(new Error("有効なJSONパッケージを送信してください。"), { status: 400 }); }
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw Object.assign(new Error("JSONパッケージのルートはオブジェクトにしてください。"), { status: 400 });
  }
  return value;
}

async function runGenerator(command, publicationPackage) {
  const tempDir = await fs.promises.mkdtemp(path.join(os.tmpdir(), "doujinshi-typesetter-pdf-"));
  const inputPath = path.join(tempDir, "publication.tqpub.json");
  const outputPath = path.join(tempDir, "publication.pdf");
  try {
    await fs.promises.writeFile(inputPath, JSON.stringify(publicationPackage), "utf8");
    const args = [cliPath, command, inputPath];
    if (command === "render") args.push("--output", outputPath);
    let result;
    try {
      result = await execFileAsync(process.execPath, args, { cwd: root, timeout: 120000, maxBuffer: 2 * 1024 * 1024, windowsHide: true });
    } catch (error) {
      let details;
      try { details = JSON.parse(error.stderr.trim().split(/\r?\n/).at(-1)); } catch { /* Use process details below. */ }
      const failure = new Error(details?.message ?? "PDF生成器を実行できませんでした。");
      failure.code = details?.code ?? "GENERATOR_ERROR";
      failure.status = 422;
      throw failure;
    }
    let report;
    try { report = JSON.parse(result.stdout.trim().split(/\r?\n/).at(-1)); }
    catch { throw Object.assign(new Error("PDF生成器から結果を読み取れませんでした。"), { status: 500 }); }
    if (command === "validate") return report;
    const pdf = await fs.promises.readFile(outputPath);
    return { report, pdf };
  } finally {
    await fs.promises.rm(tempDir, { recursive: true, force: true });
  }
}

const server = http.createServer(async (request, response) => {
  let pathname;
  try { pathname = decodeURIComponent(new URL(request.url, "http://127.0.0.1").pathname); }
  catch { response.writeHead(400).end("Bad request"); return; }

  if (pathname === "/api/status" && request.method === "GET") {
    sendJson(response, 200, { available: true, generator: "independent-pdf-cli" });
    return;
  }
  if (pathname === "/api/shutdown") {
    if (request.method !== "POST") { response.writeHead(405, { Allow: "POST" }).end("Method not allowed"); return; }
    const requestOrigin = request.headers.origin;
    if (requestOrigin !== "http://127.0.0.1:4173" || request.headers.host !== "127.0.0.1:4173") {
      sendJson(response, 403, { event: "error", code: "INVALID_ORIGIN", message: "同人誌組版ツール画面からの停止要求だけを受け付けます。" });
      return;
    }
    sendJson(response, 202, { event: "shutdown", message: "同人誌組版ツールのサーバーを停止します。" });
    response.once("finish", () => {
      setTimeout(() => {
        server.close(() => console.log("同人誌組版ツールのサーバーを停止しました。"));
      }, 200);
    });
    return;
  }
  if (["/api/pdf/validate", "/api/pdf/render"].includes(pathname)) {
    if (request.method !== "POST") { response.writeHead(405, { Allow: "POST" }).end("Method not allowed"); return; }
    try {
      const publicationPackage = await readPackageBody(request);
      const command = pathname.endsWith("/validate") ? "validate" : "render";
      const result = await runGenerator(command, publicationPackage);
      if (command === "validate") sendJson(response, 200, result);
      else {
        response.writeHead(200, {
          "Content-Type": "application/pdf",
          "Content-Disposition": 'attachment; filename="publication.pdf"',
          "Content-Length": result.pdf.length,
          "X-Pdf-Report": Buffer.from(JSON.stringify(result.report)).toString("base64url"),
          "Cache-Control": "no-store",
        });
        response.end(result.pdf);
      }
    } catch (error) {
      sendJson(response, error.status ?? 500, { event: "error", code: error.code ?? "SERVER_ERROR", message: error.message });
    }
    return;
  }
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405).end("Method not allowed");
    return;
  }

  const filePath = path.resolve(root, `.${pathname}`);
  if (filePath !== root && !filePath.startsWith(`${root}${path.sep}`)) {
    response.writeHead(403).end("Forbidden");
    return;
  }

  fs.readFile(filePath, (error, data) => {
    if (error) {
      response.writeHead(error.code === "ENOENT" ? 404 : 500).end("File unavailable");
      return;
    }
    response.writeHead(200, { "Content-Type": contentTypes[path.extname(filePath)] ?? "application/octet-stream" });
    response.end(request.method === "HEAD" ? undefined : data);
  });
});

function openEditor() {
  if (process.platform !== "win32") return;
  execFile("rundll32.exe", ["url.dll,FileProtocolHandler", editorUrl], { windowsHide: true }, (error) => {
    if (error) console.error(`ブラウザーを開けませんでした: ${error.message}`);
  });
}

server.on("error", async (error) => {
  if (openEditorOnStart && error.code === "EADDRINUSE") {
    try {
      const response = await fetch("http://127.0.0.1:4173/api/status", { signal: AbortSignal.timeout(1500) });
      const status = await response.json();
      if (status.available && status.generator === "independent-pdf-cli") {
        console.log("既存の同人誌組版ツールサーバーを使用します。");
        openEditor();
        return;
      }
    } catch { /* Report the bind error below. */ }
  }
  console.error(`サーバーを起動できませんでした: ${error.message}`);
  process.exitCode = 1;
});

server.listen(4173, "127.0.0.1", () => {
  console.log(`Doujinshi Book Typesetter is available at http://127.0.0.1:4173/editor/index.html`);
  if (openEditorOnStart) openEditor();
});
