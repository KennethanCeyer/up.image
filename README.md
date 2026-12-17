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

`up.image` lets you create, edit, filter, warp, composite, and encode images in pure `up` without installing ImageMagick, libpng, or zlib. Draw anti-aliased vector shapes and Bezier curves, style text with strokes, underlines, strikethroughs, gradients, and texture masks, apply free-form perspective, UV, and 3D camera projections, grade color with spline curves and 23 blend modes, run blur, pixelate, and edge filters, and save PNG, QOI, BMP, TGA, PPM, PGM, or SVG files. For high throughput on large frames, hot loops pack 4 channels into 32 bit words with 64 bit SWAR math, dispatch row strips across CPU cores via `upflow`, and batch file I/O with `asyncio`. Browse live demos and API docs at [image.uplang.dev](https://image.uplang.dev).

## Installation

Install `up.image` with [upkg](https://upkg.uplang.dev):

```bash
up pkg add up.image
```

Or declare it in `upkg.toml` and run `up pkg install`:

```toml
[dependencies]
"up.image" = "0.1.0"
```

## Quick Start

Render stroked gradient typography, vector splines, 3D camera projection, tone curves, and a lossless PNG in `main.up`:

```up
import up.image

func main() {
    cv = Canvas(320, 180, rgb(12, 14, 18))
    cv.fillLinearGradient(0, 0, 320, 180, rgb(16, 18, 24), rgb(44, 48, 58), false)
    cv.fillStar(72.0, 88.0, 36.0, 15.0, 5, -1.57, rgb(250, 204, 21))
    cv.drawCubicBezier(126.0, 128.0, 174.0, 28.0, 238.0, 148.0, 300.0, 56.0, rgb(56, 189, 248), 2.5)

    st = textStyle(3, rgb(255, 255, 255))
        .withGradient(rgb(56, 189, 248), rgb(244, 114, 182), true)
        .withStroke(1.5, rgb(10, 12, 18))
        .withUnderline(true, 2, 3)
    _ = cv.drawStyledText("UP.IMAGE", 126, 132, st)

    graded = cv.img.adjustCurves([0.0, 0.0, 64.0, 48.0, 192.0, 214.0, 255.0, 255.0])
    written = savePng("card.png", graded)
    print("rendered:", graded.width, "x", graded.height, "png_bytes:", written)
}
```

Run with optimization enabled:

```bash
up run -O3 main.up
```

## Feature Parity vs. Industry Image Libraries

`up.image` covers the everyday image workflows developers expect from **ImageMagick**, **Pillow**, **Rust `image`**, and **Go `imaging`** in a single pure `up` package with no external C dependencies:

| Capability | `up.image` | ImageMagick | Pillow | Rust `image` | Go `imaging` |
| --- | --- | --- | --- | --- | --- |
| **Typography & Glyphs** | Strokes, underline, strikethrough, gradient fill, text masking, kerning, glyph metrics & outline points, word-wrap | Full (FreeType) | Basic + stroke | External crate | External pkg |
| **Rotation & Scaling** | `rotate`, `rotateExpand`, `scale`, `fit` (Cover/Contain/Fill/Inside/Outside), `thumbnail`, Nearest/Bilinear/Bicubic/Lanczos3/Linear | Full | Full | Full | Full |
| **Free-Form / UV / 3D Camera** | 4 corner `freeTransform` / `quadWarp`, `meshWarp`, `barrelDistort`, `sampleUv` / `remapUv`, `Camera3D` (`projectCamera`, `projectPoint3D`) | Perspective / Distort | Affine / Quad | External crate | Rotate / Crop |
| **Color, Opacity & Curves** | `setOpacity`, `fadeAlpha`, `replaceColor`, `replaceHueRange`, `adjustHsl`, monotone spline `adjustCurves`, `adjustLevels`, `chromaKey`, 10 color spaces | `-level`, `-opaque`, curves | Point LUT / HSL | Hue / Contrast | Gamma / Saturation |
| **Blend Modes** | 23 modes: Normal, Multiply, Screen, Overlay, Darken, Lighten, Add, Difference, ColorDodge, ColorBurn, HardLight, SoftLight, Exclusion + 10 Porter-Duff (sRGB & linear) | 30+ Compose ops | `ImageChops` subset | SourceOver | Normal alpha |
| **Vector & Curves** | SDF rect/rounded/circle/ellipse/triangle/polygon/star/arc, Quad & Cubic Bezier, Catmull-Rom spline, `Path2D`, transforms, clip paths, SVG rasterizer | MVG / SVG | `ImageDraw` basics | External crate | External pkg |
| **Blur, Pixelate & Vision FX** | Gaussian, Box, Motion, Radial, Pixelate, `pixelateRegion`, Median, Bilateral, Unsharp, Sobel, Scharr, Prewitt, Laplacian, Canny, Morphology, CLAHE, Connected Components, Dither | Full suite | Gaussian / Box / Kernel | Gaussian / Unsharp | Blur / Sharpen |
| **Parallel, SWAR & Asyncio** | 64 bit SWAR, multi-core `upflow` row-strip workers (`gaussianBlurParallel`, `boxBlurParallel`, `resizeBilinearParallel`, `compositeParallel`, `pixelateParallel`), `asyncio` batch I/O, OpenCL/Vulkan probe | OpenMP / OpenCL | Single-thread C | Single-thread | Goroutine strips |
| **Codecs & C Dependencies** | Pure `up` PNG, QOI, BMP, TGA, PPM, PGM, SVG (0 external C libs) | 100+ (C/libpng/zlib) | 30+ (C/zlib/jpeg) | Pure Rust | Pure Go |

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
> **Benchmarking environment:** Collected on an isolated ephemeral **GCP `n2-standard-8` VM (Intel Ice Lake, 8 vCPU, 31 GB RAM, Ubuntu 24.04.5 LTS, Linux 7.0.0-1021-gcp x64)** with OS page caches dropped before every suite ([GCP Benchmark Run `49933012491`](https://github.com/KennethanCeyer/up/actions/runs/49933012491)). Every run calls **in-process library APIs** (no CLI spawn overhead, warmup + median of timed iterations) comparing **`up.image` (`-O3`)** directly against **Pillow 13.0.0**, **ImageMagick 6.9.12-98 (MagickWand C API)**, **Rust `image` 0.25 (`--release LTO`)**, and **Go `disintegration/imaging` 1.6.2**. Reproduce locally with `node benchmarks/libraries/run_library_benchmarks.mjs` or on GCP via `gh workflow run bench-n2-gcp.yml -R KennethanCeyer/up -f suite=repo -f target_repo=up.image -f bench_profile=image-libs -f bench_script=benchmarks/libraries/run_library_benchmarks.mjs`.

![up.image library benchmarks](./docs/assets/bench_n2_dark.svg#gh-dark-mode-only)
![up.image library benchmarks](./docs/assets/bench_n2_light.svg#gh-light-mode-only)

<details open>
<summary>Full head-to-head image library benchmark table on GCP n2-standard-8 (median ms, lower is better)</summary>

| Workload | `up.image` (`-O3`) | Pillow 13.0.0 | ImageMagick 6.9.12-98 | Rust `image` 0.25 | Go `imaging` 1.6.2 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Separable Gaussian Blur (1080p, sigma=2.0) | **31.00 ms** | 54.53 ms *(1.76x)* | 135.71 ms *(4.38x)* | 55.81 ms *(1.80x)* | 46.85 ms *(1.51x)* |
| Bilinear Resize (1024x1024 to 512x512) | **2.20 ms** | 10.32 ms *(4.69x)* | 4.29 ms *(1.95x)* | 15.04 ms *(6.84x)* | 4.93 ms *(2.24x)* |
| Porter-Duff Alpha Composite (1024x1024) | **4.50 ms** | 5.95 ms *(1.32x)* | 4.78 ms *(1.06x)* | 16.75 ms *(3.72x)* | 4.24 ms *(0.94x)* |
| Rec. 709 Grayscale (1080p RGBA8) | **3.70 ms** | 1.44 ms *(L8)* | 11.67 ms *(3.15x)* | 4.92 ms *(1.33x)* | 2.51 ms *(0.68x)* |
| PNG Encode (512x512 RGBA8, lossless) | **8.40 ms** | 12.23 ms *(1.46x)* | 20.29 ms *(2.42x)* | 1.88 ms *(fast)* | 13.85 ms *(1.65x)* |
| PNG Decode (512x512 RGBA8, lossless) | **7.00 ms** | 3.39 ms | 3.52 ms | 2.88 ms | 3.62 ms |

</details>

## Documentation

| Guide | What it covers |
| --- | --- |
| [User Guide](./docs/GUIDE.md) | Pixel buffers, geometry/warps/UV/Camera3D, typography/glyphs, color curves/blends, filters, parallel/asyncio engine, and all 7 codecs |
| [API Reference](./docs/REFERENCE.md) | 100% documented public signatures across all 10 `up.image` modules |
| [Examples Gallery](./examples/README.md) | 10 runnable programs producing PNG and SVG visual outputs |
| [Interactive Website](https://image.uplang.dev) | Live filter playground, library benchmarks, and docs at [image.uplang.dev](https://image.uplang.dev) |

## License

Apache-2.0. See [LICENSE](./LICENSE).
