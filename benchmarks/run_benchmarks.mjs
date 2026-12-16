#!/usr/bin/env node
/**
 * Reproducible benchmark runner for up.image.
 * Compiles and executes:
 *   1. up.image (compiled with up build -O3)
 *   2. C reference baseline (compiled with cc -O3)
 *   3. Pure Python 3 baseline (for scripting throughput context)
 * Writes benchmarks/results.json and website/src/data/benchmarks.upx.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");
const resultsJsonPath = path.join(repoRoot, "benchmarks", "results.json");
const benchUpxPath = path.join(repoRoot, "website", "src", "data", "benchmarks.upx");

function resolveUpBin() {
  const candidates = [
    process.env.UP_BIN,
    path.join(os.homedir(), ".local", "bin", "up"),
    "/usr/local/bin/up",
  ].filter(Boolean);
  for (const c of candidates) {
    try { fs.accessSync(c, fs.constants.X_OK); return c; } catch {}
  }
  throw new Error("Could not locate executable `up` binary");
}

function parseKv(output) {
  const map = {};
  for (const line of output.split(/\r?\n/)) {
    const m = line.trim().match(/^([A-Z0-9_]+)\s+(.+)$/);
    if (m) map[m[1]] = Number(m[2]);
  }
  return map;
}

function round(v, d = 2) {
  const f = 10 ** d;
  return Math.round(v * f) / f;
}

function mpPerSec(pixels, ms) {
  if (!ms || ms <= 0) return 0;
  return round((pixels / 1e6) / (ms / 1000), 2);
}

function main() {
  const upBin = resolveUpBin();
  const upVer = execFileSync(upBin, ["version"], { encoding: "utf8" }).trim().split(/\r?\n/)[0];
  let ccVer = "zig cc";
  try {
    ccVer = execFileSync("cc", ["--version"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim().split(/\r?\n/)[0] || "zig cc";
  } catch {
    try {
      ccVer = "zig cc (" + execFileSync("zig", ["version"], { encoding: "utf8" }).trim() + ")";
    } catch {
      ccVer = "zig cc";
    }
  }
  const pyVer = execFileSync("python3", ["--version"], { encoding: "utf8" }).trim();

  console.log("[bench] Building up.image benchmark with -O3...");
  const upOutBin = "/tmp/up_image_bench_o3";
  execFileSync(upBin, ["build", "-O3", "-o", upOutBin, "benchmarks/bench_image.up"], {
    cwd: repoRoot,
    env: { ...process.env, UP_BACKEND: "embedded" },
    stdio: "inherit",
  });
  console.log("[bench] Running up.image benchmark...");
  const upRaw = execFileSync(upOutBin, [], { cwd: repoRoot, encoding: "utf8" });
  const upKv = parseKv(upRaw);

  console.log("[bench] Building C -O3 reference baseline...");
  const cOutBin = "/tmp/up_image_bench_c_o3";
  execFileSync("cc", ["-O3", "-o", cOutBin, "benchmarks/bench_c_baseline.c", "-lm"], {
    cwd: repoRoot,
    stdio: "inherit",
  });
  console.log("[bench] Running C -O3 reference baseline...");
  const cRaw = execFileSync(cOutBin, [], { cwd: repoRoot, encoding: "utf8" });
  const cKv = parseKv(cRaw);

  console.log("[bench] Running pure Python 3 baseline (128x128 scaled to 512x512 MP/s)...");
  const pyScript = `
import math, time
W, H = 128, 128
px = bytearray(W * H * 4)
for y in range(H):
    for x in range(W):
        off = (y * W + x) * 4
        px[off] = (x * 2) & 255
        px[off+1] = (y * 2) & 255
        px[off+2] = ((x + y)) & 255
        px[off+3] = 255

# Separable Gaussian blur sigma=2.0 (rad=5)
rad = 5
k = [math.exp(-(i*i)/(2*4.0)) for i in range(-rad, rad+1)]
tot = sum(k)
k = [v/tot for v in k]
t0 = time.perf_counter()
tmp = bytearray(W * H * 4)
for y in range(H):
    for x in range(W):
        sr = sg = sb = 0.0
        for i in range(-rad, rad+1):
            sx = max(0, min(W-1, x+i))
            o = (y*W + sx)*4
            w = k[i+rad]
            sr += px[o]*w; sg += px[o+1]*w; sb += px[o+2]*w
        o = (y*W+x)*4
        tmp[o] = int(sr); tmp[o+1] = int(sg); tmp[o+2] = int(sb); tmp[o+3] = 255
out = bytearray(W * H * 4)
for y in range(H):
    for x in range(W):
        sr = sg = sb = 0.0
        for i in range(-rad, rad+1):
            sy = max(0, min(H-1, y+i))
            o = (sy*W + x)*4
            w = k[i+rad]
            sr += tmp[o]*w; sg += tmp[o+1]*w; sb += tmp[o+2]*w
        o = (y*W+x)*4
        out[o] = int(sr); out[o+1] = int(sg); out[o+2] = int(sb); out[o+3] = 255
gauss_ms = (time.perf_counter() - t0) * 1000.0

# Sobel 3x3
t0 = time.perf_counter()
luma = [0.2126*px[i]+0.7152*px[i+1]+0.0722*px[i+2] for i in range(0, len(px), 4)]
edges = bytearray(W * H * 4)
for y in range(H):
    ym = max(0, y-1); yp = min(H-1, y+1)
    for x in range(W):
        xm = max(0, x-1); xp = min(W-1, x+1)
        gx = -luma[ym*W+xm] + luma[ym*W+xp] - 2*luma[y*W+xm] + 2*luma[y*W+xp] - luma[yp*W+xm] + luma[yp*W+xp]
        gy = -luma[ym*W+xm] - 2*luma[ym*W+x] - luma[ym*W+xp] + luma[yp*W+xm] + 2*luma[yp*W+x] + luma[yp*W+xp]
        m = min(255, int(math.sqrt(gx*gx + gy*gy)))
        o = (y*W+x)*4
        edges[o] = edges[o+1] = edges[o+2] = m; edges[o+3] = 255
sobel_ms = (time.perf_counter() - t0) * 1000.0

# Bilinear 128x128 -> 64x64
nw, nh = 64, 64
t0 = time.perf_counter()
res = bytearray(nw * nh * 4)
for y in range(nh):
    fy = (y + 0.5) * 2.0 - 0.5
    y0 = max(0, min(H-1, int(math.floor(fy))))
    y1 = min(H-1, y0+1)
    ty = fy - math.floor(fy)
    for x in range(nw):
        fx = (x + 0.5) * 2.0 - 0.5
        x0 = max(0, min(W-1, int(math.floor(fx))))
        x1 = min(W-1, x0+1)
        tx = fx - math.floor(fx)
        o00 = (y0*W+x0)*4; o10 = (y0*W+x1)*4; o01 = (y1*W+x0)*4; o11 = (y1*W+x1)*4
        od = (y*nw+x)*4
        for c in range(4):
            top = px[o00+c]*(1-tx) + px[o10+c]*tx
            bot = px[o01+c]*(1-tx) + px[o11+c]*tx
            res[od+c] = int(top*(1-ty) + bot*ty)
bilin_ms = (time.perf_counter() - t0) * 1000.0

print(f"PY_GAUSS_128_MS {gauss_ms:.3f}")
print(f"PY_SOBEL_128_MS {sobel_ms:.3f}")
print(f"PY_BILIN_128_MS {bilin_ms:.3f}")
`;
  const pyRaw = execFileSync("python3", ["-c", pyScript], { encoding: "utf8" });
  const pyKv = parseKv(pyRaw);

  const px512 = 512 * 512;
  const px128 = 128 * 128;

  const cpus = os.cpus();
  const envMeta = {
    capturedAt: new Date().toISOString(),
    os: `${os.type()} ${os.release()} (${os.arch()})`,
    cpu: cpus[0]?.model?.trim() || "Unknown CPU",
    cores: cpus.length,
    upVersion: upVer,
    cCompiler: ccVer,
    pythonVersion: pyVer,
    upFlags: "up build -O3 (LLVM 18 embedded)",
    cFlags: "cc -O3 -lm",
    warmup: upKv.WARMUP,
    iterations: upKv.ITERS,
    iterationsFast: upKv.ITERS_FAST,
    rssMb: upKv.RSS_MB,
  };

  const operations = [
    {
      id: "gaussian_blur",
      category: "filters",
      label: "Gaussian Blur (sigma 2.0)",
      input: "512x512 RGBA8",
      pixels: px512,
      upMs: upKv.GAUSS_512_MS,
      upMpPerSec: mpPerSec(px512, upKv.GAUSS_512_MS),
      cMs: cKv.C_GAUSS_512_MS,
      cMpPerSec: mpPerSec(px512, cKv.C_GAUSS_512_MS),
      pyMpPerSec: mpPerSec(px128, pyKv.PY_GAUSS_128_MS),
      speedupVsPy: round(mpPerSec(px512, upKv.GAUSS_512_MS) / Math.max(0.001, mpPerSec(px128, pyKv.PY_GAUSS_128_MS)), 1),
    },
    {
      id: "sobel_edges",
      category: "filters",
      label: "Sobel Edge Detection (3x3)",
      input: "512x512 RGBA8",
      pixels: px512,
      upMs: upKv.SOBEL_512_MS,
      upMpPerSec: mpPerSec(px512, upKv.SOBEL_512_MS),
      cMs: cKv.C_SOBEL_512_MS,
      cMpPerSec: mpPerSec(px512, cKv.C_SOBEL_512_MS),
      pyMpPerSec: mpPerSec(px128, pyKv.PY_SOBEL_128_MS),
      speedupVsPy: round(mpPerSec(px512, upKv.SOBEL_512_MS) / Math.max(0.001, mpPerSec(px128, pyKv.PY_SOBEL_128_MS)), 1),
    },
    {
      id: "resize_bilinear",
      category: "resampling",
      label: "Bilinear Resize (1024 to 512)",
      input: "1024x1024 -> 512x512",
      pixels: px512,
      upMs: upKv.RESIZE_BILIN_MS,
      upMpPerSec: mpPerSec(px512, upKv.RESIZE_BILIN_MS),
      cMs: cKv.C_RESIZE_BILIN_MS,
      cMpPerSec: mpPerSec(px512, cKv.C_RESIZE_BILIN_MS),
      pyMpPerSec: mpPerSec(64 * 64, pyKv.PY_BILIN_128_MS),
      speedupVsPy: round(mpPerSec(px512, upKv.RESIZE_BILIN_MS) / Math.max(0.001, mpPerSec(64 * 64, pyKv.PY_BILIN_128_MS)), 1),
    },
    {
      id: "resize_nearest",
      category: "resampling",
      label: "Nearest Resize (1024 to 512)",
      input: "1024x1024 -> 512x512",
      pixels: px512,
      upMs: upKv.RESIZE_NEAR_MS,
      upMpPerSec: mpPerSec(px512, upKv.RESIZE_NEAR_MS),
      cMs: cKv.C_RESIZE_NEAR_MS,
      cMpPerSec: mpPerSec(px512, cKv.C_RESIZE_NEAR_MS),
      pyMpPerSec: null,
      speedupVsPy: null,
    },
    {
      id: "resize_lanczos",
      category: "resampling",
      label: "Lanczos3 Resize (512 to 256)",
      input: "512x512 -> 256x256",
      pixels: 256 * 256,
      upMs: upKv.RESIZE_LANCZOS_MS,
      upMpPerSec: mpPerSec(256 * 256, upKv.RESIZE_LANCZOS_MS),
      cMs: null,
      cMpPerSec: null,
      pyMpPerSec: null,
      speedupVsPy: null,
    },
    {
      id: "equalize_histogram",
      category: "filters",
      label: "Histogram Equalization (CDF)",
      input: "512x512 RGBA8",
      pixels: px512,
      upMs: upKv.EQ_HIST_MS,
      upMpPerSec: mpPerSec(px512, upKv.EQ_HIST_MS),
      cMs: null,
      cMpPerSec: null,
      pyMpPerSec: null,
      speedupVsPy: null,
    },
    {
      id: "canny_edges",
      category: "filters",
      label: "Canny Edge Detection (4 stage)",
      input: "256x256 RGBA8",
      pixels: 256 * 256,
      upMs: upKv.CANNY_256_MS,
      upMpPerSec: mpPerSec(256 * 256, upKv.CANNY_256_MS),
      cMs: null,
      cMpPerSec: null,
      pyMpPerSec: null,
      speedupVsPy: null,
    },
    {
      id: "vector_raster",
      category: "vector",
      label: "2D Vector Scene Rasterization",
      input: "512x512 Canvas",
      pixels: px512,
      upMs: upKv.VECTOR_512_MS,
      upMpPerSec: mpPerSec(px512, upKv.VECTOR_512_MS),
      cMs: null,
      cMpPerSec: null,
      pyMpPerSec: null,
      speedupVsPy: null,
    },
  ];

  const codecs = [
    {
      id: "png",
      format: "PNG",
      compression: "Lossless (zlib level 6 + Sub filter)",
      encodeMs: upKv.PNG_ENC_MS,
      decodeMs: upKv.PNG_DEC_MS,
      encodeMpPerSec: mpPerSec(px512, upKv.PNG_ENC_MS),
      decodeMpPerSec: mpPerSec(px512, upKv.PNG_DEC_MS),
      cEncodeMs: null,
      cDecodeMs: null,
      plasmaBytes: upKv.PLASMA_PNG_BYTES,
      vectorBytes: upKv.VECTOR_PNG_BYTES,
      rawBytes: px512 * 4,
    },
    {
      id: "qoi",
      format: "QOI",
      compression: "Lossless (64 entry hash + RLE + diff)",
      encodeMs: upKv.QOI_ENC_MS,
      decodeMs: upKv.QOI_DEC_MS,
      encodeMpPerSec: mpPerSec(px512, upKv.QOI_ENC_MS),
      decodeMpPerSec: mpPerSec(px512, upKv.QOI_DEC_MS),
      cEncodeMs: cKv.C_QOI_ENC_MS,
      cDecodeMs: cKv.C_QOI_DEC_MS,
      plasmaBytes: upKv.PLASMA_QOI_BYTES,
      vectorBytes: upKv.VECTOR_QOI_BYTES,
      rawBytes: px512 * 4,
    },
    {
      id: "bmp",
      format: "BMP",
      compression: "Uncompressed 32 bit BGRA",
      encodeMs: upKv.BMP_ENC_MS,
      decodeMs: upKv.BMP_DEC_MS,
      encodeMpPerSec: mpPerSec(px512, upKv.BMP_ENC_MS),
      decodeMpPerSec: mpPerSec(px512, upKv.BMP_DEC_MS),
      cEncodeMs: cKv.C_BMP_ENC_MS,
      cDecodeMs: cKv.C_BMP_DEC_MS,
      plasmaBytes: upKv.PLASMA_BMP_BYTES,
      vectorBytes: upKv.VECTOR_BMP_BYTES,
      rawBytes: px512 * 4,
    },
    {
      id: "tga",
      format: "TGA",
      compression: "Uncompressed 32 bit BGRA",
      encodeMs: upKv.TGA_ENC_MS,
      decodeMs: upKv.TGA_DEC_MS,
      encodeMpPerSec: mpPerSec(px512, upKv.TGA_ENC_MS),
      decodeMpPerSec: mpPerSec(px512, upKv.TGA_DEC_MS),
      cEncodeMs: null,
      cDecodeMs: null,
      plasmaBytes: upKv.PLASMA_TGA_BYTES,
      vectorBytes: upKv.VECTOR_TGA_BYTES,
      rawBytes: px512 * 4,
    },
  ];

  const payload = {
    environment: envMeta,
    operations,
    codecs,
  };

  fs.writeFileSync(resultsJsonPath, JSON.stringify(payload, null, 2) + "\n", "utf8");
  fs.mkdirSync(path.dirname(benchUpxPath), { recursive: true });
  fs.writeFileSync(
    benchUpxPath,
    `// Auto-generated from benchmarks/results.json by benchmarks/run_benchmarks.mjs.\n\nexport const BENCHMARK_RESULTS = ${JSON.stringify(payload, null, 2)};\n`,
    "utf8"
  );

  console.log("[bench] Wrote benchmarks/results.json and website/src/data/benchmarks.upx");
  console.log(JSON.stringify(payload, null, 2));
}

main();
