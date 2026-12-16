<p align="center">
  <img src="./docs/assets/logo_dark.svg#gh-dark-mode-only" width="76" alt="up.image logo" />
  <img src="./docs/assets/logo_light.svg#gh-light-mode-only" width="76" alt="up.image logo" />
</p>

<h1 align="center">up.image</h1>

<p align="center">
  Full-featured native 2D/3D raster & vector imaging library for <a href="https://uplang.dev">up</a> — rich typography, free-form warps, UV & 3D camera projection, spline tone curves, 23 blend modes, spatial filters, multi-core SWAR & asyncio pipelines, and 7 codecs with zero external C dependencies.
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

`up.image` delivers ImageMagick/Pillow-class imaging capabilities in pure `up`: SWAR 64-bit packed RGBA32 buffers, multi-core `upflow` parallel row-strip workers, `asyncio` concurrent batch I/O, OpenCL/Vulkan accelerator probing, rich typography (strokes, underline, strikethrough, gradient fills, texture masking, kerning, glyph outlines), free-form homography/mesh warps, UV remapping, 3D pinhole camera projection, Fritsch-Carlson spline tone curves, color/hue replacement, 23 Photoshop & Porter-Duff blend modes, SDF vector shapes & Bezier/Catmull-Rom curves, blur/pixelate/motion/radial/CLAHE/Canny filters, and pure-`up` PNG, QOI, BMP, TGA, PPM, PGM, and SVG codecs. Browse live demos and API docs at [image.uplang.dev](https://image.uplang.dev).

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

`up.image` is designed for feature completeness alongside **ImageMagick**, **Pillow**, **Rust `image`**, and **Go `imaging`** — all inside a single zero-dependency package:

| Capability | `up.image` | ImageMagick | Pillow | Rust `image` | Go `imaging` |
| --- | --- | --- | --- | --- | --- |
| **Typography & Glyphs** | Strokes, underline, strikethrough, gradient fill, text masking, kerning, glyph metrics & outline points, word-wrap | Full (FreeType) | Basic + stroke | External crate | External pkg |
| **Rotation & Scaling** | `rotate`, `rotateExpand`, `scale`, `fit` (Cover/Contain/Fill/Inside/Outside), `thumbnail`, Nearest/Bilinear/Bicubic/Lanczos3/Linear | Full | Full | Full | Full |
| **Free-Form / UV / 3D Camera** | 4-corner `freeTransform` / `quadWarp`, `meshWarp`, `barrelDistort`, `sampleUv` / `remapUv`, `Camera3D` (`projectCamera`, `projectPoint3D`) | Perspective / Distort | Affine / Quad | External crate | Rotate / Crop |
| **Color, Opacity & Curves** | `setOpacity`, `fadeAlpha`, `replaceColor`, `replaceHueRange`, `adjustHsl`, monotone spline `adjustCurves`, `adjustLevels`, `chromaKey`, 10 color spaces | `-level`, `-opaque`, curves | Point LUT / HSL | Hue / Contrast | Gamma / Saturation |
| **Blend Modes** | 23 modes: Normal, Multiply, Screen, Overlay, Darken, Lighten, Add, Difference, ColorDodge, ColorBurn, HardLight, SoftLight, Exclusion + 10 Porter-Duff (sRGB & linear) | 30+ Compose ops | `ImageChops` subset | SourceOver | Normal alpha |
| **Vector & Curves** | SDF rect/rounded/circle/ellipse/triangle/polygon/star/arc, Quad & Cubic Bezier, Catmull-Rom spline, `Path2D`, transforms, clip paths, SVG rasterizer | MVG / SVG | `ImageDraw` basics | External crate | External pkg |
| **Blur, Pixelate & Vision FX** | Gaussian, Box, Motion, Radial, Pixelate, `pixelateRegion`, Median, Bilateral, Unsharp, Sobel, Scharr, Prewitt, Laplacian, Canny, Morphology, CLAHE, Connected Components, Dither | Full suite | Gaussian / Box / Kernel | Gaussian / Unsharp | Blur / Sharpen |
| **Parallel, SWAR & Asyncio** | 64-bit SWAR, multi-core `upflow` row-strip workers (`gaussianBlurParallel`, `boxBlurParallel`, `resizeBilinearParallel`, `compositeParallel`, `pixelateParallel`), `asyncio` batch I/O, OpenCL/Vulkan probe | OpenMP / OpenCL | Single-thread C | Single-thread | Goroutine strips |
| **Codecs & Zero C Deps** | Pure-`up` PNG, QOI, BMP, TGA, PPM, PGM, SVG (0 external C libs) | 100+ (C/libpng/zlib) | 30+ (C/zlib/jpeg) | Pure Rust | Pure Go |

## Architecture

Every stage operates over a contiguous packed RGBA32 pixel buffer with deterministic 0-byte leak memory safety and optional multi-core raw-pointer `upflow` dispatch:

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
> `up.image` benchmarks directly against **Pillow**, **ImageMagick (MagickWand C API)**, **Rust `image` 0.25**, and **Go `disintegration/imaging`** using identical RGBA8 image workloads and in-process library APIs (zero CLI startup overhead). Reproduce locally with `node benchmarks/libraries/run_library_benchmarks.mjs --write` or inspect the automated CI benchmark workflow in [`.github/workflows/benchmark-libraries.yml`](./.github/workflows/benchmark-libraries.yml).

![up.image library benchmarks](./docs/assets/bench_n2_dark.svg#gh-dark-mode-only)
![up.image library benchmarks](./docs/assets/bench_n2_light.svg#gh-light-mode-only)

## Documentation

| Guide | What it covers |
| --- | --- |
| [User Guide](./docs/GUIDE.md) | Pixel buffers, geometry/warps/UV/Camera3D, typography/glyphs, color curves/blends, filters, parallel/asyncio engine, and all 7 codecs |
| [API Reference](./docs/REFERENCE.md) | Complete 100%-documented signatures across all 10 `up.image` modules |
| [Examples Gallery](./examples/README.md) | 10 runnable programs producing PNG and SVG visual outputs |
| [Interactive Website](https://image.uplang.dev) | Live filter playground, library benchmarks, and docs at [image.uplang.dev](https://image.uplang.dev) |

## License

Apache-2.0. See [LICENSE](./LICENSE).
