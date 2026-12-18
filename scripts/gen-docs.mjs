#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");
const srcDir = path.join(repoRoot, "src");
const refMdPath = path.join(repoRoot, "docs", "REFERENCE.md");
const refUpxPath = path.join(repoRoot, "website", "src", "data", "reference.upx");
const refChunksDir = path.join(repoRoot, "website", "public", "reference-data");

const MODULE_ORDER = [
  "mod.up",
  "color.up",
  "color_spaces.up",
  "image.up",
  "image/blend.up",
  "image/pixel_format.up",
  "geometry/resize.up",
  "geometry/transform.up",
  "geometry/crop_pad.up",
  "canvas.up",
  "canvas/paths.up",
  "canvas/svg.up",
  "gradient.up",
  "text.up",
  "filter/blur_sharpen.up",
  "filter/edge_morph.up",
  "filter/dither_art.up",
  "color_adjust.up",
  "palette.up",
  "noise.up",
  "frequency.up",
  "animation.up",
  "essentials.up",
  "pipeline.up",
  "parallel.up",
  "parallel_kernels.up",
  "batch.up",
  "reactive.up",
  "zlib_fast.up",
  "codec_png.up",
  "codec_png_ext.up",
  "codec_formats.up",
  "codec_jpeg.up",
  "codec_jpeg_ext.up",
  "codec_gif.up",
  "codec_webp_ico.up",
  "codec_webp_ext.up",
  "codec_tiff.up",
  "codec_io.up",
];

const MODULE_META = {
  mod: {
    title: "Module Entry",
    description: "Package entry point and version metadata for up.image.",
  },
  color: {
    title: "Color & Blending",
    description: "Convert between RGBA8, HSL, HSV, CIE Lab, YCbCr, CMYK, and Linear RGB, work with premultiplied alpha, and blend pixels across 23 Photoshop and Porter-Duff modes.",
  },
  color_spaces: {
    title: "Perceptual Color Spaces & HDR Tone Mapping",
    description: "Convert between sRGB, OKLab, and OKLCH (< 1e-4 round-trip precision), compute Sharma-Wu-Dalal CIEDE2000 perceptual color difference, and evaluate ACES Filmic and extended Reinhard HDR tone-mapping curves.",
  },
  image: {
    title: "Image Buffer",
    description: "Create, crop, pad, rotate, resize (Nearest, Bilinear, Bicubic, Lanczos3), inspect histograms, and compute Otsu thresholds on contiguous RGBA8 pixel buffers.",
  },
  "image.blend": {
    title: "SIMD Compositing & Tone Kernels",
    description: "Multi-core L1-tiled SWAR compositing, Porter-Duff Source-Over blending, opacity blending, grayscale conversion, brightness, contrast, gamma, saturation, hue shift, and thresholding.",
  },
  "image.pixel_format": {
    title: "16-bit & 32-bit Linear HDR Pixel Formats",
    description: "Work with RGBA16, Gray16, and linear-light RGBA32F HDR buffers with photographic exposure compensation, ACES Filmic and Reinhard tone mapping, linear Lanczos3 resampling, and linear compositing.",
  },
  "geometry.resize": {
    title: "Linear-Light Resampling, Fit Modes & Smart Crop",
    description: "Resize in gamma-correct linear light with Lanczos3, Mitchell-Netravali, Catmull-Rom, and exact Area box filters, frame with Cover/Contain/Fill/Inside/Outside/Thumbnail, auto-orient from EXIF, and find salient regions with Smart Crop.",
  },
  "geometry.transform": {
    title: "Geometric Warps, Homography, UV & Camera3D",
    description: "Apply 2x3 affine transforms, 3x3 projective homography and quad warps, cage mesh deformations, radial barrel/pincushion distortion, wrapped UV texture remapping, and 3D pinhole camera projections.",
  },
  "geometry.crop_pad": {
    title: "Channels, Alpha Masking, Color Curves & FloatTensor",
    description: "Extract/split/merge RGBA planes, premultiply/unpremultiply alpha, mask and trim borders, grade tones with Fritsch-Carlson spline curves, levels, exposure, 1D LUTs, color matrices, chroma key, and convert to FloatTensor.",
  },
  canvas: {
    title: "2D Vector Canvas",
    description: "Draw anti-aliased SDF rectangles, rounded rects, circles, ellipses, lines, Bezier curves, and polygons with transform and clip stacks.",
  },
  "canvas.paths": {
    title: "Canvas Shapes, Splines, Gradients & Path2D",
    description: "Render stars, regular polygons, arcs, Catmull-Rom splines, linear and radial gradients, bitmap text, and Path2D fill, dashed stroke, and anti-aliased clip masks.",
  },
  "canvas.svg": {
    title: "SVG Rasterizer & Anti-Aliased Watermarks",
    description: "Rasterize SVG documents with viewBox scaling, shapes, paths, and text, and stamp 2x-supersampled rotated/tiled text and scaled logo watermarks.",
  },
  gradient: {
    title: "Gradients & Mesh Gradients",
    description: "Generate angled multi-stop linear, radial, and conic gradients, Catmull-Rom bicubic grid mesh gradients with optional control-node warping, and organic scattered RBF mesh gradients in linear light.",
  },
  text: {
    title: "Typography & Glyph Processing",
    description: "Render styled text with strokes, underlines, strikethroughs, drop shadows, gradient fills, texture masking, pair kerning, word wrap, and glyph outline contours.",
  },
  "filter.blur_sharpen": {
    title: "Blurs, Convolution & Sharpening",
    description: "Apply 3x3 and arbitrary 2D convolutions, SWAR separable Gaussian blur, O(1) sliding box blur, motion blur, radial zoom blur, sharpening, unsharp masking, median denoising, and bilateral filtering.",
  },
  "filter.edge_morph": {
    title: "Edge Detection, Morphology & Computer Vision",
    description: "Detect Sobel, Scharr, Prewitt, Laplacian, and Canny edges, run Rect/Ellipse/Cross morphology (erode, dilate, open, close, gradient), exact O(W*H) 2D Euclidean Distance Transform, CLAHE, Otsu/adaptive thresholding, and connected component labeling.",
  },
  "filter.dither_art": {
    title: "Dithering, Stylization & Procedural Generators",
    description: "Apply Floyd-Steinberg dithering, mosaic pixelation, posterize, and solarize effects, and generate checkerboard, Mandelbrot fractal, and plasma textures.",
  },
  color_adjust: {
    title: "Color Grading, Selective Color & Channel Operations",
    description: "Adjust vibrance, temperature/tint, shadows/highlights, auto white balance, auto contrast/levels, duotone, gradient maps, split toning, 3D color LUTs, perceptual CIE Lab color replacement, selective color bands, channel mixer, channel swizzling, HSL/YCbCr plane split/merge, and chromatic aberration.",
  },
  palette: {
    title: "Color Indexing, Quantization & Dithering",
    description: "Extract adaptive palettes with fast RGB555 histogram Median-Cut and K-Means dominant colors, quantize into palette-indexed IndexedImage buffers with Floyd-Steinberg, Atkinson, or Bayer 4x4/8x8 dithering, swap palettes, and encode lossless PLTE+tRNS indexed PNGs.",
  },
  noise: {
    title: "Noise Filters, Film Grain & Procedural Noise",
    description: "Add Gaussian, uniform, salt-and-pepper, speckle, and midtone-weighted film grain noise, synthesize multi-octave Value, Perlin, Simplex, and Worley cellular noise textures, and denoise with a fast multi-core range-LUT edge-preserving filter.",
  },
  frequency: {
    title: "2D FFT Frequency Domain & Spatial Frequency Separation",
    description: "Compute parallel 3-channel 2D Radix-2 FFT/IFFT spectra, render magnitude and phase maps, apply Gaussian/Butterworth low-pass, high-pass, band-pass, band-stop, conjugate notch, and 3-band frequency equalizer filters, and perform spatial frequency separation and clarity retouching.",
  },
  animation: {
    title: "Animation Timelines, Transitions, APNG & Adaptive GIF",
    description: "Build frame-accurate Animation timelines with 12 easing curves, 8 transitions, procedural frame rendering, reverse/ping-pong/sprite-sheet packing & slicing, adaptive-palette dithered GIF89a, and full 32-bit lossless RGBA APNG encoding and decoding.",
  },
  essentials: {
    title: "Metrics, Statistics, Perceptual Hashing & Creative Utilities",
    description: "Compute channel statistics and entropy, MSE/MAE/PSNR/SSIM/visual diff metrics, 64 bit dHash fingerprints, iterative flood fill, tiling, anti-aliased rounded corners, Gaussian drop shadows, rotated halftone screening, and tilt-shift depth of field.",
  },
  zlib_fast: {
    title: "Pure-up Zlib/DEFLATE Engine",
    description: "High-speed RFC 1950/1951 hash-chain LZ77 compressor, canonical 10-bit Huffman decompressor, Adler-32, and slicing-by-4 CRC-32 used by PNG, APNG, TIFF, and indexed PNG codecs.",
  },
  pipeline: {
    title: "Lazy Fused Pipelines",
    description: "Chain crop, flip, rotate, scale, affine, color-space, exposure, tone, and tiled convolution operations into a single fused pass with 0 intermediate full-frame Image allocations.",
  },
  parallel: {
    title: "Parallel Engine & Asyncio Pipelines",
    description: "Speed up blurs, resizing, compositing, and batch image saves across multiple CPU cores and async I/O pipelines, with OpenCL and Vulkan accelerator detection.",
  },
  parallel_kernels: {
    title: "Parallel Heavy Kernels",
    description: "Multi-core upflow strip-parallel implementations for bicubic and Lanczos3 resizing, bilateral filtering, arbitrary 2D convolution, Canny edge detection, affine transforms, and perspective warps.",
  },
  batch: {
    title: "Parallel Batch Processor & FlowPool",
    description: "Coordinate upflow + pipe worker pools and process directories or lists of images with fluent .parallel(), .map(), .filter(), .stream(), .collect(), and .saveTo() pipelines.",
  },
  reactive: {
    title: "Reactive Watch & Stream Filter Graphs",
    description: "Build live-updating image filter graphs driven by watched parameters (WatchFloat, WatchInt, WatchColor, WatchImage) and composable ImageStream pipelines.",
  },
  codec_png: {
    title: "PNG Codec",
    description: "High-speed RFC 2083 PNG encoder and strict CRC-32 validated decoder with Sub/Up/Average/Paeth filters, streaming scanline I/O, and iCCP/tEXt metadata.",
  },
  codec_png_ext: {
    title: "Extended PNG (1/2/4/16-bit & Adam7)",
    description: "Full 1/2/4/8/16-bit depth PNG decoding, 7-pass Adam7 interlaced encoding and decoding, tRNS transparency, and lossless 16-bit RGBA16/Gray16 PNG I/O.",
  },
  codec_formats: {
    title: "BMP, PPM, PGM, TGA, QOI & SVG Codecs",
    description: "Encode and decode lossless BMP, Netpbm PPM and PGM, TGA, and QOI images, compose filmstrips, and build SVG vector documents.",
  },
  codec_jpeg: {
    title: "JPEG Core Codec & EXIF",
    description: "Pure up Baseline DCT JPEG encoder/decoder, DCT/IDCT kernels, validated Huffman/DQT tables, and EXIF APP1 orientation tag parsing and generation.",
  },
  codec_jpeg_ext: {
    title: "Extended JPEG (Progressive SOF2, 4:2:0 & ICC/XMP)",
    description: "YCbCr 4:4:4/4:2:2/4:2:0 subsampling, multi-scan Progressive JPEG (SOF2) encoding and decoding, EXIF auto-orient, and APP2 ICC / APP1 XMP metadata preservation.",
  },
  codec_gif: {
    title: "GIF89a & Animated ImageFrames Codec",
    description: "Pure up single-frame and animated multi-frame GIF89a LZW encoder and decoder with 256 color quantization, transparency, frame delays, and filmstrip export.",
  },
  codec_webp_ico: {
    title: "WebP (VP8L/ALPH) & Windows ICO Codecs",
    description: "Pure up RFC 9649 RIFF WebP VP8L lossless encoder/decoder with LZ77/color cache/ALPH support plus multi-resolution Windows ICO container codec.",
  },
  codec_webp_ext: {
    title: "Extended & Animated WebP (VP8X/ANIM/ANMF)",
    description: "Extended VP8X WebP container with ALPH alpha planes, Animated WebP (ANIM/ANMF) multi-frame encoding and decoding, and ICCP/EXIF/XMP metadata.",
  },
  codec_tiff: {
    title: "TIFF 6.0 Codec (Uncompressed, Deflate & PackBits)",
    description: "Little-endian and big-endian Baseline & Extended TIFF 6.0 encoder/decoder supporting Uncompressed, Deflate, and PackBits compression across 8-bit and 16-bit Gray/RGB/RGBA.",
  },
  codec_io: {
    title: "Unified Auto-Detecting Image I/O",
    description: "Magic-byte format detection, header probing, EXIF metadata extraction, openImage/decodeImage/saveImage, and fluent Bytes and Image receiver extensions for all 12 formats.",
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

function matchFuncHeader(trimmed, allowDots) {
  const m = trimmed.match(allowDots ? /^func\s+([A-Za-z_][A-Za-z0-9_<>,.\s]*?)\s*\(/ : /^func\s+([A-Za-z_][A-Za-z0-9_]*)\s*\(/);
  if (!m) return null;
  const openIdx = trimmed.indexOf("(", m[0].length - 1);
  if (openIdx < 0) return null;
  let depth = 0;
  let closeIdx = -1;
  let inStr = null;
  for (let k = openIdx; k < trimmed.length; k++) {
    const ch = trimmed[k];
    if (inStr) {
      if (ch === "\\") { k++; continue; }
      if (ch === inStr) inStr = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") { inStr = ch; continue; }
    if (ch === "(") depth++;
    else if (ch === ")") {
      depth--;
      if (depth === 0) { closeIdx = k; break; }
    }
  }
  if (closeIdx < 0) return null;
  const params = trimmed.slice(openIdx, closeIdx + 1);
  const rest = trimmed.slice(closeIdx + 1);
  const retM = rest.match(/^\s*->\s*([^\s{=]+)/);
  const sigTail = retM ? `${params} -> ${retM[1]}` : params;
  return [m[0], m[1].trim(), sigTail];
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
    const topFuncMatch = braceDepth === 0 ? matchFuncHeader(trimmed, true) : null;
    const methodMatch = currentType && currentType.kind !== "enum" && braceDepth === typeStartDepth + 1 ? matchFuncHeader(trimmed, false) : null;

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
  const moduleIndex = modules.map((m) => ({
    id: m.id,
    file: m.file,
    title: m.title,
    description: m.description,
    count: m.symbols.length,
    chunkUrl: `/reference-data/${m.id}.json`,
  }));
  const compactSymbols = modules.flatMap((m) =>
    m.symbols.map((s) => ({
      id: s.id,
      module: s.module,
      name: s.name,
      kind: s.kind,
      signature: s.signature,
      summary: s.summary,
      file: s.file,
      line: s.line,
      paramCount: s.params.length,
      returns: s.returns,
      hasExample: s.examples.length > 0,
    }))
  );
  return [
    "// Auto-generated compact API index from src/**/*.up docstrings by scripts/gen-docs.mjs. Do not edit by hand.",
    "// Full per-module symbol details (params, members, runnable examples) are lazily loaded from /reference-data/<module>.json.",
    "",
    `export const API_STATS = ${JSON.stringify(stats)};`,
    "",
    "export const API_MODULE_INDEX = [",
    ...moduleIndex.map((m, idx) => `  ${JSON.stringify(m)}${idx + 1 < moduleIndex.length ? "," : ""}`),
    "];",
    "",
    "export const API_SYMBOLS = [",
    ...compactSymbols.map((s, idx) => `  ${JSON.stringify(s)}${idx + 1 < compactSymbols.length ? "," : ""}`),
    "];",
    "",
  ].join("\n");
}

function generateModuleChunks(modules) {
  const map = new Map();
  for (const mod of modules) {
    map.set(`${mod.id}.json`, `${JSON.stringify(mod)}\n`);
  }
  return map;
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
  const chunkFiles = generateModuleChunks(modules);

  if (checkMode) {
    const errors = [];
    if (!fs.existsSync(refMdPath) || fs.readFileSync(refMdPath, "utf8") !== mdContent) {
      errors.push("docs/REFERENCE.md is out of sync with src/**/*.up");
    }
    if (!fs.existsSync(refUpxPath) || fs.readFileSync(refUpxPath, "utf8") !== upxContent) {
      errors.push("website/src/data/reference.upx is out of sync with src/**/*.up");
    }
    if (!fs.existsSync(refChunksDir)) {
      errors.push("website/public/reference-data/ directory is missing");
    } else {
      for (const [name, expected] of chunkFiles.entries()) {
        const p = path.join(refChunksDir, name);
        if (!fs.existsSync(p) || fs.readFileSync(p, "utf8") !== expected) {
          errors.push(`website/public/reference-data/${name} is out of sync with src/**/*.up`);
        }
      }
      for (const ent of fs.readdirSync(refChunksDir)) {
        if (ent.endsWith(".json") && !chunkFiles.has(ent)) {
          errors.push(`stale chunk file website/public/reference-data/${ent}`);
        }
      }
    }
    if (errors.length > 0) {
      console.error("[gen-docs] FAIL:");
      for (const e of errors) console.error("  - " + e);
      console.error("Run `node scripts/gen-docs.mjs` to regenerate.");
      process.exit(1);
    }
    console.log(`[gen-docs] PASS: ${stats.documented}/${stats.total} symbols documented (${stats.coveragePct}%), reference index & ${chunkFiles.size} chunks in sync.`);
    return;
  }

  fs.mkdirSync(path.dirname(refMdPath), { recursive: true });
  fs.mkdirSync(path.dirname(refUpxPath), { recursive: true });
  fs.mkdirSync(refChunksDir, { recursive: true });
  fs.writeFileSync(refMdPath, mdContent, "utf8");
  fs.writeFileSync(refUpxPath, upxContent, "utf8");
  for (const ent of fs.readdirSync(refChunksDir)) {
    if (ent.endsWith(".json") && !chunkFiles.has(ent)) {
      fs.unlinkSync(path.join(refChunksDir, ent));
    }
  }
  for (const [name, content] of chunkFiles.entries()) {
    fs.writeFileSync(path.join(refChunksDir, name), content, "utf8");
  }
  console.log(`[gen-docs] Generated docs/REFERENCE.md, compact website/src/data/reference.upx, and ${chunkFiles.size} module JSON chunks (${stats.documented}/${stats.total} symbols, ${stats.coveragePct}% coverage).`);
}

main();
