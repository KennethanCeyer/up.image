# up.image User Guide

This guide walks through the pixel buffer architecture, geometric resampling, color spaces, signed-distance-field vector drawing, spatial filters, and zero-dependency raster/vector codecs in `up.image`.

## Installation

Add `up.image` to your project with [upkg](https://upkg.uplang.dev):

```bash
up pkg add up.image
```

Or declare it in `upkg.toml`:

```toml
[dependencies]
"up.image" = "0.1.0"
```

Compile image processing pipelines with `-O3` (`up run -O3` or `up build -O3`) so LLVM 18 optimizes packed RGBA32 channel math and separable filter passes.

## Pipeline Architecture

![up.image processing pipeline](./assets/image_pipeline_dark.svg#gh-dark-mode-only)
![up.image processing pipeline](./assets/image_pipeline_light.svg#gh-light-mode-only)

| Module | Core Types & Functions | Responsibility |
| --- | --- | --- |
| `color.up` | `Color`, `rgb`, `rgba`, `hexColor`, `fromHsl`, `fromHsv`, `blendPixel` | Clamped 8-bit RGBA channels, color-space conversion, and 8 Porter-Duff / Photoshop blend modes |
| `image.up` | `Image`, `imgNew`, `crop`, `pad`, `rotate`, `resizeBilinear`, `resizeLanczos` | Contiguous packed RGBA32 storage, geometric transforms, histogram/Otsu thresholding, compositing |
| `canvas.up` | `Canvas`, `fillCircle`, `fillRoundedRect`, `drawCubicBezier`, `drawText` | Clipped 2D drawing surface with analytic SDF anti-aliasing and 5x7 bitmap typography |
| `filter.up` | `gaussianBlur`, `unsharpMask`, `sobelEdges`, `cannyEdges`, `convolve3x3`, `ditherFloydSteinberg` | Separable blurs, edge detectors, bilateral/median denoising, morphology, and error-diffusion dithering |
| `codec.up` | `savePng`/`loadPng`, `saveQoi`/`loadQoi`, `saveBmp`/`loadBmp`, `saveTga`/`loadTga`, `savePpm`, `SvgDoc` | Pure-`up` binary encoders and decoders with zero external C libraries |

## Pixel Buffers and Geometric Transforms

An `Image` stores `width * height` pixels in row-major order as packed 32-bit RGBA words (`(r << 24) | (g << 16) | (b << 8) | a`). Packing all four channels into a single machine word reduces pointer chasing and lets SWAR alpha compositing blend multiple channels per instruction.

All geometric transforms return new `Image` values without mutating the source buffer:

| Resampler | Kernel Footprint | Best Used For |
| --- | --- | --- |
| `resizeNearest` | `1x1` | Pixel art, tile sprites, maximum throughput |
| `resizeBilinear` | `2x2` | Interactive previews, real-time thumbnails (117 MP/s) |
| `resizeBicubic` | `4x4` | Smooth photographic upscaling and downscaling |
| `resizeLanczos` | `6x6` (3-lobe sinc) | Sharp print-quality downscaling with minimal aliasing |

```up
import up.image

func main() {
    src = genPlasma(512, 512, 4.0)
    thumb = src.resizeBilinear(256, 256)
    rotated = thumb.rotate(15.0, rgb(12, 14, 18))
    bw = rotated.threshold(rotated.otsuThreshold())
    _ = savePng("processed.png", bw)
}
```

## Color Spaces and Blending

`Color` clamps every RGBA channel to `[0, 255]` on construction and converts cleanly between sRGB, hex strings (`#rrggbb` / `#rrggbbaa`), HSL, HSV, and linear RGB. Use `Color.luminance()` for Rec. 709 perceived brightness calculations.

```up
import up.image

func main() {
    base = hexColor("#18181b")
    accent = fromHsl(210.0, 0.75, 0.52, 180)
    mixed = blendPixel(base, accent, BlendMode.Overlay)
    print(mixed.toHex(), mixed.luminance())
}
```

`Image.composite`, `Image.compositeWithOpacity`, and `Image.blendAt` support all 8 `BlendMode` variants: `Normal`, `Multiply`, `Screen`, `Overlay`, `Darken`, `Lighten`, `Difference`, and `Add`.

## 2D Vector Canvas and Typography

`Canvas` wraps an `Image` with a mutable scissor rectangle (`setClip` / `resetClip`) and renders circles, rounded rectangles, thick lines, polygons, and quadratic/cubic Bezier curves using analytic signed-distance-field (SDF) coverage so curved silhouettes stay smooth without supersampling memory overhead.

```up
import up.image

func main() {
    cv = Canvas(640, 360, rgb(14, 16, 20))
    cv.setClip(16, 16, 608, 328)
    cv.fillRoundedRect(32.0, 32.0, 576.0, 296.0, 16.0, rgb(24, 26, 32))
    cv.drawQuadBezier(64.0, 260.0, 320.0, 90.0, 576.0, 260.0, rgb(240, 240, 240), 3.0)
    cv.drawText("RENDER COMPLETE", 64, 64, 2, rgb(255, 255, 255))
    cv.resetClip()
    _ = savePng("canvas.png", cv.img)
}
```

Call `measureTextWidth(text, scale)` before `drawText` to center or right-align labels rendered with the built-in 5x7 bitmap font.

## Image Processing Filters and Kernels

Separable filters such as `gaussianBlur` factor a 2D `k x k` convolution into two 1D passes (horizontal then vertical), reducing cost from `O(k^2)` to `O(2k)` per pixel. `cannyEdges` runs the full four-stage pipeline: Gaussian smoothing, Sobel gradient magnitude and orientation, non-maximum suppression, and hysteresis thresholding `(lowThresh, highThresh)`.

```up
import up.image

func main() {
    img = genMandelbrot(512, 384, 64)
    soft = gaussianBlur(img, 2.0)
    crisp = unsharpMask(img, 1.5, 1.2)
    edges = cannyEdges(img, 30.0, 90.0)
    dithered = ditherFloydSteinberg(img, 4)
    _ = savePng("edges.png", edges)
    _ = savePng("dithered.png", dithered)
}
```

For custom spatial filters (sharpen, emboss, edge enhance), pass a 9-element row-major weight list to `convolve3x3(img, kernel, divisor, bias)`.

## Codecs and Format Trade-Offs

`up.image` implements 6 binary raster codecs plus scalable SVG export in pure `up`:

| Format | Functions | Compression | Typical Use Case |
| --- | --- | --- | --- |
| **PNG** | `pngEncode`/`Decode`, `savePng`/`loadPng` | Lossless RFC 2083 (Sub filter + built-in zlib) | Web delivery, screenshots, universal lossless interchange |
| **QOI** | `qoiEncode`/`Decode`, `saveQoi`/`loadQoi` | Lossless `O(1)` 64-entry pixel hash + RLE | Ultra-fast asset pipelines (~59 MP/s encode, smaller than BMP) |
| **BMP** | `bmpEncode`/`Decode`, `saveBmp`/`loadBmp` | Uncompressed 32-bit BGRA (reads 24/32-bit) | Zero-compression frame dumps, legacy Windows interop |
| **TGA** | `tgaEncode`/`Decode`, `saveTga`/`loadTga` | Uncompressed 32-bit BGRA (top-left origin) | Game texture pipelines and render-target inspection |
| **PPM / PGM** | `ppmEncode`, `pgmEncode`, `savePpm`/`Pgm` | Raw Netpbm P6 RGB / P5 grayscale | Minimal headless golden-image tests |
| **SVG** | `SvgDoc` | Structured XML vector primitives | Resolution-independent diagrams, charts, and icons |

See [docs/REFERENCE.md](./REFERENCE.md) for the complete API reference across all 7 modules.
