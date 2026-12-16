# up.image User Guide

This guide walks through the core APIs of `up.image` for developers building image pipelines, procedural textures, and 2D graphics in `up`. Every example compiles directly against the package with zero external native dependencies.

## Pixel Buffers and Geometric Transforms

An `Image` stores pixels in a contiguous RGBA8 `Bytes` buffer of length `width * height * 4`. Allocate a new buffer with `imgNew`, read or write pixels with bounds-safe accessors, and chain immutable transforms such as `crop`, `flipH`, `rotate90`, and `resizeBilinear`.

```up
import mod

func main() {
    src = genPlasma(512, 512, 4.0)
    thumb = src.resizeBilinear(256, 256)
    rotated = thumb.rotateAngle(15.0, rgb(12, 14, 18))
    bw = rotated.threshold(rotated.otsuThreshold())
    _ = savePng("processed.png", bw)
}
```

Use `resizeNearest` when pixel art crispness or raw speed matters, and `resizeBilinear` when downsampling photographs or gradients.

## Color Spaces and Blending

`Color` clamps every RGBA channel to `[0, 255]` on construction and converts cleanly between RGB, hex strings (`#rrggbb` or `#rrggbbaa`), HSL, and HSV.

```up
import mod

func main() {
    base = hexColor("#18181b")
    accent = fromHsl(210.0, 0.75, 0.52, 180)
    mixed = blendPixel(base, accent, BlendMode.Overlay)
    print(mixed.toHex(), mixed.luminance())
}
```

`Image.composite` and `Image.blendAt` support all 8 `BlendMode` variants: `Normal`, `Multiply`, `Screen`, `Overlay`, `Darken`, `Lighten`, `Difference`, and `Add`.

## 2D Vector Canvas and Typography

`Canvas` wraps an `Image` with an active clip rectangle and signed-distance-field anti-aliasing for crisp sub-pixel edges on circles, rounded rectangles, lines, and Bezier curves.

```up
import mod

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

The `filter` module provides separable blurs, 3x3 spatial convolution, edge detectors, bilateral denoising, morphological operations, and Floyd-Steinberg error diffusion dithering.

```up
import mod

func main() {
    img = genMandelbrot(512, 384, 64)
    soft = gaussianBlur(img, 2.0)
    crisp = unsharpMask(img, 1.5, 1.2)
    edges = sobelEdges(soft)
    dithered = ditherFloydSteinberg(img, 4)
    _ = savePng("edges.png", edges)
    _ = savePng("dithered.png", dithered)
}
```

For custom kernels, pass a 9 element row-major weight list to `convolve3x3(img, kernel, divisor, bias)`.

## Codecs and Batch Pipelines

`up.image` includes pure `up` encoders and decoders for 5 raster formats alongside `SvgDoc` for scalable vector export.

- **PNG** (`pngEncode`, `pngDecode`, `savePng`, `loadPng`): RFC 2083 lossless compression using Sub scanline filtering and `compress.zlibCompressBytes`.
- **QOI** (`qoiEncode`, `qoiDecode`, `saveQoi`, `loadQoi`): Fast lossless encoding with a 64 entry pixel hash table and run-length encoding.
- **BMP** (`bmpEncode`, `bmpDecode`, `saveBmp`, `loadBmp`): Uncompressed 32 bit BGRA (decodes both 24 bit and 32 bit inputs).
- **TGA** (`tgaEncode`, `tgaDecode`, `saveTga`, `loadTga`): Uncompressed 32 bit BGRA with top-left origin support.
- **PPM** (`ppmEncode`, `ppmDecode`, `savePpm`, `loadPpm`): Binary Netpbm P6 RGB format for simple interop with Unix pipelines.
- **SVG** (`SvgDoc`): Lightweight XML vector emitter for rectangles, circles, lines, and monospace text.

See [docs/REFERENCE.md](./REFERENCE.md) for the complete generated signature and parameter reference for all 116 public symbols.
