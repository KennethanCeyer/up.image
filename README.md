<p align="center">
  <img src="./docs/assets/logo_dark.svg#gh-dark-mode-only" width="76" alt="up.image logo" />
  <img src="./docs/assets/logo_light.svg#gh-light-mode-only" width="76" alt="up.image logo" />
</p>

<h1 align="center">up.image</h1>

<p align="center">
  Native 2D and 3D image processing, vector drawing, typography, and codecs for <a href="https://uplang.dev">up</a>, with no external C dependencies.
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

Requires **`up v0.3.0`** or newer from [uplang.dev](https://uplang.dev). Install `up.image` with [upkg](https://upkg.uplang.dev):

```bash
up pkg add up.image
```

Or declare it in `upkg.toml` and run `up pkg install`:

```toml
[dependencies]
"up.image" = "0.1.0"

[toolchain]
up = "0.3.0"
```

## Quick Start

Render vector shapes and styled typography with a trailing-block `Canvas`, run a zero-intermediate-allocation `.lazy()` fused grading chain, and save WebP, JPEG, or PNG with a single fluent `.save()` call:

```up
import { imgNew, rgb, textStyle } from up.image
func main() {
    card = imgNew(320, 180, rgb(12, 14, 18)).draw {
        it.fillLinearGradient(0, 0, 320, 180, rgb(16, 18, 24), rgb(44, 48, 58), false)
        it.fillStar(72.0, 88.0, 36.0, 15.0, 5, -1.57, rgb(250, 204, 21))
        it.drawCubicBezier(126.0, 128.0, 174.0, 28.0, 238.0, 148.0, 300.0, 56.0, rgb(56, 189, 248), 2.5)
        st = textStyle(3, rgb(255, 255, 255))
            .withGradient(rgb(56, 189, 248), rgb(244, 114, 182), true)
            .withStroke(1.5, rgb(10, 12, 18))
            .withUnderline(true, 2, 3)
        _ = it.drawStyledText("UP.IMAGE", 126, 132, st)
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

## 5 `up` Native Pillars

1. **Type Receiver Extensions (`func Type.method`)**: Call `img.fit(...)`, `img.unsharpMask(...)`, `img.compositeOver(...)`, `img.encodeWebp(95)`, `img.save("out.jpg", quality = 90)`, `color.toLab()`, `color.lighten(0.2)`, `img.toNdArray()`, and `bytes.detectImageFormat()` directly in left-to-right order.
2. **Fluent Chaining, Trailing Blocks & `freeze`**: Compose `openImage(p).exifAutoOrient().fit(1200, 800, mode = FitMode.Cover).adjustContrast(1.12).unsharpMask(1.0, 0.6).save("out.webp", quality = 90)`, draw declaratively with `img.draw { ... }`, and capture immutable snapshots with `img.frozen()`.
3. **Lazy Fused Single-Pass Pipelines (`.lazy()`)**: Pre-compose chained 1D transfer stages (`toLinearRgb`, `adjustExposure`, `adjustContrast`, `adjustGamma`, `toSrgb`) into 1 fused 256 entry LUT and evaluate geometry, pixelwise, and halo-tiled convolution stages with 0 intermediate full-frame buffers (**1.82x faster** and **83% fewer buffer allocations** on a 6 stage 720p chain: 60 ms vs 109 ms, 1 vs 6 allocs).
4. **`upflow` Parallel Kernels & `ImageBatch`**: Parallelize Gaussian, box, bilateral, 2D convolution, Canny, bilinear, bicubic, Lanczos3, affine, and perspective kernels across CPU cores, and process directories with `batchFromDir(inDir).parallel(4).map { it.thumbnail(512, 512) }.saveTo(outDir, "webp")` backed by `ImageFlowPool` and `pipe`.
5. **Reactive `watch` & `.stream()` Graphs**: Bind `watchFloat` and `watchImage` signals to `img.reactive().bindExposure(sig)` for live fused preview recomputation, atomic `beginUpdate()`/`endUpdate()` batching, and `.stream().recordFrames()` animated GIF export.

## Feature Parity vs. Industry Image Libraries

`up.image` achieves 1:1 API parity across everyday workflows from **Pillow (`PIL`)**, **OpenCV (`cv2.imgproc`)**, **Sharp**, **Skia**, **ImageMagick**, **Rust `image`**, and **Go `imaging`** in 18 pure `up` modules (see full [1:1 Parity Matrix](./docs/image_parity.md)):

| Capability | `up.image` | ImageMagick | Pillow | Rust `image` | Go `imaging` |
| --- | --- | --- | --- | --- | --- |
| **Typography & Glyphs** | Strokes, underline, strikethrough, gradient fill, text masking, kerning, glyph metrics & outline points, word-wrap | Full (FreeType) | Basic + stroke | External crate | External pkg |
| **Rotation & Scaling** | `rotate`, `rotateExpand`, `scale`, `fit` (Cover/Contain/Fill/Inside/Outside), `thumbnail`, Nearest/Bilinear/Bicubic/Lanczos3/Linear | Full | Full | Full | Full |
| **Free-Form / UV / 3D Camera** | 4 corner `freeTransform` / `quadWarp`, `meshWarp`, `barrelDistort`, `sampleUv` / `remapUv`, `Camera3D` (`projectCamera`, `projectPoint3D`) | Perspective / Distort | Affine / Quad | External crate | Rotate / Crop |
| **Color, Opacity & Curves** | `setOpacity`, `fadeAlpha`, `replaceColor`, `replaceHueRange`, `adjustHsl`, monotone spline `adjustCurves`, `adjustLevels`, `chromaKey`, 10 color spaces | `-level`, `-opaque`, curves | Point LUT / HSL | Hue / Contrast | Gamma / Saturation |
| **Blend Modes** | 23 modes: Normal, Multiply, Screen, Overlay, Darken, Lighten, Add, Difference, ColorDodge, ColorBurn, HardLight, SoftLight, Exclusion + 10 Porter-Duff (sRGB & linear) | 30+ Compose ops | `ImageChops` subset | SourceOver | Normal alpha |
| **Vector & Curves** | SDF rect/rounded/circle/ellipse/triangle/polygon/star/arc, Quad & Cubic Bezier, Catmull-Rom spline, `Path2D`, transforms, clip paths, SVG rasterizer | MVG / SVG | `ImageDraw` basics | External crate | External pkg |
| **Blur, Pixelate & Vision FX** | Gaussian, Box, Motion, Radial, Pixelate, `pixelateRegion`, Median, Bilateral, Unsharp, Sobel, Scharr, Prewitt, Laplacian, Canny, Morphology, CLAHE, Connected Components, Dither | Full suite | Gaussian / Box / Kernel | Gaussian / Unsharp | Blur / Sharpen |
| **Parallel, Lazy & Reactive** | `.lazy()` single-pass fusion (1.82x faster, 0 intermediate full-frame allocs), 64 bit SWAR, multi-core `upflow` strip kernels (Gaussian, box, bilateral, convolve2d, Canny, bilinear, bicubic, Lanczos3, affine, perspective), `ImageFlowPool` + `ImageBatch`, `watchFloat` + `ReactiveFilterGraph` `.stream()` | OpenMP / OpenCL | Single-thread C | Single-thread | Goroutine strips |
| **Codecs & C Dependencies** | Pure `up` PNG, JPEG (DCT + EXIF), WebP (VP8L), GIF89a (single + animated `ImageFrames`), ICO, QOI, BMP, TGA, PPM, PGM, SVG (11 formats, 0 external C libs) | 100+ (C/libpng/zlib) | 30+ (C/zlib/jpeg) | Pure Rust | Pure Go |

## Architecture

Every operation reads and writes a contiguous packed RGBA32 pixel buffer with deterministic memory cleanup (0 leaked bytes) and optional multi-core row-strip execution through `upflow`:

![up.image processing pipeline](./docs/assets/image_pipeline_dark.svg#gh-dark-mode-only)
![up.image processing pipeline](./docs/assets/image_pipeline_light.svg#gh-light-mode-only)

## Examples Showcase

All 10 categorized examples under [examples/](./examples/README.md) compile and render real PNG/SVG outputs with `up run -O3`:

| Vector Canvas ([`01_vector_canvas`](./examples/01_vector_canvas/)) | Typography & Glyphs ([`07_typography_and_glyphs`](./examples/07_typography_and_glyphs/)) |
| :---: | :---: |
| <img src="./examples/01_vector_canvas/output.png" width="420" alt="SDF vector canvas output" /> | <img src="./examples/07_typography_and_glyphs/output.png" width="420" alt="Typography strokes, gradient, masking, and glyph outlines" /> |

| Warps, UV & 3D Camera ([`08_warps_uv_camera3d`](./examples/08_warps_uv_camera3d/)) | Color Curves & Blends ([`09_color_curves_and_blends`](./examples/09_color_curves_and_blends/)) |
| :---: | :---: |
| <img src="./examples/08_warps_uv_camera3d/output.png" width="420" alt="Free-form warp, UV remap, and Camera3D projection" /> | <img src="./examples/09_color_curves_and_blends/output.png" width="420" alt="Spline tone curves, hue/color replacement, and blend modes" /> |

| Spatial Filters ([`03_edge_and_filters`](./examples/03_edge_and_filters/)) | Pixelate, Motion & Parallel ([`10_pixelate_motion_and_parallel`](./examples/10_pixelate_motion_and_parallel/)) |
| :---: | :---: |
| <img src="./examples/03_edge_and_filters/output.png" width="420" alt="Gaussian, Sobel, Canny, and unsharp mask" /> | <img src="./examples/10_pixelate_motion_and_parallel/output.png" width="420" alt="Parallel Gaussian blur, mosaic pixelate, motion and radial blur" /> |

More examples: [Procedural Art](./examples/02_procedural_art/), [Color & Dithering](./examples/04_color_and_dither/), [Compositing & Resize](./examples/05_compositing_and_resize/), and [Codecs & SVG Export](./examples/06_codecs_and_svg/). Explore all 10 interactive examples at [image.uplang.dev/examples](https://image.uplang.dev/examples).

## Benchmarks (vs. Industry Image Libraries)

> [!NOTE]
> **Benchmarking environment:** Collected on an isolated ephemeral **GCP `n2-standard-8` VM (Intel Ice Lake, 8 vCPU, 31.3 GB RAM, Ubuntu 24.04.5 LTS, Linux 7.0.0-1021-gcp x64, `us-central1-a`)** with OS page caches dropped before every suite ([GCP Benchmark Run `49956422977`](https://github.com/KennethanCeyer/up/actions/runs/49956422977)). Every run calls **in-process library APIs** (no CLI spawn overhead, 2 warmup runs + median of 7 measured runs with verified output checksums) comparing **`up.image` (`-O3`)** directly against **Pillow 13.0.0**, **ImageMagick 6.9.12-98 (MagickWand C API)**, **Rust `image` 0.25 (`--release LTO`)**, and **Go `disintegration/imaging` 1.6.2**. Reproduce locally with `node benchmarks/libraries/run_library_benchmarks.mjs` or on GCP via `gh workflow run bench-n2-gcp.yml -R KennethanCeyer/up --ref main -f ref=main -f suite=repo -f target_repo=up.image -f target_ref=main -f bench_profile=image-libs -f bench_script=benchmarks/libraries/run_library_benchmarks.mjs`.

![up.image library benchmarks](./docs/assets/bench_n2_dark.svg#gh-dark-mode-only)
![up.image library benchmarks](./docs/assets/bench_n2_light.svg#gh-light-mode-only)

<details open>
<summary>Full head-to-head image library benchmark table on GCP n2-standard-8 (median of 7 runs in ms, lower is better, checksums verified)</summary>

| Workload | `up.image` (`-O3`) | Pillow 13.0.0 | ImageMagick 6.9.12-98 | Rust `image` 0.25 | Go `imaging` 1.6.2 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Separable Gaussian Blur (1080p, sigma=2.0) | **29.00 ms** | 55.91 ms *(1.93x)* | 138.78 ms *(4.79x)* | 58.54 ms *(2.02x)* | 46.52 ms *(1.60x)* |
| Bilinear Resize (1024x1024 to 512x512) | **2.30 ms** | 10.59 ms *(4.60x)* | 4.40 ms *(1.91x)* | 16.13 ms *(7.01x)* | 4.87 ms *(2.12x)* |
| Porter-Duff Alpha Composite (1024x1024) | **4.50 ms** | 5.97 ms *(1.33x)* | 5.27 ms *(1.17x)* | 16.75 ms *(3.72x)* | 4.31 ms *(0.96x)* |
| Rec. 709 Grayscale (1080p RGBA8) | **5.10 ms** | 1.49 ms *(L8)* | 11.61 ms *(2.28x)* | 4.85 ms *(0.95x)* | 2.48 ms *(0.49x)* |
| PNG Encode (512x512 RGBA8, lossless) | **8.40 ms** | 12.11 ms *(1.44x)* | 20.36 ms *(2.42x)* | 1.94 ms *(fast)* | 13.72 ms *(1.63x)* |
| PNG Decode (512x512 RGBA8, lossless) | **7.20 ms** | 3.54 ms | 3.65 ms | 2.78 ms | 3.85 ms |

</details>

## Documentation

| Guide | What it covers |
| --- | --- |
| [User Guide](./docs/GUIDE.md) | Pixel buffers, geometry/warps/UV/Camera3D, typography/glyphs, color curves/blends, filters, lazy fused pipelines, parallel/reactive engines, and all 11 codecs |
| [1:1 Parity Matrix](./docs/image_parity.md) | Side-by-side API parity against Pillow, OpenCV, Sharp, and Skia plus lazy/parallel benchmarks and `up 0.3.0` compiler notes |
| [API Reference](./docs/REFERENCE.md) | 100% documented public signatures across all 18 `up.image` modules (654 symbols) |
| [Examples Gallery](./examples/README.md) | 10 runnable programs producing PNG and SVG visual outputs |
| [Interactive Website](https://image.uplang.dev) | Live filter playground, library benchmarks, parity matrix, and docs at [image.uplang.dev](https://image.uplang.dev) |

## License

Apache-2.0. See [LICENSE](./LICENSE).
