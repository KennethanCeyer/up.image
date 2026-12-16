# up.image User Guide

This guide walks through the core APIs of `up.image` for developers building image pipelines, procedural textures, and 2D graphics in `up`.

## Installation

Add `up.image` to your project with [upkg](https://upkg.uplang.dev):

```bash
up pkg add up.image
```

Or add it to `upkg.toml`:

```toml
[dependencies]
up.image = "0.1.0"
```

## Pixel Buffers and Geometric Transforms

An `Image` stores pixels in a contiguous packed RGBA8 buffer. Allocate a new buffer with `imgNew`, read or write pixels with bounds-safe accessors, and chain immutable transforms such as `crop`, `pad`, `flipH`, `rotate90`, `rotate`, `resizeBilinear`, `resizeBicubic`, and `resizeLanczos`.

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

Use `resizeNearest` for pixel art or maximum speed, `resizeBilinear` for fast previews, and `resizeBicubic` or `resizeLanczos` for sharp photographic downscaling.

## Color Spaces and Blending

`Color` clamps every RGBA channel to `[0, 255]` on construction and converts cleanly between RGB, hex strings (`#rrggbb` or `#rrggbbaa`), HSL, HSV, and Linear RGB.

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

`Canvas` wraps an `Image` with an active clip rectangle and signed-distance-field anti-aliasing for crisp sub-pixel edges on circles, rounded rectangles, lines, polygons, and Bezier curves.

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

The `filter` module provides separable blurs, 3x3 spatial convolution, Sobel, Laplacian, and Canny edge detectors, median and bilateral denoising, morphological operations, and Floyd-Steinberg error diffusion dithering.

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

For custom kernels, pass a 9 element row-major weight list to `convolve3x3(img, kernel, divisor, bias)`.

## Codecs and Batch Pipelines

`up.image` includes pure `up` encoders and decoders for 6 raster formats alongside `SvgDoc` for scalable vector export and `createFilmstrip` for multi-frame strips.

- **PNG** (`pngEncode`, `pngDecode`, `savePng`, `loadPng`): RFC 2083 lossless compression using Sub scanline filtering and zlib.
- **QOI** (`qoiEncode`, `qoiDecode`, `saveQoi`, `loadQoi`): Fast lossless encoding with a 64 entry pixel hash table, run-length encoding, and luma diffs.
- **BMP** (`bmpEncode`, `bmpDecode`, `saveBmp`, `loadBmp`): Uncompressed 32 bit BGRA (decodes both 24 bit and 32 bit inputs).
- **TGA** (`tgaEncode`, `tgaDecode`, `saveTga`, `loadTga`): Uncompressed 32 bit BGRA with top-left origin support.
- **PPM and PGM** (`ppmEncode`, `pgmEncode`, `savePpm`, `savePgm`): Binary Netpbm P6 RGB and P5 grayscale formats.
- **SVG** (`SvgDoc`): Lightweight XML vector emitter for rectangles, circles, lines, and monospace text.

See [docs/REFERENCE.md](./REFERENCE.md) for the complete API reference across all 7 modules.
