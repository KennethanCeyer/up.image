#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");
const srcDir = path.join(repoRoot, "src");
const refMdPath = path.join(repoRoot, "docs", "REFERENCE.md");
const refUpxPath = path.join(repoRoot, "website", "src", "data", "reference.upx");

const MODULE_ORDER = [
  "mod.up",
  "color.up",
  "image.up",
  "geometry.up",
  "canvas.up",
  "text.up",
  "filter.up",
  "parallel.up",
  "codec_png.up",
  "codec_formats.up",
];

const MODULE_META = {
  mod: {
    title: "Module Entry",
    description: "Top-level package entry point and version metadata.",
  },
  color: {
    title: "Color & Blending",
    description: "RGBA8, HSL, HSV, CIE Lab, YCbCr, CMYK, and Linear RGB conversions, premultiplied alpha, and 23 Photoshop & Porter-Duff blend modes.",
  },
  image: {
    title: "Image Buffer",
    description: "Contiguous SWAR packed RGBA32 raster buffers, basic geometric transforms, Bilinear/Bicubic/Lanczos3 resampling, histograms, and compositing.",
  },
  geometry: {
    title: "Geometry, Warps, UV, Camera3D & Color Curves",
    description: "Sharp-style fit/cover/contain/thumbnail sizing, EXIF auto-orient, affine/perspective/quad/mesh warps, UV texture mapping, 3D pinhole camera projection, opacity, color replacement, monotone spline tone curves, levels, and FloatTensor interop.",
  },
  canvas: {
    title: "2D Vector Canvas",
    description: "Anti-aliased SDF primitives, triangles/stars/arcs/splines, quadratic and cubic Bezier curves, Path2D with transform stacks, clipping, gradients, and SVG rasterization.",
  },
  text: {
    title: "Typography & Glyph Processing",
    description: "Glyph metrics, pair kerning, outline contour extraction, anti-aliased strokes, underline, strikethrough, drop shadows, gradient text, word-wrap, and text masking/stenciling.",
  },
  filter: {
    title: "Image Filters",
    description: "Separable Gaussian/box blurs, motion/radial blur, pixelate/mosaic, posterize/solarize, 2D convolution, Sobel/Scharr/Prewitt/Laplacian/Canny edges, bilateral filtering, morphology, CLAHE, dithering, connected components, and procedural generators.",
  },
  parallel: {
    title: "Parallel Engine & Asyncio Pipelines",
    description: "Multi-core upflow SWAR pixel workers over scope-owned raw pointers, OpenCL/Vulkan accelerator probing, and non-blocking asyncio concurrent image batch I/O.",
  },
  codec_png: {
    title: "PNG Codec",
    description: "RFC 2083 PNG encoder and decoder with Sub/Up/Average/Paeth scanline filters and zlib compression.",
  },
  codec_formats: {
    title: "BMP, PPM, PGM, TGA, QOI & SVG Codecs",
    description: "Lossless raster encoders and decoders for BMP, Netpbm PPM/PGM, TGA, and QOI alongside an SVG vector document builder and filmstrip generator.",
  },
};

function collectUpFiles(dir) {
  const found = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      found.push(...collectUpFiles(full));
    } else if (entry.isFile() && entry.name.endsWith(".up")) {
      found.push(path.relative(srcDir, full));
    }
  }
  found.sort((a, b) => {
    const ia = MODULE_ORDER.indexOf(a);
    const ib = MODULE_ORDER.indexOf(b);
    if (ia !== -1 && ib !== -1) return ia - ib;
    if (ia !== -1) return -1;
    if (ib !== -1) return 1;
    return a.localeCompare(b);
  });
  return found;
}

function parseDocLines(rawLines) {
  const summaryParts = [];
  const params = [];
  let returns = "";
  const examples = [];

  for (const line of rawLines) {
    const trimmed = line.replace(/^##\s?/, "").trim();
    if (!trimmed) continue;
    if (trimmed.startsWith("@param ")) {
      const rest = trimmed.slice(7).trim();
      const sp = rest.indexOf(" ");
      if (sp === -1) {
        params.push({ name: rest, desc: "" });
      } else {
        params.push({ name: rest.slice(0, sp).trim(), desc: rest.slice(sp + 1).trim() });
      }
    } else if (trimmed.startsWith("@return ")) {
      returns = trimmed.slice(8).trim();
    } else if (trimmed.startsWith("@example ")) {
      examples.push(line.replace(/^\s*##\s*@example /, ""));
    } else if (trimmed === "@example") {
      examples.push("");
    } else {
      summaryParts.push(trimmed);
    }
  }

  return {
    summary: summaryParts.join(" ").trim(),
    params,
    returns,
    examples,
  };
}

function parseModule(relPath) {
  const absPath = path.join(srcDir, relPath);
  const content = fs.readFileSync(absPath, "utf8");
  const lines = content.split(/\r?\n/);
  const modName = relPath.replace(/\.up$/, "").replace(/[\\/]/g, ".");
  const meta = MODULE_META[modName] || { title: modName, description: "" };

  const symbols = [];
  let pendingDoc = [];
  let currentType = null;
  let braceDepth = 0;
  let typeStartDepth = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    if (trimmed.startsWith("##")) {
      pendingDoc.push(trimmed);
      continue;
    }

    if (trimmed === "" || trimmed.startsWith("#")) {
      if (trimmed === "") {
        pendingDoc = [];
      }
      continue;
    }

    // Track current class/enum scope before updating braces
    const enumMatch = braceDepth === 0 && trimmed.match(/^enum\s+([A-Za-z_][A-Za-z0-9_]*)\s*\{?/);
    const classMatch = braceDepth === 0 && trimmed.match(/^(class|struct)\s+([A-Za-z_][A-Za-z0-9_]*)\s*\{?/);
    const constMatch = braceDepth === 0 && trimmed.match(/^const\s+([A-Za-z_][A-Za-z0-9_]*)(.*)$/);
    const topFuncMatch = braceDepth === 0 && trimmed.match(/^func\s+([A-Za-z_][A-Za-z0-9_<>,.\s]*?)\s*(\([^)]*\)(?:\s*->\s*[^\s{=]+)?)/);
    const methodMatch = currentType && currentType.kind !== "enum" && braceDepth === typeStartDepth + 1 && trimmed.match(/^func\s+([A-Za-z_][A-Za-z0-9_]*)\s*(\([^)]*\)(?:\s*->\s*[^\s{=]+)?)/);

    if (enumMatch) {
      const name = enumMatch[1];
      const doc = parseDocLines(pendingDoc);
      const sym = {
        id: `${modName}.${name}`,
        module: modName,
        name,
        owner: "",
        kind: "enum",
        signature: `enum ${name}`,
        line: i + 1,
        file: `src/${relPath}`,
        documented: doc.summary.length > 0,
        summary: doc.summary,
        params: doc.params,
        returns: doc.returns,
        examples: doc.examples,
        members: [],
      };
      symbols.push(sym);
      currentType = sym;
      typeStartDepth = braceDepth;
      pendingDoc = [];
    } else if (classMatch) {
      const kind = classMatch[1];
      const name = classMatch[2];
      const doc = parseDocLines(pendingDoc);
      const sym = {
        id: `${modName}.${name}`,
        module: modName,
        name,
        owner: "",
        kind,
        signature: `${kind} ${name}`,
        line: i + 1,
        file: `src/${relPath}`,
        documented: doc.summary.length > 0,
        summary: doc.summary,
        params: doc.params,
        returns: doc.returns,
        examples: doc.examples,
        members: [],
      };
      symbols.push(sym);
      currentType = sym;
      typeStartDepth = braceDepth;
      pendingDoc = [];
    } else if (constMatch) {
      const name = constMatch[1];
      const doc = parseDocLines(pendingDoc);
      symbols.push({
        id: `${modName}.${name}`,
        module: modName,
        name,
        owner: "",
        kind: "const",
        signature: trimmed.replace(/\s*\{.*$/, ""),
        line: i + 1,
        file: `src/${relPath}`,
        documented: doc.summary.length > 0,
        summary: doc.summary,
        params: doc.params,
        returns: doc.returns,
        examples: doc.examples,
        members: [],
      });
      pendingDoc = [];
    } else if (topFuncMatch) {
      const name = topFuncMatch[1];
      const sig = `func ${name}${topFuncMatch[2].trim()}`;
      const doc = parseDocLines(pendingDoc);
      symbols.push({
        id: `${modName}.${name}`,
        module: modName,
        name,
        owner: "",
        kind: "func",
        signature: sig,
        line: i + 1,
        file: `src/${relPath}`,
        documented: doc.summary.length > 0,
        summary: doc.summary,
        params: doc.params,
        returns: doc.returns,
        examples: doc.examples,
        members: [],
      });
      pendingDoc = [];
    } else if (methodMatch) {
      const name = methodMatch[1];
      const sig = `${currentType.name}.${name}${methodMatch[2].trim()}`;
      const doc = parseDocLines(pendingDoc);
      symbols.push({
        id: `${modName}.${currentType.name}.${name}`,
        module: modName,
        name: `${currentType.name}.${name}`,
        owner: currentType.name,
        kind: "method",
        signature: sig,
        line: i + 1,
        file: `src/${relPath}`,
        documented: doc.summary.length > 0,
        summary: doc.summary,
        params: doc.params,
        returns: doc.returns,
        examples: doc.examples,
        members: [],
      });
      pendingDoc = [];
    } else if (currentType && braceDepth === typeStartDepth + 1) {
      if (currentType.kind === "enum" && /^[A-Za-z_][A-Za-z0-9_]*$/.test(trimmed)) {
        currentType.members.push(trimmed);
      } else if (currentType.kind !== "enum" && /^[A-Za-z_][A-Za-z0-9_]*\s*:\s*[^=]+$/.test(trimmed)) {
        currentType.members.push(trimmed);
      }
      pendingDoc = [];
    } else {
      pendingDoc = [];
    }

    // Update brace depth outside strings/comments
    let inStr = false;
    let esc = false;
    for (let c = 0; c < line.length; c++) {
      const ch = line[c];
      if (esc) { esc = false; continue; }
      if (ch === "\\" && inStr) { esc = true; continue; }
      if (ch === '"') { inStr = !inStr; continue; }
      if (!inStr && ch === "#") break;
      if (!inStr && ch === "{") braceDepth += 1;
      if (!inStr && ch === "}") {
        braceDepth = Math.max(0, braceDepth - 1);
        if (currentType && braceDepth <= typeStartDepth) {
          currentType = null;
        }
      }
    }
  }

  return {
    id: modName,
    file: `src/${relPath}`,
    title: meta.title,
    description: meta.description,
    symbols,
  };
}

function generateMarkdown(modules, stats) {
  const out = [];
  out.push("# up.image API Reference");
  out.push("");
  out.push(
    `Complete API reference for \`up.image\` across ${stats.moduleCount} modules (${stats.total} public symbols).`
  );
  out.push("");
  out.push("## Modules");
  out.push("");
  for (const mod of modules) {
    out.push(`- [${mod.title} (\`${mod.file}\`)](#${mod.id.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}): ${mod.symbols.length} symbols`);
  }
  out.push("");

  for (const mod of modules) {
    out.push(`## ${mod.title}`);
    out.push("");
    out.push(`Source: \`${mod.file}\``);
    out.push("");
    if (mod.description) {
      out.push(mod.description);
      out.push("");
    }
    for (const sym of mod.symbols) {
      out.push(`### \`${sym.name}\``);
      out.push("");
      out.push("```up");
      out.push(sym.signature);
      out.push("```");
      out.push("");
      if (sym.summary) {
        out.push(sym.summary);
        out.push("");
      }
      if (sym.members.length > 0) {
        const label = sym.kind === "enum" ? "Variants" : "Fields";
        out.push(`**${label}**: ${sym.members.map((m) => `\`${m}\``).join(", ")}`);
        out.push("");
      }
      if (sym.params.length > 0) {
        out.push("**Parameters**");
        out.push("");
        for (const p of sym.params) {
          out.push(`- \`${p.name}\`: ${p.desc}`);
        }
        out.push("");
      }
      if (sym.returns) {
        out.push(`**Returns**: ${sym.returns}`);
        out.push("");
      }
      if (sym.examples.length > 0) {
        out.push("```up");
        for (const ex of sym.examples) out.push(ex);
        out.push("```");
        out.push("");
      }
    }
  }
  return out.join("\n");
}

function generateUpx(modules, stats) {
  const flatSymbols = modules.flatMap((m) => m.symbols);
  return [
    "// Auto-generated from src/**/*.up docstrings by scripts/gen-docs.mjs. Do not edit by hand.",
    "",
    `export const API_STATS = ${JSON.stringify(stats, null, 2)};`,
    "",
    `export const API_MODULES = ${JSON.stringify(modules, null, 2)};`,
    "",
    `export const API_SYMBOLS = ${JSON.stringify(flatSymbols, null, 2)};`,
    "",
  ].join("\n");
}

function main() {
  const checkMode = process.argv.includes("--check");
  const files = collectUpFiles(srcDir);
  const modules = files.map(parseModule);
  const allSymbols = modules.flatMap((m) => m.symbols);
  const missing = allSymbols.filter((s) => !s.documented);
  const stats = {
    moduleCount: modules.length,
    total: allSymbols.length,
    documented: allSymbols.length - missing.length,
    coveragePct: allSymbols.length === 0 ? 100 : Math.round(((allSymbols.length - missing.length) / allSymbols.length) * 100),
  };

  if (missing.length > 0) {
    console.error(`[gen-docs] FAIL: ${missing.length} public symbol(s) missing ## docstrings:`);
    for (const s of missing) {
      console.error(`  - ${s.file}:${s.line} ${s.kind} ${s.name}`);
    }
    process.exit(1);
  }

  const mdContent = generateMarkdown(modules, stats);
  const upxContent = generateUpx(modules, stats);

  if (checkMode) {
    const errors = [];
    if (!fs.existsSync(refMdPath) || fs.readFileSync(refMdPath, "utf8") !== mdContent) {
      errors.push("docs/REFERENCE.md is out of sync with src/**/*.up");
    }
    if (!fs.existsSync(refUpxPath) || fs.readFileSync(refUpxPath, "utf8") !== upxContent) {
      errors.push("website/src/data/reference.upx is out of sync with src/**/*.up");
    }
    if (errors.length > 0) {
      console.error("[gen-docs] FAIL:");
      for (const e of errors) console.error("  - " + e);
      console.error("Run `node scripts/gen-docs.mjs` to regenerate.");
      process.exit(1);
    }
    console.log(`[gen-docs] PASS: ${stats.documented}/${stats.total} symbols documented (${stats.coveragePct}%), reference files in sync.`);
    return;
  }

  fs.mkdirSync(path.dirname(refMdPath), { recursive: true });
  fs.mkdirSync(path.dirname(refUpxPath), { recursive: true });
  fs.writeFileSync(refMdPath, mdContent, "utf8");
  fs.writeFileSync(refUpxPath, upxContent, "utf8");
  console.log(`[gen-docs] Generated docs/REFERENCE.md and website/src/data/reference.upx (${stats.documented}/${stats.total} symbols, ${stats.coveragePct}% coverage).`);
}

main();
