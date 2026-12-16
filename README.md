<p align="center">
  <img src="./docs/assets/logo_dark.svg#gh-dark-mode-only" width="440" alt="up.image logo" />
  <img src="./docs/assets/logo_light.svg#gh-light-mode-only" width="440" alt="up.image logo" />
</p>

<p align="center">
  Pure 2D vector and raster graphics library for up with RGBA8 pixel buffers, Lanczos3 resampling, Canny and Sobel edge detectors, anti-aliased SDF canvas rendering, and native PNG, QOI, BMP, TGA, PPM, PGM, and SVG codecs.
</p>

<p align="center">
  <a href="https://github.com/KennethanCeyer/up.image/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/KennethanCeyer/up.image/ci.yml?branch=main&style=flat&label=CI&labelColor=222222" alt="CI" /></a>
  <a href="https://github.com/KennethanCeyer/up.image/releases"><img src="https://img.shields.io/github/v/release/KennethanCeyer/up.image?style=flat&label=release&labelColor=222222&color=555555" alt="Release" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/github/license/KennethanCeyer/up.image?style=flat&label=license&labelColor=222222&color=555555" alt="License" /></a>
  <a href="https://image.uplang.dev"><img src="https://img.shields.io/badge/docs-image.uplang.dev-555555?style=flat&labelColor=222222" alt="Live Documentation" /></a>
</p>

![up.image terminal demo](./docs/assets/demo_dark.svg#gh-dark-mode-only)
![up.image terminal demo](./docs/assets/demo_light.svg#gh-light-mode-only)

## Overview

`up.image` provides a complete 2D imaging pipeline written directly in up with zero external C dependencies. It targets the same practical workflows as Pillow, Sharp, and the Rust `image` crate, compiling to native machine code via LLVM with 0 byte verified memory leaks and 100 percent docstring coverage across all 144 public symbols in 7 modules.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./docs/assets/image_pipeline_dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="./docs/assets/image_pipeline_light.svg">
    <img src="./docs/assets/image_pipeline_light.svg" alt="up.image 4 stage processing pipeline architecture" width="840">
  </picture>
</p>

## Installation

Install the standalone `up` v0.2.0 toolchain for your operating system, then add `up.image` to your project.

### Linux and macOS

```bash
curl -fsSL https://raw.githubusercontent.com/KennethanCeyer/up/main/install.sh | sh
export PATH="$HOME/.local/bin:$PATH"
up version --verbose
```

### Windows (PowerShell)

```powershell
irm https://raw.githubusercontent.com/KennethanCeyer/up/main/install.ps1 | iex
up version --verbose
```

### Add the Package

```bash
upkg add up.image
```

Or declare the dependency directly in `upkg.toml`:

```toml
[package]
name = "my-graphics-app"
version = "0.1.0"

[dependencies]
up.image = "0.1.0"
```

Verify your setup by running the test suite and quickstart example:

```bash
up test --no-cache tests/
up build -O3 -o /tmp/quickstart examples/quickstart.up
/tmp/quickstart
```

### Troubleshooting

| Symptom | Cause | Resolution |
| --- | --- | --- |
| `command not found: up` | `~/.local/bin` is not in `PATH` | Add `export PATH="$HOME/.local/bin:$PATH"` to your shell profile |
| `driver (zig cc)` missing `zig` | macOS arm64 binary uses the Zig driver backend | Install Zig 0.13.0 via Homebrew (`brew install zig`) or the official macOS arm64 archive |
| `pngDecode: only 8-bit PNG supported` | Input PNG uses 16 bit channels | Convert the input asset to 8 bit RGB or RGBA before decoding |
| Slow throughput on large frames | Built without optimization flags | Compile production pipelines with `up build -O3` |

## Quick Start

Save the following program as `pipeline.up`. It loads a PNG, resizes it with Lanczos3, equalizes contrast, runs 4 stage Canny edge detection, composes a horizontal filmstrip, and saves both PNG and QOI outputs.

```up
import mod

func main() {
    orig = genMandelbrot(320, 240, 64)
    eq = orig.equalizeHistogram().adjustSaturation(1.15)
    edges = cannyEdges(orig, 30.0, 90.0)
    thumb = orig.resizeLanczos(160, 120).pad(4, 4, 4, 4, rgb(24, 24, 27))

    strip = createFilmstrip([orig, eq, edges], 8, rgb(16, 18, 22))
    pngBytes = savePng("preview_strip.png", strip)
    qoiBytes = saveQoi("thumb.qoi", thumb)
    print("strip:", strip.width, "x", strip.height, "pngBytes=", pngBytes)
    print("thumb:", thumb.width, "x", thumb.height, "qoiBytes=", qoiBytes)
}
```

Compile and run with `-O3`:

```bash
up build -O3 -o pipeline pipeline.up
./pipeline
```

Expected output:

```text
strip: 976 x 240 pngBytes= 74218
thumb: 168 x 128 qoiBytes= 16842
```

## Visual Showcase

Every image below is rendered directly by `up.image` via [`examples/generate_gallery.up`](./examples/generate_gallery.up).

| Original (`genMandelbrot`) | Gaussian Blur (`gaussianBlur`) | Sobel Edges (`sobelEdges`) | Canny Edges (`cannyEdges`) |
| :---: | :---: | :---: | :---: |
| ![Original](./docs/assets/gallery/original.png) | ![Gaussian Blur](./docs/assets/gallery/gaussian_blur.png) | ![Sobel Edges](./docs/assets/gallery/sobel_edges.png) | ![Canny Edges](./docs/assets/gallery/canny_edges.png) |

| Unsharp Mask (`unsharpMask`) | Histogram Equalized (`equalizeHistogram`) | Vector Primitives (`Canvas`) | Scalable SVG (`SvgDoc`) |
| :---: | :---: | :---: | :---: |
| ![Unsharp Mask](./docs/assets/gallery/unsharp_mask.png) | ![Histogram Equalized](./docs/assets/gallery/equalize_hist.png) | ![Vector Primitives](./docs/assets/gallery/vector_primitives.png) | ![Scalable SVG](./docs/assets/vector_scene.svg) |

## Feature Comparison

| Capability | `up.image` | Pillow (PIL) | Sharp (libvips) | Rust `image` |
| --- | --- | --- | --- | --- |
| External C libraries | None (pure up) | libjpeg, zlib, freetype | libvips native addon | None (pure Rust crates) |
| Resampling | Nearest, Bilinear, Bicubic, Lanczos3 | Nearest, Bilinear, Bicubic, Lanczos | Nearest, Cubic, Lanczos2/3 | Nearest, Triangle, CatmullRom, Lanczos3 |
| Geometric transforms | `crop`, `pad`, `flipH`/`V`, `rotate90`/`180`/`270`, arbitrary `rotate` | `crop`, `expand`, `transpose`, `rotate` | `extract`, `extend`, `flip`, `flop`, `rotate` | `crop`, `flip`, `rotate90`/`180`/`270` |
| Color and tone | RGBA8, HSL, HSV, Linear RGB, brightness, contrast, gamma, saturation, hue shift, Otsu, histogram equalize | RGB/HSV/L, `ImageEnhance`, `ImageOps.equalize` | sRGB/Linear, `modulate`, `gamma`, `normalise` | Rgb/Rgba/Luma, `brighten`, `contrast`, `huerotate` |
| Alpha compositing | 8 Porter-Duff blend modes + `compositeWithOpacity` | `alpha_composite`, `ImageChops` | `composite` (28 blend modes) | `overlay`, `replace` |
| Spatial filters | Gaussian, Box, Median, Bilateral, Unsharp, Sobel, Laplacian, Canny, Erode, Dilate, Floyd-Steinberg | `GaussianBlur`, `BoxBlur`, `MedianFilter`, `UnsharpMask` | `blur`, `median`, `sharpen`, `convolve` | `blur`, `unsharp`, `filter3x3` |
| 2D vector canvas | Built-in SDF `Canvas` (circles, rounded rects, Bezier, polygons, gradients, 5x7 text) | `ImageDraw` | SVG composite via librsvg | Separate crates (`tiny-skia`) |
| Codecs | PNG, QOI, BMP, TGA, PPM, PGM, SVG export | PNG, JPEG, WebP, GIF, BMP, TIFF | PNG, JPEG, WebP, AVIF, TIFF | PNG, JPEG, QOI, BMP, TGA, PNM, WebP |

## Codec Comparison

Sizes below were measured directly by `up.image` on 640x360 RGBA8 assets (921,600 bytes raw) and 512x512 benchmark frames (1,048,576 bytes raw).

| Format | Type | Alpha | `mandelbrot.png` (640x360) | `vector_poster.png` (640x360) | 512x512 Encode / Decode (`-O3`) |
| --- | --- | --- | ---: | ---: | ---: |
| PNG | Lossless (RFC 2083 zlib 6) | Yes | 56,674 B | 105,575 B | 3.77 / 2.38 MP/s |
| QOI | Lossless (64 entry hash + RLE) | Yes | 45,127 B | 145,498 B | 10.27 / 8.36 MP/s |
| BMP | Uncompressed 32 bit BGRA | Yes | 921,654 B | 921,654 B | 6.98 / 7.53 MP/s |
| TGA | Uncompressed 32 bit BGRA | Yes | 921,618 B | 921,618 B | 7.50 / 7.30 MP/s |
| PPM (P6) | Uncompressed 24 bit RGB | No | 691,215 B | 691,215 B | Uncompressed RGB |
| PGM (P5) | Uncompressed 8 bit Luma | No | 230,415 B | 230,415 B | Uncompressed Gray |
| SVG | Vector XML (`SvgDoc`) | CSS | N/A | 701 B (`vector_scene.svg`) | Vector XML |

## Benchmarks

Reproducible benchmarks are compiled with `up build -O3` (LLVM 18 embedded) and measured against `zig cc -O3` and Python 3.12 on Intel Xeon 2.20 GHz (4 cores, Linux x64, 2 warmup + 8 to 15 measured iterations). Reproduce locally with `node benchmarks/run_benchmarks.mjs`.

| Operation | Input | `up.image` (`-O3`) | Throughput | vs Python 3.12 |
| --- | --- | ---: | ---: | ---: |
| QOI Encode | 512x512 RGBA8 | 25.52 ms | 10.27 MP/s | Native codec |
| Nearest Resize | 1024x1024 to 512x512 | 35.17 ms | 7.45 MP/s | Native resample |
| 2D Vector Scene | 512x512 Canvas | 69.58 ms | 3.77 MP/s | Native SDF canvas |
| PNG Encode | 512x512 RGBA8 | 69.47 ms | 3.77 MP/s | Native codec |
| Histogram Equalization | 512x512 RGBA8 | 80.30 ms | 3.26 MP/s | Native LUT |
| Bilinear Resize | 1024x1024 to 512x512 | 182.73 ms | 1.43 MP/s | 10.2x faster |
| Sobel Edge Detection | 512x512 RGBA8 | 431.05 ms | 0.61 MP/s | 2.4x faster |
| Canny Edge Detection | 256x256 RGBA8 | 166.76 ms | 0.39 MP/s | 4 stage pipeline |
| Gaussian Blur (sigma 2.0) | 512x512 RGBA8 | 1119.60 ms | 0.23 MP/s | 7.7x faster |
| Lanczos3 Resize | 512x512 to 256x256 | 418.23 ms | 0.16 MP/s | Separable sinc |

Full machine-readable benchmark telemetry is stored in [`benchmarks/results.json`](./benchmarks/results.json) and charted interactively at [image.uplang.dev/benchmarks](https://image.uplang.dev/benchmarks).

## Documentation

- Live website and interactive studio: [image.uplang.dev](https://image.uplang.dev)
- User guide: [`docs/GUIDE.md`](./docs/GUIDE.md)
- Complete 100 percent docstring-generated API reference (144 symbols): [`docs/REFERENCE.md`](./docs/REFERENCE.md)

## License

Licensed under the Apache-2.0 License. See [`LICENSE`](./LICENSE) for details.
