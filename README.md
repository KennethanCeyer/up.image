<p align="center">
  <img src="./docs/assets/logo_dark.svg#gh-dark-mode-only" width="440" alt="up.image logo" />
  <img src="./docs/assets/logo_light.svg#gh-light-mode-only" width="440" alt="up.image logo" />
</p>

<p align="center">
  Pure 2D vector and raster graphics library for up with RGBA8 pixel buffers, color spaces, anti-aliased canvas rendering, spatial filters, and native PNG, QOI, BMP, TGA, PPM, and SVG codecs.
</p>

<p align="center">
  <a href="https://github.com/KennethanCeyer/up.image/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/KennethanCeyer/up.image/ci.yml?branch=main&style=flat&label=CI&labelColor=222222" alt="CI" /></a>
  <a href="https://github.com/KennethanCeyer/up.image/releases"><img src="https://img.shields.io/github/v/release/KennethanCeyer/up.image?style=flat&label=release&labelColor=222222&color=555555" alt="Release" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/github/license/KennethanCeyer/up.image?style=flat&label=license&labelColor=222222&color=555555" alt="License" /></a>
  <a href="https://image.uplang.dev"><img src="https://img.shields.io/badge/docs-live-555555?style=flat&labelColor=222222" alt="Live Docs" /></a>
</p>

![up.image demo](./docs/assets/demo_dark.svg#gh-dark-mode-only)
![up.image demo](./docs/assets/demo_light.svg#gh-light-mode-only)

## Installation

Add `up.image` to an existing `up` project with `upkg`:

```bash
upkg add up.image
```

All 7 source modules compile directly with `up` and depend only on the `up` standard library, requiring no external C libraries or native headers.

## Quickstart

Create a 2D vector scene with linear gradients, anti-aliased geometry, a cubic Bezier curve, and bitmap text, then encode it to PNG:

```up
import mod

func main() {
    cv = Canvas(640, 360, rgb(12, 14, 20))
    cv.fillLinearGradient(0, 0, 640, 360, rgb(14, 18, 28), rgb(28, 36, 56), true)
    cv.fillCircle(470.0, 150.0, 72.0, rgba(56, 189, 248, 215))
    cv.fillPolygon([470.0, 535.0, 405.0], [92.0, 202.0, 202.0], rgba(251, 146, 60, 225))
    cv.drawCubicBezier(40.0, 310.0, 180.0, 180.0, 420.0, 360.0, 600.0, 230.0, rgb(250, 204, 21), 4.0)
    cv.drawText("UP.IMAGE 0.1", 48, 52, 3, rgb(248, 250, 252))
    _ = savePng("poster.png", cv.img)
}
```

Run the example directly from the repository root:

```bash
up run examples/quickstart.up
```

## Rendered Outputs

The images below were rendered directly by `up.image` and saved with its native PNG and SVG encoders.

| Vector Poster (`Canvas` + `savePng`) | Filter Pipeline (`filter_strip.png`) |
| --- | --- |
| ![Vector poster](./docs/assets/vector_poster.png) | ![Filter strip](./docs/assets/filter_strip.png) |

| Mandelbrot Fractal (`genMandelbrot`) | Scalable Vector Export (`SvgDoc`) |
| --- | --- |
| ![Mandelbrot fractal](./docs/assets/mandelbrot.png) | ![SVG scene](./docs/assets/vector_scene.svg) |

## Modules

Every public function, class, method, and enum across all 7 source modules is documented with `##` docstrings and verified at 100 percent coverage in CI.

| Module | Source | Scope |
| --- | --- | --- |
| Entry | `src/mod.up` | Unified package imports and `upImageVersion()` |
| Color | `src/color.up` | `Color`, `BlendMode`, HSL/HSV conversion, hex parsing, Porter-Duff compositing |
| Image | `src/image.up` | `Image`, `imgNew`, crop, flip, rotate, nearest and bilinear resize, tone curves, Otsu threshold |
| Canvas | `src/canvas.up` | `Canvas`, clip regions, SDF shapes, quadratic and cubic Beziers, 2x2 supersampled polygons, gradients, 5x7 text |
| Filter | `src/filter.up` | Separable Gaussian and box blurs, 3x3 convolution, Sobel and Laplacian edges, bilateral filter, morphology, Floyd-Steinberg dithering |
| PNG Codec | `src/codec_png.up` | RFC 2083 PNG encoder and decoder with Sub, Up, Average, and Paeth scanline filters |
| Format Codecs | `src/codec_formats.up` | BMP, Netpbm P6 PPM, TGA, and QOI raster codecs plus `SvgDoc` vector export |

## Benchmarks

Measured with `node benchmarks/run_benchmarks.mjs` on Linux x64 (`Intel Xeon CPU @ 2.20GHz`, 4 cores) using `up 0.2.0` (`up build -O3`), `zig cc 0.13.0` (`cc -O3 -lm`), and `Python 3.12.3` with 2 warmup runs and 8 to 15 timed iterations.

| Workload | Input | up.image (-O3) | Throughput | Python 3 Speedup | C (-O3) Ref |
| --- | --- | ---: | ---: | ---: | ---: |
| Gaussian Blur (sigma 2.0) | 512x512 RGBA8 | 660.99 ms | 0.40 MP/s | 13.3x | 22.01 ms |
| Sobel Edge Detection | 512x512 RGBA8 | 201.56 ms | 1.30 MP/s | 5.9x | 8.60 ms |
| Bilinear Resize | 1024x1024 to 512x512 | 202.21 ms | 1.30 MP/s | 11.8x | 10.08 ms |
| Nearest Resize | 1024x1024 to 512x512 | 100.09 ms | 2.62 MP/s | n/a | 0.39 ms |
| 2D Vector Scene | 512x512 Canvas | 196.98 ms | 1.33 MP/s | n/a | n/a |
| QOI Encode | 512x512 RGBA8 | 24.48 ms | 10.71 MP/s | n/a | 2.83 ms |
| PNG Encode | 512x512 RGBA8 | 219.89 ms | 1.19 MP/s | n/a | n/a |

Reproduce all measurements locally and inspect raw JSON output in [benchmarks/results.json](./benchmarks/results.json):

```bash
node benchmarks/run_benchmarks.mjs
```

## Documentation and Testing

- Live documentation and interactive playground: [image.uplang.dev](https://image.uplang.dev)
- User guide: [docs/GUIDE.md](./docs/GUIDE.md)
- Generated API reference (116/116 symbols): [docs/REFERENCE.md](./docs/REFERENCE.md)

Run the test suite and docstring coverage check locally:

```bash
up test tests/
node scripts/gen-docs.mjs --check
```

## License

Licensed under the [Apache-2.0](./LICENSE) license.
