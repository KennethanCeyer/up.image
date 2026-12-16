#!/usr/bin/env node
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFile } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");
const srcDir = path.join(repoRoot, "src");

function extractFencedUpBlocks(filePath, label) {
  const content = fs.readFileSync(filePath, "utf8");
  const blocks = [];
  const regex = /```up\r?\n([\s\S]*?)```/g;
  let match;
  let idx = 0;
  while ((match = regex.exec(content)) !== null) {
    idx += 1;
    blocks.push({
      id: `${label}#${idx}`,
      source: path.relative(repoRoot, filePath),
      code: match[1].trim(),
    });
  }
  return blocks;
}

function extractDocsUpxBlocks() {
  const docsPath = path.join(repoRoot, "website", "src", "data", "docs.upx");
  const content = fs.readFileSync(docsPath, "utf8");
  const blocks = [];
  // Match section objects with codeLang: "up" and code: "..."
  const sectionRegex = /id:\s*"([^"]+)"[\s\S]*?codeLang:\s*"([^"]+)"[\s\S]*?code:\s*"((?:[^"\\]|\\.)*)"/g;
  let match;
  while ((match = sectionRegex.exec(content)) !== null) {
    const [, id, lang, rawCode] = match;
    if (lang !== "up") continue;
    const code = JSON.parse(`"${rawCode}"`);
    blocks.push({
      id: `docs.upx:${id}`,
      source: "website/src/data/docs.upx",
      code: code.trim(),
    });
  }
  return blocks;
}

function extractPlaygroundBlocks() {
  const pgPath = path.join(repoRoot, "website", "src", "pages", "PlaygroundPage.upx");
  const content = fs.readFileSync(pgPath, "utf8");
  const blocks = [];

  // Extract PIPELINE_STEPS code entries
  const stepRegex = /id:\s*"([^"]+)"[\s\S]*?code:\s*"((?:[^"\\]|\\.)*)"/g;
  const stepsSliceStart = content.indexOf("const PIPELINE_STEPS");
  const stepsSliceEnd = content.indexOf("const BLEND_MODES");
  if (stepsSliceStart !== -1 && stepsSliceEnd !== -1) {
    const slice = content.slice(stepsSliceStart, stepsSliceEnd);
    let match;
    while ((match = stepRegex.exec(slice)) !== null) {
      const [, id, rawCode] = match;
      const code = JSON.parse(`"${rawCode}"`);
      blocks.push({
        id: `PlaygroundPage:step:${id}`,
        source: "website/src/pages/PlaygroundPage.upx",
        code: code.trim(),
      });
    }
  }

  // Simulate generated colorCode in PlaygroundPage.upx (representative default state)
  const colorCodeMatch = content.match(/const colorCode = ([\s\S]*?)\n\n\s*const sceneInfo/);
  if (colorCodeMatch) {
    const rVal = 56, gVal = 189, bVal = 248, aVal = 200;
    const blendMode = "Overlay";
    const hexStr = "#38bdf8c8";
    const blendedHex = "#62b5db";
    // Evaluate the exact template expression safely
    const expr = colorCodeMatch[1];
    const fn = new Function("rVal", "gVal", "bVal", "aVal", "blendMode", "hexStr", "blendedHex", `return (${expr});`);
    blocks.push({
      id: "PlaygroundPage:colorCode",
      source: "website/src/pages/PlaygroundPage.upx",
      code: fn(rVal, gVal, bVal, aVal, blendMode, hexStr, blendedHex).trim(),
    });
  }

  return blocks;
}

function extractLiveFilterCanvasBlocks() {
  const lfcPath = path.join(repoRoot, "website", "src", "components", "LiveFilterCanvas.upx");
  const content = fs.readFileSync(lfcPath, "utf8");
  const blocks = [];

  const fnStart = content.indexOf("let generatedCode =");
  const fnEnd = content.indexOf("return <div className=\"live-studio\">");
  if (fnStart !== -1 && fnEnd !== -1) {
    const snippetBody = content.slice(fnStart, fnEnd);
    const modes = [
      { mode: "blur", blurRadius: 2, brightness: 18, contrast: 140, threshVal: 118, blendMode: "Overlay", sourceFile: "docs/assets/mandelbrot.png" },
      { mode: "sobel", blurRadius: 2, brightness: 18, contrast: 140, threshVal: 118, blendMode: "Overlay", sourceFile: "docs/assets/mandelbrot.png" },
      { mode: "tone", blurRadius: 2, brightness: 18, contrast: 140, threshVal: 118, blendMode: "Overlay", sourceFile: "docs/assets/mandelbrot.png" },
      { mode: "threshold", blurRadius: 2, brightness: 18, contrast: 140, threshVal: 118, blendMode: "Overlay", sourceFile: "docs/assets/mandelbrot.png" },
      { mode: "blend", blurRadius: 2, brightness: 18, contrast: 140, threshVal: 118, blendMode: "Overlay", sourceFile: "docs/assets/mandelbrot.png" },
    ];
    // Convert upx `if cond {` to JS `if (cond) {`
    const jsBody = snippetBody
      .replace(/else if\s+([^{]+)\{/g, "else if ($1) {")
      .replace(/(^|\n)\s*if\s+([^{]+)\{/g, "$1if ($2) {")
      + "\nreturn generatedCode;";
    const fn = new Function("mode", "blurRadius", "brightness", "contrast", "threshVal", "blendMode", "sourceFile", jsBody);
    for (const m of modes) {
      blocks.push({
        id: `LiveFilterCanvas:${m.mode}`,
        source: "website/src/components/LiveFilterCanvas.upx",
        code: fn(m.mode, m.blurRadius, m.brightness, m.contrast, m.threshVal, m.blendMode, m.sourceFile).trim(),
      });
    }
  }
  return blocks;
}

function extractReferenceExamples() {
  const refPath = path.join(repoRoot, "website", "src", "data", "reference.upx");
  const content = fs.readFileSync(refPath, "utf8");
  const marker = "export const API_SYMBOLS = ";
  const start = content.indexOf(marker);
  if (start === -1) return [];
  const jsonStr = content.slice(start + marker.length).trim().replace(/;\s*$/, "");
  const symbols = JSON.parse(jsonStr);
  const blocks = [];
  for (const sym of symbols) {
    if (!sym.examples || sym.examples.length === 0) continue;
    blocks.push({
      id: `reference:${sym.id}`,
      source: sym.file,
      code: sym.examples.join("\n").trim(),
    });
  }
  return blocks;
}

function runSnippet(snippet, tmpDir) {
  return new Promise((resolve) => {
    const safeName = snippet.id.replace(/[^A-Za-z0-9_]+/g, "_") + ".up";
    const filePath = path.join(tmpDir, safeName);
    const rewritten = snippet.code.replace(/^import\s+up\.image\b/gm, "import mod");
    fs.writeFileSync(filePath, rewritten + "\n", "utf8");

    execFile(
      "up",
      ["run", "-O0", filePath],
      {
        cwd: tmpDir,
        env: { ...process.env, UP_PATH: srcDir },
        timeout: 30000,
      },
      (err, stdout, stderr) => {
        if (err) {
          resolve({
            ok: false,
            id: snippet.id,
            source: snippet.source,
            error: (stderr || stdout || err.message).trim(),
          });
        } else {
          resolve({
            ok: true,
            id: snippet.id,
            source: snippet.source,
            stdout: stdout.trim(),
          });
        }
      }
    );
  });
}

async function runPool(items, concurrency, fn) {
  const results = new Array(items.length);
  let next = 0;
  async function worker() {
    while (next < items.length) {
      const idx = next++;
      results[idx] = await fn(items[idx]);
    }
  }
  const workers = [];
  for (let i = 0; i < Math.min(concurrency, items.length); i++) {
    workers.push(worker());
  }
  await Promise.all(workers);
  return results;
}

async function main() {
  const snippets = [
    ...extractFencedUpBlocks(path.join(repoRoot, "README.md"), "README.md"),
    ...extractFencedUpBlocks(path.join(repoRoot, "docs", "GUIDE.md"), "docs/GUIDE.md"),
    ...extractDocsUpxBlocks(),
    ...extractPlaygroundBlocks(),
    ...extractLiveFilterCanvasBlocks(),
    ...extractReferenceExamples(),
  ];

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "up-image-snippets-"));
  // Symlink docs/assets into tmpDir/docs/assets so snippets referencing docs/assets/*.png work identically to repo root
  fs.mkdirSync(path.join(tmpDir, "docs"), { recursive: true });
  fs.symlinkSync(path.join(repoRoot, "docs", "assets"), path.join(tmpDir, "docs", "assets"));

  console.log(`[check-snippets] Executing ${snippets.length} .up code snippets via \`up run -O0\`...`);
  const results = await runPool(snippets, 4, (s) => runSnippet(s, tmpDir));

  fs.rmSync(tmpDir, { recursive: true, force: true });

  const failed = results.filter((r) => !r.ok);
  const passed = results.filter((r) => r.ok);

  if (failed.length > 0) {
    console.error(`[check-snippets] FAIL: ${failed.length}/${snippets.length} snippet(s) failed (${passed.length} passed):`);
    for (const f of failed) {
      console.error(`\n--- ${f.id} (${f.source}) ---`);
      console.error(f.error.split("\n").slice(0, 8).join("\n"));
    }
    process.exit(1);
  }

  console.log(`[check-snippets] PASS: ${passed.length}/${snippets.length} snippets compiled and executed cleanly.`);
}

main();
