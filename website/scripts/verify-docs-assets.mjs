#!/usr/bin/env node
/**
 * Build-time image 404 & Docs v2 integrity verifier for image.uplang.dev.
 *
 * Ensures:
 *   1. Every local <img src="/..."> in website/dist/**\/*.html resolves to an
 *      existing, non-empty file inside website/dist/ (0 image 404s).
 *   2. Every local internal doc link href="/docs/..." resolves to an existing
 *      prerendered HTML page inside website/dist/.
 *   3. Every chapter in .ssr/data/docs.js has a prerendered page, related guides,
 *      and valid related slugs.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const webDir = path.resolve(__dirname, "..");
const distDir = path.join(webDir, "dist");
const ssrDir = path.join(webDir, ".ssr");

function walk(dir, extFilter, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(full, extFilter, out);
    else if (ent.isFile() && extFilter(ent.name)) out.push(full);
  }
  return out;
}

const errors = [];
const htmlFiles = walk(distDir, (n) => n.endsWith(".html"));
if (htmlFiles.length === 0) {
  console.error("[verify-docs-assets] FAIL: no built HTML files under website/dist/");
  process.exit(1);
}

let checkedImgs = 0;
const checkedImgSet = new Set();

for (const file of htmlFiles) {
  const rel = path.relative(webDir, file);
  const html = fs.readFileSync(file, "utf8");

  const imgRe = /<img\b[^>]*\bsrc="([^"]+)"/g;
  let m;
  while ((m = imgRe.exec(html)) !== null) {
    const src = m[1];
    if (!src.startsWith("/")) continue;
    checkedImgs += 1;
    checkedImgSet.add(src);
    const target = path.join(distDir, src.replace(/^\/+/, ""));
    if (!fs.existsSync(target) || fs.statSync(target).size === 0) {
      errors.push(`[img-404] ${rel}: missing or empty asset ${src}`);
    }
  }

  const docLinkRe = /href="(\/docs\/[^"#?]+)"/g;
  while ((m = docLinkRe.exec(html)) !== null) {
    const href = m[1].replace(/\/+$/, "");
    const target = path.join(distDir, href.replace(/^\/+/, ""), "index.html");
    if (!fs.existsSync(target)) {
      errors.push(`[doc-404] ${rel}: broken docs link ${href}`);
    }
  }
}

const docsModPath = path.join(ssrDir, "data", "docs.js");
if (!fs.existsSync(docsModPath)) {
  errors.push("[docs] missing .ssr/data/docs.js");
} else {
  const docsMod = await import(pathToFileURL(docsModPath).href);
  const chapters = docsMod.DOC_CHAPTERS || [];
  const slugs = new Set(chapters.map((c) => c.slug));
  if (chapters.length < 20) {
    errors.push(`[docs] expected >= 20 single-concept chapters, got ${chapters.length}`);
  }
  let figureCount = 0;
  let beforeAfterCount = 0;
  let liveWidgetCount = 0;
  let outputWidgetCount = 0;
  for (const ch of chapters) {
    const pagePath = path.join(distDir, "docs", ch.slug, "index.html");
    if (!fs.existsSync(pagePath)) {
      errors.push(`[docs] missing prerendered page for /docs/${ch.slug}`);
    }
    let relatedCount = 0;
    for (const sec of ch.sections || []) {
      const w = sec.widget;
      if (!w) continue;
      if (w.type === "before-after") {
        beforeAfterCount += 1;
        for (const p of [w.before, w.after]) {
          const target = path.join(distDir, String(p || "").replace(/^\/+/, ""));
          if (!fs.existsSync(target) || fs.statSync(target).size === 0) {
            errors.push(`[docs] /docs/${ch.slug}: missing before/after asset ${p}`);
          }
        }
      } else if (w.type === "figure") {
        figureCount += 1;
        const target = path.join(distDir, String(w.src || "").replace(/^\/+/, ""));
        if (!fs.existsSync(target) || fs.statSync(target).size === 0) {
          errors.push(`[docs] /docs/${ch.slug}: missing figure asset ${w.src}`);
        }
      } else if (w.type === "live-filter" || w.type === "live-color" || w.type === "live-kernel") {
        liveWidgetCount += 1;
      } else if (w.type === "output") {
        outputWidgetCount += 1;
      } else if (w.type === "related") {
        const rSlugs = w.slugs || [];
        relatedCount += rSlugs.length;
        for (const rs of rSlugs) {
          if (!slugs.has(rs)) {
            errors.push(`[docs] /docs/${ch.slug}: invalid related slug "${rs}"`);
          }
        }
      }
    }
    if (relatedCount < 2) {
      errors.push(`[docs] /docs/${ch.slug}: expected >= 2 related docs, found ${relatedCount}`);
    }
  }
  if (errors.length === 0) {
    console.log(
      `[verify-docs-assets] PASS: ${chapters.length} chapters, ${htmlFiles.length} HTML pages, ${checkedImgs} <img> refs (${checkedImgSet.size} unique assets, 0 404s), ${beforeAfterCount} Before/After pairs, ${figureCount} rendered figures, ${liveWidgetCount} live interactive widgets, ${outputWidgetCount} verified outputs.`
    );
  }
}

// Verify canonical CodeBlock & unified monochrome BenchmarkChart compliance across website/src/
const srcFiles = walk(path.join(webDir, "src"), (n) => n.endsWith(".upx") || n.endsWith(".css"));
for (const sf of srcFiles) {
  const rel = path.relative(webDir, sf);
  const text = fs.readFileSync(sf, "utf8");
  if (sf.endsWith(".upx") && /import\s*\{[^}]*\bCodeBlock\b[^}]*\}\s*from\s*['"]wrapup['"]/.test(text)) {
    errors.push(`[ui-codeblock] ${rel}: imports CodeBlock from 'wrapup' instead of canonical local CodeBlock.upx`);
  }
  if (/\bBenchBarChart\b/.test(text) || /\.bench-row\b|\.bench-fill-|\.eco-chart-/.test(text)) {
    errors.push(`[ui-chart] ${rel}: contains legacy divergent chart component or class`);
  }
}

// Verify prerendered pages with .up snippets contain Run buttons and verified execution output panes
for (const routeRel of [
  "index.html",
  "docs/getting-started/index.html",
  "docs/install/index.html",
  "docs/color-spaces/index.html",
  "examples/vector-canvas/index.html",
  "playground/index.html",
]) {
  const full = path.join(distDir, routeRel);
  if (!fs.existsSync(full)) {
    errors.push(`[ui-ssr] missing prerendered route ${routeRel}`);
    continue;
  }
  const html = fs.readFileSync(full, "utf8");
  if (!html.includes("code-run-btn")) {
    errors.push(`[ui-run-btn] ${routeRel}: missing .code-run-btn on runnable .up snippets`);
  }
  if (!html.includes("code-output")) {
    errors.push(`[ui-output] ${routeRel}: missing .code-output verified execution output pane`);
  }
}

const refOutputsDist = path.join(distDir, "reference-outputs.json");
if (!fs.existsSync(refOutputsDist) || fs.statSync(refOutputsDist).size === 0) {
  errors.push("[ui-ref-outputs] missing or empty dist/reference-outputs.json");
}

if (errors.length > 0) {
  console.error(`[verify-docs-assets] FAILED with ${errors.length} error(s):`);
  for (const e of errors) console.error("  - " + e);
  process.exit(1);
}
