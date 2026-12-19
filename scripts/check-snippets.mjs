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
  const dataDir = path.join(repoRoot, "website", "src", "data");
  const files = [path.join(dataDir, "docs.upx")];
  const docsSubdir = path.join(dataDir, "docs");
  if (fs.existsSync(docsSubdir)) {
    for (const f of fs.readdirSync(docsSubdir).sort()) {
      if (f.endsWith(".upx")) files.push(path.join(docsSubdir, f));
    }
  }
  const blocks = [];
  for (const filePath of files) {
    if (!fs.existsSync(filePath)) continue;
    const content = fs.readFileSync(filePath, "utf8");
    const rel = path.relative(repoRoot, filePath);
    // Split on section `id: "..."` so codeLang/code never span across sections
    const parts = content.split(/(?=\bid:\s*"[^"]+")/);
    for (const part of parts) {
      const idMatch = part.match(/^id:\s*"([^"]+)"/);
      if (!idMatch) continue;
      const langMatch = part.match(/\bcodeLang:\s*"([^"]+)"/);
      const codeMatch = part.match(/\bcode:\s*"((?:[^"\\]|\\.)*)"/);
      if (!langMatch || !codeMatch || langMatch[1] !== "up") continue;
      const code = JSON.parse(`"${codeMatch[1]}"`);
      blocks.push({
        id: `${path.basename(filePath)}:${idMatch[1]}`,
        source: rel,
        code: code.trim(),
      });
    }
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
  const chunksDir = path.join(repoRoot, "website", "public", "reference-data");
  const blocks = [];
  if (fs.existsSync(chunksDir)) {
    const files = fs.readdirSync(chunksDir).filter((f) => f.endsWith(".json")).sort();
    for (const file of files) {
      const mod = JSON.parse(fs.readFileSync(path.join(chunksDir, file), "utf8"));
      for (const sym of mod.symbols || []) {
        if (!sym.examples || sym.examples.length === 0) continue;
        blocks.push({
          id: `reference:${sym.id}`,
          source: sym.file,
          code: sym.examples.join("\n").trim(),
        });
      }
    }
    return blocks;
  }
  const refPath = path.join(repoRoot, "website", "src", "data", "reference.upx");
  const content = fs.readFileSync(refPath, "utf8");
  const marker = "export const API_SYMBOLS = ";
  const start = content.indexOf(marker);
  if (start === -1) return [];
  const jsonStr = content.slice(start + marker.length).trim().replace(/;\s*$/, "");
  const symbols = JSON.parse(jsonStr);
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

function rewriteSnippetImport(line) {
  return line
    .replace(/\bfrom\s+up\.image\b/, "from mod")
    .replace(/^import\s+up\.image\b/, "import mod");
}

function buildBatchFile(batch, tmpDir, batchIdx) {
  const otherImports = new Set();
  const modSyms = new Set();
  let hasBareMod = false;
  const bodies = [];
  const calls = [];
  for (let i = 0; i < batch.length; i++) {
    const s = batch[i];
    const fnName = `snippet_${batchIdx}_${i}`;
    const lines = s.code.split(/\r?\n/);
    const bodyLines = [];
    for (const line of lines) {
      const trimmed = line.trim();
      if (/^import\s+/.test(trimmed)) {
        const rewritten = rewriteSnippetImport(trimmed);
        const selMatch = rewritten.match(/^import\s+\{([^}]+)\}\s+from\s+mod\s*$/);
        if (selMatch) {
          for (const part of selMatch[1].split(",")) {
            const sym = part.trim();
            if (sym) modSyms.add(sym);
          }
        } else if (rewritten === "import mod") {
          hasBareMod = true;
        } else {
          otherImports.add(rewritten);
        }
      } else {
        bodyLines.push(line);
      }
    }
    const joined = bodyLines.join("\n");
    if (!/\bfunc\s+main\s*\(\s*\)/.test(joined)) {
      return null; // Cannot batch cleanly; run standalone
    }
    // Only batch snippets that don't declare extra top-level helper funcs/classes that might collide
    const topDecls = joined.match(/^\s*(?:func|class|enum|struct)\s+/gm) || [];
    if (topDecls.length !== 1) {
      return null;
    }
    const renamed = joined.replace(/\bfunc\s+main\s*\(\s*\)/, `func ${fnName}()`);
    bodies.push(`# --- ${s.id} (${s.source}) ---\n${renamed}`);
    calls.push(`    ${fnName}()`);
  }
  const impLines = Array.from(otherImports);
  if (modSyms.size > 0) {
    impLines.push(`import { ${Array.from(modSyms).sort().join(", ")} } from mod`);
  } else if (hasBareMod) {
    impLines.push("import mod");
  }
  const src = `${impLines.join("\n")}\n\n${bodies.join("\n\n")}\n\nfunc main() {\n${calls.join("\n")}\n}\n`;
  const filePath = path.join(tmpDir, `batch_${batchIdx}.up`);
  fs.writeFileSync(filePath, src, "utf8");
  return filePath;
}

function runFile(filePath, tmpDir, timeoutMs = 60000) {
  return new Promise((resolve) => {
    execFile(
      "up",
      ["run", "-O0", filePath],
      {
        cwd: tmpDir,
        env: { ...process.env, UP_PATH: srcDir },
        timeout: timeoutMs,
      },
      (err, stdout, stderr) => {
        if (err) {
          resolve({ ok: false, error: (stderr || stdout || err.message).trim() });
        } else {
          resolve({ ok: true, stdout: stdout.trim() });
        }
      }
    );
  });
}

async function runSnippet(snippet, tmpDir) {
  const safeName = snippet.id.replace(/[^A-Za-z0-9_]+/g, "_") + ".up";
  const filePath = path.join(tmpDir, safeName);
  const rewritten = snippet.code
    .split(/\r?\n/)
    .map((line) => (/^\s*import\s+/.test(line) ? rewriteSnippetImport(line) : line))
    .join("\n");
  fs.writeFileSync(filePath, rewritten + "\n", "utf8");
  const r = await runFile(filePath, tmpDir, 30000);
  if (!r.ok) {
    return { ok: false, id: snippet.id, source: snippet.source, error: r.error };
  }
  return { ok: true, id: snippet.id, source: snippet.source, stdout: r.stdout };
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
  const batchable = [];
  const standalone = [];
  for (const s of snippets) {
    const body = s.code.split(/\r?\n/).filter((l) => !/^\s*import\s+/.test(l)).join("\n");
    const topDecls = body.match(/^\s*(?:func|class|enum|struct)\s+/gm) || [];
    if (/\bfunc\s+main\s*\(\s*\)/.test(body) && topDecls.length === 1) {
      batchable.push(s);
    } else {
      standalone.push(s);
    }
  }

  const BATCH_SIZE = 25;
  const batches = [];
  for (let i = 0; i < batchable.length; i += BATCH_SIZE) {
    batches.push({ idx: batches.length, items: batchable.slice(i, i + BATCH_SIZE) });
  }

  const results = [];
  const batchOutcomes = await runPool(batches, 4, async (b) => {
    const filePath = buildBatchFile(b.items, tmpDir, b.idx);
    if (!filePath) return { ok: false, items: b.items };
    const r = await runFile(filePath, tmpDir, 60000);
    return { ok: r.ok, items: b.items };
  });

  const fallbackItems = [...standalone];
  for (const bo of batchOutcomes) {
    if (bo.ok) {
      for (const s of bo.items) {
        results.push({ ok: true, id: s.id, source: s.source });
      }
    } else {
      fallbackItems.push(...bo.items);
    }
  }

  if (fallbackItems.length > 0) {
    const individual = await runPool(fallbackItems, 4, (s) => runSnippet(s, tmpDir));
    results.push(...individual);
  }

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
