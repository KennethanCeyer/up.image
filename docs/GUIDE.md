# up.image User Guide

This guide shows how to load, transform, draw on, filter, and save images with `up.image`, without external C libraries. It covers pixel buffers, resizing and warps, color grading and blending, 2D vector graphics, typography, filters, parallel processing, and native codecs.

## Installation

Requires **`up v0.5.16`** or newer from [uplang.dev](https://uplang.dev). Add `up.image` to your project with [upkg](https://upkg.uplang.dev):

```bash
up pkg add up.image
```

Or declare it in `upkg.toml`:

```toml
[dependencies]
"up.image" = "0.1.0"

[toolchain]
up = "0.5.16"
```

Compile image processing pipelines with `-O3` (`up run -O3` or `up build -O3`) so LLVM 18 optimizes packed RGBA32 channel math and separable filter passes while preserving strict IEEE-754 floating-point parity with `-O0`.

## Pipeline Architecture

![up.image processing pipeline](./assets/image_pipeline_dark.svg#gh-dark-mode-only)
![up.image processing pipeline](./assets/image_pipeline_light.svg#gh-light-mode-only)

| Module | Core Types & Functions | Responsibility |
| --- | --- | --- |
| `color.up` | `Color`, `ColorSpace`, `BlendMode`, `fromHsl`, `fromLab`, `fromCmyk`, `blendPixel` | 10 color spaces, premultiplied alpha, and 23 Photoshop & Porter-Duff blend modes |
| `image.up` | `Image`, `imgNew`, `crop`, `pad`, `rotate`, `resizeBilinear`, `resizeLanczos` | Contiguous packed RGBA32 storage, resampling, histograms, and compositing |
| `geometry.up` | `FitMode`, `Camera3D`, `fit`, `rotateExpand`, `freeTransform`, `meshWarp`, `remapUv`, `projectCamera`, `adjustCurves`, `replaceColor` | Sharp-style sizing, EXIF auto-orient, homography/mesh warps, UV mapping, 3D camera projection, opacity, color replacement, spline tone curves, levels, and FloatTensor interop |
| `canvas.up` | `Canvas`, `Path2D`, `fillStar`, `drawCubicBezier`, `drawSpline`, `rasterizeSvg` | Clipped 2D vector surface with analytic SDF anti-aliasing, transform stack, clipping, and SVG rasterizer |
| `text.up` | `TextStyle`, `GlyphMetrics`, `drawStyledText`, `drawMaskedText`, `glyphBitmap`, `glyphOutlinePoints` | Rich typography with strokes, underline, strikethrough, linear gradient fill, text masking, kerning, and glyph outline contours |
| `filter.up` | `gaussianBlur`, `pixelate`, `motionBlur`, `radialBlur`, `cannyEdges`, `clahe`, `morphOpen`, `connectedComponents` | Separable blurs, mosaic pixelation, motion/radial blur, edge detectors, morphology, CLAHE, and dithering |
| `parallel.up` | `detectAccelerator`, `gaussianBlurParallel`, `boxBlurParallel`, `resizeBilinearParallel`, `compositeParallel`, `asyncSaveImagesPpm` | Multi-core `upflow` SWAR raw-pointer workers, OpenCL/Vulkan probe, and non-blocking `asyncio` batch pipelines |
| `codec_png.up` / `codec_formats.up` | `savePng`/`loadPng`, `saveQoi`/`loadQoi`, `saveBmp`/`loadBmp`, `saveTga`/`loadTga`, `savePpm`/`Pgm`, `SvgDoc` | Pure `up` binary encoders and decoders with no external C libraries |

## Pixel Buffers and Geometric Transforms

An `Image` holds your pixels in a flat `width * height` grid. Internally, each pixel packs all 4 RGBA channels into a single 32 bit word (`(r << 24) | (g << 16) | (b << 8) | a`) so reads stay cache-friendly and blending can process multiple channels per instruction.

All geometric transforms return new `Image` values without mutating the source buffer:

| Resampler | Kernel Footprint | Best Used For |
| --- | --- | --- |
| `resizeNearest` | `1x1` | Pixel art, tile sprites, maximum throughput |
| `resizeBilinear` | `2x2` | Interactive previews, real-time thumbnails (117 MP/s) |
| `resizeBicubic` | `4x4` | Smooth photographic upscaling and downscaling |
| `resizeLanczos` | `6x6` (3 lobe sinc) | Sharp print-quality downscaling with minimal aliasing |

```up
import { genPlasma, rgb, savePng } from up.image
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
import { BlendMode, blendPixel, fromHsl, hexColor } from up.image
func main() {
    base = hexColor("#18181b")
    accent = fromHsl(210.0, 0.75, 0.52, 180)
    mixed = blendPixel(base, accent, BlendMode.Overlay)
    print(mixed.toHex(), mixed.luminance())
}
```

`Image.composite`, `Image.compositeWithOpacity`, and `Image.blendAt` support all 23 `BlendMode` variants, including `Normal`, `Multiply`, `Screen`, `Overlay`, `Darken`, `Lighten`, `Difference`, `Add`, `ColorDodge`, `ColorBurn`, `HardLight`, `SoftLight`, `Exclusion`, and 10 Porter-Duff operators.

## 2D Vector Canvas and Typography

`Canvas` wraps an `Image` with a mutable scissor rectangle (`setClip` / `resetClip`) and renders circles, rounded rectangles, thick lines, polygons, and quadratic/cubic Bezier curves using analytic signed-distance-field (SDF) coverage so curved silhouettes stay smooth without supersampling memory overhead.

```up
import { Canvas, rgb, savePng } from up.image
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

Separable filters such as `gaussianBlur` split a 2D `k x k` pass into 2 sequential 1D passes (horizontal then vertical), cutting per-pixel work from `O(k^2)` to `O(2k)`. `cannyEdges` runs a 4 stage pipeline: Gaussian smoothing, Sobel gradients, non-maximum suppression, and hysteresis thresholding `(lowThresh, highThresh)`.

```up
import { cannyEdges, ditherFloydSteinberg, gaussianBlur, genMandelbrot, savePng, unsharpMask } from up.image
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

For custom spatial filters (sharpen, emboss, edge enhance), pass a 9 element row-major weight list to `convolve3x3(img, kernel, divisor, bias)`.

## Codecs and Format Trade-Offs

`up.image` implements 6 binary raster codecs plus scalable SVG export in pure `up`:

| Format | Functions | Compression | Typical Use Case |
| --- | --- | --- | --- |
| **PNG** | `pngEncode`/`Decode`, `savePng`/`loadPng` | Lossless RFC 2083 (Sub filter + built-in zlib) | Web delivery, screenshots, universal lossless interchange |
| **QOI** | `qoiEncode`/`Decode`, `saveQoi`/`loadQoi` | Lossless `O(1)` 64 entry pixel hash + RLE | Fast asset pipelines (~59 MP/s encode, smaller than BMP) |
| **BMP** | `bmpEncode`/`Decode`, `saveBmp`/`loadBmp` | Uncompressed 32 bit BGRA (reads 24 and 32 bit) | Uncompressed frame dumps, legacy Windows interop |
| **TGA** | `tgaEncode`/`Decode`, `saveTga`/`loadTga` | Uncompressed 32 bit BGRA (top-left origin) | Game texture pipelines and render-target inspection |
| **PPM / PGM** | `ppmEncode`, `pgmEncode`, `savePpm`/`Pgm` | Raw Netpbm P6 RGB / P5 grayscale | Minimal headless golden-image tests |
| **SVG** | `SvgDoc` | Structured XML vector primitives | Resolution-independent diagrams, charts, and icons |

## Typography, Strokes, Gradients, Masking, and Glyphs

`text.up` adds rich typographic styling on top of `Canvas`: anti-aliased strokes, underline, strikethrough, drop shadows, linear gradient text fills, texture-masked stencil text, pair kerning, word wrapping, and glyph contour extraction:

```up
import { Canvas, glyphOutlinePoints, rgb, textStyle } from up.image
func main() {
    cv = Canvas(240, 80, rgb(12, 14, 18))
    st = textStyle(3, rgb(255, 255, 255))
        .withGradient(rgb(56, 189, 248), rgb(244, 114, 182), true)
        .withStroke(1.5, rgb(15, 23, 42))
        .withUnderline(true, 2, 3)
    _ = cv.drawStyledText("UP.IMAGE", 16, 18, st)
    pts = glyphOutlinePoints(65, 2.0)
    print("glyph_outline_points:", len(pts))
}
```

## Free-Form Warps, UV Remapping, and 3D Camera Projection

Use `freeTransform`, `quadWarp`, `meshWarp`, `remapUv`, and `Camera3D` (`projectCamera`) for Photoshop/ImageMagick-grade geometric distortion and 3D card projection:

```up
import { camera3d, genCheckerboard, rgb } from up.image
func main() {
    card = genCheckerboard(64, 48, 8, rgb(255, 255, 255), rgb(40, 120, 220))
    quad = card.freeTransform([4.0, 2.0, 58.0, 6.0, 62.0, 46.0, 2.0, 42.0])
    cam = camera3d(45.0, 24.0, -12.0, 4.0, 2.2)
    proj = card.projectCamera(cam)
    print("quad:", quad.width, "proj:", proj.width)
}
```

## Multi-Core Parallel SWAR Engine & Asyncio Pipelines

Use `parallel.up` to run heavy blurs, resizes, composites, and batch image saves across multiple CPU cores. Internally, row strips execute in parallel `upflow` workers over scope-owned `CMem` buffers (verified with 0 leaked bytes), alongside non-blocking `asyncio` batch I/O:

```up
import { detectAccelerator, genPlasma } from up.image
func main() {
    info = detectAccelerator()
    src = genPlasma(128, 96, 3.0)
    blurred = src.gaussianBlurParallel(2.0, 4)
    mosaic = src.pixelateParallel(8, 4)
    print("swar_bits:", info.swarWidthBits, "blurred:", blurred.width, "mosaic:", mosaic.width)
}
```

## Lazy Fused Single-Pass Pipelines

Call `.lazy()` to record crop, flip, rotate, scale, affine, color-space, exposure, contrast, gamma, vignette, and tiled convolution stages and execute them in 1 single pass with 0 intermediate full-frame `Image` allocations:

```up
import pipe
import { genPlasma } from up.image
func main() {
    src = genPlasma(128, 96, 3.0)
    pipe = src.lazy()
        .crop(8, 8, 112, 80)
        .flipH()
        .toLinearRgb()
        .adjustExposure(0.25)
        .adjustContrast(1.12)
        .adjustGamma(1.1)
        .toSrgb()
        .parallel(4)
    out = pipe.eval()
    print("fused:", out.width, "x", out.height, "saved_allocs:", pipe.allocationsSaved())
}
```

## Multi-Core Parallel Heavy Kernels & `ImageBatch`

Parallelize bicubic, Lanczos3, bilateral, arbitrary 2D convolution, Canny, affine, and perspective kernels across CPU cores via `upflow`, and process image lists or directories with `ImageBatch` and reactive `.stream()` progress events:

```up
import { batchFromImages, genPlasma } from up.image
func main() {
    src = genPlasma(64, 64, 3.0)
    resized = src.resizeLanczosParallel(48, 48, 4)
    edges = src.cannyParallel(25.0, 75.0, 4)
    batch = batchFromImages([src, resized]).parallel(2).map { it.thumbnail(32, 32) }
    events = batch.stream().collect()
    results = batch.collect()
    print("edges:", edges.width, "batch:", len(results), "events:", len(events))
}
```

## Reactive `watch` Signals and `.stream()` Filter Graphs

Bind reactive `watchFloat` and `watchImage` signals to `img.reactive()` so parameter updates automatically recompute the fused lazy preview and broadcast frames to subscribers or animated GIF recorders:

```up
import { genPlasma, watchFloat } from up.image
func main() {
    exposure = watchFloat(0.0)
    contrast = watchFloat(1.0)
    graph = genPlasma(48, 32, 2.5).reactive(2).bindExposure(exposure).bindContrast(contrast)
    anim = graph.stream().recordFrames(10)
    exposure.set(0.35)
    contrast.set(1.15)
    gifBytes = anim.encodeGif()
    print("recomputes:", graph.recomputeCount(), "frames:", anim.frameCount(), "gif_bytes:", gifBytes.len())
}
```

## Unified Auto-Detecting 11 Codec I/O, Animated GIF, and EXIF

Use `openImage(path)`, `decodeImage(bytes)`, and fluent `img.save(path, quality = 85)` across PNG, JPEG (Baseline DCT + EXIF APP1), WebP (VP8L lossless), GIF89a (single and animated `ImageFrames`), ICO, QOI, BMP, TGA, PPM, PGM, and SVG:

```up
import { decodeImage, detectImageFormat, formatName, imgNew, parseExifFromBytes, rgba } from up.image
func main() {
    src = imgNew(24, 16, rgba(56, 189, 248, 220)).withExifOrientation(6)
    jpg = src.encodeJpeg(90)
    meta = parseExifFromBytes(jpg)
    upright = decodeImage(jpg).exifAutoOrient()
    webp = upright.encodeWebp(100)
    print("exif:", meta.orientation, "upright:", upright.width, "x", upright.height, "webp_fmt:", formatName(detectImageFormat(webp)))
}
```

See [docs/image_parity.md](./image_parity.md) for the full 1:1 Pillow/OpenCV/Sharp/Skia parity matrix and [docs/REFERENCE.md](./REFERENCE.md) for all 18 modules.
