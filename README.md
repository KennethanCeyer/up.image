<p align="center">
  <img src="./docs/assets/logo_dark.svg#gh-dark-mode-only" width="440" alt="up.image logo" />
  <img src="./docs/assets/logo_light.svg#gh-light-mode-only" width="440" alt="up.image logo" />
</p>

<p align="center">
  Native 2D vector and raster graphics, spatial filters, and 7 image codecs for <a href="https://uplang.dev">up</a> with zero external C library dependencies.
</p>

<p align="center">
  <a href="https://github.com/KennethanCeyer/up.image/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/KennethanCeyer/up.image/ci.yml?branch=main&style=flat&label=CI&labelColor=222222" alt="CI" /></a>
  <a href="https://github.com/KennethanCeyer/up.image/releases"><img src="https://img.shields.io/github/v/release/KennethanCeyer/up.image?style=flat&label=release&labelColor=222222&color=555555" alt="Release" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/github/license/KennethanCeyer/up.image?style=flat&label=license&labelColor=222222&color=555555" alt="License" /></a>
  <a href="https://image.uplang.dev"><img src="https://img.shields.io/badge/docs-live-555555?style=flat&labelColor=222222" alt="Live Docs" /></a>
</p>

![up.image demo](./docs/assets/demo_dark.svg#gh-dark-mode-only)
![up.image demo](./docs/assets/demo_light.svg#gh-light-mode-only)

`up.image` provides SWAR packed RGBA32 pixel buffers, an anti-aliased SDF 2D `Canvas`, resampling kernels, color spaces, 8 Porter-Duff blend modes, spatial filters, and pure `up` PNG, QOI, BMP, TGA, PPM, PGM, and SVG codecs. Browse live filter demos and docs at [image.uplang.dev](https://image.uplang.dev).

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

Render a vector card, apply a spatial filter, and write a lossless PNG in `main.up`:

```up
import up.image

func main() {
    cv = Canvas(320, 180, rgb(12, 14, 18))
    cv.fillLinearGradient(0, 0, 320, 180, rgb(16, 18, 24), rgb(44, 48, 58), false)
    cv.fillCircle(96.0, 90.0, 42.0, rgb(244, 244, 245))
    cv.drawCubicBezier(150.0, 130.0, 190.0, 30.0, 240.0, 150.0, 296.0, 62.0, rgb(255, 255, 255), 2.5)
    cv.drawText("UP.IMAGE", 156, 144, 2, rgb(255, 255, 255))

    edges = cannyEdges(cv.img, 28.0, 88.0)
    written = savePng("card.png", cv.img)
    print("rendered:", cv.img.width, "x", cv.img.height, "png_bytes:", written, "edges:", edges.width)
}
```

Run with optimization enabled:

```bash
up run -O3 main.up
```

## Examples Showcase

Every image below is rendered natively by runnable code under [examples/](./examples/README.md).

| Vector Canvas ([`01_vector_canvas`](./examples/01_vector_canvas/)) | Procedural Art ([`02_procedural_art`](./examples/02_procedural_art/)) |
| :---: | :---: |
| <img src="./examples/01_vector_canvas/output.png" width="400" alt="SDF vector canvas output" /> | <img src="./examples/02_procedural_art/output.png" width="400" alt="Mandelbrot and plasma output" /> |

| Spatial Filters ([`03_edge_and_filters`](./examples/03_edge_and_filters/)) | Color and Dithering ([`04_color_and_dither`](./examples/04_color_and_dither/)) |
| :---: | :---: |
| <img src="./examples/03_edge_and_filters/output.png" width="400" alt="Gaussian, Sobel, Canny, and unsharp mask" /> | <img src="./examples/04_color_and_dither/output.png" width="400" alt="Histogram equalize, hue shift, and dithering" /> |

Additional folders: [Compositing and Resize](./examples/05_compositing_and_resize/) and [Codecs and SVG Export](./examples/06_codecs_and_svg/). Explore the interactive gallery at [image.uplang.dev/examples](https://image.uplang.dev/examples).

## Benchmarks

Measured on an isolated ephemeral GCP `n2-standard-8` VM (Intel Ice Lake Xeon 2.60GHz, 8 vCPU, 32 GB RAM, Ubuntu 24.04) with verified pixel checksums across all languages and Pillow 13.0.0 ([CI run](https://github.com/KennethanCeyer/up/actions/runs/49846533007)).

<p align="center">
  <img src="./docs/assets/bench_n2_dark.svg#gh-dark-mode-only" width="820" alt="up.image GCP n2-standard-8 benchmarks" />
  <img src="./docs/assets/bench_n2_light.svg#gh-light-mode-only" width="820" alt="up.image GCP n2-standard-8 benchmarks" />
</p>

<details>
<summary><strong>Full Measured Results on GCP n2-standard-8</strong> (median ms, lower is better)</summary>

| Workload | `up.image` (`-O3`) | Pillow 13.0.0 | C++20 (`-O3 native`) | Rust (`-O3 native`) | Go | Java 21 JIT |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Gaussian Blur 1080p | **33.28 ms** | 57.63 ms | 115.95 ms | 192.18 ms | 256.57 ms | 307.28 ms |
| Bilinear Resize 1024 to 512 | **2.23 ms** | 12.59 ms | 7.36 ms | 7.85 ms | 10.37 ms | 16.20 ms |
| Sobel Edges 1024x1024 | **8.61 ms** | - | 11.56 ms | 11.56 ms | 16.98 ms | 15.88 ms |
| PNG Encode 512x512 | **13.73 ms** | 49.40 ms | - | - | 20.72 ms | 28.28 ms |
| PNG Decode 512x512 | **7.89 ms** | 6.20 ms | - | - | 4.10 ms | 7.80 ms |
| Alpha Composite 1024x1024 | **4.53 ms** | - | 2.96 ms | 2.96 ms | 7.80 ms | 7.05 ms |

</details>

## Documentation

| Resource | Link |
| --- | --- |
| Live Website | [image.uplang.dev](https://image.uplang.dev) |
| Examples Gallery | [examples/](./examples/README.md) |
| User Guide | [docs/GUIDE.md](./docs/GUIDE.md) |
| API Reference (100% Coverage) | [docs/REFERENCE.md](./docs/REFERENCE.md) |
| Interactive Benchmarks | [image.uplang.dev/benchmarks](https://image.uplang.dev/benchmarks) |

## License

Apache-2.0. See [LICENSE](./LICENSE).
