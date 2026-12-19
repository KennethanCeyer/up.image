#!/usr/bin/env node
/**
 * 100% Per-Snippet Execution & Displayed-Output Verification Gate for up.image.
 *
 * Zero skip branches. Every single `.up` snippet across:
 *   - README.md
 *   - docs/**\/*.md (GUIDE.md, image_parity.md, REFERENCE.md runnable examples)
 *   - website/src/data/docs/*.upx (all 22 Docs chapters)
 *   - website/src/data/examples.upx (all 10 Showcase Examples)
 *   - website/src/pages/PlaygroundPage.upx (all Pipeline steps + Color blend)
 *   - website/src/components/LiveFilterCanvas.upx (all 5 Filter Studio modes)
 *   - website/src/components/DocsWidgets.upx (LiveColorLab + all 5 LiveKernelLab presets)
 *   - website/public/reference-data/*.json (all API Reference runnable examples)
 *
 * is compiled and executed with real `up run`, its exact per-snippet stdout is
 * captured via isolated sentinel framing (or standalone execution for multi-decl
 * programs), and verified against the displayed output shown on the website
 * (`snippetOutputs.upx`, `reference-outputs.json`, `examples.upx`, `docs/*.upx`).
 *
 * Usage:
 *   node scripts/check-snippets.mjs                   # Verify 100% of snippets & outputs
 *   node scripts/check-snippets.mjs --O3              # Run with -O3 instead of -O0
 *   node scripts/check-snippets.mjs --update-outputs  # Regenerate verified output registries
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFile } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");
const srcDir = path.join(repoRoot, "src");
const snippetOutputsPath = path.join(repoRoot, "website", "src", "data", "snippetOutputs.upx");
const refOutputsPath = path.join(repoRoot, "website", "public", "reference-outputs.json");
const examplesUpxPath = path.join(repoRoot, "website", "src", "data", "examples.upx");

const UPDATE_OUTPUTS = process.argv.includes("--update-outputs");
const OPT_FLAG = process.argv.includes("--O3") ? "-O3" : "-O0";
const CONCURRENCY = Math.max(2, Math.min(8, Number(process.env.SNIPPET_JOBS) || os.cpus().length || 4));
const GROUP_SIZE = 20;

function normalizeCode(code) {
  return String(code || "").replace(/\r\n/g, "\n").trim();
}

function normalizeComparableOutput(out) {
  // Normalize only non-deterministic wall-clock millisecond counters (e.g. render_ms: 412)
  return String(out || "")
    .replace(/\r\n/g, "\n")
    .trim()
    .replace(/\brender_ms:\s*\d+/g, "render_ms: <ms>");
}

function walkMarkdownFiles(dir, out = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      walkMarkdownFiles(full, out);
    } else if (ent.isFile() && ent.name.endsWith(".md")) {
      out.push(full);
    }
  }
  return out;
}

function extractFencedUpBlocks(filePath, label) {
  if (!fs.existsSync(filePath)) {
    throw new Error(`Missing required markdown file: ${filePath}`);
  }
  const content = fs.readFileSync(filePath, "utf8");
  const blocks = [];
  const regex = /```up\r?\n([\s\S]*?)```/g;
  let match;
  let idx = 0;
  while ((match = regex.exec(content)) !== null) {
    idx += 1;
    blocks.push({
      id: `${label}#${idx}`,
      category: "markdown",
      source: path.relative(repoRoot, filePath),
      code: normalizeCode(match[1]),
      expectedOutput: null,
      websiteSnippet: false,
      refSymId: null,
    });
  }
  return blocks;
}

function extractDocsMarkdownBlocks() {
  const docsDir = path.join(repoRoot, "docs");
  if (!fs.existsSync(docsDir)) {
    throw new Error(`Missing docs/ directory at ${docsDir}`);
  }
  const mdFiles = walkMarkdownFiles(docsDir);
  const blocks = [];
  let referenceMdRunnable = [];

  for (const filePath of mdFiles) {
    const rel = path.relative(repoRoot, filePath).replace(/\\/g, "/");
    if (rel === "docs/REFERENCE.md") {
      // docs/REFERENCE.md contains 1-line declaration signatures + full runnable example blocks.
      // Collect every runnable example block and assert 1:1 parity with reference-data/*.json.
      const allRefBlocks = extractFencedUpBlocks(filePath, rel);
      referenceMdRunnable = allRefBlocks.filter((b) => /\bfunc\s+main\s*\(/.test(b.code));
    } else {
      blocks.push(...extractFencedUpBlocks(filePath, rel));
    }
  }
  return { blocks, referenceMdRunnable };
}

function extractDocsUpxBlocks() {
  const docsSubdir = path.join(repoRoot, "website", "src", "data", "docs");
  if (!fs.existsSync(docsSubdir)) {
    throw new Error(`Missing website docs directory: ${docsSubdir}`);
  }
  const files = fs
    .readdirSync(docsSubdir)
    .filter((f) => f.endsWith(".upx"))
    .sort()
    .map((f) => path.join(docsSubdir, f));
  if (files.length === 0) {
    throw new Error(`No .upx chapter files found under ${docsSubdir}`);
  }

  const blocks = [];
  for (const filePath of files) {
    const content = fs.readFileSync(filePath, "utf8");
    const rel = path.relative(repoRoot, filePath);
    const parts = content.split(/(?=\bid:\s*"[^"]+")/);
    for (const part of parts) {
      const idMatch = part.match(/^id:\s*"([^"]+)"/);
      if (!idMatch) continue;
      const langMatch = part.match(/\bcodeLang:\s*"([^"]+)"/);
      const codeMatch = part.match(/\bcode:\s*"((?:[^"\\]|\\.)*)"/);
      if (!langMatch || !codeMatch || langMatch[1] !== "up") continue;
      const code = normalizeCode(JSON.parse(`"${codeMatch[1]}"`));
      const expMatch = part.match(/\bexpectedOutput:\s*"((?:[^"\\]|\\.)*)"/);
      const expectedOutput = expMatch ? JSON.parse(`"${expMatch[1]}"`) : null;
      blocks.push({
        id: `docs:${path.basename(filePath)}:${idMatch[1]}`,
        category: "website-docs",
        source: rel,
        code,
        expectedOutput,
        websiteSnippet: true,
        refSymId: null,
      });
    }
  }
  return blocks;
}

function extractExamplesUpxBlocks() {
  if (!fs.existsSync(examplesUpxPath)) {
    throw new Error(`Missing required examples data file: ${examplesUpxPath}`);
  }
  const content = fs.readFileSync(examplesUpxPath, "utf8");
  const marker = "export const SHOWCASE_EXAMPLES = ";
  const idx = content.indexOf(marker);
  if (idx === -1) {
    throw new Error(`Could not locate SHOWCASE_EXAMPLES in ${examplesUpxPath}`);
  }
  const list = JSON.parse(content.slice(idx + marker.length).trim());
  if (!Array.isArray(list) || list.length === 0) {
    throw new Error(`SHOWCASE_EXAMPLES is empty in ${examplesUpxPath}`);
  }
  return list.map((ex) => ({
    id: `examples:${ex.id}`,
    category: "website-examples",
    source: "website/src/data/examples.upx",
    exampleId: ex.id,
    code: normalizeCode(ex.code),
    expectedOutput: typeof ex.output === "string" ? ex.output : null,
    websiteSnippet: true,
    refSymId: null,
  }));
}

function extractPlaygroundBlocks() {
  const pgPath = path.join(repoRoot, "website", "src", "pages", "PlaygroundPage.upx");
  if (!fs.existsSync(pgPath)) {
    throw new Error(`Missing required PlaygroundPage.upx: ${pgPath}`);
  }
  const content = fs.readFileSync(pgPath, "utf8");
  const blocks = [];

  const stepRegex = /id:\s*"([^"]+)"[\s\S]*?code:\s*"((?:[^"\\]|\\.)*)"/g;
  const stepsSliceStart = content.indexOf("const PIPELINE_STEPS");
  const stepsSliceEnd = content.indexOf("const BLEND_MODES");
  if (stepsSliceStart === -1 || stepsSliceEnd === -1) {
    throw new Error("Could not extract PIPELINE_STEPS from PlaygroundPage.upx");
  }
  const slice = content.slice(stepsSliceStart, stepsSliceEnd);
  let match;
  while ((match = stepRegex.exec(slice)) !== null) {
    const [, id, rawCode] = match;
    blocks.push({
      id: `playground:step:${id}`,
      category: "website-playground",
      source: "website/src/pages/PlaygroundPage.upx",
      code: normalizeCode(JSON.parse(`"${rawCode}"`)),
      expectedOutput: null,
      websiteSnippet: true,
      refSymId: null,
    });
  }

  const colorCodeMatch = content.match(/const colorCode = ([\s\S]*?)\n\n\s*const sceneInfo/);
  if (!colorCodeMatch) {
    throw new Error("Could not extract colorCode from PlaygroundPage.upx");
  }
  const rVal = 212;
  const gVal = 212;
  const bVal = 216;
  const aVal = 200;
  const blendMode = "Overlay";
  const hexStr = "#d4d4d8c8";
  const blendedHex = "#b8b8ba";
  const fn = new Function(
    "rVal",
    "gVal",
    "bVal",
    "aVal",
    "blendMode",
    "hexStr",
    "blendedHex",
    `return (${colorCodeMatch[1]});`
  );
  blocks.push({
    id: "playground:colorCode",
    category: "website-playground",
    source: "website/src/pages/PlaygroundPage.upx",
    code: normalizeCode(fn(rVal, gVal, bVal, aVal, blendMode, hexStr, blendedHex)),
    expectedOutput: null,
    websiteSnippet: true,
    refSymId: null,
  });

  return blocks;
}

function extractLiveFilterCanvasBlocks() {
  const lfcPath = path.join(repoRoot, "website", "src", "components", "LiveFilterCanvas.upx");
  if (!fs.existsSync(lfcPath)) {
    throw new Error(`Missing required LiveFilterCanvas.upx: ${lfcPath}`);
  }
  const content = fs.readFileSync(lfcPath, "utf8");
  const fnStart = content.indexOf("let generatedCode =");
  const fnEnd = content.indexOf('return <div className="live-studio">');
  if (fnStart === -1 || fnEnd === -1) {
    throw new Error("Could not extract generatedCode from LiveFilterCanvas.upx");
  }
  const snippetBody = content.slice(fnStart, fnEnd);
  const jsBody =
    snippetBody
      .replace(/else if\s+([^{]+)\{/g, "else if ($1) {")
      .replace(/(^|\n)\s*if\s+([^{]+)\{/g, "$1if ($2) {") + "\nreturn generatedCode;";
  const fn = new Function(
    "mode",
    "blurRadius",
    "brightness",
    "contrast",
    "threshVal",
    "blendMode",
    "sourceFile",
    jsBody
  );

  const modes = ["blur", "sobel", "tone", "threshold", "blend"];
  return modes.map((mode) => ({
    id: `livefilter:${mode}`,
    category: "website-home-studio",
    source: "website/src/components/LiveFilterCanvas.upx",
    code: normalizeCode(fn(mode, 2, 18, 140, 118, "Overlay", "docs/assets/mandelbrot.png")),
    expectedOutput: null,
    websiteSnippet: true,
    refSymId: null,
  }));
}

function extractDocsWidgetsBlocks() {
  const dwPath = path.join(repoRoot, "website", "src", "components", "DocsWidgets.upx");
  if (!fs.existsSync(dwPath)) {
    throw new Error(`Missing required DocsWidgets.upx: ${dwPath}`);
  }
  const content = fs.readFileSync(dwPath, "utf8");
  const blocks = [];

  const colorLineMatch = content.match(
    /const code = ("import \{ rgb \} from up\.image[\s\S]*?)\n\n\s*return <div className="doc-live-lab">/
  );
  if (!colorLineMatch) {
    throw new Error("Could not extract LiveColorLab code template from DocsWidgets.upx");
  }
  const colorFn = new Function("r", "g", "b", "hex", "midOk", `return (${colorLineMatch[1]});`);
  blocks.push({
    id: "docswidgets:live-color-default",
    category: "website-docs-widgets",
    source: "website/src/components/DocsWidgets.upx",
    code: normalizeCode(colorFn(56, 189, 248, "#38bdf8", "#b3ac8d")),
    expectedOutput: null,
    websiteSnippet: true,
    refSymId: null,
  });

  const presetMatch = content.match(/const KERNEL_PRESETS = (\{[\s\S]*?\n\})/);
  const kernelCodeMatch = content.match(/const kStr = cur\.k\.map\([\s\S]*?\n\s*const code = ([^\n]+)/);
  if (!presetMatch || !kernelCodeMatch) {
    throw new Error("Could not extract LiveKernelLab presets/code from DocsWidgets.upx");
  }
  const presets = new Function(`return (${presetMatch[1]});`)();
  const kernelCodeFn = new Function("kStr", "cur", `return (${kernelCodeMatch[1]});`);
  for (const [key, cur] of Object.entries(presets)) {
    const kStr = cur.k.map((v) => v.toFixed(1)).join(", ");
    blocks.push({
      id: `docswidgets:live-kernel:${key}`,
      category: "website-docs-widgets",
      source: "website/src/components/DocsWidgets.upx",
      code: normalizeCode(kernelCodeFn(kStr, cur)),
      expectedOutput: null,
      websiteSnippet: true,
      refSymId: null,
    });
  }

  return blocks;
}

function extractReferenceExamples() {
  const chunksDir = path.join(repoRoot, "website", "public", "reference-data");
  if (!fs.existsSync(chunksDir)) {
    throw new Error(`Missing reference chunks directory: ${chunksDir}`);
  }
  const files = fs
    .readdirSync(chunksDir)
    .filter((f) => f.endsWith(".json"))
    .sort();
  if (files.length === 0) {
    throw new Error(`No module JSON chunks found in ${chunksDir}`);
  }
  const blocks = [];
  for (const file of files) {
    const mod = JSON.parse(fs.readFileSync(path.join(chunksDir, file), "utf8"));
    for (const sym of mod.symbols || []) {
      if (sym.examples && sym.examples.length > 0) {
        blocks.push({
          id: `reference:${sym.id}`,
          category: "website-reference",
          source: sym.file,
          code: normalizeCode(sym.examples.join("\n")),
          expectedOutput: null,
          websiteSnippet: false,
          refSymId: sym.id,
        });
      }
    }
  }
  return blocks;
}

function loadRegisteredWebsiteOutputs() {
  if (!fs.existsSync(snippetOutputsPath)) return {};
  const content = fs.readFileSync(snippetOutputsPath, "utf8");
  const marker = "export const SNIPPET_OUTPUTS = ";
  const idx = content.indexOf(marker);
  if (idx === -1) return {};
  return JSON.parse(content.slice(idx + marker.length).trim());
}

function loadRegisteredRefOutputs() {
  if (!fs.existsSync(refOutputsPath)) return {};
  return JSON.parse(fs.readFileSync(refOutputsPath, "utf8"));
}

function rewriteSnippetImportLine(line) {
  return line
    .replace(/\bfrom\s+up\.image\b/, "from mod")
    .replace(/^(\s*)import\s+up\.image\b/, "$1import mod");
}

function prepareIsolatedWorkDir(baseTmpDir, label, exampleIds) {
  const workDir = path.join(baseTmpDir, label);
  fs.mkdirSync(path.join(workDir, "docs"), { recursive: true });
  fs.symlinkSync(path.join(repoRoot, "docs", "assets"), path.join(workDir, "docs", "assets"));
  for (const exId of exampleIds) {
    fs.mkdirSync(path.join(workDir, "examples", exId), { recursive: true });
  }
  return workDir;
}

function execUpFile(filePath, workDir, timeoutMs = 120000) {
  return new Promise((resolve) => {
    execFile(
      "up",
      ["run", OPT_FLAG, filePath],
      {
        cwd: workDir,
        env: { ...process.env, UP_PATH: srcDir },
        timeout: timeoutMs,
      },
      (err, stdout, stderr) => {
        if (err) {
          resolve({
            ok: false,
            stdout: "",
            error: (stderr || stdout || err.message).trim(),
          });
        } else {
          resolve({
            ok: true,
            stdout: String(stdout || "").replace(/\r\n/g, "\n"),
            error: "",
          });
        }
      }
    );
  });
}

function isSingleMainSnippet(snippet) {
  const body = snippet.code
    .split(/\r?\n/)
    .filter((l) => !/^\s*import\s+/.test(l))
    .join("\n");
  const topDecls = body.match(/^\s*(?:func|class|enum|struct)\s+/gm) || [];
  return /\bfunc\s+main\s*\(\s*\)/.test(body) && topDecls.length === 1;
}

function buildFramedGroupFile(items, workDir, groupIdx) {
  const otherImports = new Set();
  const modSyms = new Set();
  let hasBareMod = false;
  const bodies = [];
  const calls = [];

  for (let i = 0; i < items.length; i++) {
    const s = items[i];
    const fnName = `snippet_${groupIdx}_${i}`;
    const lines = s.code.split(/\r?\n/);
    const bodyLines = [];
    for (const line of lines) {
      const trimmed = line.trim();
      if (/^import\s+/.test(trimmed)) {
        const rewritten = rewriteSnippetImportLine(trimmed);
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
    const renamed = joined.replace(/\bfunc\s+main\s*\(\s*\)/, `func ${fnName}()`);
    bodies.push(`# --- ${s.id} (${s.source}) ---\n${renamed}`);
    calls.push(`    print("<<<UP_SNIPPET_BEGIN:${i}>>>")`);
    calls.push(`    ${fnName}()`);
    calls.push(`    print("<<<UP_SNIPPET_END:${i}>>>")`);
  }

  const impLines = Array.from(otherImports);
  if (modSyms.size > 0) {
    impLines.push(`import { ${Array.from(modSyms).sort().join(", ")} } from mod`);
  } else if (hasBareMod) {
    impLines.push("import mod");
  }
  const src = `${impLines.join("\n")}\n\n${bodies.join("\n\n")}\n\nfunc main() {\n${calls.join("\n")}\n}\n`;
  const filePath = path.join(workDir, `group_${groupIdx}.up`);
  fs.writeFileSync(filePath, src, "utf8");
  return filePath;
}

function parseFramedOutputs(rawStdout, count) {
  const outputs = new Array(count);
  for (let i = 0; i < count; i++) {
    const beginTag = `<<<UP_SNIPPET_BEGIN:${i}>>>`;
    const endTag = `<<<UP_SNIPPET_END:${i}>>>`;
    const bIdx = rawStdout.indexOf(beginTag);
    const eIdx = rawStdout.indexOf(endTag, bIdx >= 0 ? bIdx + beginTag.length : 0);
    if (bIdx === -1 || eIdx === -1) {
      return null;
    }
    outputs[i] = rawStdout.slice(bIdx + beginTag.length, eIdx).replace(/^\n/, "").replace(/\n$/, "").trim();
  }
  return outputs;
}

async function runSnippetStandalone(snippet, idx, baseTmpDir, exampleIds) {
  const workDir = prepareIsolatedWorkDir(baseTmpDir, `solo_${idx}`, exampleIds);
  const safeName = snippet.id.replace(/[^A-Za-z0-9_]+/g, "_") + ".up";
  const filePath = path.join(workDir, safeName);
  const rewritten = snippet.code
    .split(/\r?\n/)
    .map((line) => (/^\s*import\s+/.test(line) ? rewriteSnippetImportLine(line) : line))
    .join("\n");
  fs.writeFileSync(filePath, rewritten + "\n", "utf8");

  try {
    const res = await execUpFile(filePath, workDir, 90000);
    return { ok: res.ok, snippet, stdout: res.stdout.trim(), error: res.error };
  } finally {
    fs.rmSync(workDir, { recursive: true, force: true });
  }
}

async function runPool(items, concurrency, fn) {
  const results = new Array(items.length);
  let next = 0;
  async function worker() {
    while (next < items.length) {
      const idx = next++;
      results[idx] = await fn(items[idx], idx);
    }
  }
  const workers = [];
  for (let i = 0; i < Math.min(concurrency, items.length); i++) {
    workers.push(worker());
  }
  await Promise.all(workers);
  return results;
}

function writeUpdatedOutputs(results) {
  const websiteMap = {};
  const refMap = {};
  const exampleOutById = {};

  for (const r of results) {
    const s = r.snippet;
    if (s.websiteSnippet) {
      websiteMap[s.code] = r.stdout;
    }
    if (s.refSymId) {
      refMap[s.refSymId] = r.stdout;
    }
    if (s.exampleId) {
      exampleOutById[s.exampleId] = r.stdout;
      s.expectedOutput = r.stdout;
    }
  }

  const sortedWebsite = {};
  for (const k of Object.keys(websiteMap).sort()) {
    sortedWebsite[k] = websiteMap[k];
  }
  const sortedRef = {};
  for (const k of Object.keys(refMap).sort()) {
    sortedRef[k] = refMap[k];
  }

  const upxOut = [
    "// Auto-generated verified `up run` outputs for website `.up` snippets by scripts/check-snippets.mjs --update-outputs.",
    "// Do not edit by hand; regenerate via `node scripts/check-snippets.mjs --update-outputs`.",
    "",
    `export const SNIPPET_OUTPUTS = ${JSON.stringify(sortedWebsite, null, 4)}`,
    "",
  ].join("\n");
  fs.writeFileSync(snippetOutputsPath, upxOut, "utf8");
  fs.writeFileSync(refOutputsPath, JSON.stringify(sortedRef, null, 2) + "\n", "utf8");

  // Sync website/src/data/examples.upx output fields with exact real `up` output
  const exContent = fs.readFileSync(examplesUpxPath, "utf8");
  const marker = "export const SHOWCASE_EXAMPLES = ";
  const idx = exContent.indexOf(marker);
  const exList = JSON.parse(exContent.slice(idx + marker.length).trim());
  for (const ex of exList) {
    if (Object.prototype.hasOwnProperty.call(exampleOutById, ex.id)) {
      ex.output = exampleOutById[ex.id];
    }
  }
  fs.writeFileSync(
    examplesUpxPath,
    exContent.slice(0, idx + marker.length) + JSON.stringify(exList, null, 4) + "\n",
    "utf8"
  );

  console.log(
    `[check-snippets] Updated ${Object.keys(sortedWebsite).length} website outputs, ${Object.keys(sortedRef).length} reference outputs, and ${Object.keys(exampleOutById).length} showcase example outputs.`
  );
}

async function main() {
  const t0 = Date.now();
  const readmeBlocks = extractFencedUpBlocks(path.join(repoRoot, "README.md"), "README.md");
  const { blocks: docsMdBlocks, referenceMdRunnable } = extractDocsMarkdownBlocks();
  const docsUpxBlocks = extractDocsUpxBlocks();
  const examplesBlocks = extractExamplesUpxBlocks();
  const playgroundBlocks = extractPlaygroundBlocks();
  const liveFilterBlocks = extractLiveFilterCanvasBlocks();
  const docsWidgetsBlocks = extractDocsWidgetsBlocks();
  const referenceBlocks = extractReferenceExamples();

  // Verify 1:1 parity between docs/REFERENCE.md runnable examples and website/public/reference-data/*.json
  const refJsonCodes = new Set(referenceBlocks.map((b) => b.code));
  const refMdMissing = referenceMdRunnable.filter((b) => !refJsonCodes.has(b.code));
  if (refMdMissing.length > 0) {
    console.error(
      `[check-snippets] FAIL: ${refMdMissing.length} runnable example(s) in docs/REFERENCE.md are missing from reference-data/*.json.`
    );
    process.exit(1);
  }

  const snippets = [
    ...readmeBlocks,
    ...docsMdBlocks,
    ...docsUpxBlocks,
    ...examplesBlocks,
    ...playgroundBlocks,
    ...liveFilterBlocks,
    ...docsWidgetsBlocks,
    ...referenceBlocks,
  ];

  const exampleIds = examplesBlocks.map((b) => b.exampleId);
  const baseTmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "up-image-snippets-"));

  console.log(
    `[check-snippets] Compiling, executing & output-verifying ${snippets.length}/${snippets.length} .up snippets via \`up run ${OPT_FLAG}\` (concurrency=${CONCURRENCY}, 0 excluded)...`
  );
  console.log(
    `[check-snippets] Sources: README=${readmeBlocks.length}, docs/*.md=${docsMdBlocks.length} (+${referenceMdRunnable.length} REFERENCE.md parity), website/docs=${docsUpxBlocks.length}, examples=${examplesBlocks.length}, playground=${playgroundBlocks.length}, liveFilter=${liveFilterBlocks.length}, docsWidgets=${docsWidgetsBlocks.length}, reference=${referenceBlocks.length}`
  );

  const framedCandidates = [];
  const standaloneQueue = [];
  for (const s of snippets) {
    if (isSingleMainSnippet(s)) {
      framedCandidates.push(s);
    } else {
      standaloneQueue.push(s);
    }
  }

  const groups = [];
  for (let i = 0; i < framedCandidates.length; i += GROUP_SIZE) {
    groups.push({ idx: groups.length, items: framedCandidates.slice(i, i + GROUP_SIZE) });
  }

  const results = [];
  try {
    const groupOutcomes = await runPool(groups, CONCURRENCY, async (g) => {
      const workDir = prepareIsolatedWorkDir(baseTmpDir, `grp_${g.idx}`, exampleIds);
      try {
        const filePath = buildFramedGroupFile(g.items, workDir, g.idx);
        const res = await execUpFile(filePath, workDir, 120000);
        if (!res.ok) {
          return { ok: false, items: g.items };
        }
        const parsed = parseFramedOutputs(res.stdout, g.items.length);
        if (!parsed) {
          return { ok: false, items: g.items };
        }
        return {
          ok: true,
          results: g.items.map((snippet, i) => ({
            ok: true,
            snippet,
            stdout: parsed[i],
            error: "",
          })),
        };
      } finally {
        fs.rmSync(workDir, { recursive: true, force: true });
      }
    });

    for (const outcome of groupOutcomes) {
      if (outcome.ok) {
        results.push(...outcome.results);
      } else {
        standaloneQueue.push(...outcome.items);
      }
    }

    if (standaloneQueue.length > 0) {
      const soloResults = await runPool(standaloneQueue, CONCURRENCY, (s, idx) =>
        runSnippetStandalone(s, idx, baseTmpDir, exampleIds)
      );
      results.push(...soloResults);
    }
  } finally {
    fs.rmSync(baseTmpDir, { recursive: true, force: true });
  }

  if (results.length !== snippets.length) {
    console.error(`[check-snippets] FAIL: expected ${snippets.length} results, got ${results.length}`);
    process.exit(1);
  }

  const execFailures = results.filter((r) => !r.ok);
  if (execFailures.length > 0) {
    console.error(
      `[check-snippets] FAIL: ${execFailures.length}/${snippets.length} snippet(s) failed compilation/execution:`
    );
    for (const f of execFailures) {
      console.error(`\n--- ${f.snippet.id} (${f.snippet.source}) ---`);
      console.error(f.error.split("\n").slice(0, 10).join("\n"));
    }
    process.exit(1);
  }

  if (UPDATE_OUTPUTS) {
    writeUpdatedOutputs(results);
  }

  const registeredWebsite = loadRegisteredWebsiteOutputs();
  const registeredRef = loadRegisteredRefOutputs();
  const outputMismatches = [];

  for (const r of results) {
    const s = r.snippet;
    const actualNorm = normalizeComparableOutput(r.stdout);

    if (s.expectedOutput !== null) {
      const expNorm = normalizeComparableOutput(s.expectedOutput);
      if (actualNorm !== expNorm) {
        outputMismatches.push({
          id: s.id,
          source: s.source,
          kind: "inline-expectedOutput",
          expected: s.expectedOutput,
          actual: r.stdout,
        });
      }
    }

    if (s.websiteSnippet) {
      if (!Object.prototype.hasOwnProperty.call(registeredWebsite, s.code)) {
        outputMismatches.push({
          id: s.id,
          source: s.source,
          kind: "missing-snippetOutputs.upx",
          expected: "(present in website/src/data/snippetOutputs.upx)",
          actual: r.stdout,
        });
      } else {
        const regNorm = normalizeComparableOutput(registeredWebsite[s.code]);
        if (actualNorm !== regNorm) {
          outputMismatches.push({
            id: s.id,
            source: s.source,
            kind: "snippetOutputs.upx-mismatch",
            expected: registeredWebsite[s.code],
            actual: r.stdout,
          });
        }
      }
    }

    if (s.refSymId) {
      if (!Object.prototype.hasOwnProperty.call(registeredRef, s.refSymId)) {
        outputMismatches.push({
          id: s.id,
          source: s.source,
          kind: "missing-reference-outputs.json",
          expected: "(present in website/public/reference-outputs.json)",
          actual: r.stdout,
        });
      } else {
        const regNorm = normalizeComparableOutput(registeredRef[s.refSymId]);
        if (actualNorm !== regNorm) {
          outputMismatches.push({
            id: s.id,
            source: s.source,
            kind: "reference-outputs.json-mismatch",
            expected: registeredRef[s.refSymId],
            actual: r.stdout,
          });
        }
      }
    }
  }

  if (outputMismatches.length > 0) {
    console.error(
      `[check-snippets] FAIL: ${outputMismatches.length} displayed output mismatch(es) detected (run \`node scripts/check-snippets.mjs --update-outputs\` to refresh):`
    );
    for (const m of outputMismatches.slice(0, 20)) {
      console.error(`\n--- ${m.id} (${m.source}) [${m.kind}] ---`);
      console.error(`  expected: ${JSON.stringify(m.expected)}`);
      console.error(`  actual:   ${JSON.stringify(m.actual)}`);
    }
    process.exit(1);
  }

  const elapsed = ((Date.now() - t0) / 1000).toFixed(1);
  console.log(
    `[check-snippets] PASS: ${results.length}/${snippets.length} snippets compiled, executed (${OPT_FLAG}), and output-verified in ${elapsed}s.`
  );
}

main();
