#!/usr/bin/env node
/**
 * Canonical brand asset generator for up.image.
 *
 * Derives ALL brand surfaces from a single canonical 11x10 monochrome pixel-block
 * pictorial emblem (framed aperture + sun pixel + stepped mountain) paired with
 * the Roboto Mono half-block wordmark:
 *   1. docs/assets/logo_dark.svg        (README dark mode)
 *   2. docs/assets/logo_light.svg       (README light mode)
 *   3. website/public/favicon.svg       (adaptive light/dark browser tab icon)
 *   4. website/public/apple-touch-icon.png (180x180 touch icon)
 *   5. website/public/og-image.png      (1200x630 Open Graph / Twitter Card)
 */

import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

// Canonical 11x10 pixel-block emblem geometry (shared with Header.upx BrandLogo)
// Outer frame rects (secondary ink)
const FRAME_RECTS = [
  { x: 0, y: 1, w: 11, h: 1 }, // top bar
  { x: 0, y: 8, w: 11, h: 1 }, // bottom bar
  { x: 0, y: 1, w: 1, h: 8 },  // left bar
  { x: 10, y: 1, w: 1, h: 8 }, // right bar
];

// Inner sun + stepped mountain rects (primary ink)
const MARK_RECTS = [
  { x: 2, y: 3, w: 1, h: 1 }, // sun pixel
  { x: 5, y: 4, w: 1, h: 1 }, // mountain peak
  { x: 4, y: 5, w: 3, h: 1 }, // upper slope
  { x: 2, y: 6, w: 7, h: 1 }, // base slope
];

function renderRects(rects, scale, ox, oy, fill) {
  return rects
    .map(
      (r) =>
        `  <rect x="${ox + r.x * scale}" y="${oy + r.y * scale}" width="${r.w * scale}" height="${r.h * scale}" fill="${fill}" />`
    )
    .join("\n");
}

function buildReadmeLogo(theme) {
  const bg = theme === "dark" ? "#000000" : "#ffffff";
  const ink = theme === "dark" ? "#ffffff" : "#0a0a0a";
  const muted = theme === "dark" ? "#8c8c8c" : "#6e6e6e";

  // Left emblem uses the exact canonical 11x10 pixel-block geometry scaled to match the 5-row wordmark height
  const emblemSvg = [
    renderRects(FRAME_RECTS, 9, 24, 15, muted),
    renderRects(MARK_RECTS, 9, 24, 15, ink),
  ].join("\n");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 112" width="560" height="112" role="img" aria-label="up.image logo">
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Roboto+Mono:wght@400;500;700&amp;display=swap');
    .m { font-family: 'Roboto Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 16px; font-weight: 500; white-space: pre; }
  </style>
  <rect width="560" height="112" fill="${bg}" />
${emblemSvg}
  <text x="150" y="34.0" class="m" fill="${ink}" xml:space="preserve">              ▀                      </text>
  <text x="150" y="49.6" class="m" fill="${ink}" xml:space="preserve">█  █  █▀▀█    █  █▀▄▀█  ▄▀▀▄  ▄▀▀█  ▄▀▀▄</text>
  <text x="150" y="65.2" class="m" fill="${ink}" xml:space="preserve">█  █  █  █    █  █ ▀ █  ▄▀▀█  █  █  █▀▀█</text>
  <text x="150" y="80.8" class="m" fill="${ink}" xml:space="preserve">█  █  █▄▄▀    █  █   █  █  █  ▀▄▄█  █   </text>
  <text x="150" y="96.4" class="m" fill="${ink}" xml:space="preserve">▀██▀  █       █  █   █  ▀▄▄█  ▄▄▄▀  ▀▄▄▀</text>
  <text x="150" y="96.4" class="m" fill="${muted}" xml:space="preserve">           ▄▄                           </text>
</svg>
`;
}

function buildFaviconSvg() {
  // 64x64 adaptive monochrome favicon using exact 11x10 emblem scaled by 4 (44x40) centered at (10, 12)
  const frame = FRAME_RECTS.map(
    (r) => `  <rect class="frame" x="${10 + r.x * 4}" y="${12 + r.y * 4}" width="${r.w * 4}" height="${r.h * 4}" />`
  ).join("\n");
  const mark = MARK_RECTS.map(
    (r) => `  <rect class="mark" x="${10 + r.x * 4}" y="${12 + r.y * 4}" width="${r.w * 4}" height="${r.h * 4}" />`
  ).join("\n");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
  <style>
    .bg { fill: #ffffff; }
    .frame { fill: #6e6e6e; }
    .mark { fill: #0a0a0a; }
    @media (prefers-color-scheme: dark) {
      .bg { fill: #000000; }
      .frame { fill: #8c8c8c; }
      .mark { fill: #ffffff; }
    }
  </style>
  <rect class="bg" width="64" height="64" rx="12" />
${frame}
${mark}
</svg>
`;
}

function loadPlaywright() {
  const req = createRequire(import.meta.url);
  const candidates = [
    "/tmp/pw-tools/node_modules/playwright-core",
    "/tmp/pw-verify/node_modules/playwright-core",
    "playwright",
    "playwright-core",
  ];
  for (const c of candidates) {
    try {
      return req(c);
    } catch {}
  }
  throw new Error("Could not locate playwright-core to render PNG brand assets.");
}

async function renderPngAssets(logoDarkSvg) {
  const { chromium } = loadPlaywright();
  const browser = await chromium.launch({ headless: true });
  try {
    // 1. apple-touch-icon.png (180x180)
    const touchPage = await browser.newPage({ viewport: { width: 180, height: 180 }, deviceScaleFactor: 1 });
    const frameTouch = renderRects(FRAME_RECTS, 12, 24, 30, "#8c8c8c");
    const markTouch = renderRects(MARK_RECTS, 12, 24, 30, "#ffffff");
    const touchHtml = `<!doctype html><html><body style="margin:0;padding:0;background:#000000;width:180px;height:180px;overflow:hidden;">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180" width="180" height="180">
        <rect width="180" height="180" fill="#000000" />
        ${frameTouch}
        ${markTouch}
      </svg>
    </body></html>`;
    await touchPage.setContent(touchHtml, { waitUntil: "networkidle" });
    await touchPage.screenshot({ path: path.join(rootDir, "website/public/apple-touch-icon.png") });
    await touchPage.close();

    // 2. og-image.png (1200x630)
    const ogPage = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
    const logoInline = logoDarkSvg.replace('width="560" height="112"', 'width="840" height="168"');
    const ogHtml = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700&family=Roboto+Mono:wght@400;500;700&display=swap" rel="stylesheet" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 1200px;
      height: 630px;
      background: #000000;
      color: #ffffff;
      font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
      overflow: hidden;
    }
    .wrap {
      width: 1200px;
      height: 630px;
      padding: 64px 80px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      border: 1px solid #1f1f1f;
    }
    .top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-family: 'Roboto Mono', monospace;
      font-size: 16px;
      color: #8c8c8c;
      letter-spacing: 0.04em;
    }
    .center {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }
    .logo-wrap {
      margin-left: -34px;
    }
    .tagline {
      font-size: 32px;
      font-weight: 600;
      color: #e5e5e5;
      letter-spacing: -0.02em;
      max-width: 960px;
      line-height: 1.3;
    }
    .bottom {
      display: flex;
      gap: 48px;
      border-top: 1px solid #262626;
      padding-top: 28px;
      font-family: 'Roboto Mono', monospace;
    }
    .stat {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .stat-val {
      font-size: 24px;
      font-weight: 700;
      color: #ffffff;
      font-feature-settings: "tnum";
    }
    .stat-lbl {
      font-size: 14px;
      color: #8c8c8c;
    }
  </style>
</head>
<body>
  <div class="wrap">
    <div class="top">
      <span>UP ECOSYSTEM</span>
      <span>image.uplang.dev</span>
    </div>
    <div class="center">
      <div class="logo-wrap">${logoInline}</div>
      <div class="tagline">2D vector and raster graphics library for up with native PNG, QOI, BMP, TGA, PPM, and SVG codecs.</div>
    </div>
    <div class="bottom">
      <div class="stat">
        <span class="stat-val">48.6 MP/s</span>
        <span class="stat-lbl">1080p Gaussian Blur</span>
      </div>
      <div class="stat">
        <span class="stat-val">83.9 MP/s</span>
        <span class="stat-lbl">Sobel &amp; Bilinear Resize</span>
      </div>
      <div class="stat">
        <span class="stat-val">172.7 MP/s</span>
        <span class="stat-lbl">Alpha Compositing</span>
      </div>
      <div class="stat">
        <span class="stat-val">0 Dependencies</span>
        <span class="stat-lbl">Pure up Native Codecs</span>
      </div>
    </div>
  </div>
</body>
</html>`;
    await ogPage.setContent(ogHtml, { waitUntil: "networkidle" });
    await ogPage.evaluate(() => document.fonts.ready);
    await ogPage.screenshot({ path: path.join(rootDir, "website/public/og-image.png") });
    await ogPage.close();
  } finally {
    await browser.close();
  }
}

async function main() {
  const logoDark = buildReadmeLogo("dark");
  const logoLight = buildReadmeLogo("light");
  const favicon = buildFaviconSvg();

  fs.writeFileSync(path.join(rootDir, "docs/assets/logo_dark.svg"), logoDark, "utf8");
  fs.writeFileSync(path.join(rootDir, "docs/assets/logo_light.svg"), logoLight, "utf8");
  fs.writeFileSync(path.join(rootDir, "website/public/favicon.svg"), favicon, "utf8");

  await renderPngAssets(logoDark);
  console.log("[brand] Generated unified brand assets:");
  console.log("  - docs/assets/logo_dark.svg");
  console.log("  - docs/assets/logo_light.svg");
  console.log("  - website/public/favicon.svg");
  console.log("  - website/public/apple-touch-icon.png");
  console.log("  - website/public/og-image.png");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
