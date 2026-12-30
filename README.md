<p align="center">
  <img src="./docs/assets/logo_dark.svg#gh-dark-mode-only" width="76" alt="up.image logo" />
  <img src="./docs/assets/logo_light.svg#gh-light-mode-only" width="76" alt="up.image logo" />
</p>

<h1 align="center">up.image</h1>

<p align="center">
  2D and 3D image processing, vector drawing, typography, and codecs for <a href="https://uplang.dev">up</a>, with no external C dependencies.
</p>

<p align="center">
  <a href="https://github.com/KennethanCeyer/up.image/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/KennethanCeyer/up.image/ci.yml?branch=main&style=flat&label=CI&labelColor=222222" alt="CI" /></a>
  <a href="https://github.com/KennethanCeyer/up.image/releases"><img src="https://img.shields.io/github/v/release/KennethanCeyer/up.image?style=flat&label=release&labelColor=222222&color=555555" alt="Release" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/github/license/KennethanCeyer/up.image?style=flat&label=license&labelColor=222222&color=555555" alt="License" /></a>
  <a href="https://image.uplang.dev"><img src="https://img.shields.io/badge/docs-image.uplang.dev-555555?style=flat&labelColor=222222" alt="Docs" /></a>
</p>

<p align="center">
  <img src="./docs/assets/demo_dark.svg#gh-dark-mode-only" width="680" alt="up.image demo" />
  <img src="./docs/assets/demo_light.svg#gh-light-mode-only" width="680" alt="up.image demo" />
</p>

`up.image` lets you create, edit, filter, warp, composite, and encode images in pure `up` without installing ImageMagick, libpng, libjpeg, libwebp, or zlib. Chain fluent receiver methods directly on `Image`, `Color`, `Canvas`, and `Bytes`, fuse multi-stage color grading into a single pass with `.lazy()` (eliminating intermediate full-frame allocations), parallelize heavy kernels and directory batches across CPU cores with `upflow` and `pipe`, wire live previews with reactive `watchFloat` and `.stream()` filter graphs, draw anti-aliased vector shapes and styled typography, and read or write 11 image formats (PNG, JPEG, WebP, GIF including animated `ImageFrames`, BMP, TGA, QOI, PPM, PGM, ICO, and SVG). Browse live demos, the 1:1 parity matrix, and API docs at [image.uplang.dev](https://image.uplang.dev).

## Installation

Requires **`up v0.5.16`** or newer from [uplang.dev](https://uplang.dev). Install `up.image` with [upkg](https://upkg.uplang.dev):

```bash
up pkg add up.image
```

Or declare it in `upkg.toml` and run `up pkg install`:

```toml
[dependencies]
"up.image" = "0.1.0"

[toolchain]
up = "0.5.16"
```

## Quick Start

Render vector shapes and styled typography with a trailing-block `Canvas`, run a zero-intermediate-allocation `.lazy()` fused grading chain, and save WebP, JPEG, or PNG with a single fluent `.save()` call:

```up
import { imgNew, rgb, rgba } from up.image
func main() {
    card = imgNew(320, 180, rgb(9, 9, 11)).draw {
        it.fillLinearGradient(0, 0, 320, 180, rgb(9, 9, 11), rgb(24, 24, 28), false)
        it.strokeCircle(96.0, 90.0, 44.0, rgb(113, 113, 122), 1.5)
        it.fillCircle(96.0, 90.0, 18.0, rgb(250, 250, 250))
        it.drawCubicBezier(24.0, 148.0, 116.0, 46.0, 214.0, 162.0, 296.0, 44.0, rgba(250, 250, 250, 220), 2.2)
    }

    # Single-pass lazy fusion: 0 intermediate full-frame Image allocations
    graded = card.lazy()
        .crop(8, 8, 304, 164)
        .adjustExposure(0.15)
        .adjustContrast(1.12)
        .vignette(0.35, 0.72)
        .eval()

    written = graded.save("card.webp", quality = 95)
    print("rendered:", graded.width, "x", graded.height, "webp_bytes:", written)
}
```

Run with optimization enabled:

```bash
up run -O3 main.up
```

## Core Design

1. **Type Receiver Extensions (`func Type.method`)**: Call `img.fit(...)`, `img.unsharpMask(...)`, `img.compositeOver(...)`, `img.encodeWebp(95)`, `img.save("out.jpg", quality = 90)`, `color.toLab()`, `color.lighten(0.2)`, `img.toNdArray()`, and `bytes.detectImageFormat()` directly in left-to-right order.
2. **Fluent Chaining, Trailing Blocks & `freeze`**: Compose `openImage(p).exifAutoOrient().fit(1200, 800, mode = FitMode.Cover).adjustContrast(1.12).unsharpMask(1.0, 0.6).save("out.webp", quality = 90)`, draw declaratively with `img.draw { ... }`, and capture immutable snapshots with `img.frozen()`.
3. **Lazy Fused Single-Pass Pipelines (`.lazy()`)**: Pre-compose chained 1D transfer stages (`toLinearRgb`, `adjustExposure`, `adjustContrast`, `adjustGamma`, `toSrgb`) into 1 fused 256 entry LUT and evaluate geometry, pixelwise, and halo-tiled convolution stages with 0 intermediate full-frame buffers (**1.82x faster** and **83% fewer buffer allocations** on a 6 stage 720p chain: 60 ms vs 109 ms, 1 vs 6 allocs).
4. **`upflow` Parallel Kernels & `ImageBatch`**: Parallelize Gaussian, box, bilateral, 2D convolution, Canny, bilinear, bicubic, Lanczos3, affine, and perspective kernels across CPU cores, and process directories with `batchFromDir(inDir).parallel(4).map { it.thumbnail(512, 512) }.saveTo(outDir, "webp")` backed by `ImageFlowPool` and `pipe`.
5. **Reactive `watch` & `.stream()` Graphs**: Bind `watchFloat` and `watchImage` signals to `img.reactive().bindExposure(sig)` for live fused preview recomputation, atomic `beginUpdate()`/`endUpdate()` batching, and `.stream().recordFrames()` animated GIF export.

## Feature Parity

`up.image` covers everyday workflows from **Pillow (`PIL`)**, **OpenCV (`cv2.imgproc`)**, **Sharp**, **Skia**, **ImageMagick**, **Rust `image`**, and **Go `imaging`** in 26 pure `up` modules (see full [1:1 Parity Matrix](./docs/image_parity.md)):

| Capability | `up.image` | ImageMagick | Pillow | Rust `image` | Go `imaging` |
| --- | --- | --- | --- | --- | --- |
| **Gradients & Mesh Gradients** | Multi-stop angled Linear, Radial, Conic, Catmull-Rom bicubic grid `MeshGradient` (with warped nodes), scattered organic RBF mesh in linear light | Sparse-color / Gradient | Manual / NumPy | External crate | Manual |
| **Animation & Timelines** | `Animation` timeline, 12 easing curves, 8 transitions (Crossfade/Slide/Wipe/Zoom), procedural `renderAnimation`, reverse/ping-pong, sprite-sheet pack/slice, lossless 32-bit **APNG**, adaptive-palette dithered **GIF89a** | GIF / MNG | GIF / APNG / WebP | GIF / APNG (basic) | Single-frame only |
| **Color Grading & Channels** | Brightness, Contrast, Exposure, Gamma, Saturation, Vibrance, Temperature/Tint, Shadows/Highlights, Auto White Balance/Contrast/Levels, Duotone, Gradient Map, Split Tone, 3D LUT, `replaceColorLab` (CIE Lab Delta-E), Photoshop `selectiveColor`, `channelMixer`, `swapChannels`, HSL/YCbCr split/merge, Chromatic Aberration | Full suite | Point LUT / HSL | Basic tone | Gamma / Saturation |
| **Color Indexing & Dithering** | Fast RGB555 histogram Median-Cut `extractPalette`, K-Means `dominantColors`, `IndexedImage`, palette swap, Floyd-Steinberg / Atkinson / Ordered Bayer 4x4 & 8x8 dithering, lossless `PLTE+tRNS` indexed PNG | `-colors` / `-dither` | Median-Cut / Octree | External crate | None |
| **Noise, Grain & Denoising** | Gaussian, Uniform, Salt-and-Pepper, Speckle, midtone-weighted Film Grain, Value / Perlin / Simplex / Worley cellular noise generators, fast multi-core range-LUT edge-preserving `denoiseFast`, Median & Bilateral | Noise + Denoise | External / NumPy | External crate | None |
| **Frequency Domain (2D FFT)** | Parallel 3-channel 2D Radix-2 `fft2d` / `ifft2d`, magnitude & phase spectra, Gaussian/Butterworth Low-Pass & High-Pass, Band-Pass, Band-Stop, conjugate Notch moire removal, 3-band `frequencyEqualize`, spatial `frequencySeparate`, `highPassFilter`, `clarity` | `-fft` / `-ift` (FFTW) | External (NumPy/SciPy) | External crate | None |
| **Metrics & Creative Utils** | `stats` (mean/std/entropy), `imageMse`, `imageMae`, `imagePsnr`, `imageSsim`, `imageDiff`, 64-bit `perceptualHash` (dHash), `floodFill`, `tile`, `roundCorners`, `dropShadow`, `halftone`, `tiltShift` | `compare` + FX | Basic stats | External crate | None |
| **Typography & Glyphs** | Strokes, underline, strikethrough, gradient fill, text masking, kerning, glyph metrics & outline points, word-wrap | Full (FreeType) | Basic + stroke | External crate | External pkg |
| **Rotation & Scaling** | `rotate`, `rotateExpand`, `scale`, `fit` (Cover/Contain/Fill/Inside/Outside), `thumbnail`, Nearest/Bilinear/Bicubic/Lanczos3/Linear | Full | Full | Full | Full |
| **Free-Form / UV / 3D Camera** | 4 corner `freeTransform` / `quadWarp`, `meshWarp`, `barrelDistort`, `sampleUv` / `remapUv`, `Camera3D` (`projectCamera`, `projectPoint3D`) | Perspective / Distort | Affine / Quad | External crate | Rotate / Crop |
| **Blend Modes** | 23 modes: Normal, Multiply, Screen, Overlay, Darken, Lighten, Add, Difference, ColorDodge, ColorBurn, HardLight, SoftLight, Exclusion + 10 Porter-Duff (sRGB & linear) | 30+ Compose ops | `ImageChops` subset | SourceOver | Normal alpha |
| **Vector & Curves** | SDF rect/rounded/circle/ellipse/triangle/polygon/star/arc, Quad & Cubic Bezier, Catmull-Rom spline, `Path2D`, transforms, clip paths, SVG rasterizer | MVG / SVG | `ImageDraw` basics | External crate | External pkg |
| **Blur, Pixelate & Vision FX** | Gaussian, Box, Motion, Radial, Pixelate, `pixelateRegion`, Median, Bilateral, Unsharp, Sobel, Scharr, Prewitt, Laplacian, Canny, Morphology, CLAHE, Connected Components, Dither | Full suite | Gaussian / Box / Kernel | Gaussian / Unsharp | Blur / Sharpen |
| **Parallel, Lazy & Reactive** | `.lazy()` single-pass fusion (1.82x faster, 0 intermediate full-frame allocs), 64 bit SWAR, multi-core `upflow` strip kernels (Gaussian, box, bilateral, convolve2d, Canny, bilinear, bicubic, Lanczos3, affine, perspective), `ImageFlowPool` + `ImageBatch`, `watchFloat` + `ReactiveFilterGraph` `.stream()` | OpenMP / OpenCL | Single-thread C | Single-thread | Goroutine strips |
| **Codecs & C Dependencies** | Pure `up` PNG (incl. indexed PLTE+tRNS), **APNG**, JPEG (DCT + EXIF), WebP (VP8L), GIF89a (single + adaptive animated), ICO, QOI, BMP, TGA, PPM, PGM, SVG (12 formats, 0 external C libs) | 100+ (C/libpng/zlib) | 30+ (C/zlib/jpeg) | Pure Rust | Pure Go |

## Architecture

Every operation reads and writes a contiguous packed RGBA32 pixel buffer with deterministic memory cleanup (0 leaked bytes) and optional multi-core row-strip execution through `upflow`:

![up.image processing pipeline](./docs/assets/image_pipeline_dark.svg#gh-dark-mode-only)
![up.image processing pipeline](./docs/assets/image_pipeline_light.svg#gh-light-mode-only)

## Examples

| [Vector Canvas](./examples/01_vector_canvas/) | [Spatial Filters](./examples/03_edge_and_filters/) |
| :---: | :---: |
| <img src="./examples/01_vector_canvas/output.png#gh-dark-mode-only" width="420" alt="Vector Canvas" /><img src="./examples/01_vector_canvas/output_light.png#gh-light-mode-only" width="420" alt="Vector Canvas" /> | <img src="./examples/03_edge_and_filters/output.png#gh-dark-mode-only" width="420" alt="Spatial Filters" /><img src="./examples/03_edge_and_filters/output_light.png#gh-light-mode-only" width="420" alt="Spatial Filters" /> |

| [Dither & Tone](./examples/04_color_and_dither/) | [Glyph Specimen](./examples/07_typography_and_glyphs/) |
| :---: | :---: |
| <img src="./examples/04_color_and_dither/output.png#gh-dark-mode-only" width="420" alt="Dither & Tone" /><img src="./examples/04_color_and_dither/output_light.png#gh-light-mode-only" width="420" alt="Dither & Tone" /> | <img src="./examples/07_typography_and_glyphs/output.png#gh-dark-mode-only" width="420" alt="Glyph Specimen" /><img src="./examples/07_typography_and_glyphs/output_light.png#gh-light-mode-only" width="420" alt="Glyph Specimen" /> |

| [Camera3D & UV](./examples/08_warps_uv_camera3d/) | [Motion & Mosaic](./examples/10_pixelate_motion_and_parallel/) |
| :---: | :---: |
| <img src="./examples/08_warps_uv_camera3d/output.png#gh-dark-mode-only" width="420" alt="Camera3D & UV" /><img src="./examples/08_warps_uv_camera3d/output_light.png#gh-light-mode-only" width="420" alt="Camera3D & UV" /> | <img src="./examples/10_pixelate_motion_and_parallel/output.png#gh-dark-mode-only" width="420" alt="Motion & Mosaic" /><img src="./examples/10_pixelate_motion_and_parallel/output_light.png#gh-light-mode-only" width="420" alt="Motion & Mosaic" /> |

Browse all 10 runnable examples at [image.uplang.dev/examples](https://image.uplang.dev/examples) or under [examples/](./examples/README.md).

## Benchmarks

> [!NOTE]
> **Benchmarking environment:** Collected on an isolated **GCP `n2-standard-8` VM (Intel Ice Lake, 8 vCPU, 31.3 GB RAM, Ubuntu 24.04.5 LTS, Linux 7.0.0-1021-gcp x64, `us-central1-a`)** with OS page caches dropped before every suite ([GCP Benchmark Run `50118812634`](https://github.com/KennethanCeyer/up/actions/runs/50118812634)). Every run calls **in-process library APIs** (no CLI spawn overhead, 2 warmup runs + median of 7 measured runs with verified output checksums) comparing **`up.image` (`-O3`, `up 0.3.0`)** directly against **Pillow 13.0.0**, **ImageMagick 6.9.12-98 (MagickWand C API)**, **Rust `image` 0.25 (`--release LTO`)**, and **Go `disintegration/imaging` 1.6.2**. Reproduce locally with `node benchmarks/libraries/run_library_benchmarks.mjs` or on GCP via `gh workflow run bench-n2-gcp.yml -R KennethanCeyer/up --ref main -f ref=main -f suite=repo -f target_repo=up.image -f target_ref=main -f bench_profile=image-libs -f bench_script=benchmarks/libraries/run_library_benchmarks.mjs`.

![up.image library benchmarks](./docs/assets/bench_n2_dark.svg#gh-dark-mode-only)
![up.image library benchmarks](./docs/assets/bench_n2_light.svg#gh-light-mode-only)

<details open>
<summary>Full head-to-head image library benchmark table on GCP n2-standard-8 (median of 7 runs in ms, lower is better, checksums verified)</summary>

| Workload | `up.image` (`-O3`) | Pillow 13.0.0 | ImageMagick 6.9.12-98 | Rust `image` 0.25 | Go `imaging` 1.6.2 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Separable Gaussian Blur (1080p, sigma=2.0) | **27.00 ms** | 54.02 ms *(2.00x)* | 135.43 ms *(5.02x)* | 56.57 ms *(2.10x)* | 46.17 ms *(1.71x)* |
| Bilinear Resize (1024x1024 to 512x512) | **1.70 ms** | 10.21 ms *(6.01x)* | 4.26 ms *(2.51x)* | 14.79 ms *(8.70x)* | 4.71 ms *(2.77x)* |
| Porter-Duff Alpha Composite (1024x1024) | **0.40 ms** | 5.93 ms *(14.82x)* | 4.84 ms *(12.10x)* | 16.75 ms *(41.88x)* | 4.06 ms *(10.15x)* |
| Rec. 709 Grayscale (1080p RGBA8) | **1.70 ms** | 1.43 ms *(L8)* | 11.16 ms *(6.56x)* | 4.74 ms *(2.79x)* | 2.24 ms *(1.32x)* |
| PNG Encode (512x512 RGBA8, lossless) | **1.40 ms** | 12.01 ms *(8.58x)* | 20.28 ms *(14.49x)* | 1.88 ms *(1.34x)* | 13.82 ms *(9.87x)* |
| PNG Decode (512x512 RGBA8, lossless) | **1.40 ms** | 3.38 ms *(2.41x)* | 3.53 ms *(2.52x)* | 2.85 ms *(2.04x)* | 3.58 ms *(2.56x)* |

</details>

## Documentation

| Guide | What it covers |
| --- | --- |
| [User Guide](./docs/GUIDE.md) | Pixel buffers, geometry/warps/UV/Camera3D, typography/glyphs, color curves/blends, filters, lazy fused pipelines, parallel/reactive engines, and all 11 codecs |
| [1:1 Parity Matrix](./docs/image_parity.md) | Side-by-side API parity against Pillow, OpenCV, Sharp, and Skia plus lazy/parallel benchmarks and `up 0.5.16` compiler notes |
| [API Reference](./docs/REFERENCE.md) | 100% documented public signatures across all 26 `up.image` modules (884 symbols) |
| [Examples Gallery](./examples/README.md) | 10 runnable programs producing PNG and SVG visual outputs |
| [Interactive Website](https://image.uplang.dev) | Live filter playground, library benchmarks, parity matrix, and docs at [image.uplang.dev](https://image.uplang.dev) |

## License

Apache-2.0. See [LICENSE](./LICENSE).
