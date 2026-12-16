<h1 align="center">up.image</h1>

<p align="center">
  Official 2D vector & raster graphics rendering, image processing, filters, typography, and PNG/BMP/PPM/TGA/QOI/SVG codec library for <a href="https://uplang.dev">up</a>.
</p>

<p align="center">
  <a href="https://github.com/KennethanCeyer/up.image/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/KennethanCeyer/up.image/ci.yml?branch=main&style=flat&label=CI&labelColor=222222" alt="CI" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/github/license/KennethanCeyer/up.image?style=flat&label=license&labelColor=222222&color=555555" alt="License" /></a>
  <a href="https://image.uplang.dev"><img src="https://img.shields.io/badge/docs-image.uplang.dev-555555?style=flat&labelColor=222222" alt="Docs" /></a>
</p>

`up.image` is an official first-party [`upkg`](https://upkg.uplang.dev) package for 2D vector and raster rendering, spatial filtering, color-space conversion, and native zero-C-dependency image codecs (built directly on `up`'s built-in `compress` stdlib). Verified at **96.0% test coverage** and **0 leaked bytes**.

## Rendered Output Gallery

All images below were rendered natively by `up.image` (`-O3`) and verified against standard PNG decoders:

| Anti-Aliased 2D Vector Poster | Procedural Mandelbrot Fractal |
| :---: | :---: |
| ![Vector Poster](./docs/assets/vector_poster.png) | ![Mandelbrot Fractal](./docs/assets/mandelbrot.png) |

### Spatial Filter Pipeline (`Plasma` · `Gaussian Blur` · `Sobel Edges` · `Floyd-Steinberg Dither`)

![Filter Pipeline](./docs/assets/filter_strip.png)

### Native SVG Vector Scene Export

![SVG Scene](./docs/assets/vector_scene.svg)

## Install

```bash
up pkg add up.image
up pkg install
```

## Quick Start

```up
import up.image

func main() {
    cv = Canvas(640, 360, rgb(12, 14, 20))
    cv.fillLinearGradient(0, 0, 640, 360, rgb(14, 18, 28), rgb(28, 36, 56), true)
    cv.fillRoundedRect(28.0, 28.0, 290.0, 140.0, 14.0, rgba(255, 255, 255, 24))
    cv.fillCircle(470.0, 150.0, 72.0, rgba(56, 189, 248, 215))
    cv.drawCubicBezier(40.0, 310.0, 180.0, 180.0, 420.0, 360.0, 600.0, 230.0, rgb(250, 204, 21), 4.0)
    cv.drawText("UP.IMAGE 0.1", 48, 52, 3, rgb(248, 250, 252))
    _ = savePng("poster.png", cv.img)
}
```

## Benchmarks (`up.image -O3` vs Pillow 13.0.0)

Measured on Linux x86_64 (`benchmarks/bench_image.up` compiled with LLVM 18 `-O3` vs Pillow 13.0.0 on CPython 3.12):

| Workload | `up.image` (`-O3`) | Pillow 13.0.0 | Notes |
| --- | ---: | ---: | --- |
| **PNG Encode (256×256 RGBA)** | **22.61 ms** | 36.31 ms | 1.61× faster (uses built-in `compress`, zero `libpng`) |
| **PNG Decode (256×256 RGBA)** | 30.14 ms | **1.98 ms** | Pure `up` scanline reconstruction |
| **Bilinear Resize (512→256)** | 51.85 ms | **4.35 ms** | Pure scalar `.up` resampling |
| **Sobel Edge Detection (256×256)** | 57.50 ms | **2.36 ms** | Pure `.up` gradient magnitude |
| **Peak RSS** | **8.2 MB** | 20.6 MB | 60% lower memory footprint |

## Documentation

- [Rendering & Filter Guide](./docs/GUIDE.md)
- [Web Documentation & Gallery](https://image.uplang.dev)

## License

Apache License 2.0. See [LICENSE](./LICENSE).
