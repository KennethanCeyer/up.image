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
up pkg add up.image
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
| PNG | Lossless (RFC 2083 zlib 6) | Yes | 56,674 B | 105,575 B | 7.06 / 21.37 MP/s |
| QOI | Lossless (64 entry hash + RLE + LUMA) | Yes | 45,127 B | 145,498 B | 40.05 / 19.47 MP/s |
| BMP | Uncompressed 32 bit BGRA | Yes | 921,654 B | 921,654 B | 38.06 / 42.36 MP/s |
| TGA | Uncompressed 32 bit BGRA | Yes | 921,618 B | 921,618 B | 37.53 / 45.10 MP/s |
| PPM (P6) | Uncompressed 24 bit RGB | No | 691,215 B | 691,215 B | Uncompressed RGB |
| PGM (P5) | Uncompressed 8 bit Luma | No | 230,415 B | 230,415 B | Uncompressed Gray |
| SVG | Vector XML (`SvgDoc`) | CSS | N/A | 701 B (`vector_scene.svg`) | Vector XML |

## Benchmarks

Reproducible cross-language benchmarks execute identical deterministic pixel inputs and algorithms across `up.image` (`up build -O3`, libLLVM 18), C++20 (`zig c++ -O3 -march=native`), Rust (`rustc -C opt-level=3 -C target-cpu=native`), Go (`go build`, stdlib `image`), and Java 21 (Temurin HotSpot JIT) on Intel Xeon 2.20 GHz (4 cores, Linux x64, 3 warmup runs and 9 timed iterations with output checksum verification). Reproduce locally with `node benchmarks/compare/run_compare.mjs`.

| Workload | Input | `up.image` (`-O3`) | C++20 (`-O3`) | Rust (`--release`) | Go (`stdlib`) | Java 21 (JIT) | `up` Throughput |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Gaussian Blur (sigma 2.0) | 1920x1080 RGBA8 | 42.66 ms | 154.34 ms | 296.17 ms | 337.68 ms | 466.44 ms | 48.61 MP/s |
| Sobel Edge Detection | 1024x1024 RGBA8 | 12.49 ms | 17.43 ms | 21.83 ms | 25.12 ms | 26.35 ms | 83.95 MP/s |
| Bilinear Resize | 1024x1024 to 512x512 | 3.12 ms | 10.40 ms | 10.84 ms | 15.80 ms | 17.81 ms | 83.91 MP/s |
| Porter-Duff Composite | 1024x1024 RGBA8 | 6.07 ms | 3.88 ms | 4.80 ms | 8.94 ms | 9.51 ms | 172.68 MP/s |
| QOI Encode | 1024x1024 RGBA8 | 28.42 ms | 10.76 ms | 12.85 ms | 12.91 ms | 12.10 ms | 36.90 MP/s |
| QOI Decode | 1024x1024 RGBA8 | 49.13 ms | 4.86 ms | 6.00 ms | 9.38 ms | 6.45 ms | 21.34 MP/s |
| PNG Encode | 512x512 RGBA8 | 22.07 ms | -- | -- | 18.45 ms | 43.24 ms | 11.88 MP/s |
| PNG Decode | 512x512 RGBA8 | 11.68 ms | -- | -- | 8.09 ms | 14.56 ms | 22.45 MP/s |

Full machine-readable benchmark telemetry is stored in [`benchmarks/results.json`](./benchmarks/results.json) and charted interactively at [image.uplang.dev/benchmarks](https://image.uplang.dev/benchmarks).

## Documentation

- Live website and interactive studio: [image.uplang.dev](https://image.uplang.dev)
- User guide: [`docs/GUIDE.md`](./docs/GUIDE.md)
- Complete 100 percent docstring-generated API reference (147 symbols): [`docs/REFERENCE.md`](./docs/REFERENCE.md)

## License

Licensed under the Apache-2.0 License. See [`LICENSE`](./LICENSE) for details.
