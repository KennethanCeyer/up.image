# up.image API Reference

Complete API reference for `up.image` across 39 modules (1038 public symbols).

## Modules

- [Module Entry (`src/mod.up`)](#mod): 1 symbols
- [Color & Blending (`src/color.up`)](#color): 51 symbols
- [Perceptual Color Spaces & HDR Tone Mapping (`src/color_spaces.up`)](#color-spaces): 12 symbols
- [Image Buffer (`src/image.up`)](#image): 36 symbols
- [SIMD Compositing & Tone Kernels (`src/image/blend.up`)](#image-blend): 18 symbols
- [16-bit & 32-bit Linear HDR Pixel Formats (`src/image/pixel_format.up`)](#image-pixel-format): 29 symbols
- [Linear-Light Resampling, Fit Modes & Smart Crop (`src/geometry/resize.up`)](#geometry-resize): 27 symbols
- [Geometric Warps, Homography, UV & Camera3D (`src/geometry/transform.up`)](#geometry-transform): 19 symbols
- [Channels, Alpha Masking, Color Curves & FloatTensor (`src/geometry/crop_pad.up`)](#geometry-crop-pad): 36 symbols
- [2D Vector Canvas (`src/canvas.up`)](#canvas): 42 symbols
- [Canvas Shapes, Splines, Gradients & Path2D (`src/canvas/paths.up`)](#canvas-paths): 19 symbols
- [SVG Rasterizer & Anti-Aliased Watermarks (`src/canvas/svg.up`)](#canvas-svg): 11 symbols
- [Gradients & Mesh Gradients (`src/gradient.up`)](#gradient): 28 symbols
- [Typography & Glyph Processing (`src/text.up`)](#text): 25 symbols
- [Blurs, Convolution & Sharpening (`src/filter/blur_sharpen.up`)](#filter-blur-sharpen): 22 symbols
- [Edge Detection, Morphology & Computer Vision (`src/filter/edge_morph.up`)](#filter-edge-morph): 44 symbols
- [Dithering, Stylization & Procedural Generators (`src/filter/dither_art.up`)](#filter-dither-art): 13 symbols
- [Color Grading, Selective Color & Channel Operations (`src/color_adjust.up`)](#color-adjust): 33 symbols
- [Color Indexing, Quantization & Dithering (`src/palette.up`)](#palette): 23 symbols
- [Noise Filters, Film Grain & Procedural Noise (`src/noise.up`)](#noise): 23 symbols
- [2D FFT Frequency Domain & Spatial Frequency Separation (`src/frequency.up`)](#frequency): 23 symbols
- [Animation Timelines, Transitions, APNG & Adaptive GIF (`src/animation.up`)](#animation): 37 symbols
- [Metrics, Statistics, Perceptual Hashing & Creative Utilities (`src/essentials.up`)](#essentials): 16 symbols
- [Lazy Fused Pipelines (`src/pipeline.up`)](#pipeline): 51 symbols
- [Parallel Engine & Asyncio Pipelines (`src/parallel.up`)](#parallel): 40 symbols
- [Parallel Heavy Kernels (`src/parallel_kernels.up`)](#parallel-kernels): 23 symbols
- [Parallel Batch Processor & FlowPool (`src/batch.up`)](#batch): 27 symbols
- [Reactive Watch & Stream Filter Graphs (`src/reactive.up`)](#reactive): 64 symbols
- [Pure-up Zlib/DEFLATE Engine (`src/zlib_fast.up`)](#zlib-fast): 10 symbols
- [PNG Codec (`src/codec_png.up`)](#codec-png): 27 symbols
- [Extended PNG (1/2/4/16-bit & Adam7) (`src/codec_png_ext.up`)](#codec-png-ext): 18 symbols
- [BMP, PPM, PGM, TGA, QOI & SVG Codecs (`src/codec_formats.up`)](#codec-formats): 29 symbols
- [JPEG Core Codec & EXIF (`src/codec_jpeg.up`)](#codec-jpeg): 26 symbols
- [Extended JPEG (Progressive SOF2, 4:2:0 & ICC/XMP) (`src/codec_jpeg_ext.up`)](#codec-jpeg-ext): 20 symbols
- [GIF89a & Animated ImageFrames Codec (`src/codec_gif.up`)](#codec-gif): 24 symbols
- [WebP (VP8L/ALPH) & Windows ICO Codecs (`src/codec_webp_ico.up`)](#codec-webp-ico): 23 symbols
- [Extended & Animated WebP (VP8X/ANIM/ANMF) (`src/codec_webp_ext.up`)](#codec-webp-ext): 12 symbols
- [TIFF 6.0 Codec (Uncompressed, Deflate & PackBits) (`src/codec_tiff.up`)](#codec-tiff): 23 symbols
- [Unified Auto-Detecting Image I/O (`src/codec_io.up`)](#codec-io): 33 symbols

## Module Entry

Source: `src/mod.up`

Package entry point and version metadata for up.image.

### `upImageVersion`

```up
func upImageVersion() -> str
```

Return the semantic version string of the up.image package.

**Returns**: Package version string such as "0.1.0".

```up
import { upImageVersion } from up.image
func main() {
    print(upImageVersion())
}
```

## Color & Blending

Source: `src/color.up`

Convert between RGBA8, HSL, HSV, CIE Lab, YCbCr, CMYK, and Linear RGB, work with premultiplied alpha, and blend pixels across 23 Photoshop and Porter-Duff modes.

### `BlendMode`

```up
enum BlendMode
```

Compositing and Porter-Duff blend modes used by blendChannel, blendPixel, and Image.composite.

**Variants**: `Normal`, `Multiply`, `Screen`, `Overlay`, `Darken`, `Lighten`, `Difference`, `Add`, `ColorDodge`, `ColorBurn`, `HardLight`, `SoftLight`, `Exclusion`, `SourceOver`, `SourceIn`, `SourceOut`, `SourceAtop`, `DestOver`, `DestIn`, `DestOut`, `DestAtop`, `Xor`, `Clear`

### `ColorSpace`

```up
enum ColorSpace
```

Logical color space identifiers for color conversion and image pipelines.

**Variants**: `Rgba`, `Rgb`, `Gray`, `GrayA`, `Hsv`, `Hsl`, `Lab`, `YCbCr`, `Cmyk`, `LinearRgb`

### `clampByte`

```up
func clampByte(v: int) -> int
```

Clamp an integer channel value to the unsigned byte range [0, 255].

**Parameters**

- `v`: Input integer channel value.

**Returns**: Clamped integer between 0 and 255 inclusive.

### `clamp01`

```up
func clamp01(v: float) -> float
```

Clamp a floating point value to the normalized unit interval [0.0, 1.0].

**Parameters**

- `v`: Input floating point value.

**Returns**: Clamped value between 0.0 and 1.0 inclusive.

### `hexDigitVal`

```up
func hexDigitVal(b: int) -> int
```

Convert an ASCII hex digit byte ('0'-'9', 'A'-'F', 'a'-'f') to its integer value 0..15.

**Parameters**

- `b`: ASCII byte code of the hex digit.

**Returns**: Integer value in [0, 15], or 0 for non-hex bytes.

### `Color`

```up
class Color
```

Immutable RGBA8 color value with channel range [0, 255] and color space conversion helpers.

**Fields**: `r: int`, `g: int`, `b: int`, `a: int`

```up
import { Color } from up.image
func main() {
    c = Color(24, 144, 255, 255)
    print(c.toHex())
}
```

### `Color.init`

```up
Color.init(r: int, g: int, b: int, a: int)
```

Construct a Color by clamping each RGBA channel to [0, 255].

**Parameters**

- `r`: Red channel value.
- `g`: Green channel value.
- `b`: Blue channel value.
- `a`: Alpha channel value where 255 is fully opaque.

### `Color.withAlpha`

```up
Color.withAlpha(a: int) -> Color
```

Return a copy of this color with a replaced alpha channel.

**Parameters**

- `a`: New alpha channel value clamped to [0, 255].

**Returns**: Color sharing RGB channels with the specified alpha.

### `Color.luminance`

```up
Color.luminance() -> float
```

Compute perceptual Rec. 709 luminance in the range [0.0, 255.0].

**Returns**: Weighted luminance (0.2126*r + 0.7152*g + 0.0722*b).

### `Color.lerp`

```up
Color.lerp(other: Color, t: float) -> Color
```

Linearly interpolate between this color and another color across all 4 channels.

**Parameters**

- `other`: Target color at t = 1.0.
- `t`: Interpolation factor clamped to [0.0, 1.0].

**Returns**: Interpolated Color value.

### `Color.toHex`

```up
Color.toHex() -> str
```

Format this color as a lowercase hexadecimal string (#rrggbb or #rrggbbaa when alpha < 255).

**Returns**: Hex color string starting with '#'.

### `Color.toHsl`

```up
Color.toHsl() -> List<float>
```

Convert this RGB color to HSL [hueDegrees, saturation, lightness].

**Returns**: 3 element list [h, s, l] with h in [0, 360) and s, l in [0, 1].

### `Color.toHsv`

```up
Color.toHsv() -> List<float>
```

Convert this RGB color to HSV [hueDegrees, saturation, value].

**Returns**: 3 element list [h, s, v] with h in [0, 360) and s, v in [0, 1].

### `Color.toLinearRgb`

```up
Color.toLinearRgb() -> List<float>
```

Convert this sRGB color to linear-light RGB channels in [0.0, 1.0].

**Returns**: 3 element list [linR, linG, linB] in linear-light space.

### `srgbToLinear`

```up
func srgbToLinear(c: float) -> float
```

Convert a normalized sRGB channel value in [0.0, 1.0] to linear-light intensity using the IEC 61966-2-1 transfer function.

**Parameters**

- `c`: Normalized sRGB channel value.

**Returns**: Linear-light intensity in [0.0, 1.0].

### `linearToSrgb`

```up
func linearToSrgb(c: float) -> float
```

Convert a normalized linear-light channel value in [0.0, 1.0] to sRGB using the IEC 61966-2-1 transfer function.

**Parameters**

- `c`: Normalized linear-light intensity.

**Returns**: Gamma-encoded sRGB channel value in [0.0, 1.0].

### `fromLinearRgb`

```up
func fromLinearRgb(r: float, g: float, b: float, a: int = 255) -> Color
```

Construct an RGBA8 sRGB Color from linear-light RGB floats in [0.0, 1.0] and an alpha byte.

**Parameters**

- `r`: Linear red intensity in [0.0, 1.0].
- `g`: Linear green intensity in [0.0, 1.0].
- `b`: Linear blue intensity in [0.0, 1.0].
- `a`: Alpha channel byte in [0, 255].

**Returns**: Encoded sRGB Color.

```up
import { fromLinearRgb } from up.image
func main() {
    c = fromLinearRgb(0.5, 0.25, 0.1, 255)
    print(c.toHex())
}
```

### `rgba`

```up
func rgba(r: int, g: int, b: int, a: int) -> Color
```

Create an RGBA8 Color with explicit red, green, blue, and alpha channels.

**Parameters**

- `r`: Red channel value in [0, 255].
- `g`: Green channel value in [0, 255].
- `b`: Blue channel value in [0, 255].
- `a`: Alpha channel value in [0, 255].

**Returns**: New Color instance.

```up
import { rgba } from up.image
func main() {
    tint = rgba(255, 128, 0, 180)
    print(tint.toHex())
}
```

### `rgb`

```up
func rgb(r: int, g: int, b: int) -> Color
```

Create an opaque RGBA8 Color with alpha set to 255.

**Parameters**

- `r`: Red channel value in [0, 255].
- `g`: Green channel value in [0, 255].
- `b`: Blue channel value in [0, 255].

**Returns**: Opaque Color instance.

```up
import { rgb } from up.image
func main() {
    ink = rgb(16, 18, 22)
    print(ink.toHex())
}
```

### `hexColor`

```up
func hexColor(s: str) -> Color
```

Parse a hexadecimal color string (#RGB, #RRGGBB, or #RRGGBBAA, with or without leading '#').

**Parameters**

- `s`: Hex string to parse.

**Returns**: Parsed Color value. Throws Error on invalid length.

```up
import { hexColor } from up.image
func main() {
    accent = hexColor("#18181b")
    print(accent.r, accent.g, accent.b)
}
```

### `hueToRgb`

```up
func hueToRgb(p: float, q: float, tIn: float) -> float
```

Convert a single HSL hue component into an RGB channel value in [0.0, 1.0].

**Parameters**

- `p`: Lower chroma bound.
- `q`: Upper chroma bound.
- `tIn`: Normalized hue offset.

**Returns**: Channel intensity in [0.0, 1.0].

### `fmodPos`

```up
func fmodPos(x: float, m: float) -> float
```

Compute the non-negative floating point remainder of x modulo m.

**Parameters**

- `x`: Dividend value.
- `m`: Positive modulus.

**Returns**: Remainder in [0.0, m).

### `fromHsl`

```up
func fromHsl(hDeg: float, s: float, l: float, a: int = 255) -> Color
```

Construct an RGBA8 Color from HSL components and an alpha byte.

**Parameters**

- `hDeg`: Hue angle in degrees (wrapped modulo 360).
- `s`: Saturation in [0.0, 1.0].
- `l`: Lightness in [0.0, 1.0].
- `a`: Alpha channel in [0, 255].

**Returns**: Converted Color value.

```up
import { fromHsl } from up.image
func main() {
    c = fromHsl(210.0, 0.8, 0.5, 255)
    print(c.toHex())
}
```

### `fromHsv`

```up
func fromHsv(hDeg: float, s: float, v: float, a: int = 255) -> Color
```

Construct an RGBA8 Color from HSV components and an alpha byte.

**Parameters**

- `hDeg`: Hue angle in degrees (wrapped modulo 360).
- `s`: Saturation in [0.0, 1.0].
- `v`: Value (brightness) in [0.0, 1.0].
- `a`: Alpha channel in [0, 255].

**Returns**: Converted Color value.

```up
import { fromHsv } from up.image
func main() {
    c = fromHsv(120.0, 0.6, 0.9, 255)
    print(c.toHex())
}
```

### `labForwardF`

```up
func labForwardF(t: float) -> float
```

Forward CIELAB cube-root transfer helper (CIE 1976 D65).

**Parameters**

- `t`: Normalized XYZ ratio.

**Returns**: Transformed Lab scalar.

### `labInverseF`

```up
func labInverseF(t: float) -> float
```

Inverse CIELAB transfer helper (CIE 1976 D65).

**Parameters**

- `t`: Transformed Lab scalar.

**Returns**: Normalized XYZ ratio.

### `fromLab`

```up
func fromLab(l: float, a: float, b: float, alpha: int = 255) -> Color
```

Construct an RGBA8 sRGB Color from CIELAB (D65) [L*, a*, b*] components.

**Parameters**

- `l`: Lightness L* in [0.0, 100.0].
- `a`: Green-red opponent axis a*.
- `b`: Blue-yellow opponent axis b*.
- `alpha`: Alpha channel in [0, 255].

**Returns**: Converted sRGB Color.

```up
import { fromLab } from up.image
func main() {
    c = fromLab(53.24, 80.09, 67.20)
    print(c.toHex())
}
```

### `fromYCbCr`

```up
func fromYCbCr(y: float, cb: float, cr: float, alpha: int = 255) -> Color
```

Construct an RGBA8 sRGB Color from ITU-R BT.601 YCbCr channels (Y in [0, 255], Cb/Cr in [0, 255]).

**Parameters**

- `y`: Luminance channel in [0.0, 255.0].
- `cb`: Blue-difference chroma centered at 128.0.
- `cr`: Red-difference chroma centered at 128.0.
- `alpha`: Alpha channel in [0, 255].

**Returns**: Converted sRGB Color.

```up
import { fromYCbCr } from up.image
func main() {
    c = fromYCbCr(128.0, 128.0, 128.0)
    print(c.r, c.g, c.b)
}
```

### `fromCmyk`

```up
func fromCmyk(c: float, m: float, y: float, k: float, alpha: int = 255) -> Color
```

Construct an RGBA8 sRGB Color from normalized CMYK components in [0.0, 1.0].

**Parameters**

- `c`: Cyan component in [0.0, 1.0].
- `m`: Magenta component in [0.0, 1.0].
- `y`: Yellow component in [0.0, 1.0].
- `k`: Key (black) component in [0.0, 1.0].
- `alpha`: Alpha channel in [0, 255].

**Returns**: Converted sRGB Color.

```up
import { fromCmyk } from up.image
func main() {
    c = fromCmyk(0.0, 0.5, 1.0, 0.0)
    print(c.toHex())
}
```

### `blendChannel`

```up
func blendChannel(d: float, s: float, mode: int) -> float
```

Evaluate a single normalized Photoshop color channel blend equation for a given BlendMode.

**Parameters**

- `d`: Destination channel value in [0.0, 1.0].
- `s`: Source channel value in [0.0, 1.0].
- `mode`: BlendMode enum value.

**Returns**: Blended channel value in [0.0, 1.0].

### `isPorterDuffMode`

```up
func isPorterDuffMode(mode: int) -> bool
```

Return true if a BlendMode value is a Porter-Duff alpha compositing operator.

**Parameters**

- `mode`: BlendMode enum value.

**Returns**: True when mode is Clear, Xor, SourceIn/Out/Atop, or DestOver/In/Out/Atop.

### `porterDuffBlend`

```up
func porterDuffBlend(dst: Color, src: Color, mode: int) -> Color
```

Composite 2 colors using an exact Porter-Duff alpha compositing operator.

**Parameters**

- `dst`: Destination (backdrop) Color.
- `src`: Source (foreground) Color.
- `mode`: Porter-Duff BlendMode (SourceOver, SourceIn, SourceOut, SourceAtop, DestOver, DestIn, DestOut, DestAtop, Xor, Clear).

**Returns**: Composited RGBA8 Color.

```up
import { BlendMode, porterDuffBlend, rgba } from up.image
func main() {
    c = porterDuffBlend(rgba(200, 50, 50, 200), rgba(50, 100, 240, 180), BlendMode.Xor)
    print(c.toHex())
}
```

### `blendPixel`

```up
func blendPixel(dst: Color, src: Color, mode: int) -> Color
```

Composite a source color over a destination color using Porter-Duff or Photoshop BlendMode.

**Parameters**

- `dst`: Destination (backdrop) Color.
- `src`: Source (foreground) Color.
- `mode`: BlendMode enum value.

**Returns**: Composited RGBA8 Color.

```up
import { BlendMode, blendPixel, rgb, rgba } from up.image
func main() {
    out = blendPixel(rgb(200, 200, 200), rgba(40, 80, 220, 128), BlendMode.Multiply)
    print(out.toHex())
}
```

### `blendPixelLinear`

```up
func blendPixelLinear(dst: Color, src: Color, mode: int = BlendMode.Normal) -> Color
```

Composite a source color over a destination color in gamma-correct linear-light RGB space.

**Parameters**

- `dst`: Destination (backdrop) sRGB Color.
- `src`: Source (foreground) sRGB Color.
- `mode`: BlendMode enum value.

**Returns**: Gamma-correct composited sRGB Color.

```up
import { BlendMode, blendPixelLinear, rgb, rgba } from up.image
func main() {
    out = blendPixelLinear(rgb(255, 0, 0), rgba(0, 255, 0, 128), BlendMode.Normal)
    print(out.toHex())
}
```

### `sourceOver`

```up
func sourceOver(dst: Color, src: Color) -> Color
```

Composite a foreground color over a backdrop color using standard Porter-Duff source-over alpha blending.

**Parameters**

- `dst`: Backdrop Color.
- `src`: Foreground Color.

**Returns**: Composited RGBA8 Color.

```up
import { rgb, rgba, sourceOver } from up.image
func main() {
    c = sourceOver(rgb(255, 255, 255), rgba(16, 18, 22, 128))
    print(c.toHex())
}
```

### `Color.toLab`

```up
func Color.toLab() -> List<float>
```

Convert this sRGB Color to CIELAB (D65) [L*, a*, b*] values.

**Returns**: 3 element list [L*, a*, b*] where L* is in [0, 100].

```up
import { rgb } from up.image
func main() {
    lab = rgb(255, 0, 0).toLab()
    print(int(lab[0]))
}
```

### `Color.deltaE`

```up
func Color.deltaE(other: Color) -> float
```

Compute the CIE76 perceptual color difference (Delta-E) between this Color and another Color in CIELAB space.

**Parameters**

- `other`: Comparison Color.

**Returns**: Non-negative Delta-E distance where < 1.0 is virtually indistinguishable.

```up
import { rgb } from up.image
func main() {
    d = rgb(255, 0, 0).deltaE(rgb(250, 10, 10))
    print(d > 0.0)
}
```

### `Color.toYCbCr`

```up
func Color.toYCbCr() -> List<float>
```

Convert this sRGB Color to ITU-R BT.601 YCbCr [Y, Cb, Cr] in [0.0, 255.0].

**Returns**: 3 element list [Y, Cb, Cr].

```up
import { rgb } from up.image
func main() {
    ycc = rgb(120, 180, 240).toYCbCr()
    print(int(ycc[0]))
}
```

### `Color.toCmyk`

```up
func Color.toCmyk() -> List<float>
```

Convert this sRGB Color to normalized CMYK [C, M, Y, K] in [0.0, 1.0].

**Returns**: 4 element list [C, M, Y, K].

```up
import { rgb } from up.image
func main() {
    cmyk = rgb(255, 128, 0).toCmyk()
    print(len(cmyk))
}
```

### `Color.premultiply`

```up
func Color.premultiply() -> Color
```

Return the premultiplied-alpha representation of this RGBA8 Color.

**Returns**: Premultiplied RGBA8 Color.

```up
import { rgba } from up.image
func main() {
    pm = rgba(200, 100, 50, 128).premultiply()
    print(pm.r)
}
```

### `Color.unpremultiply`

```up
func Color.unpremultiply() -> Color
```

Recover straight (unpremultiplied) RGB channels from a premultiplied RGBA8 Color.

**Returns**: Straight-alpha RGBA8 Color.

```up
import { rgba } from up.image
func main() {
    st = rgba(100, 50, 25, 128).unpremultiply()
    print(st.r)
}
```

### `Color.lighten`

```up
func Color.lighten(amount: float = 0.15) -> Color
```

Increase HSL lightness by amount (clamped to [0.0, 1.0]).

**Parameters**

- `amount`: Lightness delta in [0.0, 1.0] (default 0.15).

**Returns**: Lightened Color preserving alpha.

```up
import { rgb } from up.image
func main() {
    c = rgb(40, 80, 160).lighten(0.2)
    print(c.toHex())
}
```

### `Color.darken`

```up
func Color.darken(amount: float = 0.15) -> Color
```

Decrease HSL lightness by amount (clamped to [0.0, 1.0]).

**Parameters**

- `amount`: Lightness delta in [0.0, 1.0] (default 0.15).

**Returns**: Darkened Color preserving alpha.

```up
import { rgb } from up.image
func main() {
    c = rgb(120, 180, 240).darken(0.2)
    print(c.toHex())
}
```

### `Color.saturate`

```up
func Color.saturate(amount: float = 0.15) -> Color
```

Increase HSL saturation by amount (clamped to [0.0, 1.0]).

**Parameters**

- `amount`: Saturation delta in [0.0, 1.0] (default 0.15).

**Returns**: More saturated Color preserving alpha.

```up
import { rgb } from up.image
func main() {
    c = rgb(120, 140, 160).saturate(0.25)
    print(c.toHex())
}
```

### `Color.desaturate`

```up
func Color.desaturate(amount: float = 0.15) -> Color
```

Decrease HSL saturation by amount (clamped to [0.0, 1.0]).

**Parameters**

- `amount`: Saturation delta in [0.0, 1.0] (default 0.15).

**Returns**: Desaturated Color preserving alpha.

```up
import { rgb } from up.image
func main() {
    c = rgb(240, 60, 60).desaturate(0.3)
    print(c.toHex())
}
```

### `Color.rotateHue`

```up
func Color.rotateHue(degrees: float) -> Color
```

Rotate this color's hue angle by the given number of degrees.

**Parameters**

- `degrees`: Hue shift in degrees.

**Returns**: Hue-rotated Color preserving saturation, lightness, and alpha.

```up
import { rgb } from up.image
func main() {
    c = rgb(255, 60, 60).rotateHue(120.0)
    print(c.toHex())
}
```

### `Color.invertColor`

```up
func Color.invertColor() -> Color
```

Return the inverted RGB color (255 - r, 255 - g, 255 - b) preserving alpha.

**Returns**: Inverted Color.

```up
import { rgb } from up.image
func main() {
    print(rgb(10, 20, 30).invertColor().toHex())
}
```

### `Color.mixLinear`

```up
func Color.mixLinear(other: Color, t: float = 0.5) -> Color
```

Linearly interpolate between this color and another color in gamma-correct linear-light RGB space.

**Parameters**

- `other`: Target Color at t = 1.0.
- `t`: Blend factor in [0.0, 1.0] (default 0.5).

**Returns**: Gamma-correct interpolated Color.

```up
import { rgb } from up.image
func main() {
    mid = rgb(255, 0, 0).mixLinear(rgb(0, 255, 0), 0.5)
    print(mid.toHex())
}
```

### `Color.blend`

```up
func Color.blend(src: Color, mode: int = BlendMode.Normal) -> Color
```

Composite a foreground Color over this backdrop Color using any BlendMode (Porter-Duff or Photoshop).

**Parameters**

- `src`: Foreground Color.
- `mode`: BlendMode enum value (default BlendMode.Normal).

**Returns**: Composited Color.

```up
import { BlendMode, rgb, rgba } from up.image
func main() {
    c = rgb(200, 200, 200).blend(rgba(40, 120, 255, 180), mode = BlendMode.SoftLight)
    print(c.toHex())
}
```

### `Color.blendLinear`

```up
func Color.blendLinear(src: Color, mode: int = BlendMode.Normal) -> Color
```

Composite a foreground Color over this backdrop Color in gamma-correct linear-light RGB space.

**Parameters**

- `src`: Foreground Color.
- `mode`: BlendMode enum value (default BlendMode.Normal).

**Returns**: Linear-composited sRGB Color.

```up
import { rgb, rgba } from up.image
func main() {
    c = rgb(255, 80, 40).blendLinear(rgba(40, 160, 255, 128))
    print(c.toHex())
}
```

### `str.toColor`

```up
func str.toColor() -> Color
```

Parse this hexadecimal color string into a Color via a receiver extension.

**Returns**: Parsed Color instance.

```up
import { toColor } from up.image
func main() {
    c = "#38bdf8".toColor()
    print(c.r, c.g, c.b)
}
```

## Perceptual Color Spaces & HDR Tone Mapping

Source: `src/color_spaces.up`

Convert between sRGB, OKLab, and OKLCH (< 1e-4 round-trip precision), compute Sharma-Wu-Dalal CIEDE2000 perceptual color difference, and evaluate ACES Filmic and extended Reinhard HDR tone-mapping curves.

### `signedCbrt`

```up
func signedCbrt(x: float) -> float
```

Compute the real cube root of any signed floating point value.

**Parameters**

- `x`: Input floating point value.

**Returns**: Real cube root preserving sign.

### `srgbToOklabFloat`

```up
func srgbToOklabFloat(r: float, g: float, b: float) -> List<float>
```

Convert normalized sRGB floats [0, 1] to perceptual OKLab coordinates [L, a, b].

**Parameters**

- `r`: Normalized red channel in [0.0, 1.0].
- `g`: Normalized green channel in [0.0, 1.0].
- `b`: Normalized blue channel in [0.0, 1.0].

**Returns**: 3 element list [L, a, b] in OKLab space.

### `oklabToSrgbFloat`

```up
func oklabToSrgbFloat(l: float, a: float, b: float) -> List<float>
```

Convert perceptual OKLab coordinates (L, a, b) to normalized sRGB floats [r, g, b] in [0, 1].

**Parameters**

- `l`: OKLab lightness in [0.0, 1.0].
- `a`: OKLab green-red axis.
- `b`: OKLab blue-yellow axis.

**Returns**: 3 element list [r, g, b] in normalized sRGB [0.0, 1.0].

### `fromOklab`

```up
func fromOklab(l: float, a: float, b: float, alpha: int = 255) -> Color
```

Construct an RGBA8 Color from perceptual OKLab coordinates (L, a, b).

**Parameters**

- `l`: OKLab lightness in [0.0, 1.0].
- `a`: OKLab green-red axis.
- `b`: OKLab blue-yellow axis.
- `alpha`: Optional alpha byte in [0, 255] (default 255).

**Returns**: Converted RGBA8 Color.

```up
import { fromOklab } from up.image
func main() {
    c = fromOklab(0.7, 0.08, 0.05)
    print(c.toHex())
}
```

### `fromOklch`

```up
func fromOklch(l: float, c: float, hDeg: float, alpha: int = 255) -> Color
```

Construct an RGBA8 Color from cylindrical perceptual OKLCH coordinates (L, C, H degrees).

**Parameters**

- `l`: OKLCH lightness in [0.0, 1.0].
- `c`: OKLCH chroma >= 0.0.
- `hDeg`: OKLCH hue angle in degrees [0.0, 360.0).
- `alpha`: Optional alpha byte in [0, 255] (default 255).

**Returns**: Converted RGBA8 Color.

```up
import { fromOklch } from up.image
func main() {
    c = fromOklch(0.68, 0.14, 220.0)
    print(c.toHex())
}
```

### `Color.toOklab`

```up
func Color.toOklab() -> List<float>
```

Convert this RGBA8 Color to perceptual OKLab coordinates [L, a, b].

**Returns**: 3 element list [L, a, b].

### `Color.toOklch`

```up
func Color.toOklch() -> List<float>
```

Convert this RGBA8 Color to cylindrical perceptual OKLCH coordinates [L, C, H_deg].

**Returns**: 3 element list [L, C, H] where H is in [0.0, 360.0).

### `Color.mixOklab`

```up
func Color.mixOklab(other: Color, t: float = 0.5) -> Color
```

Interpolate between two RGBA8 Colors smoothly in perceptual OKLab space.

**Parameters**

- `other`: Target Color.
- `t`: Interpolation factor in [0.0, 1.0].

**Returns**: Perceptually blended Color.

### `deltaE2000Lab`

```up
func deltaE2000Lab(l1: float, a1: float, b1: float, l2: float, a2: float, b2: float) -> float
```

Compute the exact CIEDE2000 perceptual color difference (Sharma-Wu-Dalal 2005) between two CIE Lab triplets.

**Parameters**

- `l1`: First color L* in [0, 100].
- `a1`: First color a*.
- `b1`: First color b*.
- `l2`: Second color L* in [0, 100].
- `a2`: Second color a*.
- `b2`: Second color b*.

**Returns**: CIEDE2000 perceptual distance (values < 1.0 are imperceptible).

```up
import { deltaE2000Lab } from up.image
func main() {
    d = deltaE2000Lab(50.0, 2.6772, -79.7751, 50.0, 0.0, -82.7485)
    print(d)
}
```

### `Color.deltaE2000`

```up
func Color.deltaE2000(other: Color) -> float
```

Compute the perceptual CIEDE2000 color difference between this Color and another Color.

**Parameters**

- `other`: Comparison Color.

**Returns**: CIEDE2000 perceptual distance.

### `acesFilmicChannel`

```up
func acesFilmicChannel(x: float) -> float
```

Apply the ACES Filmic (Narkowicz 2015) HDR tone-mapping curve to a linear light channel value.

**Parameters**

- `x`: Linear light luminance/radiance >= 0.0.

**Returns**: Display-referred linear value in [0.0, 1.0].

### `reinhardChannel`

```up
func reinhardChannel(x: float, whitePoint: float = 1.0) -> float
```

Apply the extended Reinhard HDR tone-mapping curve to a linear light channel value.

**Parameters**

- `x`: Linear light luminance/radiance >= 0.0.
- `whitePoint`: Linear luminance mapped to 1.0 (<= 0 uses classic x / (1 + x)).

**Returns**: Display-referred linear value in [0.0, 1.0].

## Image Buffer

Source: `src/image.up`

Create, crop, pad, rotate, resize (Nearest, Bilinear, Bicubic, Lanczos3), inspect histograms, and compute Otsu thresholds on contiguous RGBA8 pixel buffers.

### `MAX_IMAGE_DIM`

```up
const MAX_IMAGE_DIM = 32768
```

Maximum permitted single-axis image dimension for allocation and codec decoding (prevents image bombs).

### `MAX_IMAGE_PIXELS`

```up
const MAX_IMAGE_PIXELS = 67108864
```

Maximum permitted total pixel count (64 megapixels = 256 MB RGBA8) for allocation and codec decoding.

### `validateImageDimensions`

```up
func validateImageDimensions(w: int, h: int, ctx: str)
```

Validate image dimensions against non-positive values and decompression/allocation bombs.

**Parameters**

- `w`: Requested width in pixels.
- `h`: Requested height in pixels.
- `ctx`: Caller context label included in thrown Error messages.

### `resizeBilinearListStrip`

```up
func resizeBilinearListStrip(sp: Ptr, dp: Ptr, x0p: Ptr, x1p: Ptr, wxp: Ptr, sw: int, sh: int, nw: int, nh: int, y0: int, y1: int) -> int
```

Worker kernel: zero-copy SWAR bilinear resize over output rows [y0, y1) directly reading/writing List<int> raw pointers.

**Parameters**

- `sp`: Source List<int> raw pointer.
- `dp`: Destination List<int> raw pointer.
- `x0p`: Precomputed x0 byte-offset table pointer (List<int>).
- `x1p`: Precomputed x1 byte-offset table pointer (List<int>).
- `wxp`: Precomputed 8-bit fixed-point horizontal weight pointer (List<int>).
- `sw`: Source width.
- `sh`: Source height.
- `nw`: Target width.
- `nh`: Target height.
- `y0`: Inclusive start output row.
- `y1`: Exclusive end output row.

**Returns**: Number of rows processed.

### `packRgba`

```up
func packRgba(r: int, g: int, b: int, a: int) -> int
```

Pack 4 RGBA8 channel integers into a single 32 bit little-endian pixel integer.

**Parameters**

- `r`: Red channel in [0, 255].
- `g`: Green channel in [0, 255].
- `b`: Blue channel in [0, 255].
- `a`: Alpha channel in [0, 255].

**Returns**: Packed RGBA32 integer (r | (g << 8) | (b << 16) | (a << 24)).

### `cubicWeight`

```up
func cubicWeight(t: float) -> float
```

Evaluate the Catmull-Rom cubic interpolation kernel weight for normalized distance t.

**Parameters**

- `t`: Distance from sample center in pixels.

**Returns**: Kernel weight in [-0.1, 1.0].

### `lanczosWeight`

```up
func lanczosWeight(x: float, a: float) -> float
```

Evaluate the windowed sinc Lanczos kernel weight of lobe radius a at distance x.

**Parameters**

- `x`: Distance from sample center in pixels.
- `a`: Lanczos window lobe count (typically 3.0).

**Returns**: Lanczos kernel weight.

### `Image`

```up
class Image
```

Contiguous RGBA8 raster pixel buffer backed by packed 32 bit pixels for cache-friendly SIMD-width loops.

**Fields**: `width: int`, `height: int`, `data: List<int>`, `pixels: Bytes`, `exifOrientation: int`

```up
import { imgNew, rgb } from up.image
func main() {
    img = imgNew(64, 48, rgb(255, 255, 255))
    print(img.width, img.height)
}
```

### `Image.init`

```up
Image.init(w: int, h: int, px: Bytes)
```

Wrap an existing RGBA8 byte buffer as an Image of the given dimensions.

**Parameters**

- `w`: Image width in pixels.
- `h`: Image height in pixels.
- `px`: Contiguous RGBA8 byte buffer of length w * h * 4 (or empty Bytes when initialized via imgFromData).

### `Image.toBytes`

```up
Image.toBytes() -> Bytes
```

Export the contiguous RGBA8 pixel buffer as a raw Bytes object of length width * height * 4.

**Returns**: Raw RGBA8 Bytes buffer.

### `Image.getPixel`

```up
Image.getPixel(x: int, y: int) -> Color
```

Read the RGBA8 color at pixel coordinate (x, y), returning transparent black when out of bounds.

**Parameters**

- `x`: Horizontal pixel coordinate.
- `y`: Vertical pixel coordinate.

**Returns**: Color at (x, y) or Color(0, 0, 0, 0) if outside image bounds.

### `Image.setPixel`

```up
Image.setPixel(x: int, y: int, c: Color) -> nil
```

Write an RGBA8 color directly to pixel coordinate (x, y), ignoring out-of-bounds coordinates.

**Parameters**

- `x`: Horizontal pixel coordinate.
- `y`: Vertical pixel coordinate.
- `c`: Color to write.

### `Image.blendAt`

```up
Image.blendAt(x: int, y: int, c: Color, mode: int) -> nil
```

Alpha-blend a color onto pixel coordinate (x, y) using the specified BlendMode.

**Parameters**

- `x`: Horizontal pixel coordinate.
- `y`: Vertical pixel coordinate.
- `c`: Foreground Color to composite.
- `mode`: BlendMode enum value.

### `Image.fill`

```up
Image.fill(c: Color) -> nil
```

Fill every pixel in the image buffer with a single solid color.

**Parameters**

- `c`: Fill Color.

### `Image.clone`

```up
Image.clone() -> Image
```

Return a deep copy of this image and its underlying pixel buffer.

**Returns**: Independent cloned Image.

### `Image.crop`

```up
Image.crop(x: int, y: int, w: int, h: int) -> Image
```

Extract a rectangular sub-region starting at (x, y) with dimensions (w, h).

**Parameters**

- `x`: Left offset in source pixels.
- `y`: Top offset in source pixels.
- `w`: Crop width in pixels.
- `h`: Crop height in pixels.

**Returns**: Cropped Image of size w x h.

### `Image.pad`

```up
Image.pad(top: int, right: int, bottom: int, left: int, border: Color) -> Image
```

Expand the image canvas by adding solid-color border padding around all 4 edges.

**Parameters**

- `top`: Number of pixels to add above the image.
- `right`: Number of pixels to add to the right edge.
- `bottom`: Number of pixels to add below the image.
- `left`: Number of pixels to add to the left edge.
- `border`: Fill Color for the padded border area.

**Returns**: Padded Image of size (width + left + right) x (height + top + bottom).

```up
import { imgNew, rgb } from up.image
func main() {
    img = imgNew(64, 48, rgb(24, 24, 27))
    framed = img.pad(16, 16, 16, 16, rgb(255, 255, 255))
    print(framed.width, framed.height)
}
```

### `Image.flipH`

```up
Image.flipH() -> Image
```

Mirror the image horizontally across its vertical center axis.

**Returns**: Horizontally flipped Image.

### `Image.flipV`

```up
Image.flipV() -> Image
```

Mirror the image vertically across its horizontal center axis.

**Returns**: Vertically flipped Image.

### `Image.rotate90`

```up
Image.rotate90() -> Image
```

Rotate the image 90 degrees clockwise, swapping width and height.

**Returns**: Rotated Image of size height x width.

### `Image.rotate180`

```up
Image.rotate180() -> Image
```

Rotate the image 180 degrees.

**Returns**: Rotated Image with original dimensions.

### `Image.rotate270`

```up
Image.rotate270() -> Image
```

Rotate the image 270 degrees clockwise (90 degrees counter-clockwise), swapping width and height.

**Returns**: Rotated Image of size height x width.

### `Image.resizeNearest`

```up
Image.resizeNearest(nw: int, nh: int) -> Image
```

Resize the image to (nw, nh) using fast nearest-neighbor sampling.

**Parameters**

- `nw`: Target width in pixels.
- `nh`: Target height in pixels.

**Returns**: Resampled Image of size nw x nh.

### `Image.sampleBilinear`

```up
Image.sampleBilinear(fx: float, fy: float) -> Color
```

Sample the image at continuous coordinates (fx, fy) using bilinear interpolation across the 4 nearest pixels.

**Parameters**

- `fx`: Floating point horizontal coordinate.
- `fy`: Floating point vertical coordinate.

**Returns**: Interpolated Color value.

### `Image.resizeBilinear`

```up
Image.resizeBilinear(nw: int, nh: int) -> Image
```

Resize the image to (nw, nh) using center-aligned bilinear interpolation with precomputed fixed-point SWAR weights.

**Parameters**

- `nw`: Target width in pixels.
- `nh`: Target height in pixels.

**Returns**: Smoothly resampled Image of size nw x nh.

### `Image.sampleBicubic`

```up
Image.sampleBicubic(fx: float, fy: float) -> Color
```

Sample the image at continuous coordinates (fx, fy) using 4x4 Catmull-Rom bicubic interpolation.

**Parameters**

- `fx`: Floating point horizontal coordinate.
- `fy`: Floating point vertical coordinate.

**Returns**: Bicubically interpolated RGBA8 Color.

### `Image.resizeBicubic`

```up
Image.resizeBicubic(nw: int, nh: int) -> Image
```

Resize the image to (nw, nh) using 2 pass separable Catmull-Rom bicubic interpolation for sharper detail preservation.

**Parameters**

- `nw`: Target width in pixels.
- `nh`: Target height in pixels.

**Returns**: Bicubically resampled Image of size nw x nh.

```up
import { genPlasma } from up.image
func main() {
    img = genPlasma(64, 48, 3.0)
    sharp = img.resizeBicubic(96, 72)
    print(sharp.width, sharp.height)
}
```

### `Image.resizeLanczos`

```up
Image.resizeLanczos(nw: int, nh: int) -> Image
```

Resize the image to (nw, nh) using 2 pass separable Lanczos3 windowed sinc resampling.

**Parameters**

- `nw`: Target width in pixels.
- `nh`: Target height in pixels.

**Returns**: High-quality Lanczos3 resampled Image of size nw x nh.

```up
import { genPlasma } from up.image
func main() {
    img = genPlasma(96, 72, 3.0)
    thumb = img.resizeLanczos(48, 36)
    print(thumb.width, thumb.height)
}
```

### `Image.rotate`

```up
Image.rotate(deg: float, bg: Color) -> Image
```

Rotate the image around its center by an arbitrary angle in degrees using bilinear sampling.

**Parameters**

- `deg`: Rotation angle in degrees (clockwise).
- `bg`: Background fill Color for pixels outside the rotated source bounds.

**Returns**: Rotated Image with original dimensions.

### `Image.rotateAngle`

```up
Image.rotateAngle(deg: float, bg: Color) -> Image
```

Rotate the image around its center by an arbitrary angle in degrees using bilinear sampling.

**Parameters**

- `deg`: Rotation angle in degrees (clockwise).
- `bg`: Background fill Color for pixels outside the rotated source bounds.

**Returns**: Rotated Image with original dimensions.

### `Image.histogramLuma`

```up
Image.histogramLuma() -> List<int>
```

Compute a 256 bin luminance histogram across all pixels in the image.

**Returns**: List of 256 integer pixel counts indexed by luminance [0..255].

### `Image.histogramRgb`

```up
Image.histogramRgb() -> List<List<int>>
```

Compute separate 256 bin histograms for the red, green, and blue channels.

**Returns**: 3 element list [histR, histG, histB] where each inner list has 256 counts.

### `Image.equalizeHistogram`

```up
Image.equalizeHistogram() -> Image
```

Stretch global contrast using cumulative luminance histogram equalization while preserving color ratios.

**Returns**: Histogram-equalized Image.

```up
import { genMandelbrot } from up.image
func main() {
    img = genMandelbrot(64, 48, 32)
    eq = img.equalizeHistogram()
    print(eq.width, eq.height)
}
```

### `Image.otsuThreshold`

```up
Image.otsuThreshold() -> int
```

Compute the optimal global binarization threshold using Otsu between-class variance maximization.

**Returns**: Optimal luminance threshold in [0, 255].

### `imgFromData`

```up
func imgFromData(w: int, h: int, buf: List<int>) -> Image
```

Construct an Image directly from a pre-populated packed RGBA32 List without extra copies.

**Parameters**

- `w`: Image width in pixels.
- `h`: Image height in pixels.
- `buf`: Packed RGBA32 pixel list of length w * h.

**Returns**: Image wrapping buf.

### `imgNew`

```up
func imgNew(w: int, h: int, bg: Color) -> Image
```

Allocate a new RGBA8 Image of size (w, h) initialized to background color bg.

**Parameters**

- `w`: Image width in pixels.
- `h`: Image height in pixels.
- `bg`: Initial fill Color.

**Returns**: Newly allocated Image.

```up
import { imgNew, rgb } from up.image
func main() {
    img = imgNew(64, 64, rgb(0, 0, 0))
    print(img.width, img.height)
}
```

## SIMD Compositing & Tone Kernels

Source: `src/image/blend.up`

Multi-core L1-tiled SWAR compositing, Porter-Duff Source-Over blending, opacity blending, grayscale conversion, brightness, contrast, gamma, saturation, hue shift, and thresholding.

### `grayscaleListStrip`

```up
func grayscaleListStrip(sp: Ptr, dp: Ptr, start: int, end: int) -> int
```

Worker kernel: L1-tiled LLVM auto-vectorized Rec. 709 grayscale over List<int> raw pointers [start, end).

**Parameters**

- `sp`: Source List<int> raw pointer.
- `dp`: Destination List<int> raw pointer.
- `start`: Inclusive pixel index.
- `end`: Exclusive pixel index.

**Returns**: Number of pixels converted.

### `lutSingleListStrip`

```up
func lutSingleListStrip(sp: Ptr, dp: Ptr, lutPtr: Ptr, start: int, end: int) -> int
```

Worker kernel: L1-tiled single-LUT RGB transform over List<int> raw pointers [start, end).

**Parameters**

- `sp`: Source List<int> raw pointer.
- `dp`: Destination List<int> raw pointer.
- `lutPtr`: 256 entry LUT pointer.
- `start`: Inclusive pixel index.
- `end`: Exclusive pixel index.

**Returns**: Number of pixels processed.

### `applySingleLutImage`

```up
func applySingleLutImage(img: Image, lut: List<int>) -> Image
```

Apply a single 256-entry RGB LUT across an Image with automatic multi-core L1-tiled dispatch.

**Parameters**

- `img`: Source RGBA8 Image.
- `lut`: 256 entry byte lookup table.

**Returns**: Transformed RGBA8 Image.

### `hslToPackedRgb`

```up
func hslToPackedRgb(hDeg: float, s: float, l: float) -> int
```

Zero-allocation inline HSL helper converting (h in [0, 360), s in [0, 1], l in [0, 1]) to packed RGB24.

**Parameters**

- `hDeg`: Hue in degrees.
- `s`: Saturation in [0, 1].
- `l`: Lightness in [0, 1].

**Returns**: Packed RGB24 integer (r | (g << 8) | (b << 16)).

### `hslScaleListStrip`

```up
func hslScaleListStrip(sp: Ptr, dp: Ptr, hueDelta: float, satScale: float, start: int, end: int) -> int
```

Worker kernel: zero-allocation inline HSL saturation/hue strip over [start, end).

**Parameters**

- `sp`: Source List<int> raw pointer.
- `dp`: Destination List<int> raw pointer.
- `hueDelta`: Hue shift in degrees.
- `satScale`: Saturation multiplier.
- `start`: Inclusive pixel index.
- `end`: Exclusive pixel index.

**Returns**: Number of pixels processed.

### `compositeNormalScalarRange`

```up
func compositeNormalScalarRange(dp: Ptr, sp: Ptr, start: int, end: int) -> int
```

Scalar fallback helper for Porter-Duff Source-Over when destination pixels have non-opaque alpha.

**Parameters**

- `dp`: Destination List<int> raw pointer (mutated in-place).
- `sp`: Overlay List<int> raw pointer.
- `start`: Inclusive pixel index.
- `end`: Exclusive pixel index.

**Returns**: Number of pixels composited.

### `compositeNormalListStrip`

```up
func compositeNormalListStrip(dp: Ptr, sp: Ptr, start: int, end: int) -> int
```

Worker kernel: L1-tiled LLVM auto-vectorized branchless 3-channel 64-bit SWAR Porter-Duff Source-Over over [start, end).

**Parameters**

- `dp`: Destination List<int> raw pointer (mutated in-place).
- `sp`: Overlay List<int> raw pointer.
- `start`: Inclusive pixel index.
- `end`: Exclusive pixel index.

**Returns**: Number of pixels composited.

### `Image.toGrayscale`

```up
func Image.toGrayscale() -> Image
```

Convert the image to grayscale using Rec. 709 luminance while preserving the alpha channel.

**Returns**: Grayscale Image.

### `Image.invert`

```up
func Image.invert() -> Image
```

Invert RGB channels (255 - channel) while preserving alpha.

**Returns**: Color-inverted Image.

### `Image.adjustBrightness`

```up
func Image.adjustBrightness(delta: int) -> Image
```

Shift RGB channel brightness by a signed integer offset, clamping to [0, 255].

**Parameters**

- `delta`: Signed brightness offset in [-255, 255].

**Returns**: Brightness-adjusted Image.

### `Image.adjustContrast`

```up
func Image.adjustContrast(factor: float) -> Image
```

Scale RGB contrast around midpoint 128 by a multiplicative factor using a 256 entry LUT.

**Parameters**

- `factor`: Contrast multiplier (1.0 leaves contrast unchanged, > 1.0 increases contrast).

**Returns**: Contrast-adjusted Image.

### `Image.adjustGamma`

```up
func Image.adjustGamma(gamma: float) -> Image
```

Apply gamma correction using a precomputed 256 entry lookup table.

**Parameters**

- `gamma`: Positive gamma exponent (values > 1.0 brighten midtones, < 1.0 darken midtones).

**Returns**: Gamma-corrected Image.

### `Image.adjustSaturation`

```up
func Image.adjustSaturation(factor: float) -> Image
```

Scale HSL color saturation across all pixels while preserving hue, lightness, and alpha.

**Parameters**

- `factor`: Saturation multiplier (0.0 desaturates to gray, 1.0 leaves unchanged, > 1.0 boosts chroma).

**Returns**: Saturation-adjusted Image.

```up
import { genPlasma } from up.image
func main() {
    img = genPlasma(64, 48, 3.0)
    vivid = img.adjustSaturation(1.35)
    print(vivid.width, vivid.height)
}
```

### `Image.hueShift`

```up
func Image.hueShift(degrees: float) -> Image
```

Rotate the HSL hue of every pixel by degrees while preserving saturation, lightness, and alpha.

**Parameters**

- `degrees`: Hue rotation in degrees (positive or negative).

**Returns**: Hue-shifted Image.

```up
import { genPlasma } from up.image
func main() {
    img = genPlasma(64, 48, 3.0)
    shifted = img.hueShift(90.0)
    print(shifted.width, shifted.height)
}
```

### `Image.threshold`

```up
func Image.threshold(level: int) -> Image
```

Binarize the image to black (0) or white (255) by comparing luminance against a threshold level.

**Parameters**

- `level`: Luminance cutoff in [0, 255].

**Returns**: Binary thresholded Image preserving original alpha.

### `Image.composite`

```up
func Image.composite(overlay: Image, ox: int, oy: int, mode: int) -> nil
```

Composite an overlay Image onto this image at offset (ox, oy) using the specified BlendMode.

**Parameters**

- `overlay`: Source Image to draw on top.
- `ox`: Horizontal destination offset in pixels.
- `oy`: Vertical destination offset in pixels.
- `mode`: BlendMode enum value.

### `compositeNormalRect`

```up
func compositeNormalRect(dst: List<int>, src: List<int>, dw: int, sw: int, ox: int, oy: int, x0: int, y0: int, x1: int, y1: int) -> nil
```

Internal helper for Porter-Duff Source-Over compositing over a sub-rectangle.

**Parameters**

- `dst`: Destination packed RGBA32 pixel list.
- `src`: Source packed RGBA32 pixel list.
- `dw`: Destination width.
- `sw`: Source width.
- `ox`: Horizontal destination offset.
- `oy`: Vertical destination offset.
- `x0`: Source start x.
- `y0`: Source start y.
- `x1`: Source end x.
- `y1`: Source end y.

### `Image.compositeWithOpacity`

```up
func Image.compositeWithOpacity(overlay: Image, ox: int, oy: int, mode: int, opacity: float) -> nil
```

Composite an overlay Image onto this image at offset (ox, oy) with a global opacity multiplier in [0.0, 1.0].

**Parameters**

- `overlay`: Source Image to draw on top.
- `ox`: Horizontal destination offset in pixels.
- `oy`: Vertical destination offset in pixels.
- `mode`: BlendMode enum value.
- `opacity`: Global opacity multiplier clamped to [0.0, 1.0].

```up
import { BlendMode, imgNew, rgb } from up.image
func main() {
    base = imgNew(64, 64, rgb(24, 24, 27))
    badge = imgNew(32, 32, rgb(255, 255, 255))
    base.compositeWithOpacity(badge, 16, 16, BlendMode.Screen, 0.75)
    print(base.getPixel(20, 20).toHex())
}
```

## 16-bit & 32-bit Linear HDR Pixel Formats

Source: `src/image/pixel_format.up`

Work with RGBA16, Gray16, and linear-light RGBA32F HDR buffers with photographic exposure compensation, ACES Filmic and Reinhard tone mapping, linear Lanczos3 resampling, and linear compositing.

### `PixelFormat`

```up
enum PixelFormat
```

Pixel sample format identifiers for 8-bit, 16-bit, and 32-bit HDR image buffers.

### `ToneMap`

```up
enum ToneMap
```

HDR-to-LDR tone-mapping operators used when converting linear RGBA32F buffers to 8-bit or 16-bit sRGB.

### `clampU16`

```up
func clampU16(v: int) -> int
```

Clamp an integer sample into the unsigned 16-bit range [0, 65535].

**Parameters**

- `v`: Signed integer sample value.

**Returns**: Clamped uint16 value in [0, 65535].

### `Image16`

```up
class Image16
```

16-bit per channel raster buffer supporting RGBA16 (4 channels) and Gray16 (1 channel).

**Fields**: `width: int`, `height: int`, `channels: int`, `format: int`, `data: List<int>`

```up
import { img16New } from up.image
func main() {
    im = img16New(32, 24, 65535, 32768, 0, 65535)
    print(im.width, im.height, im.channels)
}
```

### `Image16.init`

```up
Image16.init(w: int, h: int, channels: int, data: List<int>)
```

Wrap a pre-allocated 16-bit sample list of length width * height * channels.

**Parameters**

- `w`: Image width in pixels.
- `h`: Image height in pixels.
- `channels`: Channel count (4 for RGBA16, 1 for Gray16).
- `data`: Interleaved uint16 sample list [0..65535].

### `Image16.getPixel16`

```up
Image16.getPixel16(x: int, y: int) -> List<int>
```

Read a 16-bit RGBA pixel at (x, y) as [r, g, b, a] in [0, 65535].

**Parameters**

- `x`: Horizontal pixel coordinate.
- `y`: Vertical pixel coordinate.

**Returns**: 4 element uint16 list [r, g, b, a].

### `Image16.setPixel16`

```up
Image16.setPixel16(x: int, y: int, r: int, g: int, b: int, a: int = 65535) -> nil
```

Write a 16-bit RGBA pixel at (x, y) (or Rec. 709 luminance when channels == 1).

**Parameters**

- `x`: Horizontal pixel coordinate.
- `y`: Vertical pixel coordinate.
- `r`: Red sample in [0, 65535].
- `g`: Green sample in [0, 65535].
- `b`: Blue sample in [0, 65535].
- `a`: Alpha sample in [0, 65535].

### `Image16.toImage8`

```up
Image16.toImage8() -> Image
```

Convert this 16-bit buffer down to a standard 8-bit RGBA8 Image with proper rounding.

**Returns**: Quantized RGBA8 Image.

### `Image16.toImage32F`

```up
Image16.toImage32F(srgbInput: bool = true) -> Image32F
```

Promote this 16-bit image to a linear-light RGBA32F HDR buffer.

**Parameters**

- `srgbInput`: When true (default), decodes sRGB transfer curve into linear light.

**Returns**: Promoted RGBA32F Image32F buffer.

### `Image16.crop`

```up
Image16.crop(x: int, y: int, w: int, h: int) -> Image16
```

Crop a rectangular sub-region (x, y, w, h) out of this 16-bit image.

**Parameters**

- `x`: Left offset in pixels.
- `y`: Top offset in pixels.
- `w`: Target width.
- `h`: Target height.

**Returns**: Cropped Image16 preserving channel layout.

### `Image16.resizeLinear`

```up
Image16.resizeLinear(nw: int, nh: int) -> Image16
```

Resize this 16-bit image in linear light via Lanczos3 filtering, returning an Image16.

**Parameters**

- `nw`: Target width in pixels.
- `nh`: Target height in pixels.

**Returns**: High-precision linear-light resized Image16.

### `Image32F`

```up
class Image32F
```

Linear-light 32-bit floating point RGBA32F HDR image buffer supporting unbounded radiance, linear resampling, and tone mapping.

**Fields**: `width: int`, `height: int`, `format: int`, `data: List<float>`

```up
import { img32fNew, ToneMap } from up.image
func main() {
    hdr = img32fNew(16, 16, 2.5, 1.2, 0.4, 1.0)
    ldr = hdr.toImage8(ToneMap.AcesFilmic)
    print(ldr.width, ldr.height)
}
```

### `Image32F.init`

```up
Image32F.init(w: int, h: int, data: List<float>)
```

Wrap a contiguous RGBA32F float list of length width * height * 4.

**Parameters**

- `w`: Image width in pixels.
- `h`: Image height in pixels.
- `data`: Interleaved linear RGBA float values.

### `Image32F.getPixelF`

```up
Image32F.getPixelF(x: int, y: int) -> List<float>
```

Read linear RGBA float pixel at (x, y) as [r, g, b, a].

**Parameters**

- `x`: Horizontal pixel coordinate.
- `y`: Vertical pixel coordinate.

**Returns**: 4 element float list [r, g, b, a].

### `Image32F.setPixelF`

```up
Image32F.setPixelF(x: int, y: int, r: float, g: float, b: float, a: float = 1.0) -> nil
```

Write linear RGBA float pixel at (x, y).

**Parameters**

- `x`: Horizontal pixel coordinate.
- `y`: Vertical pixel coordinate.
- `r`: Linear red value (may exceed 1.0 in HDR).
- `g`: Linear green value.
- `b`: Linear blue value.
- `a`: Linear alpha in [0.0, 1.0].

### `Image32F.adjustExposure`

```up
Image32F.adjustExposure(ev: float) -> Image32F
```

Scale linear radiance by photographic exposure stops (2^ev).

**Parameters**

- `ev`: Exposure adjustment in stops (e.g. +1.0 doubles brightness, -1.0 halves).

**Returns**: Exposure-adjusted Image32F.

### `Image32F.toneMapAcesFilmic`

```up
Image32F.toneMapAcesFilmic() -> Image32F
```

Apply ACES Filmic tone mapping in-place-style, returning a display-referred [0, 1] linear Image32F.

**Returns**: Tone-mapped Image32F.

### `Image32F.toneMapReinhard`

```up
Image32F.toneMapReinhard(whitePoint: float = 1.5) -> Image32F
```

Apply extended Reinhard tone mapping, returning a display-referred [0, 1] linear Image32F.

**Parameters**

- `whitePoint`: Linear radiance mapped to 1.0 (<= 0 uses classic x/(1+x)).

**Returns**: Tone-mapped Image32F.

### `Image32F.toImage16`

```up
Image32F.toImage16(toneMap: int = ToneMap.Clamp, whitePoint: float = 1.5) -> Image16
```

Convert this linear HDR Image32F to a 16-bit sRGB RGBA16 Image16 using the chosen ToneMap operator.

**Parameters**

- `toneMap`: ToneMap enum (Clamp, Reinhard, AcesFilmic).
- `whitePoint`: White point used when toneMap == ToneMap.Reinhard.

**Returns**: Display-referred RGBA16 Image16.

### `Image32F.toImage8`

```up
Image32F.toImage8(toneMap: int = ToneMap.Clamp, whitePoint: float = 1.5) -> Image
```

Convert this linear HDR Image32F to an 8-bit sRGB RGBA8 Image using the chosen ToneMap operator.

**Parameters**

- `toneMap`: ToneMap enum (Clamp, Reinhard, AcesFilmic).
- `whitePoint`: White point used when toneMap == ToneMap.Reinhard.

**Returns**: Display-referred RGBA8 Image.

### `Image32F.resizeLinear`

```up
Image32F.resizeLinear(nw: int, nh: int) -> Image32F
```

Resize this linear RGBA32F buffer using separable 2-pass Lanczos3 filtering with premultiplied alpha.

**Parameters**

- `nw`: Target width in pixels.
- `nh`: Target height in pixels.

**Returns**: Linear-light Lanczos3 resampled Image32F.

### `Image32F.compositeLinear`

```up
Image32F.compositeLinear(overlay: Image32F, ox: int = 0, oy: int = 0, mode: int = BlendMode.Normal) -> Image32F
```

Composite another linear Image32F onto this buffer at (ox, oy) in physically linear light.

**Parameters**

- `overlay`: Overlay Image32F.
- `ox`: Horizontal destination offset.
- `oy`: Vertical destination offset.
- `mode`: BlendMode enum value (default BlendMode.Normal).

**Returns**: Newly composited linear Image32F.

### `img16New`

```up
func img16New(w: int, h: int, r: int = 0, g: int = 0, b: int = 0, a: int = 65535) -> Image16
```

Allocate a new 16-bit RGBA16 Image16 filled with (r, g, b, a) in [0, 65535].

**Parameters**

- `w`: Image width in pixels.
- `h`: Image height in pixels.
- `r`: Initial red value in [0, 65535].
- `g`: Initial green value in [0, 65535].
- `b`: Initial blue value in [0, 65535].
- `a`: Initial alpha value in [0, 65535].

**Returns**: Newly allocated RGBA16 Image16.

### `imgGray16New`

```up
func imgGray16New(w: int, h: int, v: int = 0) -> Image16
```

Allocate a new 16-bit single-channel Gray16 Image16 filled with gray value v in [0, 65535].

**Parameters**

- `w`: Image width in pixels.
- `h`: Image height in pixels.
- `v`: Initial grayscale intensity in [0, 65535].

**Returns**: Newly allocated Gray16 Image16.

### `img32fNew`

```up
func img32fNew(w: int, h: int, r: float = 0.0, g: float = 0.0, b: float = 0.0, a: float = 1.0) -> Image32F
```

Allocate a new 32-bit linear HDR RGBA32F Image32F filled with (r, g, b, a).

**Parameters**

- `w`: Image width in pixels.
- `h`: Image height in pixels.
- `r`: Linear red value.
- `g`: Linear green value.
- `b`: Linear blue value.
- `a`: Linear alpha value in [0.0, 1.0].

**Returns**: Newly allocated RGBA32F Image32F.

### `Image.toImage16`

```up
func Image.toImage16() -> Image16
```

Promote an 8-bit RGBA8 Image to a 16-bit RGBA16 Image16 (exact x257 scaling).

**Returns**: Promoted RGBA16 Image16.

### `Image.toImage32F`

```up
func Image.toImage32F(srgbInput: bool = true) -> Image32F
```

Promote an 8-bit sRGB RGBA8 Image to a 32-bit linear HDR RGBA32F Image32F.

**Parameters**

- `srgbInput`: When true (default), linearizes sRGB channels into physical light.

**Returns**: Promoted RGBA32F Image32F.

### `Image.toneMapAces`

```up
func Image.toneMapAces(exposureEv: float = 0.0) -> Image
```

Apply ACES Filmic tone mapping with optional exposure shift (in EV stops) to an 8-bit Image in linear light.

**Parameters**

- `exposureEv`: Exposure adjustment in stops before tone mapping (default 0.0).

**Returns**: Tone-mapped RGBA8 Image.

### `Image.toneMapReinhard`

```up
func Image.toneMapReinhard(whitePoint: float = 1.5, exposureEv: float = 0.0) -> Image
```

Apply extended Reinhard tone mapping with optional exposure shift to an 8-bit Image in linear light.

**Parameters**

- `whitePoint`: Linear luminance mapped to 1.0 (default 1.5).
- `exposureEv`: Exposure adjustment in stops before tone mapping (default 0.0).

**Returns**: Tone-mapped RGBA8 Image.

## Linear-Light Resampling, Fit Modes & Smart Crop

Source: `src/geometry/resize.up`

Resize in gamma-correct linear light with Lanczos3, Mitchell-Netravali, Catmull-Rom, and exact Area box filters, frame with Cover/Contain/Fill/Inside/Outside/Thumbnail, auto-orient from EXIF, and find salient regions with Smart Crop.

### `FitMode`

```up
enum FitMode
```

Aspect-ratio sizing modes modeled after Sharp's resize fit semantics.

**Variants**: `Cover`, `Contain`, `Fill`, `Inside`, `Outside`

### `ResampleFilter`

```up
enum ResampleFilter
```

Resampling interpolation kernel choices for Image.resize, Image.fit, and Image.thumbnail.

**Variants**: `Nearest`, `Bilinear`, `Bicubic`, `Lanczos`, `Mitchell`, `CatmullRom`, `Area`

### `BorderMode`

```up
enum BorderMode
```

Out-of-bounds pixel addressing modes for convolution and geometric warping.

**Variants**: `Clamp`, `Reflect`, `Wrap`, `Constant`

### `WrapMode`

```up
enum WrapMode
```

Texture coordinate wrapping modes for normalized UV sampling and UV remapping.

**Variants**: `Clamp`, `Repeat`, `Mirror`

### `borderCoord`

```up
func borderCoord(i: int, limit: int, border: int) -> int
```

Map a potentially out-of-bounds integer coordinate into [0, limit - 1] according to BorderMode, or return -1 when BorderMode.Constant is selected and i is outside [0, limit - 1].

**Parameters**

- `i`: Input integer coordinate.
- `limit`: Positive axis dimension.
- `border`: BorderMode enum value.

**Returns**: Mapped coordinate in [0, limit - 1], or -1 for constant border fallback.

### `mitchellWeight`

```up
func mitchellWeight(t: float) -> float
```

Evaluate the Mitchell-Netravali (B = 1/3, C = 1/3) cubic filter weight at distance t.

**Parameters**

- `t`: Distance from sample center in pixels.

**Returns**: Mitchell-Netravali kernel weight.

### `catmullRomWeight`

```up
func catmullRomWeight(t: float) -> float
```

Evaluate the Catmull-Rom (B = 0, C = 1/2) cubic filter weight at distance t.

**Parameters**

- `t`: Distance from sample center in pixels.

**Returns**: Catmull-Rom kernel weight.

### `evalResampleKernel`

```up
func evalResampleKernel(t: float, filter: int) -> float
```

Evaluate a separable resampling filter weight and return the support radius for the selected ResampleFilter.

**Parameters**

- `t`: Normalized distance from tap center.
- `filter`: ResampleFilter enum value.

**Returns**: Kernel weight at distance t.

### `resampleSupportRadius`

```up
func resampleSupportRadius(filter: int) -> float
```

Return the base filter support half-width for a ResampleFilter enum value.

**Parameters**

- `filter`: ResampleFilter enum value.

**Returns**: Base support radius in source pixels.

### `buildSrgbToLinearLut`

```up
func buildSrgbToLinearLut() -> List<float>
```

Build a 256-entry sRGB byte to linear float [0, 1] lookup table (cached).

**Returns**: 256 entry float LUT.

### `buildLinearToSrgbLut`

```up
func buildLinearToSrgbLut() -> List<int>
```

Build a 4096-entry linear float [0, 1] to sRGB byte lookup table for fast gamma encoding (cached).

**Returns**: 4096 entry int LUT.

### `ResamplePlan`

```up
class ResamplePlan
```

Precompute 1D separable tap bounds and normalized weights for resampling from srcLen to dstLen.

**Fields**: `starts: List<int>`, `counts: List<int>`, `weights: List<float>`, `stride: int`

**Parameters**

- `srcLen`: Source axis length.
- `dstLen`: Target axis length.
- `filter`: ResampleFilter enum value.

**Returns**: 4 element tuple packed as [starts, counts, weights, stride] via helper class.

### `ResamplePlan.init`

```up
ResamplePlan.init(starts: List<int>, counts: List<int>, weights: List<float>, stride: int)
```

Construct a 1D separable resampling tap plan.

**Parameters**

- `starts`: Starting source index per output coordinate.
- `counts`: Tap count per output coordinate.
- `weights`: Flattened normalized tap weights.
- `stride`: Maximum taps per output coordinate.

### `buildResamplePlan`

```up
func buildResamplePlan(srcLen: int, dstLen: int, filter: int) -> ResamplePlan
```

Compute a 1D separable resampling tap plan (exact box-overlap for Area downscaling, windowed filter otherwise).

**Parameters**

- `srcLen`: Source axis length.
- `dstLen`: Target axis length.
- `filter`: ResampleFilter enum value.

**Returns**: ResamplePlan with normalized tap weights.

### `resizeSeparableSrgb`

```up
func resizeSeparableSrgb(img: Image, nw: int, nh: int, filter: int) -> Image
```

Separable 2-pass gamma-encoded RGBA8 resampling using any ResampleFilter plan.

**Parameters**

- `img`: Source Image.
- `nw`: Target width.
- `nh`: Target height.
- `filter`: ResampleFilter enum value.

**Returns**: Resampled Image.

### `Image.resize`

```up
func Image.resize(w: int, h: int, filter: int = ResampleFilter.Lanczos, linear: bool = false) -> Image
```

Resize this Image to (w, h) using the chosen ResampleFilter, optionally in gamma-correct linear-light RGB.

**Parameters**

- `w`: Target width in pixels.
- `h`: Target height in pixels.
- `filter`: ResampleFilter enum value (default ResampleFilter.Lanczos).
- `linear`: Perform resampling in linear-light RGB space when true (default false).

**Returns**: Resized Image.

```up
import { ResampleFilter, imgNew, rgb } from up.image
func main() {
    img = imgNew(32, 32, rgb(40, 120, 220)).resize(16, 16, filter = ResampleFilter.Bilinear)
    print(img.width, img.height)
}
```

### `Image.resizeLinear`

```up
func Image.resizeLinear(nw: int, nh: int, filter: int = ResampleFilter.Lanczos) -> Image
```

Resize this Image in gamma-correct premultiplied linear-light RGB space using any ResampleFilter (default Lanczos3). Eliminates dark-halo energy loss when shrinking high-contrast edges or checkerboards.

**Parameters**

- `nw`: Target width in pixels.
- `nh`: Target height in pixels.
- `filter`: ResampleFilter enum value (default ResampleFilter.Lanczos).

**Returns**: Gamma-correct linear-light resized Image.

```up
import { imgNew, rgb } from up.image
func main() {
    img = imgNew(16, 16, rgb(255, 128, 0)).resizeLinear(8, 8)
    print(img.width, img.height)
}
```

### `Image.resizeMitchell`

```up
func Image.resizeMitchell(nw: int, nh: int, linear: bool = false) -> Image
```

Resize this Image using Mitchell-Netravali (B=1/3, C=1/3) cubic resampling.

**Parameters**

- `nw`: Target width in pixels.
- `nh`: Target height in pixels.
- `linear`: Perform resampling in linear light when true (default false).

**Returns**: Resampled Image.

### `Image.resizeCatmullRom`

```up
func Image.resizeCatmullRom(nw: int, nh: int, linear: bool = false) -> Image
```

Resize this Image using Catmull-Rom (B=0, C=1/2) cubic resampling.

**Parameters**

- `nw`: Target width in pixels.
- `nh`: Target height in pixels.
- `linear`: Perform resampling in linear light when true (default false).

**Returns**: Resampled Image.

### `Image.resizeArea`

```up
func Image.resizeArea(nw: int, nh: int, linear: bool = true) -> Image
```

Resize this Image using exact box-area averaging (ideal for alias-free downscaling).

**Parameters**

- `nw`: Target width in pixels.
- `nh`: Target height in pixels.
- `linear`: Perform area averaging in linear light when true (default true).

**Returns**: Area-resampled Image.

### `Image.resizeLanczosLinear`

```up
func Image.resizeLanczosLinear(nw: int, nh: int) -> Image
```

Resize this Image using Lanczos3 in gamma-correct linear-light RGB space.

**Parameters**

- `nw`: Target width in pixels.
- `nh`: Target height in pixels.

**Returns**: Linear-light Lanczos3 resampled Image.

### `Image.fit`

```up
func Image.fit(w: int, h: int, mode: int = FitMode.Cover, bg: Color = Color(0, 0, 0, 0), filter: int = ResampleFilter.Lanczos) -> Image
```

Resize and frame this Image to (w, h) using Sharp-style FitMode semantics (Cover, Contain, Fill, Inside, Outside).

**Parameters**

- `w`: Target box width in pixels.
- `h`: Target box height in pixels.
- `mode`: FitMode enum value (default FitMode.Cover).
- `bg`: Letterbox background Color used by FitMode.Contain (default transparent black).
- `filter`: ResampleFilter enum value (default ResampleFilter.Lanczos).

**Returns**: Fitted Image.

```up
import { FitMode, imgNew, rgb } from up.image
func main() {
    img = imgNew(40, 20, rgb(30, 144, 255)).fit(20, 20, mode = FitMode.Cover)
    print(img.width, img.height)
}
```

### `Image.thumbnail`

```up
func Image.thumbnail(maxW: int, maxH: int, filter: int = ResampleFilter.Lanczos) -> Image
```

Aspect-preserving downscale thumbnail (never upscales beyond the source dimensions).

**Parameters**

- `maxW`: Maximum output width in pixels.
- `maxH`: Maximum output height in pixels.
- `filter`: ResampleFilter enum value (default ResampleFilter.Lanczos).

**Returns**: Aspect-preserving thumbnail Image.

```up
import { imgNew, rgb } from up.image
func main() {
    thumb = imgNew(64, 32, rgb(100, 180, 255)).thumbnail(32, 32)
    print(thumb.width, thumb.height)
}
```

### `Image.scale`

```up
func Image.scale(sx: float, sy: float, filter: int = ResampleFilter.Bilinear) -> Image
```

Scale this Image by floating-point factors (sx, sy) using the chosen ResampleFilter.

**Parameters**

- `sx`: Horizontal scale multiplier (> 0.0).
- `sy`: Vertical scale multiplier (> 0.0).
- `filter`: ResampleFilter enum value (default ResampleFilter.Bilinear).

**Returns**: Scaled Image.

```up
import { imgNew, rgb } from up.image
func main() {
    s = imgNew(20, 10, rgb(90, 180, 240)).scale(1.5, 2.0)
    print(s.width, s.height)
}
```

### `Image.exifAutoOrient`

```up
func Image.exifAutoOrient() -> Image
```

Apply the stored EXIF Orientation tag (1..8) to normalize pixel orientation and reset exifOrientation to 1.

**Returns**: Upright oriented Image with exifOrientation = 1.

```up
import { imgNew, rgb } from up.image
func main() {
    img = imgNew(12, 8, rgb(255, 0, 0))
    img.exifOrientation = 6
    upright = img.exifAutoOrient()
    print(upright.width, upright.height)
}
```

### `Image.autoOrient`

```up
func Image.autoOrient() -> Image
```

Alias for Image.exifAutoOrient() matching Sharp/Pillow autoOrient naming.

**Returns**: Upright oriented Image with exifOrientation = 1.

### `Image.smartCrop`

```up
func Image.smartCrop(targetW: int, targetH: int) -> Image
```

Smart attention-guided crop (Sharp-style) selecting the (targetW x targetH) sub-window with highest combined edge energy, color saturation, and gentle center-prior bias using a 2D summed-area integral table.

**Parameters**

- `targetW`: Desired crop width in pixels.
- `targetH`: Desired crop height in pixels.

**Returns**: Smart-cropped Image of size targetW x targetH.

```up
import { imgNew, rgb } from up.image
func main() {
    img = imgNew(40, 20, rgb(10, 10, 10))
    for y in range(5, 15) { for x in range(25, 35) { img.setPixel(x, y, rgb(255, 80, 40)) } }
    c = img.smartCrop(16, 16)
    print(c.width, c.height)
}
```

## Geometric Warps, Homography, UV & Camera3D

Source: `src/geometry/transform.up`

Apply 2x3 affine transforms, 3x3 projective homography and quad warps, cage mesh deformations, radial barrel/pincushion distortion, wrapped UV texture remapping, and 3D pinhole camera projections.

### `Camera3D`

```up
class Camera3D
```

Pinhole 3D perspective camera parameters for projecting 2D image planes and 3D points.

**Fields**: `fovDeg: float`, `yawDeg: float`, `pitchDeg: float`, `rollDeg: float`, `distance: float`, `tx: float`, `ty: float`, `tz: float`

```up
import { camera3d } from up.image
func main() {
    cam = camera3d(45.0, 20.0, -10.0, 0.0, 2.2)
    print(cam.fovDeg, cam.yawDeg)
}
```

### `Camera3D.init`

```up
Camera3D.init(fovDeg: float, yawDeg: float, pitchDeg: float, rollDeg: float, distance: float, tx: float = 0.0, ty: float = 0.0, tz: float = 0.0)
```

Initialize a 3D perspective camera with field of view, Euler angles, distance, and translation.

**Parameters**

- `fovDeg`: Vertical field of view in degrees (typically 30..90).
- `yawDeg`: Rotation around the vertical Y axis in degrees.
- `pitchDeg`: Rotation around the horizontal X axis in degrees.
- `rollDeg`: Rotation around the optical Z axis in degrees.
- `distance`: Camera distance from the image plane along Z (> 0.2).
- `tx`: Normalized horizontal translation offset.
- `ty`: Normalized vertical translation offset.
- `tz`: Normalized depth translation offset.

### `camera3d`

```up
func camera3d(fovDeg: float = 45.0, yawDeg: float = 0.0, pitchDeg: float = 0.0, rollDeg: float = 0.0, distance: float = 2.0) -> Camera3D
```

Construct a Camera3D with convenient defaults for 3D perspective card/plane projection.

**Parameters**

- `fovDeg`: Vertical field of view in degrees (default 45.0).
- `yawDeg`: Y-axis yaw rotation in degrees (default 0.0).
- `pitchDeg`: X-axis pitch rotation in degrees (default 0.0).
- `rollDeg`: Z-axis roll rotation in degrees (default 0.0).
- `distance`: Camera distance from the plane (default 2.0).

**Returns**: Configured Camera3D instance.

```up
import { camera3d } from up.image
func main() {
    cam = camera3d(50.0, 15.0, 10.0, 0.0, 2.0)
    print(cam.distance)
}
```

### `sampleBilinearBorder`

```up
func sampleBilinearBorder(img: Image, fx: float, fy: float, bg: Color, border: int) -> int
```

Sample a pixel with bilinear interpolation using BorderMode for out-of-bounds coordinates.

**Parameters**

- `img`: Source Image.
- `fx`: Floating-point X coordinate.
- `fy`: Floating-point Y coordinate.
- `bg`: Fallback Color for BorderMode.Constant.
- `border`: BorderMode enum value.

**Returns**: Packed RGBA32 pixel value.

### `Image.affineTransform`

```up
func Image.affineTransform(m: List<float>, outW: int = 0, outH: int = 0, bg: Color = Color(0, 0, 0, 0), border: int = BorderMode.Constant) -> Image
```

Apply a 2x3 forward affine transformation matrix [a, b, tx, c, d, ty] using bilinear inverse mapping.

**Parameters**

- `m`: 6 element affine matrix [a, b, tx, c, d, ty] mapping source (x, y) to dst (a*x+b*y+tx, c*x+d*y+ty).
- `outW`: Output width in pixels (0 keeps source width).
- `outH`: Output height in pixels (0 keeps source height).
- `bg`: Fill Color for BorderMode.Constant pixels outside source bounds.
- `border`: BorderMode enum value (default BorderMode.Constant).

**Returns**: Affine-transformed Image.

```up
import { imgNew, rgb } from up.image
func main() {
    img = imgNew(16, 16, rgb(40, 200, 120))
    moved = img.affineTransform([1.0, 0.0, 2.0, 0.0, 1.0, 1.0])
    print(moved.width, moved.height)
}
```

### `Image.perspectiveWarp`

```up
func Image.perspectiveWarp(hMat: List<float>, outW: int = 0, outH: int = 0, bg: Color = Color(0, 0, 0, 0)) -> Image
```

Apply a 3x3 projective homography warp [h0..h8] mapping source coordinates to destination coordinates via bilinear inverse projection.

**Parameters**

- `hMat`: 9 element row-major 3x3 homography matrix.
- `outW`: Output width in pixels (0 keeps source width).
- `outH`: Output height in pixels (0 keeps source height).
- `bg`: Fill Color for out-of-bounds pixels.

**Returns**: Perspective-warped Image.

```up
import { imgNew, rgb } from up.image
func main() {
    img = imgNew(16, 16, rgb(255, 160, 40))
    warped = img.perspectiveWarp([1.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.002, 0.0, 1.0])
    print(warped.width, warped.height)
}
```

### `Image.shear`

```up
func Image.shear(sx: float = 0.0, sy: float = 0.0, bg: Color = Color(0, 0, 0, 0)) -> Image
```

Shear this Image horizontally by sx and vertically by sy around the image center.

**Parameters**

- `sx`: Horizontal shear factor (default 0.0).
- `sy`: Vertical shear factor (default 0.0).
- `bg`: Fill Color for exposed regions.

**Returns**: Sheared Image.

```up
import { imgNew, rgb } from up.image
func main() {
    sheared = imgNew(16, 16, rgb(80, 120, 240)).shear(sx = 0.25)
    print(sheared.width, sheared.height)
}
```

### `Image.rotateExpand`

```up
func Image.rotateExpand(deg: float, bg: Color = Color(0, 0, 0, 0)) -> Image
```

Rotate this Image around its center by an arbitrary angle in degrees, expanding canvas dimensions so no corners are clipped.

**Parameters**

- `deg`: Clockwise rotation angle in degrees.
- `bg`: Background fill Color for exposed corner triangles (default transparent black).

**Returns**: Expanded rotated Image.

```up
import { imgNew, rgb } from up.image
func main() {
    rot = imgNew(24, 12, rgb(255, 140, 40)).rotateExpand(45.0)
    print(rot.width > 24, rot.height > 12)
}
```

### `solveHomography`

```up
func solveHomography(srcPts: List<float>, dstPts: List<float>) -> List<float>
```

Solve an exact 3x3 projective homography matrix mapping 4 source 2D points to 4 destination 2D points via DLT Gaussian elimination.

**Parameters**

- `srcPts`: 8 element list [x0, y0, x1, y1, x2, y2, x3, y3] of source quad corners.
- `dstPts`: 8 element list [u0, v0, u1, v1, u2, v2, u3, v3] of destination quad corners.

**Returns**: 9 element row-major 3x3 homography matrix [h0..h7, 1.0].

```up
import { solveHomography } from up.image
func main() {
    h = solveHomography([0.0, 0.0, 10.0, 0.0, 10.0, 10.0, 0.0, 10.0], [1.0, 0.0, 9.0, 1.0, 10.0, 10.0, 0.0, 9.0])
    print(len(h))
}
```

### `Image.quadWarp`

```up
func Image.quadWarp(srcQuad: List<float>, dstQuad: List<float>, outW: int = 0, outH: int = 0, bg: Color = Color(0, 0, 0, 0)) -> Image
```

Warp a quadrilateral region srcQuad of this Image onto dstQuad using an exact projective homography.

**Parameters**

- `srcQuad`: 8 element source corner list [x0, y0, x1, y1, x2, y2, x3, y3].
- `dstQuad`: 8 element destination corner list [u0, v0, u1, v1, u2, v2, u3, v3].
- `outW`: Output width in pixels (0 keeps source width).
- `outH`: Output height in pixels (0 keeps source height).
- `bg`: Fill Color for pixels outside the warped quad.

**Returns**: Projectively warped Image.

```up
import { imgNew, rgb } from up.image
func main() {
    img = imgNew(20, 20, rgb(60, 180, 255))
    sq = [0.0, 0.0, 19.0, 0.0, 19.0, 19.0, 0.0, 19.0]
    dq = [2.0, 1.0, 17.0, 2.0, 19.0, 19.0, 0.0, 18.0]
    w = img.quadWarp(sq, dq)
    print(w.width, w.height)
}
```

### `Image.freeTransform`

```up
func Image.freeTransform(dstQuad: List<float>, outW: int = 0, outH: int = 0, bg: Color = Color(0, 0, 0, 0)) -> Image
```

Free-form 4 corner perspective transform mapping the entire Image onto arbitrary destination corners [tlX, tlY, trX, trY, brX, brY, blX, blY].

**Parameters**

- `dstQuad`: 8 element destination corner coordinates (top-left, top-right, bottom-right, bottom-left).
- `outW`: Output width in pixels (0 keeps source width).
- `outH`: Output height in pixels (0 keeps source height).
- `bg`: Fill Color for background pixels outside the quad.

**Returns**: Free-transformed Image.

```up
import { imgNew, rgb } from up.image
func main() {
    img = imgNew(24, 24, rgb(255, 90, 90))
    ft = img.freeTransform([3.0, 2.0, 20.0, 0.0, 23.0, 22.0, 1.0, 20.0])
    print(ft.width, ft.height)
}
```

### `Image.meshWarp`

```up
func Image.meshWarp(cols: int, rows: int, dxGrid: List<float>, dyGrid: List<float>, bg: Color = Color(0, 0, 0, 0)) -> Image
```

Apply a free-form grid/cage mesh deformation defined by displacement offsets (dxGrid, dyGrid) on a (cols+1) x (rows+1) control lattice.

**Parameters**

- `cols`: Number of horizontal mesh cells (>= 1).
- `rows`: Number of vertical mesh cells (>= 1).
- `dxGrid`: Horizontal displacement offsets (length (cols+1)*(rows+1)) in source pixels.
- `dyGrid`: Vertical displacement offsets (length (cols+1)*(rows+1)) in source pixels.
- `bg`: Fill Color for pixels outside source bounds.

**Returns**: Mesh-warped Image.

```up
import { genCheckerboard, rgb } from up.image
func main() {
    img = genCheckerboard(16, 16, 4, rgb(255, 255, 255), rgb(20, 20, 20))
    dx = [0.0, 0.0, 0.0, 0.0, 2.0, 0.0, 0.0, 0.0, 0.0]
    dy = [0.0, 0.0, 0.0, 0.0, -2.0, 0.0, 0.0, 0.0, 0.0]
    w = img.meshWarp(2, 2, dx, dy)
    print(w.width, w.height)
}
```

### `Image.barrelDistort`

```up
func Image.barrelDistort(k1: float, k2: float = 0.0, bg: Color = Color(0, 0, 0, 0)) -> Image
```

Apply Brown-Conrady radial barrel (k1 > 0) or pincushion (k1 < 0) lens distortion around the image center.

**Parameters**

- `k1`: Primary radial distortion coefficient (e.g. 0.25 barrel, -0.25 pincushion).
- `k2`: Secondary quartic radial distortion coefficient (default 0.0).
- `bg`: Fill Color for exposed edges.

**Returns**: Lens-distorted Image.

```up
import { genCheckerboard, rgb } from up.image
func main() {
    d = genCheckerboard(16, 16, 4, rgb(255, 255, 255), rgb(30, 30, 40)).barrelDistort(0.25)
    print(d.width, d.height)
}
```

### `wrapUvCoord`

```up
func wrapUvCoord(t: float, wrap: int) -> float
```

Wrap a normalized UV coordinate into [0.0, 1.0] using WrapMode (Clamp, Repeat, or Mirror).

**Parameters**

- `t`: Input texture coordinate.
- `wrap`: WrapMode enum value.

**Returns**: Wrapped coordinate in [0.0, 1.0].

### `Image.sampleUv`

```up
func Image.sampleUv(u: float, v: float, wrap: int = WrapMode.Clamp) -> Color
```

Sample this Image as a normalized 2D texture at coordinates (u, v) in [0.0, 1.0] using bilinear interpolation and WrapMode.

**Parameters**

- `u`: Normalized horizontal UV coordinate.
- `v`: Normalized vertical UV coordinate.
- `wrap`: WrapMode enum value (Clamp, Repeat, Mirror; default WrapMode.Clamp).

**Returns**: Bilinearly sampled RGBA8 Color.

```up
import { WrapMode, genCheckerboard, rgb } from up.image
func main() {
    tex = genCheckerboard(16, 16, 4, rgb(255, 255, 255), rgb(0, 0, 0))
    c = tex.sampleUv(1.25, 0.5, wrap = WrapMode.Repeat)
    print(c.r, c.g, c.b)
}
```

### `Image.remapUv`

```up
func Image.remapUv(uvMap: Image, wrap: int = WrapMode.Clamp) -> Image
```

Remap this texture Image using a UV pass Image where Red encodes U in [0, 255] and Green encodes V in [0, 255].

**Parameters**

- `uvMap`: UV map Image whose R and G channels provide normalized (u, v) lookup coordinates.
- `wrap`: WrapMode enum value (default WrapMode.Clamp).

**Returns**: UV-remapped Image matching uvMap dimensions.

```up
import { genPlasma, imgNew, rgb } from up.image
func main() {
    tex = genPlasma(16, 16, 3.0)
    uv = imgNew(16, 16, rgb(128, 128, 0))
    out = tex.remapUv(uv)
    print(out.width, out.height)
}
```

### `cameraProjectionMatrix`

```up
func cameraProjectionMatrix(cam: Camera3D, w: int, h: int) -> List<float>
```

Compute the 3x3 planar perspective projection homography for a 2D image plane viewed through Camera3D.

**Parameters**

- `cam`: Camera3D viewing parameters (fovDeg, yawDeg, pitchDeg, rollDeg, distance, tx, ty, tz).
- `w`: Viewport width in pixels.
- `h`: Viewport height in pixels.

**Returns**: 9 element row-major 3x3 homography matrix suitable for Image.perspectiveWarp.

```up
import { camera3d, cameraProjectionMatrix } from up.image
func main() {
    hMat = cameraProjectionMatrix(camera3d(45.0, 25.0, -10.0, 0.0, 2.2), 64, 64)
    print(len(hMat))
}
```

### `projectPoint3D`

```up
func projectPoint3D(x: float, y: float, z: float, cam: Camera3D, w: int, h: int) -> List<float>
```

Project a 3D world point (x, y, z) through Camera3D onto a (w, h) viewport, returning [screenX, screenY, cameraDepth].

**Parameters**

- `x`: World X coordinate (normalized plane units).
- `y`: World Y coordinate (normalized plane units).
- `z`: World Z coordinate (depth offset from plane).
- `cam`: Camera3D parameters.
- `w`: Viewport width in pixels.
- `h`: Viewport height in pixels.

**Returns**: 3 element list [screenX, screenY, depthZ].

```up
import { camera3d, projectPoint3D } from up.image
func main() {
    pt = projectPoint3D(0.5, -0.5, 0.0, camera3d(45.0, 20.0, 0.0, 0.0, 2.0), 100, 100)
    print(len(pt), pt[2] > 0.0)
}
```

### `Image.projectCamera`

```up
func Image.projectCamera(cam: Camera3D, outW: int = 0, outH: int = 0, bg: Color = Color(0, 0, 0, 0)) -> Image
```

Project this 2D Image in 3D space through a pinhole Camera3D (yaw/pitch/roll/FOV/distance perspective projection).

**Parameters**

- `cam`: Camera3D configuration.
- `outW`: Output width in pixels (0 keeps source width).
- `outH`: Output height in pixels (0 keeps source height).
- `bg`: Fill Color for empty background regions.

**Returns**: 3D camera-projected Image.

```up
import { camera3d, genCheckerboard, rgb } from up.image
func main() {
    card = genCheckerboard(32, 32, 8, rgb(255, 255, 255), rgb(40, 120, 220))
    proj = card.projectCamera(camera3d(45.0, 25.0, -15.0, 5.0, 2.2))
    print(proj.width, proj.height)
}
```

## Channels, Alpha Masking, Color Curves & FloatTensor

Source: `src/geometry/crop_pad.up`

Extract/split/merge RGBA planes, premultiply/unpremultiply alpha, mask and trim borders, grade tones with Fritsch-Carlson spline curves, levels, exposure, 1D LUTs, color matrices, chroma key, and convert to FloatTensor.

### `FloatTensor`

```up
class FloatTensor
```

Lightweight H x W x C float64 tensor compatible with up.num NdArray memory layout.

**Fields**: `shape: List<int>`, `data: List<float>`, `size: int`

```up
import { imgNew, rgb } from up.image
func main() {
    img = imgNew(4, 4, rgb(128, 64, 32))
    t = img.toNdArray()
    print(t.shape[0], t.shape[1], t.shape[2])
}
```

### `FloatTensor.init`

```up
FloatTensor.init(shape: List<int>, data: List<float>)
```

Construct a FloatTensor with explicit shape dimensions and contiguous float64 values.

**Parameters**

- `shape`: Dimension sizes such as [height, width, 4].
- `data`: Flattened row-major float64 samples.

### `Image.extractChannel`

```up
func Image.extractChannel(ch: int) -> Image
```

Extract a single RGBA channel (0=R, 1=G, 2=B, 3=A) as an opaque grayscale Image.

**Parameters**

- `ch`: Channel index in 0..3.

**Returns**: Grayscale Image containing the selected channel in R, G, B with alpha = 255.

```up
import { imgNew, rgba } from up.image
func main() {
    red = imgNew(8, 8, rgba(200, 100, 50, 255)).extractChannel(0)
    print(red.getPixel(0, 0).r)
}
```

### `Image.splitChannels`

```up
func Image.splitChannels() -> List<Image>
```

Split this Image into 4 single-channel grayscale Images [R, G, B, A].

**Returns**: 4 element List<Image> for Red, Green, Blue, and Alpha planes.

```up
import { imgNew, rgba } from up.image
func main() {
    planes = imgNew(4, 4, rgba(10, 20, 30, 40)).splitChannels()
    print(planes[0].getPixel(0, 0).r, planes[3].getPixel(0, 0).r)
}
```

### `mergeChannels`

```up
func mergeChannels(r: Image, g: Image, b: Image, a: Image) -> Image
```

Merge 4 same-sized channel Images (reading the red byte of each) into a single RGBA8 Image.

**Parameters**

- `r`: Red channel Image.
- `g`: Green channel Image.
- `b`: Blue channel Image.
- `a`: Alpha channel Image.

**Returns**: Combined RGBA8 Image.

```up
import { imgNew, mergeChannels, rgba } from up.image
func main() {
    ch = imgNew(4, 4, rgba(10, 20, 30, 255)).splitChannels()
    rebuilt = mergeChannels(ch[0], ch[1], ch[2], ch[3])
    print(rebuilt.getPixel(0, 0).g)
}
```

### `Image.premultiplyAlpha`

```up
func Image.premultiplyAlpha() -> Image
```

Premultiply RGB channels by alpha across the entire Image.

**Returns**: Premultiplied-alpha Image.

```up
import { imgNew, rgba } from up.image
func main() {
    pm = imgNew(4, 4, rgba(200, 100, 50, 128)).premultiplyAlpha()
    print(pm.getPixel(0, 0).r)
}
```

### `Image.unpremultiplyAlpha`

```up
func Image.unpremultiplyAlpha() -> Image
```

Unpremultiply RGB channels by alpha across the entire Image.

**Returns**: Straight-alpha Image.

```up
import { imgNew, rgba } from up.image
func main() {
    st = imgNew(4, 4, rgba(100, 50, 25, 128)).unpremultiplyAlpha()
    print(st.getPixel(0, 0).r)
}
```

### `Image.applyMask`

```up
func Image.applyMask(mask: Image) -> Image
```

Multiply this Image's alpha channel by the luminance of a grayscale mask Image.

**Parameters**

- `mask`: Mask Image (same size or larger/smaller; out-of-bounds treated as 0).

**Returns**: Masked Image copy.

```up
import { imgNew, rgb } from up.image
func main() {
    img = imgNew(8, 8, rgb(255, 80, 40))
    mask = imgNew(8, 8, rgb(128, 128, 128))
    print(img.applyMask(mask).getPixel(0, 0).a)
}
```

### `Image.compositeOver`

```up
func Image.compositeOver(overlay: Image, ox: int = 0, oy: int = 0, mode: int = BlendMode.Normal, opacity: float = 1.0) -> Image
```

Return a new Image with overlay composited over this Image at (ox, oy) using any BlendMode and opacity (fluent non-mutating variant).

**Parameters**

- `overlay`: Foreground Image.
- `ox`: Horizontal destination offset (default 0).
- `oy`: Vertical destination offset (default 0).
- `mode`: BlendMode enum value (default BlendMode.Normal).
- `opacity`: Global overlay opacity in [0.0, 1.0] (default 1.0).

**Returns**: Newly composited Image.

```up
import { BlendMode, imgNew, rgb } from up.image
func main() {
    out = imgNew(16, 16, rgb(30, 30, 40)).compositeOver(imgNew(8, 8, rgb(255, 120, 40)), ox = 4, oy = 4, mode = BlendMode.Screen)
    print(out.width, out.height)
}
```

### `Image.compositeWithMask`

```up
func Image.compositeWithMask(overlay: Image, mask: Image, ox: int = 0, oy: int = 0, mode: int = BlendMode.Normal) -> Image
```

Composite overlay onto a copy of this Image modulated by a grayscale matte mask Image.

**Parameters**

- `overlay`: Foreground Image.
- `mask`: Grayscale matte Image modulating overlay alpha.
- `ox`: Horizontal offset (default 0).
- `oy`: Vertical offset (default 0).
- `mode`: BlendMode enum value (default BlendMode.Normal).

**Returns**: Newly composited Image.

```up
import { imgNew, rgb } from up.image
func main() {
    base = imgNew(12, 12, rgb(20, 20, 30))
    fg = imgNew(12, 12, rgb(255, 200, 40))
    matte = imgNew(12, 12, rgb(128, 128, 128))
    out = base.compositeWithMask(fg, matte)
    print(out.getPixel(0, 0).r > 20)
}
```

### `Image.boundingBox`

```up
func Image.boundingBox(tolerance: int = 0) -> List<int>
```

Compute the tight content bounding box [x, y, w, h] ignoring border pixels within tolerance of the top-left pixel.

**Parameters**

- `tolerance`: Per-channel difference tolerance in [0, 255] (default 0).

**Returns**: 4 element list [x, y, w, h] of the trimmed bounding box.

```up
import { imgNew, rgb } from up.image
func main() {
    img = imgNew(16, 16, rgb(0, 0, 0))
    img.setPixel(5, 6, rgb(255, 255, 255))
    bb = img.boundingBox()
    print(bb[0], bb[1], bb[2], bb[3])
}
```

### `Image.trim`

```up
func Image.trim(tolerance: int = 0) -> Image
```

Trim uniform border margins matching the top-left corner within tolerance (Sharp.trim / Pillow.getbbox parity).

**Parameters**

- `tolerance`: Per-channel tolerance in [0, 255] (default 0).

**Returns**: Trimmed Image.

```up
import { imgNew, rgb } from up.image
func main() {
    img = imgNew(16, 16, rgb(0, 0, 0))
    img.setPixel(4, 4, rgb(255, 0, 0))
    img.setPixel(7, 8, rgb(255, 0, 0))
    t = img.trim()
    print(t.width, t.height)
}
```

### `Image.autoCrop`

```up
func Image.autoCrop(tolerance: int = 0) -> Image
```

Alias for Image.trim(tolerance) removing uniform margins automatically.

**Parameters**

- `tolerance`: Per-channel tolerance in [0, 255] (default 0).

**Returns**: Auto-cropped Image.

```up
import { imgNew, rgb } from up.image
func main() {
    img = imgNew(12, 12, rgb(0, 0, 0))
    img.setPixel(3, 3, rgb(255, 255, 255))
    print(img.autoCrop().width)
}
```

### `Image.toLinearRgbImage`

```up
func Image.toLinearRgbImage() -> Image
```

Convert every pixel of this sRGB Image into linear-light RGB stored in 8 bit channels.

**Returns**: Linear-light Image.

```up
import { imgNew, rgb } from up.image
func main() {
    lin = imgNew(4, 4, rgb(186, 186, 186)).toLinearRgbImage()
    print(lin.getPixel(0, 0).r)
}
```

### `Image.toSrgbImage`

```up
func Image.toSrgbImage() -> Image
```

Convert every pixel of a linear-light RGB Image back into gamma-encoded sRGB.

**Returns**: sRGB Image.

```up
import { imgNew, rgb } from up.image
func main() {
    srgb = imgNew(4, 4, rgb(128, 128, 128)).toSrgbImage()
    print(srgb.getPixel(0, 0).r)
}
```

### `Image.convertColorSpace`

```up
func Image.convertColorSpace(space: int) -> Image
```

Convert this Image into a target ColorSpace representation encoded in RGBA8 channels.

**Parameters**

- `space`: ColorSpace enum value (Gray, GrayA, Rgb, Rgba, LinearRgb, Hsv, Hsl, Lab, YCbCr, Cmyk).

**Returns**: Converted Image.

```up
import { ColorSpace, imgNew, rgb } from up.image
func main() {
    g = imgNew(4, 4, rgb(100, 150, 200)).convertColorSpace(ColorSpace.Gray)
    print(g.getPixel(0, 0).r)
}
```

### `Image.adjustExposure`

```up
func Image.adjustExposure(ev: float = 0.0) -> Image
```

Adjust photographic exposure in EV stops (multiplying intensity by 2^ev).

**Parameters**

- `ev`: Exposure compensation in stops (e.g. +0.5 brightens, -0.5 darkens).

**Returns**: Exposure-adjusted Image.

```up
import { imgNew, rgb } from up.image
func main() {
    bright = imgNew(8, 8, rgb(100, 100, 100)).adjustExposure(0.5)
    print(bright.getPixel(0, 0).r > 100)
}
```

### `Image.applyLut1d`

```up
func Image.applyLut1d(lutR: List<int>, lutG: List<int>, lutB: List<int>) -> Image
```

Apply separate 256 entry 1D lookup tables to the R, G, and B channels while preserving alpha.

**Parameters**

- `lutR`: 256 entry red LUT.
- `lutG`: 256 entry green LUT.
- `lutB`: 256 entry blue LUT.

**Returns**: Tone-mapped Image.

```up
import { imgNew, rgb } from up.image
func main() {
    lut = listFill(256, 0)
    for i in range(256) { lut[i] = 255 - i }
    inv = imgNew(4, 4, rgb(10, 20, 30)).applyLut1d(lut, lut, lut)
    print(inv.getPixel(0, 0).r)
}
```

### `Image.applyColorMatrix`

```up
func Image.applyColorMatrix(m: List<float>) -> Image
```

Apply a 4x5 RGBA color matrix (20 floats, SVG/Skia ColorMatrix convention: rows for R, G, B, A with offset in column 4 scaled to [0, 255]).

**Parameters**

- `m`: 20 element color matrix [r0..r4, g0..g4, b0..b4, a0..a4].

**Returns**: Color-transformed Image.

```up
import { imgNew, rgb } from up.image
func main() {
    id = [1.0, 0.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0]
    out = imgNew(4, 4, rgb(100, 120, 140)).applyColorMatrix(id)
    print(out.getPixel(0, 0).r)
}
```

### `Image.sepia`

```up
func Image.sepia(amount: float = 1.0) -> Image
```

Apply a warm photographic sepia tone blend with strength in [0.0, 1.0].

**Parameters**

- `amount`: Sepia blend strength in [0.0, 1.0] (default 1.0).

**Returns**: Sepia-toned Image.

```up
import { imgNew, rgb } from up.image
func main() {
    s = imgNew(8, 8, rgb(100, 140, 200)).sepia(0.8)
    print(s.getPixel(0, 0).r >= s.getPixel(0, 0).b)
}
```

### `Image.vignette`

```up
func Image.vignette(strength: float = 0.5, radius: float = 0.75) -> Image
```

Apply a smooth radial edge-darkening vignette filter.

**Parameters**

- `strength`: Edge darkening intensity in [0.0, 1.0] (default 0.5).
- `radius`: Normalized inner radius where darkening begins (default 0.75).

**Returns**: Vignetted Image.

```up
import { imgNew, rgb } from up.image
func main() {
    v = imgNew(16, 16, rgb(200, 200, 200)).vignette(strength = 0.6, radius = 0.5)
    print(v.getPixel(8, 8).r > v.getPixel(0, 0).r)
}
```

### `Image.chromaKey`

```up
func Image.chromaKey(key: Color, threshold: float = 45.0, softness: float = 15.0) -> Image
```

Perform green/blue-screen chroma keying in RGB distance space with smooth alpha feathering.

**Parameters**

- `key`: Key background Color to remove (e.g. rgb(0, 255, 0)).
- `threshold`: Euclidean RGB distance below which alpha becomes 0 (default 45.0).
- `softness`: Feather transition width beyond threshold (default 15.0).

**Returns**: Keyed Image with transparent background.

```up
import { imgNew, rgb } from up.image
func main() {
    img = imgNew(8, 8, rgb(0, 255, 0))
    img.setPixel(4, 4, rgb(255, 40, 40))
    keyed = img.chromaKey(rgb(0, 255, 0))
    print(keyed.getPixel(0, 0).a, keyed.getPixel(4, 4).a)
}
```

### `Image.frozen`

```up
func Image.frozen() -> Image
```

Return an immutable frozen snapshot of this Image using up's native freeze() barrier.

**Returns**: Deeply cloned, frozen Image snapshot.

```up
import { imgNew, rgb } from up.image
func main() {
    snap = imgNew(8, 8, rgb(56, 189, 248)).frozen()
    print(snap.width, snap.height)
}
```

### `Image.toFloatList`

```up
func Image.toFloatList(normalize: bool = true) -> List<float>
```

Export this Image to a flat row-major List<float> in H x W x 4 RGBA order.

**Parameters**

- `normalize`: Scale channel bytes into [0.0, 1.0] when true, or [0.0, 255.0] when false (default true).

**Returns**: Flat List<float> of length width * height * 4.

```up
import { imgNew, rgb } from up.image
func main() {
    arr = imgNew(2, 2, rgb(255, 0, 128)).toFloatList()
    print(len(arr))
}
```

### `Image.toNdArray`

```up
func Image.toNdArray(normalize: bool = true) -> FloatTensor
```

Export this Image to a FloatTensor with shape [height, width, 4] matching up.num NdArray layout.

**Parameters**

- `normalize`: Scale channel values into [0.0, 1.0] when true (default true).

**Returns**: FloatTensor with shape [height, width, 4].

```up
import { imgNew, rgb } from up.image
func main() {
    t = imgNew(4, 3, rgb(100, 150, 200)).toNdArray()
    print(t.shape[0], t.shape[1], t.shape[2])
}
```

### `List<float>.toImage`

```up
func List<float>.toImage(w: int, h: int, channels: int = 4, normalized: bool = true) -> Image
```

Convert a flat List<float> with layout [H, W, channels] (1, 3, or 4 channels) back into an RGBA8 Image.

**Parameters**

- `w`: Target width in pixels.
- `h`: Target height in pixels.
- `channels`: Number of channels per pixel: 1 (Gray), 3 (RGB), or 4 (RGBA) (default 4).
- `normalized`: Treat input floats as [0.0, 1.0] when true or [0.0, 255.0] when false (default true).

**Returns**: Reconstructed RGBA8 Image.

```up
import { imgNew, rgb, toImage } from up.image
func main() {
    raw = imgNew(4, 4, rgb(120, 180, 240)).toFloatList()
    rebuilt = raw.toImage(4, 4)
    print(rebuilt.getPixel(0, 0).g)
}
```

### `FloatTensor.toImage`

```up
func FloatTensor.toImage(normalized: bool = true) -> Image
```

Convert a [H, W, C] FloatTensor back into an RGBA8 Image.

**Parameters**

- `normalized`: Treat tensor values as [0.0, 1.0] when true (default true).

**Returns**: Reconstructed RGBA8 Image.

```up
import { imgNew, rgb, toImage } from up.image
func main() {
    t = imgNew(4, 4, rgb(50, 100, 150)).toNdArray()
    rebuilt = t.toImage()
    print(rebuilt.getPixel(0, 0).b)
}
```

### `Image.setOpacity`

```up
func Image.setOpacity(opacity: float) -> Image
```

Scale the alpha channel of every pixel by a global opacity factor in [0.0, 1.0].

**Parameters**

- `opacity`: Opacity multiplier in [0.0, 1.0].

**Returns**: Image with scaled alpha channel.

```up
import { imgNew, rgb } from up.image
func main() {
    semi = imgNew(8, 8, rgb(255, 100, 50)).setOpacity(0.5)
    print(semi.getPixel(0, 0).a)
}
```

### `Image.withAlpha`

```up
func Image.withAlpha(alpha: int) -> Image
```

Set every pixel's alpha channel to a uniform byte value in [0, 255].

**Parameters**

- `alpha`: Constant alpha byte in [0, 255].

**Returns**: Image with uniform alpha channel.

```up
import { imgNew, rgb } from up.image
func main() {
    out = imgNew(4, 4, rgb(40, 180, 90)).withAlpha(180)
    print(out.getPixel(0, 0).a)
}
```

### `Image.fadeAlpha`

```up
func Image.fadeAlpha(startOpacity: float, endOpacity: float, horizontal: bool = true) -> Image
```

Multiply this Image's alpha channel by a smooth linear opacity gradient from startOpacity to endOpacity.

**Parameters**

- `startOpacity`: Starting opacity in [0.0, 1.0].
- `endOpacity`: Ending opacity in [0.0, 1.0].
- `horizontal`: Fade left-to-right when true, or top-to-bottom when false (default true).

**Returns**: Opacity-faded Image.

```up
import { imgNew, rgb } from up.image
func main() {
    faded = imgNew(16, 8, rgb(255, 255, 255)).fadeAlpha(1.0, 0.0, horizontal = true)
    print(faded.getPixel(0, 0).a > faded.getPixel(15, 0).a)
}
```

### `Image.replaceColor`

```up
func Image.replaceColor(target: Color, replacement: Color, tolerance: float = 32.0, softness: float = 12.0, preserveLuminance: bool = false) -> Image
```

Replace pixels matching target Color within RGB Euclidean distance tolerance with replacement Color (smooth feathered transition).

**Parameters**

- `target`: Source Color to match.
- `replacement`: Destination Color to substitute.
- `tolerance`: Full-replacement RGB Euclidean distance threshold (default 32.0).
- `softness`: Feather transition width beyond tolerance (default 12.0).
- `preserveLuminance`: Preserve the original pixel luminance ratio when replacing (default false).

**Returns**: Color-replaced Image.

```up
import { imgNew, rgb } from up.image
func main() {
    img = imgNew(8, 8, rgb(240, 30, 30))
    recolored = img.replaceColor(rgb(240, 30, 30), rgb(30, 140, 255))
    print(recolored.getPixel(0, 0).b)
}
```

### `Image.replaceHueRange`

```up
func Image.replaceHueRange(minHue: float, maxHue: float, hueShiftDeg: float, satScale: float = 1.0, lightDelta: float = 0.0) -> Image
```

Selectively shift hue, saturation, and lightness only for pixels whose HSL hue falls in [minHue, maxHue] degrees.

**Parameters**

- `minHue`: Lower hue bound in degrees [0, 360].
- `maxHue`: Upper hue bound in degrees [0, 360] (supports wrap-around when minHue > maxHue).
- `hueShiftDeg`: Hue rotation delta in degrees applied to matched pixels.
- `satScale`: Saturation multiplier applied to matched pixels (default 1.0).
- `lightDelta`: Lightness offset in [-1.0, 1.0] applied to matched pixels (default 0.0).

**Returns**: Selectively recolored Image.

```up
import { imgNew, rgb } from up.image
func main() {
    img = imgNew(8, 8, rgb(255, 40, 40))
    blue = img.replaceHueRange(330.0, 30.0, 210.0)
    print(blue.getPixel(0, 0).b > blue.getPixel(0, 0).r)
}
```

### `Image.adjustHsl`

```up
func Image.adjustHsl(hueDeg: float = 0.0, satDelta: float = 0.0, lightDelta: float = 0.0) -> Image
```

Adjust hue (degrees), saturation delta [-1, 1], and lightness delta [-1, 1] in a single HSL pass.

**Parameters**

- `hueDeg`: Hue rotation in degrees (default 0.0).
- `satDelta`: Additive saturation offset in [-1.0, 1.0] (default 0.0).
- `lightDelta`: Additive lightness offset in [-1.0, 1.0] (default 0.0).

**Returns**: HSL-adjusted Image.

```up
import { imgNew, rgb } from up.image
func main() {
    out = imgNew(8, 8, rgb(220, 80, 60)).adjustHsl(120.0, 0.1, 0.05)
    print(out.getPixel(0, 0).g > out.getPixel(0, 0).r)
}
```

### `buildCurveLut`

```up
func buildCurveLut(points: List<float>) -> List<int>
```

Build a smooth 256 entry tone curve lookup table from control points [x0, y0, x1, y1, ...] in [0, 255] using Fritsch-Carlson monotone cubic Hermite interpolation.

**Parameters**

- `points`: Flat list of (x, y) curve control points sorted by ascending x (minimum 2 points / 4 floats).

**Returns**: 256 entry integer LUT clamped to [0, 255].

```up
import { buildCurveLut } from up.image
func main() {
    lut = buildCurveLut([0.0, 0.0, 128.0, 165.0, 255.0, 255.0])
    print(len(lut), lut[128])
}
```

### `Image.adjustCurves`

```up
func Image.adjustCurves(masterPts: List<float>, rPts: List<float> = [], gPts: List<float> = [], bPts: List<float> = []) -> Image
```

Apply Photoshop/GIMP-style smooth tone curves using master RGB control points and optional per-channel R, G, B curves.

**Parameters**

- `masterPts`: Master RGB spline curve points [x0, y0, ...] (empty list leaves master identity).
- `rPts`: Optional Red channel curve points (default empty).
- `gPts`: Optional Green channel curve points (default empty).
- `bPts`: Optional Blue channel curve points (default empty).

**Returns**: Curve-graded Image.

```up
import { imgNew, rgb } from up.image
func main() {
    sCurve = [0.0, 0.0, 64.0, 48.0, 192.0, 212.0, 255.0, 255.0]
    graded = imgNew(8, 8, rgb(128, 128, 128)).adjustCurves(sCurve)
    print(graded.getPixel(0, 0).r)
}
```

### `Image.adjustLevels`

```up
func Image.adjustLevels(inBlack: int = 0, inWhite: int = 255, gamma: float = 1.0, outBlack: int = 0, outWhite: int = 255) -> Image
```

Adjust black point, white point, midtone gamma, and output range (Photoshop Levels / ImageMagick -level parity).

**Parameters**

- `inBlack`: Input black cutoff in [0, 254] (default 0).
- `inWhite`: Input white cutoff in [1, 255] (default 255).
- `gamma`: Midtone gamma exponent (> 0.01, default 1.0).
- `outBlack`: Output black floor in [0, 255] (default 0).
- `outWhite`: Output white ceiling in [0, 255] (default 255).

**Returns**: Levels-adjusted Image.

```up
import { imgNew, rgb } from up.image
func main() {
    out = imgNew(8, 8, rgb(128, 128, 128)).adjustLevels(20, 235, 1.2)
    print(out.getPixel(0, 0).r > 128)
}
```

## 2D Vector Canvas

Source: `src/canvas.up`

Draw anti-aliased SDF rectangles, rounded rects, circles, ellipses, lines, Bezier curves, and polygons with transform and clip stacks.

### `sdfSegmentDist`

```up
func sdfSegmentDist(px: float, py: float, x0: float, y0: float, x1: float, y1: float) -> float
```

Compute the Euclidean signed distance from point (px, py) to the finite line segment (x0, y0)-(x1, y1).

**Parameters**

- `px`: Query point x coordinate.
- `py`: Query point y coordinate.
- `x0`: Segment start x coordinate.
- `y0`: Segment start y coordinate.
- `x1`: Segment end x coordinate.
- `y1`: Segment end y coordinate.

**Returns**: Non-negative Euclidean distance in pixels.

### `glyphBits5x7`

```up
func glyphBits5x7(ch: int) -> List<int>
```

Return the 7 row by 5 bit bitmap glyph mask for an ASCII character code (case-insensitive A-Z, 0-9, and basic punctuation).

**Parameters**

- `ch`: ASCII byte code.

**Returns**: 7 element list of 5 bit row masks.

### `LineCap`

```up
enum LineCap
```

Stroke line endpoint cap styles (Skia / SVG parity).

**Variants**: `Butt`, `Round`, `Square`

### `LineJoin`

```up
enum LineJoin
```

Stroke line segment corner join styles (Skia / SVG parity).

**Variants**: `Miter`, `Round`, `Bevel`

### `Path2D`

```up
class Path2D
```

Vector 2D path builder supporting lines, quadratic/cubic Beziers, arcs, rounded rectangles, and subpaths.

**Fields**: `xs: List<float>`, `ys: List<float>`, `closed: bool`, `curX: float`, `curY: float`, `startX: float`, `startY: float`, `hasCur: bool`

```up
import { Path2D } from up.image
func main() {
    p = Path2D()
    p.moveTo(4.0, 4.0).lineTo(28.0, 4.0).lineTo(16.0, 28.0).close()
    print(len(p.xs))
}
```

### `Path2D.init`

```up
Path2D.init()
```

Construct an empty Path2D.

### `Path2D.moveTo`

```up
Path2D.moveTo(x: float, y: float) -> Path2D
```

Move the path pen to (x, y) starting a contour.

**Parameters**

- `x`: Target X coordinate.
- `y`: Target Y coordinate.

**Returns**: This Path2D for fluent chaining.

### `Path2D.lineTo`

```up
Path2D.lineTo(x: float, y: float) -> Path2D
```

Append a straight line segment to (x, y).

**Parameters**

- `x`: Target X coordinate.
- `y`: Target Y coordinate.

**Returns**: This Path2D for fluent chaining.

### `Path2D.quadTo`

```up
Path2D.quadTo(cx: float, cy: float, x: float, y: float, steps: int = 16) -> Path2D
```

Append a quadratic Bezier curve from the current point through control point (cx, cy) to (x, y).

**Parameters**

- `cx`: Control point X.
- `cy`: Control point Y.
- `x`: End point X.
- `y`: End point Y.
- `steps`: Tessellation subdivision count (default 16).

**Returns**: This Path2D for fluent chaining.

### `Path2D.cubicTo`

```up
Path2D.cubicTo(c1x: float, c1y: float, c2x: float, c2y: float, x: float, y: float, steps: int = 20) -> Path2D
```

Append a cubic Bezier curve from the current point through (c1x, c1y) and (c2x, c2y) to (x, y).

**Parameters**

- `c1x`: First control point X.
- `c1y`: First control point Y.
- `c2x`: Second control point X.
- `c2y`: Second control point Y.
- `x`: End point X.
- `y`: End point Y.
- `steps`: Tessellation subdivision count (default 20).

**Returns**: This Path2D for fluent chaining.

### `Path2D.arc`

```up
Path2D.arc(cx: float, cy: float, r: float, startRad: float, endRad: float, steps: int = 24) -> Path2D
```

Append a circular arc centered at (cx, cy) with radius r from startRad to endRad.

**Parameters**

- `cx`: Center X.
- `cy`: Center Y.
- `r`: Arc radius.
- `startRad`: Starting angle in radians.
- `endRad`: Ending angle in radians.
- `steps`: Segment subdivision count (default 24).

**Returns**: This Path2D for fluent chaining.

### `Path2D.roundedRect`

```up
Path2D.roundedRect(x: float, y: float, w: float, h: float, r: float) -> Path2D
```

Append a rounded rectangle contour at (x, y, w, h) with corner radius r.

**Parameters**

- `x`: Left edge.
- `y`: Top edge.
- `w`: Rectangle width.
- `h`: Rectangle height.
- `r`: Corner radius clamped to min(w, h) / 2.

**Returns**: This Path2D for fluent chaining.

### `Path2D.close`

```up
Path2D.close() -> Path2D
```

Close the current contour by connecting back to the starting point.

**Returns**: This Path2D for fluent chaining.

### `Canvas`

```up
class Canvas
```

2D anti-aliased vector and raster drawing surface backed by an RGBA8 Image with transform stack, stroke styles, and path clipping.

**Fields**: `img: Image`, `clipX: int`, `clipY: int`, `clipW: int`, `clipH: int`, `txA: float`, `txB: float`, `txC: float`, `txD: float`, `txE: float`, `txF: float`, `txStack: List<float>`, `lineCap: int`, `lineJoin: int`, `lineDash: List<float>`, `hasClipMask: bool`, `clipMask: List<int>`

```up
import { Canvas, rgb } from up.image
func main() {
    cv = Canvas(128, 96, rgb(12, 14, 18))
    print(cv.img.width, cv.img.height)
}
```

### `Canvas.init`

```up
Canvas.init(w: int, h: int, bg: Color)
```

Create a new Canvas of size (w, h) cleared to background color bg with a full-surface clip rectangle.

**Parameters**

- `w`: Surface width in pixels.
- `h`: Surface height in pixels.
- `bg`: Initial background fill Color.

### `Canvas.save`

```up
Canvas.save() -> nil
```

Save the current 2D affine transform matrix onto the transform stack.

### `Canvas.restore`

```up
Canvas.restore() -> nil
```

Restore the most recently saved 2D affine transform matrix from the transform stack.

### `Canvas.resetTransform`

```up
Canvas.resetTransform() -> nil
```

Reset the current 2D affine transform matrix to identity.

### `Canvas.translate`

```up
Canvas.translate(tx: float, ty: float) -> nil
```

Post-multiply the active 2D transform by a translation (tx, ty).

**Parameters**

- `tx`: Horizontal offset.
- `ty`: Vertical offset.

### `Canvas.rotate`

```up
Canvas.rotate(rad: float) -> nil
```

Post-multiply the active 2D transform by a counter-clockwise rotation of rad radians.

**Parameters**

- `rad`: Rotation angle in radians.

### `Canvas.scale`

```up
Canvas.scale(sx: float, sy: float) -> nil
```

Post-multiply the active 2D transform by a scale (sx, sy).

**Parameters**

- `sx`: Horizontal scale factor.
- `sy`: Vertical scale factor.

### `Canvas.transformX`

```up
Canvas.transformX(x: float, y: float) -> float
```

Map a local X coordinate through the active 2D affine transform.

**Parameters**

- `x`: Local X coordinate.
- `y`: Local Y coordinate.

**Returns**: Transformed device X coordinate.

### `Canvas.transformY`

```up
Canvas.transformY(x: float, y: float) -> float
```

Map a local Y coordinate through the active 2D affine transform.

**Parameters**

- `x`: Local X coordinate.
- `y`: Local Y coordinate.

**Returns**: Transformed device Y coordinate.

### `Canvas.setLineCap`

```up
Canvas.setLineCap(cap: int) -> nil
```

Configure stroke line endpoint cap style (Butt, Round, Square).

**Parameters**

- `cap`: LineCap enum value.

### `Canvas.setLineJoin`

```up
Canvas.setLineJoin(join: int) -> nil
```

Configure stroke line join style (Miter, Round, Bevel).

**Parameters**

- `join`: LineJoin enum value.

### `Canvas.setLineDash`

```up
Canvas.setLineDash(dashes: List<float>) -> nil
```

Configure stroke dash pattern as alternating [dashLen, gapLen, ...] lengths (empty list for solid stroke).

**Parameters**

- `dashes`: Alternating dash and gap lengths in pixels.

### `Canvas.setClip`

```up
Canvas.setClip(x: int, y: int, w: int, h: int) -> nil
```

Restrict subsequent drawing operations to the clamped clip rectangle (x, y, w, h).

**Parameters**

- `x`: Left edge of the clip region.
- `y`: Top edge of the clip region.
- `w`: Width of the clip region.
- `h`: Height of the clip region.

### `Canvas.resetClip`

```up
Canvas.resetClip() -> nil
```

Reset both rectangular and path clipping masks to the full canvas bounds.

### `Canvas.plotAA`

```up
Canvas.plotAA(x: int, y: int, c: Color, cov: float) -> nil
```

Blend a single anti-aliased pixel at (x, y) scaled by fractional coverage cov in [0.0, 1.0].

**Parameters**

- `x`: Horizontal pixel coordinate.
- `y`: Vertical pixel coordinate.
- `c`: Base Color to plot.
- `cov`: Coverage weight in [0.0, 1.0].

### `Canvas.fillRect`

```up
Canvas.fillRect(x: int, y: int, w: int, h: int, c: Color) -> nil
```

Fill an axis-aligned rectangle (x, y, w, h) with color c respecting the active clip region.

**Parameters**

- `x`: Left edge in pixels.
- `y`: Top edge in pixels.
- `w`: Rectangle width in pixels.
- `h`: Rectangle height in pixels.
- `c`: Fill Color.

### `Canvas.strokeRect`

```up
Canvas.strokeRect(x: int, y: int, w: int, h: int, c: Color, thickness: float) -> nil
```

Stroke the outline of an axis-aligned rectangle (x, y, w, h) with anti-aliased edges.

**Parameters**

- `x`: Left edge in pixels.
- `y`: Top edge in pixels.
- `w`: Rectangle width in pixels.
- `h`: Rectangle height in pixels.
- `c`: Stroke Color.
- `thickness`: Line thickness in pixels.

### `Canvas.fillRoundedRect`

```up
Canvas.fillRoundedRect(x: float, y: float, w: float, h: float, radius: float, c: Color) -> nil
```

Fill an anti-aliased rounded rectangle using an exact signed distance field.

**Parameters**

- `x`: Left edge coordinate.
- `y`: Top edge coordinate.
- `w`: Rectangle width.
- `h`: Rectangle height.
- `radius`: Corner radius clamped to half the shorter side.
- `c`: Fill Color.

### `Canvas.strokeRoundedRect`

```up
Canvas.strokeRoundedRect(x: float, y: float, w: float, h: float, radius: float, c: Color, thickness: float) -> nil
```

Stroke the outline of an anti-aliased rounded rectangle using an exact signed distance field.

**Parameters**

- `x`: Left edge coordinate.
- `y`: Top edge coordinate.
- `w`: Rectangle width.
- `h`: Rectangle height.
- `radius`: Corner radius clamped to half the shorter side.
- `c`: Stroke Color.
- `thickness`: Stroke width in pixels.

### `Canvas.fillCircle`

```up
Canvas.fillCircle(cx: float, cy: float, r: float, c: Color) -> nil
```

Fill an anti-aliased circle centered at (cx, cy) with radius r.

**Parameters**

- `cx`: Center x coordinate.
- `cy`: Center y coordinate.
- `r`: Circle radius in pixels.
- `c`: Fill Color.

### `Canvas.strokeCircle`

```up
Canvas.strokeCircle(cx: float, cy: float, r: float, c: Color, thickness: float) -> nil
```

Stroke an anti-aliased circle outline centered at (cx, cy) with radius r and stroke width thickness.

**Parameters**

- `cx`: Center x coordinate.
- `cy`: Center y coordinate.
- `r`: Circle radius in pixels.
- `c`: Stroke Color.
- `thickness`: Stroke width in pixels.

### `Canvas.fillEllipse`

```up
Canvas.fillEllipse(cx: float, cy: float, rx: float, ry: float, c: Color) -> nil
```

Fill an anti-aliased ellipse centered at (cx, cy) with radii (rx, ry).

**Parameters**

- `cx`: Center x coordinate.
- `cy`: Center y coordinate.
- `rx`: Horizontal semi-axis radius.
- `ry`: Vertical semi-axis radius.
- `c`: Fill Color.

### `Canvas.drawLine`

```up
Canvas.drawLine(x0: float, y0: float, x1: float, y1: float, c: Color, thickness: float) -> nil
```

Draw an anti-aliased line segment from (x0, y0) to (x1, y1) using an SDF capsule.

**Parameters**

- `x0`: Start x coordinate.
- `y0`: Start y coordinate.
- `x1`: End x coordinate.
- `y1`: End y coordinate.
- `c`: Stroke Color.
- `thickness`: Stroke width in pixels.

### `Canvas.drawQuadBezier`

```up
Canvas.drawQuadBezier(x0: float, y0: float, cx: float, cy: float, x1: float, y1: float, c: Color, thickness: float) -> nil
```

Draw an anti-aliased quadratic Bezier curve from (x0, y0) through control point (cx, cy) to (x1, y1).

**Parameters**

- `x0`: Start x coordinate.
- `y0`: Start y coordinate.
- `cx`: Control point x coordinate.
- `cy`: Control point y coordinate.
- `x1`: End x coordinate.
- `y1`: End y coordinate.
- `c`: Stroke Color.
- `thickness`: Stroke width in pixels.

### `Canvas.drawCubicBezier`

```up
Canvas.drawCubicBezier(x0: float, y0: float, c1x: float, c1y: float, c2x: float, c2y: float, x1: float, y1: float, c: Color, thickness: float) -> nil
```

Draw an anti-aliased cubic Bezier curve from (x0, y0) to (x1, y1) using 2 control points.

**Parameters**

- `x0`: Start x coordinate.
- `y0`: Start y coordinate.
- `c1x`: First control point x coordinate.
- `c1y`: First control point y coordinate.
- `c2x`: Second control point x coordinate.
- `c2y`: Second control point y coordinate.
- `x1`: End x coordinate.
- `y1`: End y coordinate.
- `c`: Stroke Color.
- `thickness`: Stroke width in pixels.

### `Canvas.fillPolygon`

```up
Canvas.fillPolygon(xs: List<float>, ys: List<float>, c: Color) -> nil
```

Fill an arbitrary polygon defined by vertex coordinate lists xs and ys using 2x2 supersampled anti-aliasing.

**Parameters**

- `xs`: List of vertex x coordinates (length >= 3).
- `ys`: List of vertex y coordinates matching len(xs).
- `c`: Fill Color.

### `canvasFromImage`

```up
func canvasFromImage(img: Image) -> Canvas
```

Wrap an existing Image in a Canvas without clearing its pixels.

**Parameters**

- `img`: Backing Image to draw onto.

**Returns**: Canvas operating directly on img.

### `Image.draw`

```up
func Image.draw(fn: (Canvas) -> nil) -> Image
```

Declaratively draw onto a cloned copy of this Image using a trailing Canvas block and return the rendered Image.

**Parameters**

- `fn`: Trailing drawing block receiving the Canvas (Canvas) -> nil.

**Returns**: Newly rendered Image copy.

```up
import { imgNew, rgb } from up.image
func main() {
    out = imgNew(48, 32, rgb(12, 14, 18)).draw {
        it.fillRoundedRect(4.0, 4.0, 40.0, 24.0, 6.0, rgb(56, 189, 248))
        it.drawText("UP", 14, 12, 1, rgb(12, 14, 18))
    }
    print(out.width, out.height)
}
```

## Canvas Shapes, Splines, Gradients & Path2D

Source: `src/canvas/paths.up`

Render stars, regular polygons, arcs, Catmull-Rom splines, linear and radial gradients, bitmap text, and Path2D fill, dashed stroke, and anti-aliased clip masks.

### `Canvas.strokeEllipse`

```up
func Canvas.strokeEllipse(cx: float, cy: float, rx: float, ry: float, c: Color, thickness: float) -> nil
```

Stroke the outline of an anti-aliased ellipse centered at (cx, cy) with semi-axes (rx, ry).

**Parameters**

- `cx`: Center x coordinate.
- `cy`: Center y coordinate.
- `rx`: Horizontal semi-axis radius.
- `ry`: Vertical semi-axis radius.
- `c`: Stroke Color.
- `thickness`: Stroke width in pixels.

### `Canvas.fillTriangle`

```up
func Canvas.fillTriangle(x0: float, y0: float, x1: float, y1: float, x2: float, y2: float, c: Color) -> nil
```

Fill an anti-aliased triangle defined by 3 2D vertices.

**Parameters**

- `x0`: First vertex x coordinate.
- `y0`: First vertex y coordinate.
- `x1`: Second vertex x coordinate.
- `y1`: Second vertex y coordinate.
- `x2`: Third vertex x coordinate.
- `y2`: Third vertex y coordinate.
- `c`: Fill Color.

### `Canvas.strokeTriangle`

```up
func Canvas.strokeTriangle(x0: float, y0: float, x1: float, y1: float, x2: float, y2: float, c: Color, thickness: float) -> nil
```

Stroke the outline of an anti-aliased triangle defined by 3 2D vertices.

**Parameters**

- `x0`: First vertex x coordinate.
- `y0`: First vertex y coordinate.
- `x1`: Second vertex x coordinate.
- `y1`: Second vertex y coordinate.
- `x2`: Third vertex x coordinate.
- `y2`: Third vertex y coordinate.
- `c`: Stroke Color.
- `thickness`: Stroke width in pixels.

### `Canvas.fillRegularPolygon`

```up
func Canvas.fillRegularPolygon(cx: float, cy: float, r: float, sides: int, rotRad: float, c: Color) -> nil
```

Fill a regular n-sided polygon centered at (cx, cy) with circumradius r and rotation rotRad.

**Parameters**

- `cx`: Center x coordinate.
- `cy`: Center y coordinate.
- `r`: Circumradius in pixels.
- `sides`: Number of sides (>= 3).
- `rotRad`: Rotation offset in radians.
- `c`: Fill Color.

### `Canvas.fillStar`

```up
func Canvas.fillStar(cx: float, cy: float, outerR: float, innerR: float, points: int, rotRad: float, c: Color) -> nil
```

Fill an anti-aliased star polygon centered at (cx, cy) alternating between outerR and innerR.

**Parameters**

- `cx`: Center x coordinate.
- `cy`: Center y coordinate.
- `outerR`: Outer tip radius in pixels.
- `innerR`: Inner valley radius in pixels.
- `points`: Number of star points (>= 3).
- `rotRad`: Starting rotation angle in radians.
- `c`: Fill Color.

### `Canvas.drawArc`

```up
func Canvas.drawArc(cx: float, cy: float, r: float, startRad: float, endRad: float, c: Color, thickness: float, steps: int = 32) -> nil
```

Draw an anti-aliased circular arc centered at (cx, cy) from startRad to endRad.

**Parameters**

- `cx`: Center x coordinate.
- `cy`: Center y coordinate.
- `r`: Arc radius in pixels.
- `startRad`: Starting angle in radians.
- `endRad`: Ending angle in radians.
- `c`: Stroke Color.
- `thickness`: Stroke width in pixels.
- `steps`: Polyline subdivision steps (default 32).

### `Canvas.drawPolyline`

```up
func Canvas.drawPolyline(xs: List<float>, ys: List<float>, c: Color, thickness: float) -> nil
```

Draw an open anti-aliased polyline connecting sequential points (xs[i], ys[i]).

**Parameters**

- `xs`: List of x coordinates (length >= 2).
- `ys`: List of y coordinates matching len(xs).
- `c`: Stroke Color.
- `thickness`: Stroke width in pixels.

### `Canvas.drawSpline`

```up
func Canvas.drawSpline(xs: List<float>, ys: List<float>, c: Color, thickness: float, stepsPerSeg: int = 16) -> nil
```

Draw a smooth Catmull-Rom cubic spline passing directly through all control points (xs[i], ys[i]).

**Parameters**

- `xs`: List of x coordinates (length >= 2).
- `ys`: List of y coordinates matching len(xs).
- `c`: Stroke Color.
- `thickness`: Stroke width in pixels.
- `stepsPerSeg`: Subdivision steps per spline segment (default 16).

### `Canvas.strokePolygon`

```up
func Canvas.strokePolygon(xs: List<float>, ys: List<float>, c: Color, thickness: float) -> nil
```

Stroke the closed outline of an arbitrary polygon defined by vertex coordinate lists xs and ys.

**Parameters**

- `xs`: List of vertex x coordinates (length >= 3).
- `ys`: List of vertex y coordinates matching len(xs).
- `c`: Stroke Color.
- `thickness`: Stroke width in pixels.

### `Canvas.fillLinearGradient`

```up
func Canvas.fillLinearGradient(x: int, y: int, w: int, h: int, c0: Color, c1: Color, horizontal: bool) -> nil
```

Fill a rectangle (x, y, w, h) with a horizontal or vertical linear gradient from c0 to c1.

**Parameters**

- `x`: Left edge in pixels.
- `y`: Top edge in pixels.
- `w`: Rectangle width in pixels.
- `h`: Rectangle height in pixels.
- `c0`: Start Color.
- `c1`: End Color.
- `horizontal`: When true, interpolates left to right; when false, top to bottom.

### `Canvas.fillRadialGradient`

```up
func Canvas.fillRadialGradient(cx: float, cy: float, r: float, cInner: Color, cOuter: Color) -> nil
```

Fill a circular radial gradient centered at (cx, cy) with radius r transitioning from cInner to cOuter.

**Parameters**

- `cx`: Center x coordinate.
- `cy`: Center y coordinate.
- `r`: Outer radius in pixels.
- `cInner`: Center Color at distance 0.
- `cOuter`: Perimeter Color at distance r.

### `Canvas.measureTextWidth`

```up
func Canvas.measureTextWidth(text: str, scale: int) -> int
```

Measure the pixel width of a string rendered with the built-in 5x7 bitmap font at integer scale.

**Parameters**

- `text`: Input ASCII string.
- `scale`: Integer pixel scale factor (minimum 1).

**Returns**: Rendered width in pixels.

### `Canvas.drawText`

```up
func Canvas.drawText(text: str, x: int, y: int, scale: int, c: Color) -> nil
```

Render ASCII text at top-left coordinate (x, y) using the built-in 5x7 bitmap font.

**Parameters**

- `text`: Input ASCII string.
- `x`: Left coordinate in pixels.
- `y`: Top coordinate in pixels.
- `scale`: Integer pixel scale factor (minimum 1).
- `c`: Text Color.

```up
import { Canvas, rgb } from up.image
func main() {
    cv = Canvas(240, 80, rgb(12, 14, 18))
    cv.drawText("UP.IMAGE", 24, 24, 3, rgb(255, 255, 255))
    print(cv.measureTextWidth("UP.IMAGE", 3))
}
```

### `Canvas.measureTextHeight`

```up
func Canvas.measureTextHeight(scale: int = 1) -> int
```

Measure the height in pixels of a single line of text rendered with the built-in 5x7 font at scale.

**Parameters**

- `scale`: Integer pixel scale factor (default 1).

**Returns**: Height in pixels (7 * max(1, scale)).

### `Canvas.measureTextBox`

```up
func Canvas.measureTextBox(text: str, scale: int = 1) -> List<int>
```

Measure both width and height [w, h] of text rendered at the given integer scale.

**Parameters**

- `text`: Input string.
- `scale`: Integer pixel scale factor (default 1).

**Returns**: 2 element list [widthPx, heightPx].

### `Canvas.drawStyledSegment`

```up
func Canvas.drawStyledSegment(x0: float, y0: float, x1: float, y1: float, c: Color, thickness: float) -> nil
```

Draw a single anti-aliased line segment honoring the active LineCap style.

**Parameters**

- `x0`: Start X in device coordinates.
- `y0`: Start Y in device coordinates.
- `x1`: End X in device coordinates.
- `y1`: End Y in device coordinates.
- `c`: Stroke Color.
- `thickness`: Stroke width in pixels.

### `Canvas.fillPath`

```up
func Canvas.fillPath(c: Color, build: (Path2D) -> nil) -> Canvas
```

Fill a vector Path2D constructed via a trailing block, respecting the active 2D transform stack and clip mask.

**Parameters**

- `c`: Fill Color.
- `build`: Trailing-block path builder (Path2D) -> nil.

**Returns**: This Canvas for fluent chaining.

```up
import { Canvas, rgb } from up.image
func main() {
    cv = Canvas(48, 48, rgb(12, 14, 18))
    _ = cv.fillPath(rgb(56, 189, 248)) { p => p.moveTo(8.0, 8.0).lineTo(40.0, 8.0).lineTo(24.0, 40.0).close() }
    print(cv.img.getPixel(24, 20).b > 100)
}
```

### `Canvas.strokePath`

```up
func Canvas.strokePath(c: Color, thickness: float = 1.5, build: (Path2D) -> nil) -> Canvas
```

Stroke a vector Path2D constructed via a trailing block, honoring the active transform stack, LineCap, LineJoin, and LineDash pattern.

**Parameters**

- `c`: Stroke Color.
- `thickness`: Stroke width in pixels (default 1.5).
- `build`: Trailing-block path builder (Path2D) -> nil.

**Returns**: This Canvas for fluent chaining.

```up
import { Canvas, rgb } from up.image
func main() {
    cv = Canvas(48, 48, rgb(12, 14, 18))
    _ = cv.strokePath(rgb(255, 255, 255), thickness = 2.0) { p => p.moveTo(4.0, 24.0).cubicTo(16.0, 4.0, 32.0, 44.0, 44.0, 24.0) }
    print(cv.img.width)
}
```

### `Canvas.clipPath`

```up
func Canvas.clipPath(build: (Path2D) -> nil) -> Canvas
```

Activate an anti-aliased clipping mask from a vector Path2D constructed via a trailing block.

**Parameters**

- `build`: Trailing-block path builder (Path2D) -> nil.

**Returns**: This Canvas for fluent chaining.

```up
import { Canvas, rgb } from up.image
func main() {
    cv = Canvas(32, 32, rgb(0, 0, 0))
    _ = cv.clipPath { p => p.roundedRect(4.0, 4.0, 24.0, 24.0, 6.0) }
    cv.fillRect(0, 0, 32, 32, rgb(255, 80, 40))
    print(cv.img.getPixel(0, 0).r, cv.img.getPixel(16, 16).r)
}
```

## SVG Rasterizer & Anti-Aliased Watermarks

Source: `src/canvas/svg.up`

Rasterize SVG documents with viewBox scaling, shapes, paths, and text, and stamp 2x-supersampled rotated/tiled text and scaled logo watermarks.

### `WatermarkPos`

```up
enum WatermarkPos
```

Anchor positions for placing text or image watermarks on a target Image.

**Variants**: `TopLeft`, `TopRight`, `BottomLeft`, `BottomRight`, `Center`

### `svgReadAttr`

```up
func svgReadAttr(tag: str, attr: str) -> str
```

Extract an XML attribute value (e.g. fill="#ff0000") from an SVG element tag string.

**Parameters**

- `tag`: Raw XML tag contents.
- `attr`: Attribute name.

**Returns**: Unquoted attribute value or empty string when absent.

### `svgAttrFloat`

```up
func svgAttrFloat(tag: str, attr: str, fallback: float) -> float
```

Parse a float attribute from an SVG tag, returning fallback when missing or empty.

**Parameters**

- `tag`: Raw XML tag contents.
- `attr`: Attribute name.
- `fallback`: Default float when attribute is absent.

**Returns**: Parsed float value.

### `svgParseColor`

```up
func svgParseColor(raw: str, opacity: float = 1.0) -> Color
```

Parse a basic SVG color attribute (hex, named color, or "none") with optional opacity multiplier.

**Parameters**

- `raw`: Color string attribute.
- `opacity`: Opacity multiplier in [0.0, 1.0].

**Returns**: Parsed Color (alpha 0 when "none" or empty).

### `svgParseNums`

```up
func svgParseNums(s: str) -> List<float>
```

Split whitespace/comma-separated numeric coordinates from SVG points or path data strings.

**Parameters**

- `s`: Coordinate sequence string.

**Returns**: List of parsed float numbers.

### `svgBuildPathData`

```up
func svgBuildPathData(p: Path2D, dStr: str) -> nil
```

Internal helper dispatching SVG path commands (M/L/H/V/Q/C/Z) onto a Path2D builder.

**Parameters**

- `p`: Destination Path2D instance.
- `dStr`: Raw SVG d="..." attribute string.

### `svgDrawElement`

```up
func svgDrawElement(cv: Canvas, tag: str, sx: float, sy: float, tx: float, ty: float) -> nil
```

Internal helper drawing one parsed SVG shape tag onto Canvas cv with viewBox scaling (sx, sy, tx, ty).

**Parameters**

- `cv`: Target Canvas.
- `tag`: Parsed XML tag string without angle brackets.
- `sx`: Horizontal viewBox scale.
- `sy`: Vertical viewBox scale.
- `tx`: Horizontal viewBox offset.
- `ty`: Vertical viewBox offset.

### `rasterizeSvg`

```up
func rasterizeSvg(svg: str) -> Image
```

Rasterize an SVG vector document supporting <svg> (with width/height/viewBox), <rect>, <circle>, <ellipse>, <line>, <polygon>, <polyline>, <path d="M L H V Q C Z">, and <text>.

**Parameters**

- `svg`: Raw SVG XML string.

**Returns**: Rasterized RGBA8 Image.

```up
import { rasterizeSvg } from up.image
func main() {
    img = rasterizeSvg("<svg width=\"48\" height=\"48\"><rect x=\"4\" y=\"4\" width=\"40\" height=\"40\" rx=\"6\" fill=\"#38bdf8\"/><circle cx=\"24\" cy=\"24\" r=\"10\" fill=\"#ffffff\"/></svg>")
    print(img.width, img.height)
}
```

### `watermarkAnchor`

```up
func watermarkAnchor(dw: int, dh: int, sw: int, sh: int, position: int, margin: int) -> List<int>
```

Compute anchor offset [ox, oy] for placing a stamp of size (sw, sh) on (dw, dh) with margin.

**Parameters**

- `dw`: Destination image width.
- `dh`: Destination image height.
- `sw`: Stamp width.
- `sh`: Stamp height.
- `position`: WatermarkPos enum value.
- `margin`: Edge margin in pixels.

**Returns**: 2 element list [ox, oy].

### `Image.watermarkText`

```up
func Image.watermarkText(text: str, opacity: float = 0.35, position: int = WatermarkPos.BottomRight, scale: int = 2, color: Color = Color(255, 255, 255, 255), tile: bool = false, angleDeg: float = 0.0, margin: int = 12) -> Image
```

Stamp an anti-aliased text watermark (optionally rotated and diagonally tiled) onto a cloned copy of this Image. Renders at 2x supersampling with drop-shadow edge contrast and smooth bilinear downsampling for crisp typography.

**Parameters**

- `text`: Watermark text string.
- `opacity`: Global opacity in [0.0, 1.0] (default 0.35).
- `position`: WatermarkPos anchor enum (default WatermarkPos.BottomRight).
- `scale`: Integer text scale >= 1 (default 2).
- `color`: Foreground text Color (default opaque white).
- `tile`: When true, tiles the watermark diagonally across the entire image (default false).
- `angleDeg`: Rotation angle in degrees when tiled or rotated (default 0.0; when tile=true defaults visually well with -25.0).
- `margin`: Edge margin in pixels (default 12).

**Returns**: Watermarked Image copy.

```up
import { WatermarkPos, imgNew, rgb } from up.image
func main() {
    out = imgNew(120, 60, rgb(24, 30, 48)).watermarkText("UP.IMAGE", opacity = 0.5, position = WatermarkPos.Center)
    print(out.width, out.height)
}
```

### `Image.watermarkImage`

```up
func Image.watermarkImage(logo: Image, opacity: float = 0.4, position: int = WatermarkPos.BottomRight, margin: int = 12, scale: float = 1.0) -> Image
```

Stamp an anti-aliased logo/image watermark onto a cloned copy of this Image with scaling, positioning, and opacity.

**Parameters**

- `logo`: Watermark overlay Image (supports alpha transparency).
- `opacity`: Global opacity in [0.0, 1.0] (default 0.4).
- `position`: WatermarkPos anchor enum (default WatermarkPos.BottomRight).
- `margin`: Edge margin in pixels (default 12).
- `scale`: Scale multiplier applied to logo (> 0.0, default 1.0).

**Returns**: Watermarked Image copy.

## Gradients & Mesh Gradients

Source: `src/gradient.up`

Generate angled multi-stop linear, radial, and conic gradients, Catmull-Rom bicubic grid mesh gradients with optional control-node warping, and organic scattered RBF mesh gradients in linear light.

### `GradientStop`

```up
class GradientStop
```

Single color stop along a normalized [0.0, 1.0] gradient ramp.

**Fields**: `pos: float`, `color: Color`

### `GradientStop.init`

```up
GradientStop.init(pos: float, color: Color)
```

Construct a GradientStop at normalized position pos in [0.0, 1.0].

**Parameters**

- `pos`: Normalized stop position clamped to [0.0, 1.0].
- `color`: RGBA8 Color at this stop.

### `gradientStop`

```up
func gradientStop(pos: float, color: Color) -> GradientStop
```

Construct a GradientStop at normalized position pos with color c.

**Parameters**

- `pos`: Normalized stop position in [0.0, 1.0].
- `color`: Stop Color.

**Returns**: GradientStop instance.

```up
import { gradientStop, rgb } from up.image
func main() {
    s = gradientStop(0.5, rgb(56, 189, 248))
    print(s.pos, s.color.b)
}
```

### `MeshPoint`

```up
class MeshPoint
```

Control point for organic scattered-point mesh gradients in normalized [0.0, 1.0] coordinates.

**Fields**: `x: float`, `y: float`, `color: Color`, `radius: float`

### `MeshPoint.init`

```up
MeshPoint.init(x: float, y: float, color: Color, radius: float = 0.45)
```

Create a scattered mesh control point at normalized coordinates (x, y) with influence radius.

**Parameters**

- `x`: Horizontal position in [0.0, 1.0].
- `y`: Vertical position in [0.0, 1.0].
- `color`: RGBA8 Color anchored at this control point.
- `radius`: Influence radius controlling falloff softness (default 0.45).

### `meshPoint`

```up
func meshPoint(x: float, y: float, color: Color, radius: float = 0.45) -> MeshPoint
```

Construct a MeshPoint for scattered organic mesh gradients.

**Parameters**

- `x`: Horizontal normalized coordinate in [0.0, 1.0].
- `y`: Vertical normalized coordinate in [0.0, 1.0].
- `color`: Control point Color.
- `radius`: Influence falloff radius (default 0.45).

**Returns**: MeshPoint instance.

```up
import { meshPoint, rgb } from up.image
func main() {
    pt = meshPoint(0.25, 0.75, rgb(244, 63, 94), 0.5)
    print(pt.color.r)
}
```

### `gradSrgbToLinTable`

```up
func gradSrgbToLinTable() -> List<float>
```

Precompute a 256 entry sRGB-to-linear lookup table for zero-pow linear-light gradient interpolation.

**Returns**: 256 entry float list mapping [0..255] to linear [0.0..1.0].

### `gradLinToSrgbTable`

```up
func gradLinToSrgbTable() -> List<int>
```

Precompute a 4096 entry linear-to-sRGB byte lookup table for fast encoding without per-pixel pow().

**Returns**: 4096 entry int list mapping quantized linear [0..4095] to sRGB byte [0..255].

### `buildGradientLut`

```up
func buildGradientLut(stops: List<GradientStop>, linearLight: bool = false) -> List<int>
```

Sort and bake multi-stop GradientStop entries into a 1024 entry packed RGBA32 lookup table.

**Parameters**

- `stops`: List of GradientStop entries.
- `linearLight`: Interpolate RGB channels in linear light when true.

**Returns**: 1024 entry packed RGBA32 color ramp list.

### `linearGradStrip`

```up
func linearGradStrip(dp: Ptr, lutPtr: Ptr, w: int, h: int, dx: float, dy: float, baseT: float, y0: int, y1: int) -> int
```

Worker kernel: render angled multi-stop linear gradient rows [y0, y1) using a 1024 entry LUT.

**Parameters**

- `dp`: Destination List<int> raw pointer.
- `lutPtr`: 1024 entry packed RGBA32 LUT pointer.
- `w`: Image width.
- `h`: Image height.
- `dx`: Normalized direction X per pixel.
- `dy`: Normalized direction Y per pixel.
- `baseT`: Starting t value at (0, 0).
- `y0`: Inclusive start row.
- `y1`: Exclusive end row.

**Returns**: Number of rows rendered.

### `genLinearGradient`

```up
func genLinearGradient(w: int, h: int, angleDeg: float, stops: List<GradientStop>, linearLight: bool = true) -> Image
```

Generate a multi-stop linear gradient image at an arbitrary angle in degrees.

**Parameters**

- `w`: Output image width.
- `h`: Output image height.
- `angleDeg`: Gradient angle in degrees (0 = left-to-right, 90 = top-to-bottom).
- `stops`: List of GradientStop control stops.
- `linearLight`: Interpolate colors in linear light when true (default true).

**Returns**: Generated RGBA8 gradient Image.

```up
import { genLinearGradient, gradientStop, rgb } from up.image
func main() {
    g = genLinearGradient(64, 32, 45.0, [gradientStop(0.0, rgb(15, 23, 42)), gradientStop(1.0, rgb(56, 189, 248))])
    print(g.width, g.height)
}
```

### `genRadialGradient`

```up
func genRadialGradient(w: int, h: int, cx: float, cy: float, radius: float, stops: List<GradientStop>, linearLight: bool = true) -> Image
```

Generate a multi-stop radial gradient image centered at (cx, cy) with radius r.

**Parameters**

- `w`: Output image width.
- `h`: Output image height.
- `cx`: Center X coordinate in pixels.
- `cy`: Center Y coordinate in pixels.
- `radius`: Outer radius in pixels.
- `stops`: List of GradientStop control stops.
- `linearLight`: Interpolate colors in linear light when true (default true).

**Returns**: Generated RGBA8 radial gradient Image.

```up
import { genRadialGradient, gradientStop, rgb } from up.image
func main() {
    g = genRadialGradient(64, 64, 32.0, 32.0, 32.0, [gradientStop(0.0, rgb(255, 255, 255)), gradientStop(1.0, rgb(15, 23, 42))])
    print(g.width, g.height)
}
```

### `genConicGradient`

```up
func genConicGradient(w: int, h: int, cx: float, cy: float, startAngleDeg: float, stops: List<GradientStop>, linearLight: bool = false) -> Image
```

Generate a multi-stop angular (conic) gradient sweeping 360 degrees around (cx, cy).

**Parameters**

- `w`: Output image width.
- `h`: Output image height.
- `cx`: Center X coordinate in pixels.
- `cy`: Center Y coordinate in pixels.
- `startAngleDeg`: Starting angle offset in degrees.
- `stops`: List of GradientStop control stops.
- `linearLight`: Interpolate colors in linear light when true (default false).

**Returns**: Generated RGBA8 conic gradient Image.

```up
import { genConicGradient, gradientStop, rgb } from up.image
func main() {
    g = genConicGradient(64, 64, 32.0, 32.0, 0.0, [gradientStop(0.0, rgb(255, 0, 0)), gradientStop(0.5, rgb(0, 255, 0)), gradientStop(1.0, rgb(255, 0, 0))])
    print(g.width, g.height)
}
```

### `meshCatmullRom`

```up
func meshCatmullRom(p0: float, p1: float, p2: float, p3: float, t: float) -> float
```

Evaluate Catmull-Rom cubic interpolation across 4 scalar samples at parameter t in [0.0, 1.0].

**Parameters**

- `p0`: Previous control sample.
- `p1`: Left interval endpoint sample.
- `p2`: Right interval endpoint sample.
- `p3`: Next control sample.
- `t`: Normalized interpolation parameter in [0.0, 1.0].

**Returns**: Smoothly interpolated scalar value.

### `meshGridStrip`

```up
func meshGridStrip(dp: Ptr, crPtr: Ptr, cgPtr: Ptr, cbPtr: Ptr, caPtr: Ptr, uxPtr: Ptr, vyPtr: Ptr, l2sPtr: Ptr, cols: int, rows: int, w: int, h: int, useLinear: int, hasWarp: int, y0: int, y1: int) -> int
```

Worker kernel: render bicubic Catmull-Rom mesh gradient rows [y0, y1) directly into packed RGBA32 memory.

**Parameters**

- `dp`: Destination List<int> raw pointer.
- `crPtr`: Grid red channel float buffer pointer (cols * rows).
- `cgPtr`: Grid green channel float buffer pointer (cols * rows).
- `cbPtr`: Grid blue channel float buffer pointer (cols * rows).
- `caPtr`: Grid alpha channel float buffer pointer (cols * rows).
- `uxPtr`: Optional warped U-warp offset grid pointer (cols * rows).
- `vyPtr`: Optional warped V-warp offset grid pointer (cols * rows).
- `l2sPtr`: 4096 entry linear-to-sRGB lookup table pointer.
- `cols`: Mesh grid columns (>= 2).
- `rows`: Mesh grid rows (>= 2).
- `w`: Output image width.
- `h`: Output image height.
- `useLinear`: 1 for linear-light encoding via l2sPtr, 0 for direct sRGB.
- `hasWarp`: 1 when control points have non-uniform coordinate offsets.
- `y0`: Inclusive start row.
- `y1`: Exclusive end row.

**Returns**: Number of rows rendered.

### `MeshGradient`

```up
class MeshGradient
```

2D bicubic Catmull-Rom mesh gradient with configurable cols x rows control lattice and optional node warping.

**Fields**: `cols: int`, `rows: int`, `du: List<float>`, `dv: List<float>`, `colors: List<Color>`, `warped: bool`

### `MeshGradient.init`

```up
MeshGradient.init(cols: int, rows: int, colors: List<Color>)
```

Construct a MeshGradient with cols x rows control points and initial node colors.

**Parameters**

- `cols`: Number of grid columns (>= 2).
- `rows`: Number of grid rows (>= 2).
- `colors`: Flat row-major list of cols * rows Color nodes.

### `MeshGradient.setNode`

```up
MeshGradient.setNode(col: int, row: int, u: float, v: float, c: Color) -> MeshGradient
```

Reposition and recolor a specific control node (col, row) in normalized [0.0, 1.0] UV coordinates.

**Parameters**

- `col`: Grid column index in [0, cols - 1].
- `row`: Grid row index in [0, rows - 1].
- `u`: Target normalized horizontal coordinate in [0.0, 1.0].
- `v`: Target normalized vertical coordinate in [0.0, 1.0].
- `c`: Node Color.

**Returns**: This MeshGradient for chaining.

### `MeshGradient.render`

```up
MeshGradient.render(w: int, h: int, linearLight: bool = true) -> Image
```

Rasterize this bicubic MeshGradient into an RGBA8 Image of size (w, h) using multi-core strips.

**Parameters**

- `w`: Output image width.
- `h`: Output image height.
- `linearLight`: Interpolate RGB in linear light to avoid muddy midtones (default true).

**Returns**: Rendered RGBA8 mesh gradient Image.

### `meshGradient`

```up
func meshGradient(cols: int, rows: int, colors: List<Color>) -> MeshGradient
```

Construct a uniform cols x rows bicubic MeshGradient from a row-major list of colors.

**Parameters**

- `cols`: Grid columns (>= 2).
- `rows`: Grid rows (>= 2).
- `colors`: Flat row-major list of cols * rows Color nodes.

**Returns**: MeshGradient instance.

```up
import { meshGradient, rgb } from up.image
func main() {
    m = meshGradient(2, 2, [rgb(15, 23, 42), rgb(56, 189, 248), rgb(244, 63, 94), rgb(250, 204, 21)])
    img = m.render(64, 64)
    print(img.width, img.height)
}
```

### `genMeshGradient`

```up
func genMeshGradient(w: int, h: int, cols: int, rows: int, colors: List<Color>, linearLight: bool = true) -> Image
```

Generate a smooth bicubic Catmull-Rom grid mesh gradient Image directly from a cols x rows color grid.

**Parameters**

- `w`: Output image width.
- `h`: Output image height.
- `cols`: Mesh columns (>= 2).
- `rows`: Mesh rows (>= 2).
- `colors`: Row-major list of cols * rows Colors.
- `linearLight`: Interpolate RGB in linear light (default true).

**Returns**: Rendered RGBA8 mesh gradient Image.

```up
import { genMeshGradient, rgb } from up.image
func main() {
    img = genMeshGradient(64, 48, 2, 2, [rgb(12, 18, 36), rgb(37, 99, 235), rgb(236, 72, 153), rgb(251, 191, 36)])
    print(img.width, img.height)
}
```

### `meshScatteredStrip`

```up
func meshScatteredStrip(dp: Ptr, pxPtr: Ptr, pyPtr: Ptr, invR2Ptr: Ptr, crPtr: Ptr, cgPtr: Ptr, cbPtr: Ptr, caPtr: Ptr, l2sPtr: Ptr, nPts: int, w: int, h: int, power: float, useLinear: int, y0: int, y1: int) -> int
```

Worker kernel: render scattered organic RBF/IDW mesh gradient rows [y0, y1).

**Parameters**

- `dp`: Destination List<int> raw pointer.
- `pxPtr`: Control point X pointer (n floats).
- `pyPtr`: Control point Y pointer (n floats).
- `invR2Ptr`: Inverse squared radius pointer (n floats).
- `crPtr`: Red channel float pointer (n floats).
- `cgPtr`: Green channel float pointer (n floats).
- `cbPtr`: Blue channel float pointer (n floats).
- `caPtr`: Alpha channel float pointer (n floats).
- `l2sPtr`: 4096 entry linear-to-sRGB lookup table pointer.
- `nPts`: Number of scattered control points.
- `w`: Output width.
- `h`: Output height.
- `power`: Inverse-distance falloff exponent.
- `useLinear`: 1 for linear-light encoding, 0 for sRGB.
- `y0`: Inclusive start row.
- `y1`: Exclusive end row.

**Returns**: Number of rows rendered.

### `genScatteredMeshGradient`

```up
func genScatteredMeshGradient(w: int, h: int, points: List<MeshPoint>, power: float = 2.5, linearLight: bool = true) -> Image
```

Generate an organic free-form scattered-point mesh gradient using smooth inverse-distance RBF weights.

**Parameters**

- `w`: Output image width.
- `h`: Output image height.
- `points`: List of MeshPoint control anchors with (x, y, color, radius).
- `power`: Falloff sharpness exponent (default 2.5; higher values localize color pools).
- `linearLight`: Interpolate RGB in linear light (default true).

**Returns**: Rendered RGBA8 scattered mesh gradient Image.

```up
import { genScatteredMeshGradient, meshPoint, rgb } from up.image
func main() {
    pts = [meshPoint(0.2, 0.2, rgb(56, 189, 248), 0.5), meshPoint(0.8, 0.3, rgb(168, 85, 247), 0.5), meshPoint(0.5, 0.85, rgb(244, 63, 94), 0.5)]
    img = genScatteredMeshGradient(64, 48, pts)
    print(img.width, img.height)
}
```

### `Canvas.fillLinearGradientStops`

```up
func Canvas.fillLinearGradientStops(x: int, y: int, w: int, h: int, angleDeg: float, stops: List<GradientStop>, linearLight: bool = true) -> Canvas
```

Fill a rectangle on the Canvas with an angled multi-stop linear gradient.

**Parameters**

- `x`: Left rectangle offset.
- `y`: Top rectangle offset.
- `w`: Rectangle width.
- `h`: Rectangle height.
- `angleDeg`: Gradient angle in degrees.
- `stops`: List of GradientStop entries.
- `linearLight`: Interpolate RGB in linear light (default true).

**Returns**: This Canvas for chaining.

### `Canvas.fillRadialGradientStops`

```up
func Canvas.fillRadialGradientStops(cx: float, cy: float, radius: float, stops: List<GradientStop>, linearLight: bool = true) -> Canvas
```

Fill the Canvas with a multi-stop radial gradient centered at (cx, cy).

**Parameters**

- `cx`: Center X coordinate.
- `cy`: Center Y coordinate.
- `radius`: Outer gradient radius.
- `stops`: List of GradientStop entries.
- `linearLight`: Interpolate RGB in linear light (default true).

**Returns**: This Canvas for chaining.

### `Canvas.fillConicGradient`

```up
func Canvas.fillConicGradient(cx: float, cy: float, startAngleDeg: float, stops: List<GradientStop>) -> Canvas
```

Fill the Canvas with a multi-stop conic (angular) gradient around (cx, cy).

**Parameters**

- `cx`: Center X coordinate.
- `cy`: Center Y coordinate.
- `startAngleDeg`: Starting angle in degrees.
- `stops`: List of GradientStop entries.

**Returns**: This Canvas for chaining.

### `Canvas.fillMeshGradient`

```up
func Canvas.fillMeshGradient(mesh: MeshGradient, linearLight: bool = true) -> Canvas
```

Render a bicubic MeshGradient onto the Canvas.

**Parameters**

- `mesh`: MeshGradient definition.
- `linearLight`: Interpolate RGB in linear light (default true).

**Returns**: This Canvas for chaining.

### `Canvas.fillScatteredMeshGradient`

```up
func Canvas.fillScatteredMeshGradient(points: List<MeshPoint>, power: float = 2.5, linearLight: bool = true) -> Canvas
```

Render an organic scattered-point mesh gradient onto the Canvas.

**Parameters**

- `points`: List of MeshPoint anchors.
- `power`: Falloff exponent (default 2.5).
- `linearLight`: Interpolate RGB in linear light (default true).

**Returns**: This Canvas for chaining.

## Typography & Glyph Processing

Source: `src/text.up`

Render styled text with strokes, underlines, strikethroughs, drop shadows, gradient fills, texture masking, pair kerning, word wrap, and glyph outline contours.

### `TextAlign`

```up
enum TextAlign
```

Horizontal text alignment options for multi-line layout and styled text rendering.

**Variants**: `Left`, `Center`, `Right`

### `GlyphMetrics`

```up
class GlyphMetrics
```

Glyph metric record describing ink bounds, horizontal advance, bearings, and 5x7 bitmap rows.

**Fields**: `code: int`, `width: int`, `height: int`, `advance: int`, `bearingX: int`, `bearingY: int`, `rows: List<int>`

```up
import { glyphForChar } from up.image
func main() {
    g = glyphForChar(65)
    print(g.width, g.height, g.advance)
}
```

### `GlyphMetrics.init`

```up
GlyphMetrics.init(code: int, width: int, height: int, advance: int, bearingX: int, bearingY: int, rows: List<int>)
```

Construct a GlyphMetrics descriptor for a single character code.

**Parameters**

- `code`: ASCII character code.
- `width`: Ink bounding width in font units.
- `height`: Ink bounding height in font units.
- `advance`: Horizontal advance width in font units.
- `bearingX`: Left ink bearing offset in font units.
- `bearingY`: Top ink bearing offset in font units.
- `rows`: 7 row, 5 bit bitmap mask list.

### `TextStyle`

```up
class TextStyle
```

Rich typographic styling configuration supporting strokes, underline, strikethrough, gradients, shadows, kerning, and alignment.

**Fields**: `scale: int`, `color: Color`, `strokeColor: Color`, `strokeWidth: float`, `underline: bool`, `underlineOffset: int`, `underlineThickness: int`, `strikethrough: bool`, `strikethroughThickness: int`, `letterSpacing: int`, `lineHeight: float`, `useKerning: bool`, `align: int`, `gradientEnabled: bool`, `gradientStart: Color`, `gradientEnd: Color`, `gradientHorizontal: bool`, `shadowColor: Color`, `shadowOffsetX: int`, `shadowOffsetY: int`

```up
import { rgb, textStyle } from up.image
func main() {
    st = textStyle(3, rgb(255, 255, 255))
    st.strokeWidth = 2.0
    st.underline = true
    print(st.scale, st.underline)
}
```

### `TextStyle.init`

```up
TextStyle.init(scale: int, color: Color)
```

Initialize a TextStyle with base pixel scale and foreground fill Color.

**Parameters**

- `scale`: Integer pixel scale factor (>= 1).
- `color`: Foreground fill Color.

### `TextStyle.withStroke`

```up
TextStyle.withStroke(width: float, c: Color) -> TextStyle
```

Enable an anti-aliased glyph stroke/outline around every character.

**Parameters**

- `width`: Stroke width in pixels (> 0.0).
- `c`: Stroke outline Color.

**Returns**: This TextStyle for fluent chaining.

### `TextStyle.withUnderline`

```up
TextStyle.withUnderline(enabled: bool = true, thickness: int = 0, offset: int = 0) -> TextStyle
```

Enable or disable underline decoration beneath each line of text.

**Parameters**

- `enabled`: Turn underline on or off (default true).
- `thickness`: Line thickness in pixels (0 uses scale).
- `offset`: Gap below glyph baseline in pixels (0 uses scale).

**Returns**: This TextStyle for fluent chaining.

### `TextStyle.withStrikethrough`

```up
TextStyle.withStrikethrough(enabled: bool = true, thickness: int = 0) -> TextStyle
```

Enable or disable strikethrough decoration through the vertical midline of text.

**Parameters**

- `enabled`: Turn strikethrough on or off (default true).
- `thickness`: Line thickness in pixels (0 uses scale).

**Returns**: This TextStyle for fluent chaining.

### `TextStyle.withGradient`

```up
TextStyle.withGradient(c0: Color, c1: Color, horizontal: bool = true) -> TextStyle
```

Enable a smooth linear gradient fill across rendered glyph ink.

**Parameters**

- `c0`: Gradient start Color.
- `c1`: Gradient end Color.
- `horizontal`: Interpolate left-to-right when true, top-to-bottom when false (default true).

**Returns**: This TextStyle for fluent chaining.

### `TextStyle.withShadow`

```up
TextStyle.withShadow(dx: int, dy: int, c: Color) -> TextStyle
```

Enable a drop shadow behind rendered glyphs.

**Parameters**

- `dx`: Horizontal shadow offset in pixels.
- `dy`: Vertical shadow offset in pixels.
- `c`: Shadow Color (with alpha).

**Returns**: This TextStyle for fluent chaining.

### `textStyle`

```up
func textStyle(scale: int = 2, color: Color = Color(255, 255, 255, 255)) -> TextStyle
```

Construct a TextStyle with default typographic settings.

**Parameters**

- `scale`: Integer pixel scale factor (default 2).
- `color`: Foreground fill Color (default white).

**Returns**: Newly initialized TextStyle.

```up
import { rgb, textStyle } from up.image
func main() {
    st = textStyle(2, rgb(255, 220, 80)).withStroke(1.5, rgb(20, 20, 20))
    print(st.scale, st.strokeWidth)
}
```

### `extendedGlyphRows`

```up
func extendedGlyphRows(ch: int) -> List<int>
```

Return extended 5x7 glyph row masks supporting A-Z, 0-9, and rich ASCII punctuation.

**Parameters**

- `ch`: ASCII byte code.

**Returns**: 7 element list of 5 bit row masks.

### `glyphForChar`

```up
func glyphForChar(code: int) -> GlyphMetrics
```

Compute full GlyphMetrics (ink bounds, bearings, advance, and bitmap rows) for an ASCII character code.

**Parameters**

- `code`: ASCII character code.

**Returns**: Populated GlyphMetrics instance.

```up
import { glyphForChar } from up.image
func main() {
    g = glyphForChar(73)
    print(g.width, g.advance)
}
```

### `glyphKerning`

```up
func glyphKerning(leftCode: int, rightCode: int) -> int
```

Return the horizontal typographic kerning adjustment (in font units) between 2 adjacent characters.

**Parameters**

- `leftCode`: Left ASCII character code.
- `rightCode`: Right ASCII character code.

**Returns**: Signed kerning delta (e.g. -1 for AV, AW, TA, TO, LT, VA, WA).

```up
import { glyphKerning } from up.image
func main() {
    print(glyphKerning(65, 86), glyphKerning(65, 66))
}
```

### `glyphBitmap`

```up
func glyphBitmap(code: int, scale: int = 2, color: Color = Color(255, 255, 255, 255), strokeWidth: float = 0.0, strokeColor: Color = Color(0, 0, 0, 0)) -> Image
```

Rasterize a single character glyph into a tight RGBA8 Image with optional anti-aliased stroke outline.

**Parameters**

- `code`: ASCII character code.
- `scale`: Integer pixel scale factor (default 2).
- `color`: Foreground fill Color (default white).
- `strokeWidth`: Optional outline width in pixels (default 0.0).
- `strokeColor`: Outline Color (default transparent black).

**Returns**: Rendered glyph Image.

```up
import { glyphBitmap, rgb } from up.image
func main() {
    gImg = glyphBitmap(65, scale = 3, color = rgb(255, 255, 255), strokeWidth = 1.5, strokeColor = rgb(255, 60, 60))
    print(gImg.width, gImg.height)
}
```

### `glyphOutlinePoints`

```up
func glyphOutlinePoints(code: int, scale: float = 2.0) -> List<List<float>>
```

Extract vector boundary contour points [x, y] around the ink pixels of a glyph for outline processing or path tracing.

**Parameters**

- `code`: ASCII character code.
- `scale`: Coordinate scale multiplier (default 2.0).

**Returns**: List of 2 element [x, y] contour points along glyph edges.

```up
import { glyphOutlinePoints } from up.image
func main() {
    pts = glyphOutlinePoints(79, scale = 2.0)
    print(len(pts) > 0)
}
```

### `measureStyledLineWidth`

```up
func measureStyledLineWidth(line: str, style: TextStyle) -> int
```

Measure the pixel width of a single line of text under the given TextStyle (accounting for kerning and letterSpacing).

**Parameters**

- `line`: Single-line text string.
- `style`: TextStyle configuration.

**Returns**: Width in pixels.

### `layoutTextLines`

```up
func layoutTextLines(text: str, style: TextStyle, maxWidth: int = 0) -> List<str>
```

Split text into wrapped lines respecting explicit newlines and optional maxWidth pixel wrapping.

**Parameters**

- `text`: Input string (may contain '\n').
- `style`: TextStyle configuration.
- `maxWidth`: Maximum line width in pixels (<= 0 disables word wrapping and splits only on '\n').

**Returns**: List of laid-out text lines.

```up
import { layoutTextLines, textStyle } from up.image
func main() {
    lines = layoutTextLines("HELLO WORLD FROM UP IMAGE", textStyle(2), 90)
    print(len(lines) >= 2)
}
```

### `measureStyledText`

```up
func measureStyledText(text: str, style: TextStyle) -> List<int>
```

Measure the bounding box [width, height] in pixels of single-line or multi-line text under TextStyle.

**Parameters**

- `text`: Input text string.
- `style`: TextStyle configuration.

**Returns**: 2 element list [width, height] in pixels.

```up
import { measureStyledText, textStyle } from up.image
func main() {
    box = measureStyledText("UP\nIMAGE", textStyle(2))
    print(box[0] > 0, box[1] > 14)
}
```

### `rasterizeTextInkMask`

```up
func rasterizeTextInkMask(w: int, h: int, text: str, x: int, y: int, style: TextStyle) -> List<int>
```

Build an internal binary ink mask covering all glyphs, underline, and strikethrough for styled text rendering.

**Parameters**

- `w`: Target mask width.
- `h`: Target mask height.
- `text`: Text string to rasterize.
- `x`: Left anchor coordinate.
- `y`: Top anchor coordinate.
- `style`: TextStyle configuration.

**Returns**: List<int> of length w * h with 1 on ink pixels and 0 elsewhere.

### `Canvas.drawStyledText`

```up
func Canvas.drawStyledText(text: str, x: int, y: int, style: TextStyle) -> Canvas
```

Render styled text onto this Canvas with full support for strokes/outlines, underline, strikethrough, linear gradient fill, drop shadow, kerning, and multiline alignment.

**Parameters**

- `text`: Text string (supports '\n' for multiple lines).
- `x`: Left X coordinate in pixels.
- `y`: Top Y coordinate in pixels.
- `style`: TextStyle configuration.

**Returns**: This Canvas for fluent chaining.

```up
import { Canvas, rgb, textStyle } from up.image
func main() {
    cv = Canvas(200, 60, rgb(14, 16, 22))
    st = textStyle(3, rgb(255, 255, 255)).withStroke(1.5, rgb(239, 68, 68)).withUnderline()
    _ = cv.drawStyledText("UP.IMAGE", 12, 14, st)
    print(cv.img.width, cv.img.height)
}
```

### `Canvas.drawTextGradient`

```up
func Canvas.drawTextGradient(text: str, x: int, y: int, scale: int, c0: Color, c1: Color, horizontal: bool = true) -> Canvas
```

Convenience helper to render linear-gradient filled text directly onto this Canvas.

**Parameters**

- `text`: Text string to draw.
- `x`: Left X coordinate.
- `y`: Top Y coordinate.
- `scale`: Integer pixel scale factor.
- `c0`: Gradient start Color.
- `c1`: Gradient end Color.
- `horizontal`: Interpolate horizontally when true, vertically when false (default true).

**Returns**: This Canvas for fluent chaining.

```up
import { Canvas, rgb } from up.image
func main() {
    cv = Canvas(160, 48, rgb(12, 12, 16))
    _ = cv.drawTextGradient("GRADIENT", 12, 14, 2, rgb(56, 189, 248), rgb(244, 114, 182))
    print(cv.img.width, cv.img.height)
}
```

### `renderTextMask`

```up
func renderTextMask(w: int, h: int, text: str, x: int, y: int, style: TextStyle) -> Image
```

Render a white-on-black grayscale alpha mask Image of styled text suitable for compositing or stenciling.

**Parameters**

- `w`: Mask width in pixels.
- `h`: Mask height in pixels.
- `text`: Text string to render into the mask.
- `x`: Left X coordinate.
- `y`: Top Y coordinate.
- `style`: TextStyle configuration.

**Returns**: Grayscale alpha-matte Image (255 on ink, 0 elsewhere).

```up
import { renderTextMask, textStyle } from up.image
func main() {
    m = renderTextMask(120, 40, "MASK", 10, 10, textStyle(2))
    print(m.width, m.height)
}
```

### `Image.maskWithText`

```up
func Image.maskWithText(text: str, x: int, y: int, style: TextStyle) -> Image
```

Mask/stencil this Image through styled text glyphs so only pixels inside the text remain opaque.

**Parameters**

- `text`: Stencil text string.
- `x`: Left X coordinate of text.
- `y`: Top Y coordinate of text.
- `style`: TextStyle configuration.

**Returns**: Text-masked Image with transparent background outside glyphs.

```up
import { genPlasma, textStyle } from up.image
func main() {
    tex = genPlasma(120, 48, 4.0)
    stenciled = tex.maskWithText("UP", 20, 12, textStyle(3))
    print(stenciled.getPixel(0, 0).a)
}
```

### `Canvas.drawMaskedText`

```up
func Canvas.drawMaskedText(text: str, x: int, y: int, texture: Image, style: TextStyle) -> Canvas
```

Draw text filled with an arbitrary texture Image onto this Canvas, preserving optional stroke, shadow, underline, and strikethrough.

**Parameters**

- `text`: Text string to draw.
- `x`: Left X coordinate.
- `y`: Top Y coordinate.
- `texture`: Texture Image sampled through the glyph stencil.
- `style`: TextStyle configuration.

**Returns**: This Canvas for fluent chaining.

```up
import { Canvas, genPlasma, rgb, textStyle } from up.image
func main() {
    cv = Canvas(140, 48, rgb(12, 14, 20))
    tex = genPlasma(140, 48, 3.5)
    st = textStyle(3).withStroke(1.5, rgb(255, 255, 255))
    _ = cv.drawMaskedText("TEXT", 14, 12, tex, st)
    print(cv.img.width, cv.img.height)
}
```

## Blurs, Convolution & Sharpening

Source: `src/filter/blur_sharpen.up`

Apply 3x3 and arbitrary 2D convolutions, SWAR separable Gaussian blur, O(1) sliding box blur, motion blur, radial zoom blur, sharpening, unsharp masking, median denoising, and bilateral filtering.

### `convolve3x3`

```up
func convolve3x3(img: Image, kernel: List<float>, divisor: float, bias: float) -> Image
```

Apply a general 3x3 spatial convolution kernel to RGB channels with clamped edge padding, preserving alpha.

**Parameters**

- `img`: Source Image.
- `kernel`: 9 element row-major list of floating point kernel weights.
- `divisor`: Normalization divisor applied to the weighted sum.
- `bias`: Additive offset applied after division.

**Returns**: Filtered Image.

### `convolve2d`

```up
func convolve2d(img: Image, kernel: List<float>, kw: int, kh: int, divisor: float = 1.0, bias: float = 0.0, border: int = BorderMode.Clamp) -> Image
```

Apply an arbitrary kw x kh 2D spatial convolution kernel to RGB channels with configurable BorderMode.

**Parameters**

- `img`: Source Image.
- `kernel`: Row-major list of kw * kh floating-point kernel weights.
- `kw`: Kernel width (positive integer).
- `kh`: Kernel height (positive integer).
- `divisor`: Normalization divisor (default 1.0).
- `bias`: Additive bias applied after division (default 0.0).
- `border`: BorderMode enum value (default BorderMode.Clamp).

**Returns**: Convolved Image preserving alpha.

```up
import { convolve2d, imgNew, rgb } from up.image
func main() {
    img = imgNew(16, 16, rgb(120, 120, 120))
    out = convolve2d(img, [0.0, -1.0, 0.0, -1.0, 5.0, -1.0, 0.0, -1.0, 0.0], 3, 3)
    print(out.getPixel(8, 8).r)
}
```

### `gaussianKernel1D`

```up
func gaussianKernel1D(sigma: float) -> List<float>
```

Build a normalized 1D Gaussian kernel with radius ceil(sigma * 2.5) and minimum sigma 0.3.

**Parameters**

- `sigma`: Standard deviation in pixels.

**Returns**: Normalized 1D weight list summing to 1.0.

### `gaussianPassH`

```up
func gaussianPassH(src: List<int>, tmp: List<int>, w: int, h: int, ki: List<int>, rad: int) -> nil
```

Internal horizontal SWAR fixed-point Gaussian pass for radius 5 or general radius.

**Parameters**

- `src`: Source packed RGBA32 pixel list.
- `tmp`: Intermediate packed RGBA32 pixel list.
- `w`: Image width.
- `h`: Image height.
- `ki`: 16-bit fixed-point symmetric Gaussian weights.
- `rad`: Kernel radius.

### `gaussianPassV`

```up
func gaussianPassV(tmp: List<int>, out: List<int>, w: int, h: int, ki: List<int>, rad: int) -> nil
```

Internal vertical SWAR fixed-point Gaussian pass for radius 5 or general radius.

**Parameters**

- `tmp`: Intermediate packed RGBA32 pixel list.
- `out`: Output packed RGBA32 pixel list.
- `w`: Image width.
- `h`: Image height.
- `ki`: 16-bit fixed-point symmetric Gaussian weights.
- `rad`: Kernel radius.

### `gaussianBlur`

```up
func gaussianBlur(img: Image, sigma: float) -> Image
```

Apply a 2 pass separable Gaussian blur across all RGBA channels using 64 bit SWAR fixed-point accumulation and symmetric tap pairing.

**Parameters**

- `img`: Source Image.
- `sigma`: Standard deviation in pixels.

**Returns**: Blurred Image.

```up
import { gaussianBlur, genPlasma } from up.image
func main() {
    img = genPlasma(64, 48, 3.0)
    soft = gaussianBlur(img, 2.0)
    print(soft.width, soft.height)
}
```

### `boxBlur`

```up
func boxBlur(img: Image, radius: int) -> Image
```

Apply a 2 pass separable uniform box blur with half-window size radius using O(1) sliding sums.

**Parameters**

- `img`: Source Image.
- `radius`: Kernel radius in pixels (minimum 1).

**Returns**: Box-blurred Image.

### `sharpen`

```up
func sharpen(img: Image, amount: float) -> Image
```

Sharpen an image using a 3x3 cross Laplacian boost kernel scaled by amount.

**Parameters**

- `img`: Source Image.
- `amount`: Sharpening strength (typically 0.5 to 2.0).

**Returns**: Sharpened Image.

### `unsharpMask`

```up
func unsharpMask(img: Image, sigma: float, amount: float) -> Image
```

Enhance local contrast by subtracting a Gaussian-blurred copy scaled by amount (unsharp masking).

**Parameters**

- `img`: Source Image.
- `sigma`: Gaussian blur standard deviation in pixels.
- `amount`: Detail amplification factor.

**Returns**: Unsharp-masked Image.

### `medianBlur`

```up
func medianBlur(img: Image, radius: int) -> Image
```

Remove impulse and salt-and-pepper noise using a per-channel square neighborhood median filter.

**Parameters**

- `img`: Source Image.
- `radius`: Neighborhood half-width in pixels (radius 1 uses a 3x3 window).

**Returns**: Median-filtered Image preserving alpha.

```up
import { genPlasma, medianBlur } from up.image
func main() {
    noisy = genPlasma(64, 48, 3.0)
    clean = medianBlur(noisy, 1)
    print(clean.width, clean.height)
}
```

### `bilateralFilter`

```up
func bilateralFilter(img: Image, radius: int, sigmaSpace: float, sigmaColor: float) -> Image
```

Smooth flat regions while preserving sharp edges using a joint spatial and color range bilateral filter.

**Parameters**

- `img`: Source Image.
- `radius`: Neighborhood half-width in pixels.
- `sigmaSpace`: Spatial Gaussian standard deviation in pixels.
- `sigmaColor`: Color-distance Gaussian standard deviation in channel units [0..255].

**Returns**: Edge-preserving smoothed Image.

### `motionBlur`

```up
func motionBlur(img: Image, distance: int = 9, angleDeg: float = 0.0) -> Image
```

Apply a directional linear motion blur of length distance along angleDeg degrees.

**Parameters**

- `img`: Source Image.
- `distance`: Number of samples along the motion blur line (>= 1, default 9).
- `angleDeg`: Motion direction in degrees (0 = horizontal, 90 = vertical, default 0.0).

**Returns**: Motion-blurred Image.

```up
import { genCheckerboard, motionBlur, rgb } from up.image
func main() {
    mb = motionBlur(genCheckerboard(24, 24, 6, rgb(255, 255, 255), rgb(0, 0, 0)), 7, 30.0)
    print(mb.width, mb.height)
}
```

### `radialBlur`

```up
func radialBlur(img: Image, cx: float, cy: float, strength: float = 0.08, samples: int = 12) -> Image
```

Apply a zoom/radial blur radiating outward from focal center (cx, cy).

**Parameters**

- `img`: Source Image.
- `cx`: Focal center X coordinate in pixels.
- `cy`: Focal center Y coordinate in pixels.
- `strength`: Radial zoom blur strength in [0.0, 1.0] (default 0.08).
- `samples`: Number of radial samples per pixel (>= 2, default 12).

**Returns**: Radial-blurred Image.

```up
import { genCheckerboard, radialBlur, rgb } from up.image
func main() {
    rb = radialBlur(genCheckerboard(24, 24, 6, rgb(255, 255, 255), rgb(0, 0, 0)), 12.0, 12.0, 0.1, 8)
    print(rb.width, rb.height)
}
```

### `Image.gaussianBlur`

```up
func Image.gaussianBlur(sigma: float = 1.5) -> Image
```

Apply a separable Gaussian blur to this Image via a fluent receiver extension.

**Parameters**

- `sigma`: Standard deviation in pixels (default 1.5).

**Returns**: Blurred Image.

```up
import { genPlasma } from up.image
func main() {
    out = genPlasma(16, 16, 2.0).gaussianBlur(sigma = 1.2)
    print(out.width, out.height)
}
```

### `Image.boxBlur`

```up
func Image.boxBlur(radius: int = 2) -> Image
```

Apply a separable box blur to this Image via a fluent receiver extension.

**Parameters**

- `radius`: Blur radius in pixels (default 2).

**Returns**: Blurred Image.

### `Image.medianFilter`

```up
func Image.medianFilter(radius: int = 1) -> Image
```

Apply an edge-preserving median filter to this Image via a fluent receiver extension.

**Parameters**

- `radius`: Neighborhood radius (default 1).

**Returns**: Median-filtered Image.

### `Image.bilateralFilter`

```up
func Image.bilateralFilter(radius: int = 2, sigmaSpace: float = 3.0, sigmaColor: float = 30.0) -> Image
```

Apply a bilateral edge-preserving smoothing filter to this Image via a fluent receiver extension.

**Parameters**

- `radius`: Spatial neighborhood radius (default 2).
- `sigmaSpace`: Spatial Gaussian sigma (default 3.0).
- `sigmaColor`: Photometric range sigma (default 30.0).

**Returns**: Bilateral-filtered Image.

### `Image.sharpen`

```up
func Image.sharpen(amount: float = 0.8) -> Image
```

Apply a 3x3 sharpening kernel to this Image via a fluent receiver extension.

**Parameters**

- `amount`: Sharpening strength (default 0.8).

**Returns**: Sharpened Image.

### `Image.unsharpMask`

```up
func Image.unsharpMask(sigma: float = 1.2, amount: float = 0.6) -> Image
```

Apply an unsharp mask filter to this Image via a fluent receiver extension.

**Parameters**

- `sigma`: Gaussian blur radius (default 1.2).
- `amount`: High-frequency boost multiplier (default 0.6).

**Returns**: Sharpened Image.

```up
import { genPlasma } from up.image
func main() {
    out = genPlasma(16, 16, 2.0).unsharpMask(sigma = 1.0, amount = 0.6)
    print(out.width, out.height)
}
```

### `Image.convolve2d`

```up
func Image.convolve2d(kernel: List<float>, kw: int, kh: int, divisor: float = 1.0, bias: float = 0.0, border: int = BorderMode.Clamp) -> Image
```

Apply an arbitrary 2D convolution kernel with border handling to this Image.

**Parameters**

- `kernel`: Row-major kernel weights.
- `kw`: Kernel width.
- `kh`: Kernel height.
- `divisor`: Normalization divisor (default 1.0).
- `bias`: Additive bias (default 0.0).
- `border`: BorderMode enum value (default BorderMode.Clamp).

**Returns**: Convolved Image.

### `Image.motionBlur`

```up
func Image.motionBlur(distance: int = 9, angleDeg: float = 0.0) -> Image
```

Apply directional motion blur to this Image.

**Parameters**

- `distance`: Motion length in pixels (default 9).
- `angleDeg`: Motion angle in degrees (default 0.0).

**Returns**: Motion-blurred Image.

### `Image.radialBlur`

```up
func Image.radialBlur(cx: float, cy: float, strength: float = 0.08, samples: int = 12) -> Image
```

Apply radial zoom blur centered at (cx, cy) to this Image.

**Parameters**

- `cx`: Center X coordinate.
- `cy`: Center Y coordinate.
- `strength`: Blur strength (default 0.08).
- `samples`: Radial sample count (default 12).

**Returns**: Radial-blurred Image.

## Edge Detection, Morphology & Computer Vision

Source: `src/filter/edge_morph.up`

Detect Sobel, Scharr, Prewitt, Laplacian, and Canny edges, run Rect/Ellipse/Cross morphology (erode, dilate, open, close, gradient), exact O(W*H) 2D Euclidean Distance Transform, CLAHE, Otsu/adaptive thresholding, and connected component labeling.

### `StructElem`

```up
enum StructElem
```

Structuring element kernel shapes for morphological operations (erode, dilate, open, close, gradient).

**Variants**: `Rect`, `Ellipse`, `Cross`

### `emboss`

```up
func emboss(img: Image) -> Image
```

Apply a directional 3x3 emboss relief filter biased around mid-gray (128).

**Parameters**

- `img`: Source Image.

**Returns**: Embossed Image.

### `sobelEdges`

```up
func sobelEdges(img: Image) -> Image
```

Detect edges by computing the 3x3 Sobel gradient magnitude on Rec. 709 pixel luminance.

**Parameters**

- `img`: Source Image.

**Returns**: Opaque grayscale edge magnitude Image.

```up
import { genMandelbrot, sobelEdges } from up.image
func main() {
    img = genMandelbrot(64, 48, 32)
    edges = sobelEdges(img)
    print(edges.width, edges.height)
}
```

### `laplacianEdges`

```up
func laplacianEdges(img: Image) -> Image
```

Detect edges using a 4 neighbor 3x3 Laplacian operator on the grayscale image.

**Parameters**

- `img`: Source Image.

**Returns**: Grayscale Laplacian edge response Image.

### `scharrEdges`

```up
func scharrEdges(img: Image) -> Image
```

Compute Scharr gradient edge magnitude using the 3x3 rotationally symmetric Scharr kernels.

**Parameters**

- `img`: Source Image.

**Returns**: Grayscale edge-magnitude Image.

```up
import { genCheckerboard, rgb } from up.image
func main() {
    edges = genCheckerboard(16, 16, 4, rgb(0, 0, 0), rgb(255, 255, 255)).scharr()
    print(edges.width, edges.height)
}
```

### `prewittEdges`

```up
func prewittEdges(img: Image) -> Image
```

Compute Prewitt 3x3 gradient edge magnitude.

**Parameters**

- `img`: Source Image.

**Returns**: Grayscale edge-magnitude Image.

```up
import { genCheckerboard, rgb } from up.image
func main() {
    edges = genCheckerboard(16, 16, 4, rgb(0, 0, 0), rgb(255, 255, 255)).prewitt()
    print(edges.width, edges.height)
}
```

### `cannyEdges`

```up
func cannyEdges(img: Image, lowThresh: float, highThresh: float) -> Image
```

Detect crisp 1 pixel wide edges using the 4 stage Canny edge detector (Gaussian smooth, Sobel gradients, non-maximum suppression, and double-threshold hysteresis).

**Parameters**

- `img`: Source Image.
- `lowThresh`: Weak edge gradient threshold (typically 25.0 to 50.0).
- `highThresh`: Strong edge gradient threshold (typically 70.0 to 140.0).

**Returns**: Opaque binary grayscale edge map Image (0 or 255).

```up
import { cannyEdges, genMandelbrot } from up.image
func main() {
    img = genMandelbrot(64, 48, 32)
    edges = cannyEdges(img, 30.0, 90.0)
    print(edges.width, edges.height)
}
```

### `erode`

```up
func erode(img: Image, radius: int) -> Image
```

Perform morphological erosion with a square kernel of half-width radius, shrinking bright structures.

**Parameters**

- `img`: Source Image.
- `radius`: Neighborhood half-width in pixels (minimum 1).

**Returns**: Eroded Image preserving original alpha.

```up
import { erode, genPlasma } from up.image
func main() {
    img = genPlasma(64, 48, 3.0)
    shrunk = erode(img, 2)
    print(shrunk.width, shrunk.height)
}
```

### `dilate`

```up
func dilate(img: Image, radius: int) -> Image
```

Perform morphological dilation with a square kernel of half-width radius, expanding bright structures.

**Parameters**

- `img`: Source Image.
- `radius`: Neighborhood half-width in pixels (minimum 1).

**Returns**: Dilated Image preserving original alpha.

```up
import { dilate, genPlasma } from up.image
func main() {
    img = genPlasma(64, 48, 3.0)
    expanded = dilate(img, 2)
    print(expanded.width, expanded.height)
}
```

### `erode3x3`

```up
func erode3x3(img: Image) -> Image
```

Perform 3x3 morphological erosion (per-channel neighborhood minimum), shrinking bright structures.

**Parameters**

- `img`: Source Image.

**Returns**: Eroded Image preserving original alpha.

### `dilate3x3`

```up
func dilate3x3(img: Image) -> Image
```

Perform 3x3 morphological dilation (per-channel neighborhood maximum), expanding bright structures.

**Parameters**

- `img`: Source Image.

**Returns**: Dilated Image preserving original alpha.

### `structElemOffsets`

```up
func structElemOffsets(radius: int, shape: int) -> List<int>
```

Internal helper returning flat (dx, dy) offsets for a morphological structuring element of given radius and StructElem shape.

**Parameters**

- `radius`: Positive kernel radius.
- `shape`: StructElem enum value (Rect, Ellipse, Cross).

**Returns**: Flat list [dx0, dy0, dx1, dy1, ...].

### `morphErode`

```up
func morphErode(img: Image, radius: int = 1, shape: int = StructElem.Rect) -> Image
```

Apply morphological erosion (local minimum) with configurable StructElem shape (Rect, Ellipse, Cross).

**Parameters**

- `img`: Source Image.
- `radius`: Structuring element radius (default 1).
- `shape`: StructElem enum value (default StructElem.Rect).

**Returns**: Eroded Image.

```up
import { StructElem, genCheckerboard, rgb } from up.image
func main() {
    out = genCheckerboard(16, 16, 4, rgb(0, 0, 0), rgb(255, 255, 255)).erode(1, StructElem.Cross)
    print(out.width, out.height)
}
```

### `morphDilate`

```up
func morphDilate(img: Image, radius: int = 1, shape: int = StructElem.Rect) -> Image
```

Apply morphological dilation (local maximum) with configurable StructElem shape (Rect, Ellipse, Cross).

**Parameters**

- `img`: Source Image.
- `radius`: Structuring element radius (default 1).
- `shape`: StructElem enum value (default StructElem.Rect).

**Returns**: Dilated Image.

```up
import { StructElem, genCheckerboard, rgb } from up.image
func main() {
    out = genCheckerboard(16, 16, 4, rgb(0, 0, 0), rgb(255, 255, 255)).dilate(1, StructElem.Ellipse)
    print(out.width, out.height)
}
```

### `morphOpen`

```up
func morphOpen(img: Image, radius: int = 1, shape: int = StructElem.Rect) -> Image
```

Apply morphological opening (erode followed by dilate) to remove small bright noise specks.

**Parameters**

- `img`: Source Image.
- `radius`: Structuring element radius (default 1).
- `shape`: StructElem enum value (default StructElem.Rect).

**Returns**: Morphologically opened Image.

### `morphClose`

```up
func morphClose(img: Image, radius: int = 1, shape: int = StructElem.Rect) -> Image
```

Apply morphological closing (dilate followed by erode) to fill small dark holes.

**Parameters**

- `img`: Source Image.
- `radius`: Structuring element radius (default 1).
- `shape`: StructElem enum value (default StructElem.Rect).

**Returns**: Morphologically closed Image.

### `morphGradient`

```up
func morphGradient(img: Image, radius: int = 1, shape: int = StructElem.Rect) -> Image
```

Compute morphological gradient (dilate minus erode) highlighting object outlines.

**Parameters**

- `img`: Source Image.
- `radius`: Structuring element radius (default 1).
- `shape`: StructElem enum value (default StructElem.Rect).

**Returns**: Morphological gradient Image.

### `edt1d`

```up
func edt1d(f: List<float>, n: int) -> List<float>
```

1D exact squared Euclidean distance transform via Felzenszwalb-Huttenlocher lower envelope of parabolas.

**Parameters**

- `f`: Input 1D squared-distance values of length n.
- `n`: Length of slice.

**Returns**: Exact 1D squared distance transform of length n.

### `distanceTransform`

```up
func distanceTransform(img: Image, thresholdVal: int = 128) -> List<float>
```

Compute exact O(W*H) 2D Euclidean Distance Transform from every foreground pixel (luminance >= thresholdVal) to the nearest background pixel.

**Parameters**

- `img`: Source Image.
- `thresholdVal`: Luminance cutoff separating foreground (>= thresholdVal) from background (default 128).

**Returns**: Row-major List<float> of exact Euclidean distances in pixels.

```up
import { distanceTransform, imgNew, rgb } from up.image
func main() {
    im = imgNew(9, 9, rgb(0, 0, 0))
    for y in range(2, 7) { for x in range(2, 7) { im.setPixel(x, y, rgb(255, 255, 255)) } }
    dt = distanceTransform(im, 128)
    print(dt[4 * 9 + 4])
}
```

### `distanceTransformImage`

```up
func distanceTransformImage(img: Image, thresholdVal: int = 128) -> Image
```

Render the exact 2D Euclidean Distance Transform normalized to a grayscale [0, 255] visualization Image.

**Parameters**

- `img`: Source Image.
- `thresholdVal`: Luminance cutoff separating foreground from background (default 128).

**Returns**: Grayscale Image where brightness represents distance to the nearest background pixel.

### `clahe`

```up
func clahe(img: Image, tileGrid: int = 4, clipLimit: float = 2.5) -> Image
```

Apply Contrast Limited Adaptive Histogram Equalization (CLAHE) on luminance with bilinear tile interpolation.

**Parameters**

- `img`: Source Image.
- `tileGrid`: Number of tiles along each axis (default 4).
- `clipLimit`: Histogram bin clip multiplier relative to uniform average (default 2.5).

**Returns**: Locally contrast-enhanced Image.

```up
import { genPlasma } from up.image
func main() {
    eq = genPlasma(32, 32, 2.0).clahe(tileGrid = 4, clipLimit = 2.5)
    print(eq.width, eq.height)
}
```

### `adaptiveThreshold`

```up
func adaptiveThreshold(img: Image, blockSize: int = 11, cOffset: float = 4.0) -> Image
```

Apply local-mean adaptive thresholding using an O(1)-per-pixel integral image.

**Parameters**

- `img`: Source Image.
- `blockSize`: Odd window size (rounded up to odd >= 3, default 11).
- `cOffset`: Constant subtracted from the local mean threshold (default 4.0).

**Returns**: Binary black/white Image.

```up
import { genPlasma } from up.image
func main() {
    bw = genPlasma(24, 24, 2.0).adaptiveThreshold(blockSize = 7, cOffset = 2.0)
    print(bw.width, bw.height)
}
```

### `otsuBinarize`

```up
func otsuBinarize(img: Image) -> Image
```

Automatically binarize an Image using Otsu's optimal global threshold (background <= T, foreground > T).

**Parameters**

- `img`: Source Image.

**Returns**: Binary black/white Image thresholded at img.otsuThreshold() + 1.

### `ufFind`

```up
func ufFind(parent: List<int>, x: int) -> int
```

Internal disjoint-set root finder with path compression for connectedComponents.

**Parameters**

- `parent`: Union-find parent array.
- `x`: Node index.

**Returns**: Root representative index.

### `connectedComponents`

```up
func connectedComponents(img: Image, thresholdVal: int = 128) -> List<int>
```

Label 4 connected foreground components (pixels with luminance >= thresholdVal) using a 2 pass union-find.

**Parameters**

- `img`: Source Image.
- `thresholdVal`: Luminance threshold separating foreground from background (default 128).

**Returns**: Row-major List<int> of length width * height where 0 is background and 1..K are contiguous component IDs.

```up
import { connectedComponents, countConnectedComponents, imgNew, rgb } from up.image
func main() {
    img = imgNew(12, 12, rgb(0, 0, 0))
    img.setPixel(2, 2, rgb(255, 255, 255))
    img.setPixel(9, 9, rgb(255, 255, 255))
    labels = connectedComponents(img, 128)
    print(countConnectedComponents(labels))
}
```

### `countConnectedComponents`

```up
func countConnectedComponents(labels: List<int>) -> int
```

Count the number of distinct foreground components in a label map returned by connectedComponents.

**Parameters**

- `labels`: Label list returned by connectedComponents.

**Returns**: Highest component label (0 when no foreground pixels exist).

### `componentBoundingBoxes`

```up
func componentBoundingBoxes(labels: List<int>, w: int, h: int) -> List<List<int>>
```

Compute per-component bounding boxes [x, y, w, h] for components 1..K in a connectedComponents label map.

**Parameters**

- `labels`: Label map returned by connectedComponents.
- `w`: Image width in pixels.
- `h`: Image height in pixels.

**Returns**: List of [x, y, w, h] boxes ordered by component ID 1..K.

### `Image.emboss`

```up
func Image.emboss() -> Image
```

Apply a directional 3x3 emboss filter to this Image via a fluent receiver extension.

**Returns**: Embossed Image.

### `Image.sobel`

```up
func Image.sobel() -> Image
```

Detect Sobel gradient edges on this Image.

**Returns**: Edge-magnitude Image.

### `Image.scharr`

```up
func Image.scharr() -> Image
```

Detect Scharr gradient edges on this Image.

**Returns**: Edge-magnitude Image.

### `Image.prewitt`

```up
func Image.prewitt() -> Image
```

Detect Prewitt gradient edges on this Image.

**Returns**: Edge-magnitude Image.

### `Image.laplacian`

```up
func Image.laplacian() -> Image
```

Detect Laplacian second-derivative edges on this Image.

**Returns**: Edge-response Image.

### `Image.canny`

```up
func Image.canny(low: float = 30.0, high: float = 90.0) -> Image
```

Detect Canny hysteresis edges on this Image.

**Parameters**

- `low`: Weak edge threshold (default 30.0).
- `high`: Strong edge threshold (default 90.0).

**Returns**: Binary Canny edge map Image.

### `Image.erode`

```up
func Image.erode(radius: int = 1, shape: int = StructElem.Rect) -> Image
```

Apply morphological erosion to this Image with optional structuring element shape.

**Parameters**

- `radius`: Structuring element radius (default 1).
- `shape`: StructElem enum value (default StructElem.Rect).

**Returns**: Eroded Image.

### `Image.dilate`

```up
func Image.dilate(radius: int = 1, shape: int = StructElem.Rect) -> Image
```

Apply morphological dilation to this Image with optional structuring element shape.

**Parameters**

- `radius`: Structuring element radius (default 1).
- `shape`: StructElem enum value (default StructElem.Rect).

**Returns**: Dilated Image.

### `Image.morphOpen`

```up
func Image.morphOpen(radius: int = 1, shape: int = StructElem.Rect) -> Image
```

Apply morphological opening (erode then dilate) to this Image.

**Parameters**

- `radius`: Structuring element radius (default 1).
- `shape`: StructElem enum value (default StructElem.Rect).

**Returns**: Opened Image.

### `Image.morphClose`

```up
func Image.morphClose(radius: int = 1, shape: int = StructElem.Rect) -> Image
```

Apply morphological closing (dilate then erode) to this Image.

**Parameters**

- `radius`: Structuring element radius (default 1).
- `shape`: StructElem enum value (default StructElem.Rect).

**Returns**: Closed Image.

### `Image.morphGradient`

```up
func Image.morphGradient(radius: int = 1, shape: int = StructElem.Rect) -> Image
```

Compute the morphological gradient (dilate minus erode) of this Image.

**Parameters**

- `radius`: Structuring element radius (default 1).
- `shape`: StructElem enum value (default StructElem.Rect).

**Returns**: Morphological gradient Image.

### `Image.distanceTransform`

```up
func Image.distanceTransform(thresholdVal: int = 128) -> List<float>
```

Compute the exact 2D Euclidean Distance Transform of this Image.

**Parameters**

- `thresholdVal`: Luminance threshold (default 128).

**Returns**: Row-major Euclidean distance float map.

### `Image.histogramEqualize`

```up
func Image.histogramEqualize() -> Image
```

Equalize global luminance histogram of this Image (alias for equalizeHistogram).

**Returns**: Histogram-equalized Image.

### `Image.clahe`

```up
func Image.clahe(tileGrid: int = 4, clipLimit: float = 2.5) -> Image
```

Apply Contrast Limited Adaptive Histogram Equalization (CLAHE) to this Image.

**Parameters**

- `tileGrid`: Tile grid count per axis (default 4).
- `clipLimit`: Clipping factor (default 2.5).

**Returns**: Locally contrast-equalized Image.

### `Image.adaptiveThreshold`

```up
func Image.adaptiveThreshold(blockSize: int = 11, cOffset: float = 4.0) -> Image
```

Apply local-mean adaptive thresholding to this Image.

**Parameters**

- `blockSize`: Odd window size (default 11).
- `cOffset`: Mean offset constant (default 4.0).

**Returns**: Binary thresholded Image.

### `Image.otsuBinarize`

```up
func Image.otsuBinarize() -> Image
```

Automatically binarize this Image using Otsu's optimal global threshold.

**Returns**: Binary black/white Image.

### `Image.connectedComponents`

```up
func Image.connectedComponents(thresholdVal: int = 128) -> List<int>
```

Label 4 connected foreground components of this Image above thresholdVal.

**Parameters**

- `thresholdVal`: Luminance threshold (default 128).

**Returns**: Label map of length width * height.

## Dithering, Stylization & Procedural Generators

Source: `src/filter/dither_art.up`

Apply Floyd-Steinberg dithering, mosaic pixelation, posterize, and solarize effects, and generate checkerboard, Mandelbrot fractal, and plasma textures.

### `ditherFloydSteinberg`

```up
func ditherFloydSteinberg(img: Image, levels: int) -> Image
```

Quantize luminance into a specified number of tone levels using Floyd-Steinberg error diffusion dithering.

**Parameters**

- `img`: Source Image.
- `levels`: Number of output grayscale levels (minimum 2).

**Returns**: Dithered opaque grayscale Image.

### `genCheckerboard`

```up
func genCheckerboard(w: int, h: int, cell: int, c1: Color, c2: Color) -> Image
```

Generate a procedural checkerboard pattern image alternating between c1 and c2.

**Parameters**

- `w`: Output width in pixels.
- `h`: Output height in pixels.
- `cell`: Tile width and height in pixels (minimum 1).
- `c1`: Primary tile Color.
- `c2`: Alternate tile Color.

**Returns**: Procedural checkerboard Image.

### `genMandelbrot`

```up
func genMandelbrot(w: int, h: int, maxIter: int) -> Image
```

Render a colorized Mandelbrot fractal image with escape-time iteration count maxIter.

**Parameters**

- `w`: Output width in pixels.
- `h`: Output height in pixels.
- `maxIter`: Maximum iterations per complex coordinate.

**Returns**: Procedural Mandelbrot fractal Image.

### `genPlasma`

```up
func genPlasma(w: int, h: int, freq: float) -> Image
```

Generate a procedural trigonometric plasma texture mapped to HSL color waves.

**Parameters**

- `w`: Output width in pixels.
- `h`: Output height in pixels.
- `freq`: Spatial wave frequency multiplier.

**Returns**: Procedural plasma texture Image.

### `pixelate`

```up
func pixelate(img: Image, blockSize: int = 8) -> Image
```

Apply a box-averaged mosaic pixelation filter dividing the image into square blocks of size blockSize x blockSize.

**Parameters**

- `img`: Source Image.
- `blockSize`: Block dimension in pixels (>= 2, default 8).

**Returns**: Pixelated Image.

```up
import { genPlasma, pixelate } from up.image
func main() {
    px = pixelate(genPlasma(32, 32, 3.0), 8)
    print(px.width, px.height)
}
```

### `pixelateRegion`

```up
func pixelateRegion(img: Image, rx: int, ry: int, rw: int, rh: int, blockSize: int = 8) -> Image
```

Apply mosaic pixelation selectively inside a rectangular region (rx, ry, rw, rh) while keeping outside pixels unchanged.

**Parameters**

- `img`: Source Image.
- `rx`: Left coordinate of region.
- `ry`: Top coordinate of region.
- `rw`: Width of region in pixels.
- `rh`: Height of region in pixels.
- `blockSize`: Mosaic block dimension in pixels (default 8).

**Returns**: Image with only the specified region pixelated.

```up
import { genPlasma, pixelateRegion } from up.image
func main() {
    censored = pixelateRegion(genPlasma(32, 32, 3.0), 8, 8, 16, 16, 4)
    print(censored.width, censored.height)
}
```

### `posterize`

```up
func posterize(img: Image, levels: int = 4) -> Image
```

Quantize each RGB channel into a fixed number of evenly spaced discrete levels (ImageMagick -posterize / Pillow ImageOps.posterize parity).

**Parameters**

- `img`: Source Image.
- `levels`: Number of discrete tone levels per channel (>= 2, default 4).

**Returns**: Posterized Image.

```up
import { genPlasma, posterize } from up.image
func main() {
    p = posterize(genPlasma(16, 16, 3.0), 4)
    print(p.width, p.height)
}
```

### `solarize`

```up
func solarize(img: Image, thresholdVal: int = 128) -> Image
```

Invert RGB channels whose intensity is greater than or equal to thresholdVal (ImageMagick -solarize / Pillow ImageOps.solarize parity).

**Parameters**

- `img`: Source Image.
- `thresholdVal`: Inversion threshold in [0, 255] (default 128).

**Returns**: Solarized Image.

```up
import { imgNew, rgb, solarize } from up.image
func main() {
    s = solarize(imgNew(8, 8, rgb(200, 100, 50)), 128)
    print(s.getPixel(0, 0).r, s.getPixel(0, 0).g)
}
```

### `Image.dither`

```up
func Image.dither(levels: int = 2) -> Image
```

Apply Floyd-Steinberg error-diffusion dithering to this Image.

**Parameters**

- `levels`: Quantization levels per channel (default 2).

**Returns**: Dithered Image.

### `Image.pixelate`

```up
func Image.pixelate(blockSize: int = 8) -> Image
```

Pixelate this Image into square mosaic blocks of size blockSize x blockSize.

**Parameters**

- `blockSize`: Block dimension in pixels (default 8).

**Returns**: Pixelated Image.

### `Image.pixelateRegion`

```up
func Image.pixelateRegion(x: int, y: int, w: int, h: int, blockSize: int = 8) -> Image
```

Pixelate only a rectangular region (x, y, w, h) of this Image.

**Parameters**

- `x`: Region left coordinate.
- `y`: Region top coordinate.
- `w`: Region width.
- `h`: Region height.
- `blockSize`: Block dimension in pixels (default 8).

**Returns**: Region-pixelated Image.

### `Image.posterize`

```up
func Image.posterize(levels: int = 4) -> Image
```

Posterize this Image to a discrete number of tone levels per channel.

**Parameters**

- `levels`: Levels per channel (default 4).

**Returns**: Posterized Image.

### `Image.solarize`

```up
func Image.solarize(thresholdVal: int = 128) -> Image
```

Solarize this Image by inverting channel values at or above thresholdVal.

**Parameters**

- `thresholdVal`: Threshold byte (default 128).

**Returns**: Solarized Image.

## Color Grading, Selective Color & Channel Operations

Source: `src/color_adjust.up`

Adjust vibrance, temperature/tint, shadows/highlights, auto white balance, auto contrast/levels, duotone, gradient maps, split toning, 3D color LUTs, perceptual CIE Lab color replacement, selective color bands, channel mixer, channel swizzling, HSL/YCbCr plane split/merge, and chromatic aberration.

### `ColorBand`

```up
enum ColorBand
```

Target color/tonal range band for Photoshop-style Selective Color adjustments.

**Variants**: `Reds`, `Yellows`, `Greens`, `Cyans`, `Blues`, `Magentas`, `Whites`, `Neutrals`, `Blacks`

### `lutRgbFastStrip`

```up
func lutRgbFastStrip(sp: Ptr, dp: Ptr, lrPtr: Ptr, lgPtr: Ptr, lbPtr: Ptr, start: int, end: int) -> int
```

Worker kernel: L1-tiled multi-core 256-entry RGB 1D LUT applier over pixel range [start, end).

**Parameters**

- `sp`: Source List<int> raw pointer.
- `dp`: Destination List<int> raw pointer.
- `lrPtr`: 256 entry red LUT pointer.
- `lgPtr`: 256 entry green LUT pointer.
- `lbPtr`: 256 entry blue LUT pointer.
- `start`: Inclusive pixel index.
- `end`: Exclusive pixel index.

**Returns**: Number of pixels processed.

### `applyRgbLutFast`

```up
func applyRgbLutFast(img: Image, lutR: List<int>, lutG: List<int>, lutB: List<int>) -> Image
```

Apply three 256-entry RGB 1D lookup tables using L1-tiled multi-core dispatch on large images.

**Parameters**

- `img`: Source RGBA8 Image.
- `lutR`: 256 entry red channel LUT.
- `lutG`: 256 entry green channel LUT.
- `lutB`: 256 entry blue channel LUT.

**Returns**: LUT-mapped RGBA8 Image.

### `vibranceListStrip`

```up
func vibranceListStrip(sp: Ptr, dp: Ptr, amtFixed: int, start: int, end: int) -> int
```

Worker kernel: L1-tiled smart skin-protecting vibrance adjustment over [start, end).

**Parameters**

- `sp`: Source List<int> raw pointer.
- `dp`: Destination List<int> raw pointer.
- `amtFixed`: Fixed-point vibrance strength (amount * 256).
- `start`: Inclusive pixel index.
- `end`: Exclusive pixel index.

**Returns**: Number of pixels processed.

### `Image.adjustVibrance`

```up
func Image.adjustVibrance(amount: float = 0.35) -> Image
```

Adjust perceptual vibrance, boosting muted colors more strongly while protecting saturated and skin tones.

**Parameters**

- `amount`: Vibrance strength in [-1.0, 2.0] (0.0 leaves unchanged, > 0 boosts).

**Returns**: Vibrance-adjusted RGBA8 Image.

```up
import { genPlasma } from up.image
func main() {
    v = genPlasma(32, 32, 3.0).adjustVibrance(0.5)
    print(v.width, v.height)
}
```

### `Image.adjustTemperatureTint`

```up
func Image.adjustTemperatureTint(temperature: float = 0.0, tint: float = 0.0) -> Image
```

Adjust color temperature (cool blue to warm amber) and green/magenta white-balance tint via fast RGB LUTs.

**Parameters**

- `temperature`: Warmth offset in [-1.0, 1.0] (positive = warmer, negative = cooler).
- `tint`: Green/magenta shift in [-1.0, 1.0] (positive = magenta, negative = green).

**Returns**: White-balance adjusted RGBA8 Image.

```up
import { imgNew, rgb } from up.image
func main() {
    warm = imgNew(16, 16, rgb(128, 128, 128)).adjustTemperatureTint(0.4, -0.1)
    print(warm.getPixel(0, 0).r > warm.getPixel(0, 0).b)
}
```

### `Image.adjustShadowsHighlights`

```up
func Image.adjustShadowsHighlights(shadows: float = 0.0, highlights: float = 0.0) -> Image
```

Independently recover dark shadows and tame bright highlights via a smooth luminance tone curve LUT.

**Parameters**

- `shadows`: Shadow lift/crush in [-1.0, 1.0] (positive brightens shadows).
- `highlights`: Highlight boost/recovery in [-1.0, 1.0] (negative recovers clipped highlights).

**Returns**: Tonally balanced RGBA8 Image.

```up
import { imgNew, rgb } from up.image
func main() {
    lifted = imgNew(16, 16, rgb(32, 32, 32)).adjustShadowsHighlights(0.6, -0.3)
    print(lifted.getPixel(0, 0).r > 32)
}
```

### `Image.autoWhiteBalance`

```up
func Image.autoWhiteBalance() -> Image
```

Automatically balance color cast using the Gray-World illuminant estimation algorithm.

**Returns**: White-balanced RGBA8 Image.

```up
import { imgNew, rgb } from up.image
func main() {
    bal = imgNew(16, 16, rgb(180, 120, 90)).autoWhiteBalance()
    print(abs(bal.getPixel(0, 0).r - bal.getPixel(0, 0).b) <= 4)
}
```

### `Image.autoContrast`

```up
func Image.autoContrast(clipPercent: float = 0.01) -> Image
```

Stretch luminance contrast automatically by clipping the bottom and top clipPercent percentiles.

**Parameters**

- `clipPercent`: Fraction of extreme pixels to clip at each end in [0.0, 0.25] (default 0.01).

**Returns**: Auto-contrasted RGBA8 Image.

```up
import { genPlasma } from up.image
func main() {
    ac = genPlasma(32, 32, 3.0).autoContrast(0.02)
    print(ac.width, ac.height)
}
```

### `Image.autoLevels`

```up
func Image.autoLevels(clipPercent: float = 0.01) -> Image
```

Independently stretch R, G, and B channel histograms by clipping clipPercent percentiles per channel.

**Parameters**

- `clipPercent`: Fraction of extreme pixels clipped at each channel end in [0.0, 0.25] (default 0.01).

**Returns**: Auto-leveled RGBA8 Image.

```up
import { genPlasma } from up.image
func main() {
    al = genPlasma(32, 32, 3.0).autoLevels(0.01)
    print(al.width, al.height)
}
```

### `Image.duotone`

```up
func Image.duotone(shadowColor: Color, highlightColor: Color) -> Image
```

Map image luminance onto a 2-color duotone ramp from shadowColor to highlightColor via a 256 entry LUT.

**Parameters**

- `shadowColor`: Color assigned to dark luminance values.
- `highlightColor`: Color assigned to bright luminance values.

**Returns**: Duotone-graded RGBA8 Image.

```up
import { genPlasma, rgb } from up.image
func main() {
    duo = genPlasma(32, 32, 3.0).duotone(rgb(15, 23, 42), rgb(250, 204, 21))
    print(duo.width, duo.height)
}
```

### `Image.gradientMap`

```up
func Image.gradientMap(stops: List<GradientStop>, linearLight: bool = false) -> Image
```

Map image luminance through an arbitrary multi-stop GradientStop ramp (Photoshop Gradient Map).

**Parameters**

- `stops`: List of GradientStop color stops.
- `linearLight`: Interpolate gradient stops in linear light (default false).

**Returns**: Gradient-mapped RGBA8 Image.

```up
import { genPlasma, gradientStop, rgb } from up.image
func main() {
    gm = genPlasma(32, 32, 3.0).gradientMap([gradientStop(0.0, rgb(10, 10, 40)), gradientStop(0.5, rgb(220, 38, 127)), gradientStop(1.0, rgb(255, 240, 180))])
    print(gm.width, gm.height)
}
```

### `Image.splitTone`

```up
func Image.splitTone(shadowHue: float, shadowSat: float, highlightHue: float, highlightSat: float, balance: float = 0.0) -> Image
```

Apply cinematic split toning by tinting shadows and highlights with independent hues and saturations.

**Parameters**

- `shadowHue`: Hue in degrees [0, 360) for shadow tint.
- `shadowSat`: Strength in [0.0, 1.0] for shadow tint.
- `highlightHue`: Hue in degrees [0, 360) for highlight tint.
- `highlightSat`: Strength in [0.0, 1.0] for highlight tint.
- `balance`: Midpoint shift in [-1.0, 1.0] (default 0.0).

**Returns**: Split-toned RGBA8 Image.

```up
import { genPlasma } from up.image
func main() {
    st = genPlasma(32, 32, 3.0).splitTone(215.0, 0.35, 38.0, 0.35, 0.0)
    print(st.width, st.height)
}
```

### `Image.tint`

```up
func Image.tint(color: Color, amount: float = 0.35) -> Image
```

Tint the image toward a target color by blend amount in [0.0, 1.0] via fast 1D channel LUTs.

**Parameters**

- `color`: Target tint Color.
- `amount`: Tint blend factor in [0.0, 1.0] (default 0.35).

**Returns**: Tinted RGBA8 Image.

### `Image.colorize`

```up
func Image.colorize(hueDeg: float, saturation: float = 0.5) -> Image
```

Colorize the image by replacing its hue and saturation while preserving per-pixel luminance.

**Parameters**

- `hueDeg`: Target hue angle in degrees.
- `saturation`: Target saturation in [0.0, 1.0] (default 0.5).

**Returns**: Monochrome-hue colorized RGBA8 Image.

### `Image.applyLut3d`

```up
func Image.applyLut3d(lut: List<float>, size: int) -> Image
```

Apply a 3D color lookup table (size x size x size x 3 floats in [0.0, 1.0], R-fastest order) with trilinear interpolation.

**Parameters**

- `lut`: Flat float list of length size * size * size * 3 in [0.0, 1.0].
- `size`: Cube dimension per axis (>= 2, e.g. 17 or 33).

**Returns**: Color-graded RGBA8 Image.

```up
import { imgNew, rgb } from up.image
func main() {
    lut = List<float>()
    for b in range(2) { for g in range(2) { for r in range(2) { lut.push(float(r)); lut.push(float(g)); lut.push(float(b)) } } }
    out = imgNew(4, 4, rgb(120, 80, 200)).applyLut3d(lut, 2)
    print(out.getPixel(0, 0).r)
}
```

### `Image.replaceColorLab`

```up
func Image.replaceColorLab(target: Color, replacement: Color, tolerance: float = 20.0, softness: float = 8.0, preserveLuminance: bool = true) -> Image
```

Replace a target color using perceptual CIE Lab Delta-E distance with smooth edge feathering.

**Parameters**

- `target`: Source Color to match perceptually.
- `replacement`: Replacement Color.
- `tolerance`: Delta-E radius for full replacement (default 20.0).
- `softness`: Feather transition width beyond tolerance (default 8.0).
- `preserveLuminance`: Preserve original pixel luminance shading when true (default true).

**Returns**: Color-replaced RGBA8 Image.

```up
import { imgNew, rgb } from up.image
func main() {
    out = imgNew(8, 8, rgb(220, 40, 40)).replaceColorLab(rgb(220, 40, 40), rgb(40, 180, 220), 25.0, 8.0, false)
    print(out.getPixel(0, 0).b > out.getPixel(0, 0).r)
}
```

### `Image.selectiveColor`

```up
func Image.selectiveColor(band: int, cyan: float = 0.0, magenta: float = 0.0, yellow: float = 0.0, black: float = 0.0) -> Image
```

Adjust CMYK color balance selectively within a specific Photoshop ColorBand (Reds..Blacks).

**Parameters**

- `band`: ColorBand enum value targeting a hue or luminance zone.
- `cyan`: Cyan shift in [-1.0, 1.0] (positive reduces Red).
- `magenta`: Magenta shift in [-1.0, 1.0] (positive reduces Green).
- `yellow`: Yellow shift in [-1.0, 1.0] (positive reduces Blue).
- `black`: Black/density shift in [-1.0, 1.0] (positive darkens all RGB).

**Returns**: Selectively color-graded RGBA8 Image.

```up
import { ColorBand, imgNew, rgb } from up.image
func main() {
    out = imgNew(8, 8, rgb(220, 40, 40)).selectiveColor(ColorBand.Reds, 0.0, 0.0, 0.5, 0.0)
    print(out.getPixel(0, 0).b <= 40)
}
```

### `Image.swapColors`

```up
func Image.swapColors(srcColors: List<Color>, dstColors: List<Color>, tolerance: float = 24.0) -> Image
```

Replace multiple source colors with corresponding destination colors in a single pass.

**Parameters**

- `srcColors`: List of target Colors to replace.
- `dstColors`: Parallel list of replacement Colors.
- `tolerance`: Euclidean RGB distance threshold (default 24.0).

**Returns**: Palette-swapped RGBA8 Image.

### `channelMixerStrip`

```up
func channelMixerStrip(sp: Ptr, dp: Ptr, rr: int, rg: int, rb: int, gr: int, gg: int, gb: int, br: int, bg: int, bb: int, mono: int, start: int, end: int) -> int
```

Worker kernel: L1-tiled fixed-point 3x3 channel mixer over pixel range [start, end).

**Parameters**

- `sp`: Source List<int> raw pointer.
- `dp`: Destination List<int> raw pointer.
- `rr`: Fixed-point R->R weight (scaled by 1024).
- `rg`: Fixed-point G->R weight (scaled by 1024).
- `rb`: Fixed-point B->R weight (scaled by 1024).
- `gr`: Fixed-point R->G weight (scaled by 1024).
- `gg`: Fixed-point G->G weight (scaled by 1024).
- `gb`: Fixed-point B->G weight (scaled by 1024).
- `br`: Fixed-point R->B weight (scaled by 1024).
- `bg`: Fixed-point G->B weight (scaled by 1024).
- `bb`: Fixed-point B->B weight (scaled by 1024).
- `mono`: 1 for monochrome output using R weights, 0 for full RGB.
- `start`: Inclusive pixel index.
- `end`: Exclusive pixel index.

**Returns**: Number of pixels mixed.

### `Image.channelMixer`

```up
func Image.channelMixer(rWeights: List<float>, gWeights: List<float>, bWeights: List<float>, monochrome: bool = false) -> Image
```

Recombine RGB channels using a 3x3 Photoshop-style Channel Mixer with optional monochrome output.

**Parameters**

- `rWeights`: 3 element [r, g, b] weight list for output Red (or monochrome luma).
- `gWeights`: 3 element [r, g, b] weight list for output Green.
- `bWeights`: 3 element [r, g, b] weight list for output Blue.
- `monochrome`: Output grayscale using rWeights when true (default false).

**Returns**: Channel-mixed RGBA8 Image.

```up
import { imgNew, rgb } from up.image
func main() {
    m = imgNew(8, 8, rgb(100, 150, 200)).channelMixer([0.0, 0.0, 1.0], [0.0, 1.0, 0.0], [1.0, 0.0, 0.0])
    print(m.getPixel(0, 0).r, m.getPixel(0, 0).b)
}
```

### `Image.swapChannels`

```up
func Image.swapChannels(rSrc: int, gSrc: int, bSrc: int, aSrc: int = 3) -> Image
```

Fast zero-branch channel swizzle mapping each output channel from source channel indices (0=R, 1=G, 2=B, 3=A).

**Parameters**

- `rSrc`: Source channel index for output Red.
- `gSrc`: Source channel index for output Green.
- `bSrc`: Source channel index for output Blue.
- `aSrc`: Source channel index for output Alpha (default 3).

**Returns**: Swizzled RGBA8 Image.

```up
import { imgNew, rgba } from up.image
func main() {
    sw = imgNew(4, 4, rgba(10, 20, 30, 255)).swapChannels(2, 1, 0, 3)
    print(sw.getPixel(0, 0).r, sw.getPixel(0, 0).b)
}
```

### `Image.replaceChannel`

```up
func Image.replaceChannel(ch: int, channelImg: Image) -> Image
```

Replace a single channel (0=R, 1=G, 2=B, 3=A) with the red/luminance byte from channelImg.

**Parameters**

- `ch`: Target channel index in [0, 3].
- `channelImg`: Source Image providing replacement byte values.

**Returns**: Image with replaced channel.

### `Image.adjustChannel`

```up
func Image.adjustChannel(ch: int, gain: float = 1.0, offset: int = 0) -> Image
```

Scale and bias a single RGBA channel (0=R, 1=G, 2=B, 3=A) using a precomputed 256 entry LUT.

**Parameters**

- `ch`: Channel index in [0, 3].
- `gain`: Multiplicative gain (default 1.0).
- `offset`: Additive offset in [-255, 255] (default 0).

**Returns**: Channel-adjusted RGBA8 Image.

### `Image.invertChannel`

```up
func Image.invertChannel(ch: int) -> Image
```

Invert a single RGBA channel (0=R, 1=G, 2=B, 3=A) via bitwise XOR while leaving other channels untouched.

**Parameters**

- `ch`: Channel index in [0, 3].

**Returns**: Image with channel ch inverted.

### `Image.extractLuminance`

```up
func Image.extractLuminance() -> Image
```

Extract the Rec. 709 luminance plane as an opaque grayscale Image.

**Returns**: Opaque grayscale luminance Image.

### `Image.extractAlpha`

```up
func Image.extractAlpha() -> Image
```

Extract the alpha channel as an opaque grayscale visualization Image.

**Returns**: Opaque grayscale Image containing original alpha values.

### `Image.removeAlpha`

```up
func Image.removeAlpha(bg: Color = Color(255, 255, 255, 255)) -> Image
```

Flatten transparency against a solid opaque background Color.

**Parameters**

- `bg`: Solid matte Color (default white).

**Returns**: Fully opaque flattened RGBA8 Image.

### `Image.splitHsl`

```up
func Image.splitHsl() -> List<Image>
```

Split this Image into 3 grayscale Images representing normalized Hue, Saturation, and Lightness planes.

**Returns**: 3 element list [hImg, sImg, lImg].

### `mergeHsl`

```up
func mergeHsl(hImg: Image, sImg: Image, lImg: Image) -> Image
```

Merge separate grayscale Hue, Saturation, and Lightness plane Images back into an RGBA8 Image.

**Parameters**

- `hImg`: Hue plane Image (red byte mapped to [0, 360) deg).
- `sImg`: Saturation plane Image (red byte mapped to [0, 1]).
- `lImg`: Lightness plane Image (red byte mapped to [0, 1]).

**Returns**: Reconstructed RGBA8 Image.

### `Image.splitYCbCr`

```up
func Image.splitYCbCr() -> List<Image>
```

Split this Image into 3 grayscale Images representing BT.601 Y, Cb, and Cr planes.

**Returns**: 3 element list [yImg, cbImg, crImg].

### `mergeYCbCr`

```up
func mergeYCbCr(yImg: Image, cbImg: Image, crImg: Image) -> Image
```

Merge separate grayscale Y, Cb, and Cr plane Images back into an RGBA8 Image.

**Parameters**

- `yImg`: Luminance Y plane Image.
- `cbImg`: Blue-difference chroma Cb plane Image.
- `crImg`: Red-difference chroma Cr plane Image.

**Returns**: Reconstructed RGBA8 Image.

### `Image.chromaticAberration`

```up
func Image.chromaticAberration(shiftR: int = 3, shiftB: int = -3) -> Image
```

Simulate optical lateral chromatic aberration by horizontally offsetting the Red and Blue channels.

**Parameters**

- `shiftR`: Horizontal pixel offset for the Red channel (default 3).
- `shiftB`: Horizontal pixel offset for the Blue channel (default -3).

**Returns**: Image with RGB channel fringing.

## Color Indexing, Quantization & Dithering

Source: `src/palette.up`

Extract adaptive palettes with fast RGB555 histogram Median-Cut and K-Means dominant colors, quantize into palette-indexed IndexedImage buffers with Floyd-Steinberg, Atkinson, or Bayer 4x4/8x8 dithering, swap palettes, and encode lossless PLTE+tRNS indexed PNGs.

### `DitherMode`

```up
enum DitherMode
```

Dithering algorithm selection for color quantization and bit-depth reduction.

**Variants**: `None`, `FloydSteinberg`, `Atkinson`, `OrderedBayer4x4`, `OrderedBayer8x8`

### `IndexedImage`

```up
class IndexedImage
```

Palette-indexed 8-bit image buffer storing a color palette (up to 256 entries) and per-pixel indices.

**Fields**: `width: int`, `height: int`, `palette: List<Color>`, `indices: List<int>`

### `IndexedImage.init`

```up
IndexedImage.init(width: int, height: int, palette: List<Color>, indices: List<int>)
```

Construct an IndexedImage from dimensions, color palette, and flat row-major palette indices.

**Parameters**

- `width`: Image width in pixels.
- `height`: Image height in pixels.
- `palette`: List of up to 256 palette Color entries.
- `indices`: Row-major list of width * height palette indices.

### `IndexedImage.paletteSize`

```up
IndexedImage.paletteSize() -> int
```

Return the number of entries in this indexed image's color palette.

**Returns**: Palette entry count.

### `IndexedImage.getIndex`

```up
IndexedImage.getIndex(x: int, y: int) -> int
```

Read the palette index at (x, y), returning 0 when out of bounds.

**Parameters**

- `x`: Horizontal pixel coordinate.
- `y`: Vertical pixel coordinate.

**Returns**: Palette index.

### `IndexedImage.setIndex`

```up
IndexedImage.setIndex(x: int, y: int, idx: int) -> nil
```

Write a palette index at (x, y), clamping to valid palette bounds.

**Parameters**

- `x`: Horizontal pixel coordinate.
- `y`: Vertical pixel coordinate.
- `idx`: Palette index.

### `IndexedImage.replaceColorIndex`

```up
IndexedImage.replaceColorIndex(idx: int, color: Color) -> IndexedImage
```

Return a copy of this IndexedImage with palette entry idx replaced by color.

**Parameters**

- `idx`: Palette entry index to replace.
- `color`: Replacement Color.

**Returns**: New IndexedImage with updated palette.

### `IndexedImage.remapPalette`

```up
IndexedImage.remapPalette(newPalette: List<Color>) -> IndexedImage
```

Return a new IndexedImage with its palette replaced by newPalette (classic palette swap).

**Parameters**

- `newPalette`: Replacement Color palette list.

**Returns**: Remapped IndexedImage sharing the same spatial indices.

### `IndexedImage.toImage`

```up
IndexedImage.toImage() -> Image
```

Expand this palette-indexed image back into a full RGBA8 Image via a fast packed palette LUT.

**Returns**: Expanded RGBA8 Image.

### `IndexedImage.encodePngIndexed`

```up
IndexedImage.encodePngIndexed() -> Bytes
```

Encode this IndexedImage as an RFC 2083 Color Type 3 (PLTE + optional tRNS) indexed PNG.

**Returns**: Lossless indexed PNG Bytes.

### `nearestPaletteIndex`

```up
func nearestPaletteIndex(r: int, g: int, b: int, a: int, palR: List<int>, palG: List<int>, palB: List<int>, palA: List<int>) -> int
```

Find the nearest palette color index for an RGBA color using weighted perceptual squared distance.

**Parameters**

- `r`: Red channel in [0, 255].
- `g`: Green channel in [0, 255].
- `b`: Blue channel in [0, 255].
- `a`: Alpha channel in [0, 255].
- `palR`: Palette red list.
- `palG`: Palette green list.
- `palB`: Palette blue list.
- `palA`: Palette alpha list.

**Returns**: Nearest palette entry index.

### `extractPalette`

```up
func extractPalette(img: Image, maxColors: int = 256) -> List<Color>
```

Extract an adaptive color palette of up to maxColors entries using fast RGB555 histogram Median-Cut.

**Parameters**

- `img`: Source RGBA8 Image.
- `maxColors`: Maximum number of palette colors in [2, 256] (default 256).

**Returns**: Adaptive List of Color entries sorted by descending population weight.

```up
import { extractPalette, genPlasma } from up.image
func main() {
    pal = extractPalette(genPlasma(64, 48, 3.0), 16)
    print(len(pal) <= 16 && len(pal) >= 2)
}
```

### `extractDominantColors`

```up
func extractDominantColors(img: Image, count: int = 5, maxIter: int = 8) -> List<Color>
```

Extract the top dominant colors of an image using Median-Cut initialization followed by K-Means refinement.

**Parameters**

- `img`: Source RGBA8 Image.
- `count`: Number of dominant colors to extract (default 5).
- `maxIter`: Number of K-Means refinement iterations (default 8).

**Returns**: List of dominant Color centroids ordered by descending cluster population.

```up
import { extractDominantColors, genPlasma } from up.image
func main() {
    dom = extractDominantColors(genPlasma(64, 48, 3.0), 4)
    print(len(dom))
}
```

### `quantizeWithPalette`

```up
func quantizeWithPalette(img: Image, palette: List<Color>, dither: int = DitherMode.FloydSteinberg) -> IndexedImage
```

Quantize an Image to an explicit Color palette using the selected DitherMode and an RGB555 lookup cache.

**Parameters**

- `img`: Source RGBA8 Image.
- `palette`: Target Color palette (1..256 entries).
- `dither`: DitherMode enum value (default DitherMode.FloydSteinberg).

**Returns**: Quantized IndexedImage.

```up
import { DitherMode, genPlasma, quantizeWithPalette, rgb } from up.image
func main() {
    pal = [rgb(15, 23, 42), rgb(56, 189, 248), rgb(244, 63, 94), rgb(250, 204, 21)]
    q = quantizeWithPalette(genPlasma(32, 32, 3.0), pal, DitherMode.FloydSteinberg)
    print(q.paletteSize(), q.width)
}
```

### `quantizeToIndexed`

```up
func quantizeToIndexed(img: Image, maxColors: int = 256, dither: int = DitherMode.FloydSteinberg) -> IndexedImage
```

Quantize an Image to an adaptive Median-Cut palette of up to maxColors entries with optional dithering.

**Parameters**

- `img`: Source RGBA8 Image.
- `maxColors`: Maximum palette colors in [2, 256] (default 256).
- `dither`: DitherMode enum value (default DitherMode.FloydSteinberg).

**Returns**: Quantized IndexedImage.

```up
import { DitherMode, genPlasma, quantizeToIndexed } from up.image
func main() {
    idx = quantizeToIndexed(genPlasma(32, 32, 3.0), 16, DitherMode.FloydSteinberg)
    print(idx.paletteSize() <= 16)
}
```

### `ditherOrdered`

```up
func ditherOrdered(img: Image, levels: int = 4, use8x8: bool = false) -> Image
```

Apply ordered Bayer matrix dithering (4x4 or 8x8) reducing each RGB channel to levels discrete steps.

**Parameters**

- `img`: Source RGBA8 Image.
- `levels`: Quantization levels per channel (>= 2, default 4).
- `use8x8`: Use 8x8 Bayer matrix when true, 4x4 when false (default false).

**Returns**: Dithered RGBA8 Image.

```up
import { ditherOrdered, genPlasma } from up.image
func main() {
    d = ditherOrdered(genPlasma(32, 32, 3.0), 4, false)
    print(d.width, d.height)
}
```

### `ditherAtkinson`

```up
func ditherAtkinson(img: Image, levels: int = 2) -> Image
```

Apply classic Macintosh Atkinson error-diffusion dithering with levels discrete steps per channel.

**Parameters**

- `img`: Source RGBA8 Image.
- `levels`: Quantization levels per channel (>= 2, default 2).

**Returns**: Atkinson-dithered RGBA8 Image.

```up
import { ditherAtkinson, genPlasma } from up.image
func main() {
    d = ditherAtkinson(genPlasma(32, 32, 3.0), 2)
    print(d.width, d.height)
}
```

### `Image.toIndexed`

```up
func Image.toIndexed(maxColors: int = 256, dither: int = DitherMode.FloydSteinberg) -> IndexedImage
```

Fluent method: quantize this Image into a palette-indexed IndexedImage.

**Parameters**

- `maxColors`: Maximum palette colors in [2, 256] (default 256).
- `dither`: DitherMode enum value (default DitherMode.FloydSteinberg).

**Returns**: Quantized IndexedImage.

### `Image.quantizePalette`

```up
func Image.quantizePalette(palette: List<Color>, dither: int = DitherMode.FloydSteinberg) -> Image
```

Fluent method: quantize this Image to an explicit palette and expand back to RGBA8.

**Parameters**

- `palette`: Target Color palette.
- `dither`: DitherMode enum value (default DitherMode.FloydSteinberg).

**Returns**: Palette-quantized RGBA8 Image.

### `Image.extractPalette`

```up
func Image.extractPalette(maxColors: int = 16) -> List<Color>
```

Fluent method: extract an adaptive Median-Cut palette from this Image.

**Parameters**

- `maxColors`: Maximum palette colors (default 16).

**Returns**: Adaptive Color palette list.

### `Image.dominantColors`

```up
func Image.dominantColors(count: int = 5) -> List<Color>
```

Fluent method: extract the top dominant colors via Median-Cut + K-Means refinement.

**Parameters**

- `count`: Number of dominant colors (default 5).

**Returns**: List of dominant Color centroids.

### `Image.ditherOrdered`

```up
func Image.ditherOrdered(levels: int = 4, use8x8: bool = false) -> Image
```

Fluent method: apply ordered Bayer dithering (4x4 or 8x8) to this Image.

**Parameters**

- `levels`: Quantization levels per channel (default 4).
- `use8x8`: Use 8x8 Bayer matrix when true (default false).

**Returns**: Dithered RGBA8 Image.

### `Image.ditherAtkinson`

```up
func Image.ditherAtkinson(levels: int = 2) -> Image
```

Fluent method: apply classic Macintosh Atkinson error-diffusion dithering to this Image.

**Parameters**

- `levels`: Quantization levels per channel (default 2).

**Returns**: Dithered RGBA8 Image.

## Noise Filters, Film Grain & Procedural Noise

Source: `src/noise.up`

Add Gaussian, uniform, salt-and-pepper, speckle, and midtone-weighted film grain noise, synthesize multi-octave Value, Perlin, Simplex, and Worley cellular noise textures, and denoise with a fast multi-core range-LUT edge-preserving filter.

### `NoiseType`

```up
enum NoiseType
```

Additive noise distribution selector for Image.addNoise.

**Variants**: `Gaussian`, `Uniform`, `SaltAndPepper`, `Speckle`

### `noiseHashInt`

```up
func noiseHashInt(x: int) -> int
```

Fast deterministic integer hash mapping a 32 bit state to a pseudo-random integer in [0, 0x7FFFFFFF].

**Parameters**

- `x`: Seed or lattice index integer.

**Returns**: Deterministic 31 bit positive pseudo-random hash.

### `noiseHash2D`

```up
func noiseHash2D(ix: int, iy: int, seed: int) -> float
```

Deterministic 2D integer lattice hash returning a float in [0.0, 1.0).

**Parameters**

- `ix`: Lattice X coordinate.
- `iy`: Lattice Y coordinate.
- `seed`: Integer PRNG seed.

**Returns**: Uniform pseudo-random float in [0.0, 1.0).

### `noiseNormalSample`

```up
func noiseNormalSample(idx: int, seed: int) -> float
```

Compute an approximate standard normal N(0, 1) sample from 4 hashed uniforms (Central Limit Irwin-Hall, zero log/trig overhead).

**Parameters**

- `idx`: Pixel or channel index.
- `seed`: Integer PRNG seed.

**Returns**: Approximate unit-variance zero-mean Gaussian float sample.

### `Image.addGaussianNoise`

```up
func Image.addGaussianNoise(sigma: float = 15.0, monochrome: bool = false, seed: int = 42) -> Image
```

Add zero-mean Gaussian noise with standard deviation sigma (in 0..255 units) to an Image.

**Parameters**

- `sigma`: Noise standard deviation in byte units (default 15.0).
- `monochrome`: Apply identical luminance noise across RGB when true, per-channel chromatic noise when false.
- `seed`: Deterministic PRNG seed (default 42).

**Returns**: Noisy RGBA8 Image.

```up
import { imgNew, rgb } from up.image
func main() {
    n = imgNew(32, 32, rgb(128, 128, 128)).addGaussianNoise(18.0, false, 7)
    print(n.width, n.height)
}
```

### `Image.addUniformNoise`

```up
func Image.addUniformNoise(amount: float = 20.0, monochrome: bool = false, seed: int = 42) -> Image
```

Add symmetric uniform random noise in [-amount, +amount] to an Image.

**Parameters**

- `amount`: Maximum absolute channel offset in [0, 255] (default 20.0).
- `monochrome`: Apply identical offset across RGB when true (default false).
- `seed`: Deterministic PRNG seed (default 42).

**Returns**: Uniform-noise RGBA8 Image.

### `Image.addSaltAndPepperNoise`

```up
func Image.addSaltAndPepperNoise(density: float = 0.02, seed: int = 42) -> Image
```

Add impulse Salt-and-Pepper noise replacing a fraction density of pixels with pure black or white.

**Parameters**

- `density`: Fraction of affected pixels in [0.0, 1.0] (default 0.02).
- `seed`: Deterministic PRNG seed (default 42).

**Returns**: Impulse-noise RGBA8 Image.

### `Image.addSpeckleNoise`

```up
func Image.addSpeckleNoise(variance: float = 0.15, seed: int = 42) -> Image
```

Add multiplicative Speckle noise (I' = I + I * n) commonly seen in radar, sonar, and low-light sensors.

**Parameters**

- `variance`: Multiplicative noise strength (default 0.15).
- `seed`: Deterministic PRNG seed (default 42).

**Returns**: Speckle-noise RGBA8 Image.

### `Image.addNoise`

```up
func Image.addNoise(kind: int = NoiseType.Gaussian, amount: float = 15.0, monochrome: bool = false, seed: int = 42) -> Image
```

Dispatch helper applying any NoiseType distribution (Gaussian, Uniform, SaltAndPepper, Speckle).

**Parameters**

- `kind`: NoiseType enum value (default NoiseType.Gaussian).
- `amount`: Noise intensity parameter (sigma for Gaussian, range for Uniform, density for SaltAndPepper, variance for Speckle).
- `monochrome`: Apply monochrome luminance noise when applicable (default false).
- `seed`: Deterministic PRNG seed (default 42).

**Returns**: Noisy RGBA8 Image.

### `filmGrainStrip`

```up
func filmGrainStrip(sp: Ptr, dp: Ptr, amp: float, mono: int, seed: int, start: int, end: int) -> int
```

Worker kernel: L1-tiled photographic film grain synthesis over pixel range [start, end).

**Parameters**

- `sp`: Source List<int> raw pointer.
- `dp`: Destination List<int> raw pointer.
- `amp`: Grain amplitude multiplier.
- `mono`: 1 for monochrome silver-halide grain, 0 for chromatic grain.
- `seed`: Deterministic PRNG seed.
- `start`: Inclusive pixel index.
- `end`: Exclusive pixel index.

**Returns**: Number of pixels processed.

### `Image.addFilmGrain`

```up
func Image.addFilmGrain(intensity: float = 0.25, monochrome: bool = true, seed: int = 42) -> Image
```

Simulate photographic film grain with realistic midtone bell-curve luminance response.

**Parameters**

- `intensity`: Grain intensity in [0.0, 1.0] (default 0.25).
- `monochrome`: Silver-halide monochrome grain when true, color dye cloud grain when false (default true).
- `seed`: Deterministic PRNG seed (default 42).

**Returns**: Film-grain textured RGBA8 Image.

```up
import { genPlasma } from up.image
func main() {
    g = genPlasma(32, 32, 3.0).addFilmGrain(0.3, true, 11)
    print(g.width, g.height)
}
```

### `noiseFade`

```up
func noiseFade(t: float) -> float
```

Quintic smoothstep interpolation curve 6t^5 - 15t^4 + 10t^3 for C2-continuous Perlin/Value noise.

**Parameters**

- `t`: Fractional coordinate in [0.0, 1.0].

**Returns**: Smoothed parameter in [0.0, 1.0].

### `valueNoise2D`

```up
func valueNoise2D(x: float, y: float, seed: int) -> float
```

Evaluate a single octave of smooth 2D Value noise at continuous coordinates (x, y).

**Parameters**

- `x`: Continuous horizontal coordinate.
- `y`: Continuous vertical coordinate.
- `seed`: Integer lattice seed.

**Returns**: Smooth noise value in [0.0, 1.0].

### `perlinGrad2D`

```up
func perlinGrad2D(ix: int, iy: int, dx: float, dy: float, seed: int) -> float
```

Evaluate a 2D gradient dot product for Perlin noise at lattice corner (ix, iy) and offset (dx, dy).

**Parameters**

- `ix`: Lattice X coordinate.
- `iy`: Lattice Y coordinate.
- `dx`: Horizontal offset from corner.
- `dy`: Vertical offset from corner.
- `seed`: Integer lattice seed.

**Returns**: Gradient dot product.

### `perlinNoise2D`

```up
func perlinNoise2D(x: float, y: float, seed: int) -> float
```

Evaluate a single octave of 2D classic Gradient Perlin noise at continuous coordinates (x, y).

**Parameters**

- `x`: Continuous horizontal coordinate.
- `y`: Continuous vertical coordinate.
- `seed`: Integer lattice seed.

**Returns**: Noise sample approximately in [-1.0, 1.0].

### `simplexNoise2D`

```up
func simplexNoise2D(xin: float, yin: float, seed: int) -> float
```

Evaluate a single octave of 2D Simplex noise at continuous coordinates (x, y).

**Parameters**

- `xin`: Continuous horizontal coordinate.
- `yin`: Continuous vertical coordinate.
- `seed`: Integer lattice seed.

**Returns**: Noise sample approximately in [-1.0, 1.0].

### `genValueNoise`

```up
func genValueNoise(w: int, h: int, scale: float = 24.0, octaves: int = 4, persistence: float = 0.5, seed: int = 42) -> Image
```

Generate a procedural multi-octave fBm Value Noise grayscale texture Image.

**Parameters**

- `w`: Output image width.
- `h`: Output image height.
- `scale`: Base feature size in pixels (default 24.0).
- `octaves`: Number of fractal octaves (default 4).
- `persistence`: Amplitude decay factor per octave (default 0.5).
- `seed`: Deterministic seed (default 42).

**Returns**: Procedural Value Noise RGBA8 Image.

### `perlinNoiseStrip`

```up
func perlinNoiseStrip(dp: Ptr, w: int, invS: float, oct: int, persistence: float, lacunarity: float, seed: int, y0: int, y1: int) -> int
```

Worker kernel: render multi-octave 2D Perlin fBm noise rows [y0, y1).

**Parameters**

- `dp`: Destination List<int> raw pointer.
- `w`: Output image width.
- `invS`: Inverse base scale (1 / scale).
- `oct`: Number of octaves.
- `persistence`: Octave amplitude decay.
- `lacunarity`: Octave frequency multiplier.
- `seed`: Deterministic seed.
- `y0`: Inclusive start row.
- `y1`: Exclusive end row.

**Returns**: Number of rows rendered.

### `genPerlinNoise`

```up
func genPerlinNoise(w: int, h: int, scale: float = 32.0, octaves: int = 4, persistence: float = 0.5, lacunarity: float = 2.0, seed: int = 42) -> Image
```

Generate a procedural multi-octave fBm 2D Gradient Perlin Noise texture Image.

**Parameters**

- `w`: Output image width.
- `h`: Output image height.
- `scale`: Base feature size in pixels (default 32.0).
- `octaves`: Number of fractal octaves (default 4).
- `persistence`: Amplitude decay per octave (default 0.5).
- `lacunarity`: Frequency multiplier per octave (default 2.0).
- `seed`: Deterministic seed (default 42).

**Returns**: Procedural Perlin fBm RGBA8 Image.

```up
import { genPerlinNoise } from up.image
func main() {
    p = genPerlinNoise(64, 64, 16.0, 4)
    print(p.width, p.height)
}
```

### `genSimplexNoise`

```up
func genSimplexNoise(w: int, h: int, scale: float = 32.0, octaves: int = 4, persistence: float = 0.5, seed: int = 42) -> Image
```

Generate a procedural multi-octave fBm 2D Simplex Noise texture Image.

**Parameters**

- `w`: Output image width.
- `h`: Output image height.
- `scale`: Base feature size in pixels (default 32.0).
- `octaves`: Number of fractal octaves (default 4).
- `persistence`: Amplitude decay per octave (default 0.5).
- `seed`: Deterministic seed (default 42).

**Returns**: Procedural Simplex fBm RGBA8 Image.

### `genWorleyNoise`

```up
func genWorleyNoise(w: int, h: int, cellSize: float = 24.0, seed: int = 42) -> Image
```

Generate a procedural 2D Worley (Cellular / Voronoi) distance-field noise texture Image.

**Parameters**

- `w`: Output image width.
- `h`: Output image height.
- `cellSize`: Average cellular grid cell size in pixels (default 24.0).
- `seed`: Deterministic seed (default 42).

**Returns**: Cellular Worley noise RGBA8 Image.

### `denoiseFastStrip`

```up
func denoiseFastStrip(sp: Ptr, dp: Ptr, rLutPtr: Ptr, w: int, h: int, rad: int, y0: int, y1: int) -> int
```

Worker kernel: fast range-LUT edge-preserving bilateral denoise over rows [y0, y1).

**Parameters**

- `sp`: Source List<int> raw pointer.
- `dp`: Destination List<int> raw pointer.
- `rLutPtr`: 766 entry integer range weight LUT pointer.
- `w`: Image width.
- `h`: Image height.
- `rad`: Kernel radius in pixels.
- `y0`: Inclusive start row.
- `y1`: Exclusive end row.

**Returns**: Number of rows denoised.

### `Image.denoiseFast`

```up
func Image.denoiseFast(strength: float = 24.0, radius: int = 2) -> Image
```

Fast integer range-LUT edge-preserving noise reduction filter with multi-core row strip dispatch.

**Parameters**

- `strength`: Edge-preservation range threshold (default 24.0; higher values smooth stronger noise).
- `radius`: Neighborhood radius in pixels (default 2 => 5x5 window).

**Returns**: Denoised RGBA8 Image with sharp edge preservation.

```up
import { imgNew, rgb } from up.image
func main() {
    noisy = imgNew(32, 32, rgb(128, 128, 128)).addGaussianNoise(20.0, false, 42)
    clean = noisy.denoiseFast(35.0, 2)
    print(clean.width, clean.height)
}
```

## 2D FFT Frequency Domain & Spatial Frequency Separation

Source: `src/frequency.up`

Compute parallel 3-channel 2D Radix-2 FFT/IFFT spectra, render magnitude and phase maps, apply Gaussian/Butterworth low-pass, high-pass, band-pass, band-stop, conjugate notch, and 3-band frequency equalizer filters, and perform spatial frequency separation and clarity retouching.

### `nextPow2`

```up
func nextPow2(n: int) -> int
```

Return the smallest power of two >= n (minimum 2).

**Parameters**

- `n`: Input positive dimension.

**Returns**: Power-of-two integer >= max(2, n).

### `fft1dList`

```up
func fft1dList(re: List<float>, im: List<float>, n: int, inverse: int) -> nil
```

In-place iterative Radix-2 Cooley-Tukey 1D FFT (or inverse FFT when inverse == 1) on local List<float> arrays of length n.

**Parameters**

- `re`: Real float list of length >= n.
- `im`: Imaginary float list of length >= n.
- `n`: Power-of-two transform length.
- `inverse`: 0 for forward FFT, 1 for inverse FFT (normalized by 1/n).

### `fft2dPlaneWorker`

```up
func fft2dPlaneWorker(rePtr: Ptr, imPtr: Ptr, fw: int, fh: int, inverse: int) -> int
```

Execute a separable 2D forward or inverse FFT in-place on a single channel (rePtr, imPtr) of size fw x fh.

**Parameters**

- `rePtr`: Channel real plane Ptr (fw * fh floats).
- `imPtr`: Channel imaginary plane Ptr (fw * fh floats).
- `fw`: Power-of-two width.
- `fh`: Power-of-two height.
- `inverse`: 0 for forward 2D FFT, 1 for inverse 2D FFT.

**Returns**: Total elements transformed.

### `FrequencySpectrum`

```up
class FrequencySpectrum
```

Complex 2D RGB frequency-domain spectrum produced by fft2d, supporting visualization and spectral filtering.

**Fields**: `origW: int`, `origH: int`, `fftW: int`, `fftH: int`, `reR: List<float>`, `imR: List<float>`, `reG: List<float>`, `imG: List<float>`, `reB: List<float>`, `imB: List<float>`, `alpha: List<int>`

### `FrequencySpectrum.init`

```up
FrequencySpectrum.init(origW: int, origH: int, fftW: int, fftH: int, reR: List<float>, imR: List<float>, reG: List<float>, imG: List<float>, reB: List<float>, imB: List<float>, alpha: List<int>)
```

Initialize a FrequencySpectrum container holding per-channel complex planes.

**Parameters**

- `origW`: Original image width.
- `origH`: Original image height.
- `fftW`: Padded power-of-two FFT width.
- `fftH`: Padded power-of-two FFT height.
- `reR`: Red channel real plane.
- `imR`: Red channel imaginary plane.
- `reG`: Green channel real plane.
- `imG`: Green channel imaginary plane.
- `reB`: Blue channel real plane.
- `imB`: Blue channel imaginary plane.
- `alpha`: Preserved original alpha byte array of length origW * origH.

### `FrequencySpectrum.toImage`

```up
FrequencySpectrum.toImage() -> Image
```

Invert this 2D complex spectrum back into an RGBA8 spatial Image via parallel 3-channel IFFT.

**Returns**: Reconstructed RGBA8 Image of original dimensions (origW x origH).

### `FrequencySpectrum.magnitudeImage`

```up
FrequencySpectrum.magnitudeImage(logScale: bool = true) -> Image
```

Render a centered-DC frequency magnitude visualization Image (log-scaled by default).

**Parameters**

- `logScale`: Apply log(1 + mag) dynamic range compression when true (default true).

**Returns**: Grayscale magnitude spectrum Image of size fftW x fftH.

### `FrequencySpectrum.phaseImage`

```up
FrequencySpectrum.phaseImage() -> Image
```

Render a centered-DC frequency phase spectrum visualization Image mapped from [-pi, pi] to [0, 255].

**Returns**: Grayscale phase spectrum Image of size fftW x fftH.

### `fft2d`

```up
func fft2d(img: Image) -> FrequencySpectrum
```

Compute the forward 2D Radix-2 FFT of an Image across R, G, and B channels in parallel.

**Parameters**

- `img`: Source RGBA8 Image.

**Returns**: Complex FrequencySpectrum with clamp-padded power-of-two dimensions.

```up
import { fft2d, genPlasma } from up.image
func main() {
    spec = fft2d(genPlasma(32, 32, 3.0))
    print(spec.fftW, spec.fftH)
}
```

### `ifft2d`

```up
func ifft2d(spec: FrequencySpectrum) -> Image
```

Reconstruct an RGBA8 spatial Image from a FrequencySpectrum using parallel 3-channel inverse 2D FFT.

**Parameters**

- `spec`: Complex FrequencySpectrum produced by fft2d.

**Returns**: Reconstructed RGBA8 Image cropped back to original dimensions.

```up
import { fft2d, genPlasma, ifft2d } from up.image
func main() {
    rec = ifft2d(fft2d(genPlasma(32, 32, 3.0)))
    print(rec.width, rec.height)
}
```

### `applyFrequencyMask`

```up
func applyFrequencyMask(spec: FrequencySpectrum, gainFn: (float, float) -> float) -> nil
```

Multiply every frequency bin of spec in-place by a radial or 2D gain mask callback.

**Parameters**

- `spec`: FrequencySpectrum to modulate in-place.
- `gainFn`: Callback receiving normalized signed frequencies (u, v) in [-0.5, 0.5] and returning real gain.

### `Image.frequencyLowPass`

```up
func Image.frequencyLowPass(cutoff: float = 0.25, order: int = 2, gaussian: bool = true) -> Image
```

Apply a frequency-domain Low-Pass filter (Gaussian or Butterworth) to smooth high spatial frequencies.

**Parameters**

- `cutoff`: Normalized cutoff frequency in (0.0, 0.707] (default 0.25).
- `order`: Butterworth filter order when gaussian is false (default 2).
- `gaussian`: Use smooth Gaussian frequency rolloff when true, Butterworth when false (default true).

**Returns**: Low-pass filtered RGBA8 Image.

### `Image.frequencyHighPass`

```up
func Image.frequencyHighPass(cutoff: float = 0.12, order: int = 2, gaussian: bool = true) -> Image
```

Apply a frequency-domain High-Pass filter (Gaussian or Butterworth) emphasizing fine spatial detail.

**Parameters**

- `cutoff`: Normalized cutoff frequency in (0.0, 0.707] (default 0.12).
- `order`: Butterworth filter order when gaussian is false (default 2).
- `gaussian`: Use Gaussian high-pass transfer when true, Butterworth when false (default true).

**Returns**: High-pass filtered RGBA8 Image.

### `Image.frequencyBandPass`

```up
func Image.frequencyBandPass(lowCutoff: float = 0.06, highCutoff: float = 0.30) -> Image
```

Apply a smooth Gaussian Band-Pass frequency filter isolating spatial frequencies in [lowCutoff, highCutoff].

**Parameters**

- `lowCutoff`: Lower normalized cutoff frequency (default 0.06).
- `highCutoff`: Upper normalized cutoff frequency (default 0.30).

**Returns**: Band-pass filtered RGBA8 Image.

### `Image.frequencyBandStop`

```up
func Image.frequencyBandStop(lowCutoff: float = 0.12, highCutoff: float = 0.28) -> Image
```

Apply a smooth Band-Stop (band-reject) frequency filter attenuating frequencies between lowCutoff and highCutoff.

**Parameters**

- `lowCutoff`: Lower normalized reject frequency (default 0.12).
- `highCutoff`: Upper normalized reject frequency (default 0.28).

**Returns**: Band-stop filtered RGBA8 Image.

### `Image.frequencyNotch`

```up
func Image.frequencyNotch(uNorm: float, vNorm: float, radius: float = 0.05) -> Image
```

Apply a conjugate-symmetric Gaussian Notch filter at normalized frequency (+-uNorm, +-vNorm) to remove periodic moire or scanlines.

**Parameters**

- `uNorm`: Horizontal normalized frequency in [-0.5, 0.5].
- `vNorm`: Vertical normalized frequency in [-0.5, 0.5].
- `radius`: Notch Gaussian radius (default 0.05).

**Returns**: De-patterned RGBA8 Image.

### `Image.frequencyEqualize`

```up
func Image.frequencyEqualize(lowGain: float = 1.0, midGain: float = 1.0, highGain: float = 1.0) -> Image
```

Adjust low, mid, and high spatial frequency bands directly via a smooth 3-band 2D FFT frequency equalizer.

**Parameters**

- `lowGain`: Gain multiplier for low spatial frequencies (default 1.0).
- `midGain`: Gain multiplier for mid spatial frequencies (default 1.0).
- `highGain`: Gain multiplier for fine high spatial frequencies (default 1.0).

**Returns**: Frequency-equalized RGBA8 Image.

```up
import { genPlasma } from up.image
func main() {
    eq = genPlasma(32, 32, 3.0).frequencyEqualize(1.0, 1.25, 1.5)
    print(eq.width, eq.height)
}
```

### `FrequencyLayers`

```up
class FrequencyLayers
```

Pair of spatial frequency layers produced by Image.frequencySeparate for retouching workflows.

**Fields**: `lowFreq: Image`, `highFreq: Image`

### `FrequencyLayers.init`

```up
FrequencyLayers.init(lowFreq: Image, highFreq: Image)
```

Construct a FrequencyLayers container with low-frequency color/tone and mid-gray high-frequency detail layers.

**Parameters**

- `lowFreq`: Gaussian-blurred low-frequency color/tone Image.
- `highFreq`: Mid-gray centered (128 + (src - low)) high-frequency texture Image.

### `Image.frequencySeparate`

```up
func Image.frequencySeparate(sigma: float = 3.0) -> FrequencyLayers
```

Decompose an Image into a low-frequency tone/color layer and a mid-gray high-frequency texture detail layer.

**Parameters**

- `sigma`: Gaussian separation radius (default 3.0).

**Returns**: FrequencyLayers containing lowFreq and highFreq Images.

```up
import { genPlasma, recombineFrequencyLayers } from up.image
func main() {
    layers = genPlasma(32, 32, 3.0).frequencySeparate(2.5)
    rec = recombineFrequencyLayers(layers.lowFreq, layers.highFreq, 1.2)
    print(rec.width, rec.height)
}
```

### `recombineFrequencyLayers`

```up
func recombineFrequencyLayers(lowFreq: Image, highFreq: Image, highGain: float = 1.0) -> Image
```

Recombine separated low-frequency and high-frequency layers with adjustable high-frequency detail gain.

**Parameters**

- `lowFreq`: Low-frequency color/tone Image.
- `highFreq`: Mid-gray centered high-frequency texture Image.
- `highGain`: Detail amplitude multiplier (1.0 reproduces original, > 1.0 sharpens, < 1.0 softens).

**Returns**: Recombined RGBA8 Image.

### `Image.highPassFilter`

```up
func Image.highPassFilter(sigma: float = 3.0) -> Image
```

Apply a classic mid-gray spatial High-Pass filter (128 + (src - gaussianBlur(sigma))).

**Parameters**

- `sigma`: Gaussian blur radius isolating high-frequency edges (default 3.0).

**Returns**: Mid-gray centered High-Pass RGBA8 Image.

### `Image.clarity`

```up
func Image.clarity(amount: float = 0.4, sigma: float = 6.0) -> Image
```

Enhance or soften mid-frequency local micro-contrast (Lightroom/Photoshop Clarity effect).

**Parameters**

- `amount`: Clarity strength in [-1.0, 2.0] (positive adds crispness, negative adds dreamy glow).
- `sigma`: Local spatial frequency radius (default 6.0).

**Returns**: Clarity-adjusted RGBA8 Image.

## Animation Timelines, Transitions, APNG & Adaptive GIF

Source: `src/animation.up`

Build frame-accurate Animation timelines with 12 easing curves, 8 transitions, procedural frame rendering, reverse/ping-pong/sprite-sheet packing & slicing, adaptive-palette dithered GIF89a, and full 32-bit lossless RGBA APNG encoding and decoding.

### `Easing`

```up
enum Easing
```

Timing curve selector for keyframe and transition interpolation.

**Variants**: `Linear`, `EaseInQuad`, `EaseOutQuad`, `EaseInOutQuad`, `EaseInCubic`, `EaseOutCubic`, `EaseInOutCubic`, `EaseInSine`, `EaseOutSine`, `EaseInOutSine`, `SmoothStep`, `EaseOutBounce`

### `TransitionKind`

```up
enum TransitionKind
```

Transition effect selector for Animation.addTransition.

**Variants**: `Crossfade`, `SlideLeft`, `SlideRight`, `SlideUp`, `SlideDown`, `WipeRight`, `WipeDown`, `ZoomIn`

### `evalEasing`

```up
func evalEasing(kind: int, t: float) -> float
```

Evaluate a normalized easing curve at t in [0.0, 1.0].

**Parameters**

- `kind`: Easing enum value.
- `t`: Normalized progress in [0.0, 1.0].

**Returns**: Eased progress value.

```up
import { Easing, evalEasing } from up.image
func main() {
    print(evalEasing(Easing.EaseInOutQuad, 0.5))
}
```

### `lerpFloat`

```up
func lerpFloat(a: float, b: float, t: float) -> float
```

Linearly interpolate between scalar floats a and b at factor t.

**Parameters**

- `a`: Start value.
- `b`: End value.
- `t`: Interpolation factor.

**Returns**: Interpolated float.

### `lerpColor`

```up
func lerpColor(a: Color, b: Color, t: float) -> Color
```

Linearly interpolate between two RGBA8 Colors at factor t in [0.0, 1.0].

**Parameters**

- `a`: Start Color.
- `b`: End Color.
- `t`: Interpolation factor in [0.0, 1.0].

**Returns**: Interpolated Color.

### `AnimationFrame`

```up
class AnimationFrame
```

Single frame inside an Animation timeline with millisecond display duration.

**Fields**: `image: Image`, `delayMs: int`

### `AnimationFrame.init`

```up
AnimationFrame.init(image: Image, delayMs: int = 100)
```

Create an AnimationFrame pairing an RGBA8 Image with a millisecond duration.

**Parameters**

- `image`: Frame RGBA8 Image.
- `delayMs`: Frame display duration in milliseconds (default 100 ms = 10 fps).

### `Animation`

```up
class Animation
```

Full-featured animation timeline supporting transitions, easing, sprite sheets, lossless APNG, and adaptive GIF89a.

**Fields**: `frames: List<AnimationFrame>`, `loopCount: int`

### `Animation.init`

```up
Animation.init(frames: List<AnimationFrame>, loopCount: int = 0)
```

Construct an Animation timeline with optional initial frames and loop count (0 = infinite).

**Parameters**

- `frames`: Initial AnimationFrame list.
- `loopCount`: Number of animation loops (0 = loop forever).

### `Animation.addFrame`

```up
Animation.addFrame(img: Image, delayMs: int = 100) -> Animation
```

Append a frame with duration delayMs to the timeline and return this for chaining.

**Parameters**

- `img`: Frame RGBA8 Image.
- `delayMs`: Display duration in milliseconds (default 100).

**Returns**: This Animation for chaining.

### `Animation.frameCount`

```up
Animation.frameCount() -> int
```

Return the number of frames in this Animation.

**Returns**: Frame count.

### `Animation.frameAt`

```up
Animation.frameAt(idx: int) -> Image
```

Return the RGBA8 Image at frame index idx.

**Parameters**

- `idx`: Zero-based frame index.

**Returns**: Frame Image.

### `Animation.totalDurationMs`

```up
Animation.totalDurationMs() -> int
```

Return the total playback duration of all frames in milliseconds.

**Returns**: Total animation duration in ms.

### `Animation.setFps`

```up
Animation.setFps(fps: float) -> Animation
```

Uniformly set every frame's delay to match the requested frames-per-second rate.

**Parameters**

- `fps`: Target framerate (> 0.0).

**Returns**: This Animation for chaining.

### `Animation.reverse`

```up
Animation.reverse() -> Animation
```

Return a new Animation with frame order reversed.

**Returns**: Reversed Animation.

### `Animation.pingPong`

```up
Animation.pingPong() -> Animation
```

Return a new seamless ping-pong (forward + reversed interior frames) Animation.

**Returns**: Ping-pong looping Animation.

### `Animation.resize`

```up
Animation.resize(w: int, h: int) -> Animation
```

Resize every frame in the Animation using high-speed bilinear resampling.

**Parameters**

- `w`: Target frame width.
- `h`: Target frame height.

**Returns**: Resized Animation.

### `Animation.mapFrames`

```up
Animation.mapFrames(fn: (Image, int) -> Image) -> Animation
```

Transform every frame with a user callback receiving (frameImage, frameIndex).

**Parameters**

- `fn`: Transformation callback returning the processed Image for each frame.

**Returns**: New Animation with transformed frames.

### `Animation.addTransition`

```up
Animation.addTransition(fromImg: Image, toImg: Image, count: int, delayMs: int = 50, kind: int = TransitionKind.Crossfade, easing: int = Easing.EaseInOutQuad) -> Animation
```

Synthesize and append a smooth multi-frame transition between fromImg and toImg.

**Parameters**

- `fromImg`: Starting Image.
- `toImg`: Ending Image (resized automatically if dimensions differ).
- `count`: Number of transition frames (>= 2).
- `delayMs`: Milliseconds per transition frame (default 50).
- `kind`: TransitionKind enum value (default TransitionKind.Crossfade).
- `easing`: Easing enum value (default Easing.EaseInOutQuad).

**Returns**: This Animation for chaining.

### `Animation.toSpriteSheet`

```up
Animation.toSpriteSheet(cols: int = 0, gap: int = 0, bg: Color = Color(0, 0, 0, 0)) -> Image
```

Pack all animation frames into a 2D grid sprite sheet Image.

**Parameters**

- `cols`: Columns per row (0 = single horizontal strip).
- `gap`: Pixel spacing between cells (default 0).
- `bg`: Background fill Color (default transparent black).

**Returns**: Packed sprite sheet RGBA8 Image.

### `Animation.toImageFrames`

```up
Animation.toImageFrames() -> ImageFrames
```

Convert this Animation into an ImageFrames container compatible with legacy GIF helpers.

**Returns**: Equivalent ImageFrames container (delays rounded to centiseconds).

### `Animation.encodeGif`

```up
Animation.encodeGif(dither: bool = true, adaptivePalette: bool = true) -> Bytes
```

Encode this Animation as a high-quality animated GIF89a with adaptive Median-Cut palette and optional dithering.

**Parameters**

- `dither`: Apply Floyd-Steinberg dithering when true (default true).
- `adaptivePalette`: Extract an adaptive 255-color palette from the animation frames when true (default true).

**Returns**: Encoded animated GIF89a Bytes.

### `Animation.saveGif`

```up
Animation.saveGif(path: str, dither: bool = true, adaptivePalette: bool = true) -> int
```

Encode and save this Animation as an animated GIF89a file at path.

**Parameters**

- `path`: Destination .gif file path.
- `dither`: Apply Floyd-Steinberg dithering (default true).
- `adaptivePalette`: Use adaptive Median-Cut palette (default true).

**Returns**: Number of bytes written.

### `Animation.encodeApng`

```up
Animation.encodeApng() -> Bytes
```

Encode this Animation as a full 32-bit lossless RGBA APNG byte stream (acTL + fcTL + IDAT + fdAT).

**Returns**: Lossless APNG Bytes.

### `Animation.saveApng`

```up
Animation.saveApng(path: str) -> int
```

Encode and save this Animation as a lossless APNG file at path.

**Parameters**

- `path`: Destination .png / .apng file path.

**Returns**: Number of bytes written.

### `animation`

```up
func animation(loopCount: int = 0) -> Animation
```

Construct an empty Animation timeline with loopCount (0 = loop forever).

**Parameters**

- `loopCount`: Number of loops (default 0 = infinite).

**Returns**: Empty Animation container.

```up
import { animation, imgNew, rgb } from up.image
func main() {
    a = animation(0).addFrame(imgNew(16, 16, rgb(255, 0, 0)), 80).addFrame(imgNew(16, 16, rgb(0, 128, 255)), 80)
    print(a.frameCount(), a.totalDurationMs())
}
```

### `renderAnimation`

```up
func renderAnimation(frameCount: int, fps: float, loopCount: int, renderFn: (int, float) -> Image) -> Animation
```

Generate an Animation procedurally by invoking renderFn(frameIndex, normalizedTime) for each frame.

**Parameters**

- `frameCount`: Number of frames to render (>= 1).
- `fps`: Playback framerate in frames per second (default 24.0).
- `loopCount`: Loop count (0 = infinite).
- `renderFn`: Callback receiving (frameIdx, t in [0.0, 1.0]) and returning the rendered frame Image.

**Returns**: Generated Animation.

```up
import { imgNew, renderAnimation, rgb } from up.image
func main() {
    anim = renderAnimation(4, 20.0, 0, (i: int, t: float) -> Image => imgNew(16, 16, rgb(int(t * 255.0), 40, 180)))
    print(anim.frameCount())
}
```

### `animationFromSpriteSheet`

```up
func animationFromSpriteSheet(sheet: Image, cols: int, rows: int, delayMs: int = 100, loopCount: int = 0) -> Animation
```

Slice a regular cols x rows sprite sheet Image into an Animation sequence.

**Parameters**

- `sheet`: Source sprite sheet Image.
- `cols`: Number of frame columns (>= 1).
- `rows`: Number of frame rows (>= 1).
- `delayMs`: Frame duration in milliseconds (default 100).
- `loopCount`: Loop count (default 0 = infinite).

**Returns**: Sliced Animation containing cols * rows frames.

### `ImageFrames.toAnimation`

```up
func ImageFrames.toAnimation() -> Animation
```

Convert an ImageFrames sequence into a full-featured Animation container.

**Returns**: Equivalent Animation with millisecond delays.

### `gifEncodeAdaptive`

```up
func gifEncodeAdaptive(anim: Animation, dither: bool = true) -> Bytes
```

Encode an Animation as an adaptive-palette GIF89a using Median-Cut quantization across frames and optional Floyd-Steinberg dithering.

**Parameters**

- `anim`: Source Animation with >= 1 frame.
- `dither`: Apply Floyd-Steinberg dithering when true (default true).

**Returns**: High-quality animated GIF89a Bytes.

### `apngWriteU32`

```up
func apngWriteU32(p: Ptr, off: int, v: int) -> nil
```

Helper: write a big-endian 32 bit unsigned integer into Ptr at byte offset off.

**Parameters**

- `p`: Destination Ptr.
- `off`: Byte offset.
- `v`: 32 bit integer value.

### `apngReadU32`

```up
func apngReadU32(p: Ptr, off: int) -> int
```

Helper: read a big-endian 32 bit unsigned integer from Ptr at byte offset off.

**Parameters**

- `p`: Source Ptr.
- `off`: Byte offset.

**Returns**: 32 bit integer value.

### `apngEncode`

```up
func apngEncode(anim: Animation) -> Bytes
```

Encode an Animation into a standards-compliant lossless 32-bit RGBA APNG byte buffer (acTL, fcTL, IDAT, fdAT).

**Parameters**

- `anim`: Source Animation containing >= 1 frame.

**Returns**: Lossless APNG Bytes.

```up
import { animation, apngDecode, apngEncode, imgNew, rgb } from up.image
func main() {
    a = animation(0).addFrame(imgNew(16, 16, rgb(255, 0, 0)), 60).addFrame(imgNew(16, 16, rgb(0, 255, 0)), 80)
    raw = apngEncode(a)
    dec = apngDecode(raw)
    print(dec.frameCount(), dec.frames[1].delayMs)
}
```

### `apngDecodeFrameRgba`

```up
func apngDecodeFrameRgba(zPtr: Ptr, zLen: int, fw: int, fh: int) -> Image
```

Helper: inflate and unfilter a single RGBA8 APNG frame buffer of size fw x fh.

**Parameters**

- `zPtr`: Compressed zlib payload Ptr.
- `zLen`: Compressed zlib payload byte length.
- `fw`: Frame width.
- `fh`: Frame height.

**Returns**: Decoded RGBA8 Image of size fw x fh.

### `apngDecode`

```up
func apngDecode(data: Bytes) -> Animation
```

Decode an APNG (or single-frame RGBA PNG) byte buffer into an Animation timeline with exact delays and frames.

**Parameters**

- `data`: Raw APNG Bytes.

**Returns**: Decoded Animation sequence.

### `saveApng`

```up
func saveApng(path: str, anim: Animation) -> int
```

Encode and save an Animation as a lossless APNG file at path.

**Parameters**

- `path`: Destination APNG/PNG path.
- `anim`: Source Animation.

**Returns**: Number of bytes written.

### `loadApng`

```up
func loadApng(path: str) -> Animation
```

Read and decode an APNG file from disk into an Animation container.

**Parameters**

- `path`: Source APNG/PNG file path.

**Returns**: Decoded Animation sequence.

## Metrics, Statistics, Perceptual Hashing & Creative Utilities

Source: `src/essentials.up`

Compute channel statistics and entropy, MSE/MAE/PSNR/SSIM/visual diff metrics, 64 bit dHash fingerprints, iterative flood fill, tiling, anti-aliased rounded corners, Gaussian drop shadows, rotated halftone screening, and tilt-shift depth of field.

### `ImageStats`

```up
class ImageStats
```

Statistical summary of an Image's RGBA channel distributions, luminance bounds, and Shannon entropy.

**Fields**: `meanR: float`, `meanG: float`, `meanB: float`, `meanA: float`, `stdR: float`, `stdG: float`, `stdB: float`, `stdA: float`, `minLuma: int`, `maxLuma: int`, `meanLuma: float`, `entropy: float`

### `ImageStats.init`

```up
ImageStats.init(meanR: float, meanG: float, meanB: float, meanA: float, stdR: float, stdG: float, stdB: float, stdA: float, minLuma: int, maxLuma: int, meanLuma: float, entropy: float)
```

Initialize an ImageStats record.

**Parameters**

- `meanR`: Mean red value in [0, 255].
- `meanG`: Mean green value in [0, 255].
- `meanB`: Mean blue value in [0, 255].
- `meanA`: Mean alpha value in [0, 255].
- `stdR`: Standard deviation of red channel.
- `stdG`: Standard deviation of green channel.
- `stdB`: Standard deviation of blue channel.
- `stdA`: Standard deviation of alpha channel.
- `minLuma`: Minimum Rec. 709 luminance in [0, 255].
- `maxLuma`: Maximum Rec. 709 luminance in [0, 255].
- `meanLuma`: Mean Rec. 709 luminance in [0, 255].
- `entropy`: Luminance Shannon entropy in bits [0.0, 8.0].

### `Image.stats`

```up
func Image.stats() -> ImageStats
```

Compute per-channel means, standard deviations, luminance bounds, and Shannon entropy for this Image.

**Returns**: ImageStats summary object.

```up
import { genPlasma } from up.image
func main() {
    st = genPlasma(32, 32, 3.0).stats()
    print(st.entropy > 1.0, st.maxLuma >= st.minLuma)
}
```

### `imageMse`

```up
func imageMse(a: Image, b: Image) -> float
```

Compute Mean Squared Error (MSE) across RGB channels between two identically sized Images.

**Parameters**

- `a`: First Image.
- `b`: Second Image.

**Returns**: Mean squared RGB channel error (0.0 for identical images).

### `imageMae`

```up
func imageMae(a: Image, b: Image) -> float
```

Compute Mean Absolute Error (MAE) across RGB channels between two Images.

**Parameters**

- `a`: First Image.
- `b`: Second Image.

**Returns**: Mean absolute channel error in [0.0, 255.0].

### `imagePsnr`

```up
func imagePsnr(a: Image, b: Image) -> float
```

Compute Peak Signal-to-Noise Ratio (PSNR) in decibels between two Images (returns 100.0 when identical).

**Parameters**

- `a`: Reference Image.
- `b`: Comparison Image.

**Returns**: PSNR in decibels (dB).

```up
import { genPlasma, imagePsnr } from up.image
func main() {
    img = genPlasma(32, 32, 3.0)
    print(imagePsnr(img, img))
}
```

### `imageSsim`

```up
func imageSsim(a: Image, b: Image) -> float
```

Compute Structural Similarity Index (SSIM) in [-1.0, 1.0] (1.0 = identical) over 8x8 luminance blocks.

**Parameters**

- `a`: Reference Image.
- `b`: Comparison Image.

**Returns**: Mean SSIM score in [-1.0, 1.0].

```up
import { genPlasma, imageSsim } from up.image
func main() {
    img = genPlasma(32, 32, 3.0)
    print(imageSsim(img, img) > 0.999)
}
```

### `imageDiff`

```up
func imageDiff(a: Image, b: Image, amplify: float = 4.0) -> Image
```

Generate a visual absolute-difference Image between a and b scaled by amplify for regression inspection.

**Parameters**

- `a`: First Image.
- `b`: Second Image.
- `amplify`: Difference amplification multiplier (default 4.0).

**Returns**: Visual diff RGBA8 Image (black where pixels match identically).

### `Image.perceptualHash`

```up
func Image.perceptualHash() -> int
```

Compute a 64 bit perceptual difference hash (dHash) robust to scaling and mild recompression.

**Returns**: 64 bit integer fingerprint.

```up
import { genPlasma, hammingDistance64 } from up.image
func main() {
    a = genPlasma(64, 64, 3.0)
    b = a.resizeBilinear(32, 32)
    print(hammingDistance64(a.perceptualHash(), b.perceptualHash()) <= 8)
}
```

### `hammingDistance64`

```up
func hammingDistance64(h1: int, h2: int) -> int
```

Compute the bitwise Hamming distance (number of differing bits in [0, 64]) between two 64 bit hashes.

**Parameters**

- `h1`: First 64 bit hash.
- `h2`: Second 64 bit hash.

**Returns**: Differing bit count in [0, 64].

### `Image.floodFill`

```up
func Image.floodFill(sx: int, sy: int, fillColor: Color, tolerance: float = 12.0) -> Image
```

Iterative flood-fill (paint bucket) starting at seed pixel (sx, sy) replacing contiguous pixels within RGB tolerance.

**Parameters**

- `sx`: Seed X coordinate.
- `sy`: Seed Y coordinate.
- `fillColor`: Replacement Color.
- `tolerance`: Maximum Euclidean RGB distance from seed color (default 12.0).

**Returns**: Flood-filled RGBA8 Image.

```up
import { imgNew, rgb } from up.image
func main() {
    img = imgNew(16, 16, rgb(20, 20, 20))
    filled = img.floodFill(4, 4, rgb(56, 189, 248), 10.0)
    print(filled.getPixel(12, 12).b)
}
```

### `Image.tile`

```up
func Image.tile(repeatX: int, repeatY: int) -> Image
```

Repeat this Image across a repeatX x repeatY tiled grid.

**Parameters**

- `repeatX`: Horizontal repetition count (>= 1).
- `repeatY`: Vertical repetition count (>= 1).

**Returns**: Tiled RGBA8 Image of size (width * repeatX) x (height * repeatY).

### `Image.roundCorners`

```up
func Image.roundCorners(radius: float) -> Image
```

Clip the four corners of an Image with anti-aliased SDF rounded corners by modulating pixel alpha.

**Parameters**

- `radius`: Corner radius in pixels.

**Returns**: Rounded-corner RGBA8 Image.

### `Image.dropShadow`

```up
func Image.dropShadow(offsetX: int = 6, offsetY: int = 6, blurSigma: float = 6.0, shadowColor: Color = Color(0, 0, 0, 140)) -> Image
```

Render a soft Gaussian drop shadow beneath this Image, expanding canvas bounds automatically to avoid clipping.

**Parameters**

- `offsetX`: Horizontal shadow offset in pixels (default 6).
- `offsetY`: Vertical shadow offset in pixels (default 6).
- `blurSigma`: Gaussian shadow blur radius (default 6.0).
- `shadowColor`: Shadow tint Color including desired shadow opacity (default rgba(0, 0, 0, 140)).

**Returns**: Expanded RGBA8 Image containing soft shadow and original foreground composited on top.

### `Image.halftone`

```up
func Image.halftone(dotSize: int = 6, angleDeg: float = 45.0) -> Image
```

Apply a classic monochrome rotated halftone dot screen effect.

**Parameters**

- `dotSize`: Screening cell pitch in pixels (default 6).
- `angleDeg`: Screen grid rotation in degrees (default 45.0).

**Returns**: Halftone-screened RGBA8 Image.

### `Image.tiltShift`

```up
func Image.tiltShift(focusY: float = 0.5, focusHeight: float = 0.25, blurSigma: float = 5.0) -> Image
```

Apply a miniature depth-of-field tilt-shift effect keeping a horizontal focal band sharp while blurring above and below.

**Parameters**

- `focusY`: Normalized vertical focal plane center in [0.0, 1.0] (default 0.5).
- `focusHeight`: Normalized sharp focal band height in [0.05, 0.9] (default 0.25).
- `blurSigma`: Gaussian blur sigma outside the focal band (default 5.0).

**Returns**: Tilt-shifted RGBA8 Image.

## Lazy Fused Pipelines

Source: `src/pipeline.up`

Chain crop, flip, rotate, scale, affine, color-space, exposure, tone, and tiled convolution operations into a single fused pass with 0 intermediate full-frame Image allocations.

### `PipelineOp`

```up
enum PipelineOp
```

Operation opcodes for fused ImagePipeline stages.

**Variants**: `Crop`, `FlipH`, `FlipV`, `Rotate90`, `Rotate180`, `Rotate270`, `Scale`, `Affine`, `ToLinearRgb`, `ToSrgb`, `Exposure`, `Brightness`, `Contrast`, `Gamma`, `Saturation`, `HueShift`, `Grayscale`, `Invert`, `Sepia`, `Opacity`, `Threshold`, `Posterize`, `Solarize`, `ColorMatrix`, `Vignette`, `MapPixel`, `BoxBlur`, `GaussianBlur`, `Sharpen`, `Convolve2d`

### `PipelineStage`

```up
class PipelineStage
```

Single recorded stage inside a lazy fused ImagePipeline.

**Fields**: `op: int`, `i1: int`, `i2: int`, `i3: int`, `i4: int`, `f1: float`, `f2: float`, `f3: float`, `mat: List<float>`, `hasFn: bool`, `pixelFn: (Color) -> Color`

### `PipelineStage.init`

```up
PipelineStage.init(op: int, i1: int, i2: int, i3: int, i4: int, f1: float, f2: float, f3: float, mat: List<float>, hasFn: bool, pixelFn: (Color) -> Color)
```

Initialize a PipelineStage with opcode, integer/float parameters, optional matrix, and optional pixel closure.

**Parameters**

- `op`: PipelineOp enum value.
- `i1`: First integer parameter.
- `i2`: Second integer parameter.
- `i3`: Third integer parameter.
- `i4`: Fourth integer parameter.
- `f1`: First float parameter.
- `f2`: Second float parameter.
- `f3`: Third float parameter.
- `mat`: Optional float list (affine matrix, color matrix, or convolution kernel).
- `hasFn`: True when pixelFn should be invoked.
- `pixelFn`: Per-pixel Color transform closure.

### `pipeIdentityColor`

```up
func pipeIdentityColor(c: Color) -> Color
```

Identity Color closure placeholder used by non-closure PipelineStage entries.

**Parameters**

- `c`: Input Color.

**Returns**: Unchanged Color.

### `isGeoStage`

```up
func isGeoStage(op: int) -> bool
```

Return true if a PipelineOp is a geometric coordinate transform stage.

**Parameters**

- `op`: PipelineOp enum value.

**Returns**: True for Crop, Flip, Rotate, Scale, or Affine.

### `isSpatialStage`

```up
func isSpatialStage(op: int) -> bool
```

Return true if a PipelineOp is a spatial neighborhood convolution stage.

**Parameters**

- `op`: PipelineOp enum value.

**Returns**: True for BoxBlur, GaussianBlur, Sharpen, or Convolve2d.

### `pipelineSampleGeo`

```up
func pipelineSampleGeo(source: Image, geoStages: List<PipelineStage>, geoWs: List<int>, geoHs: List<int>, ox: int, oy: int) -> int
```

Map an output coordinate (ox, oy) backward through all fused geometric stages and sample the source Image pixel.

**Parameters**

- `source`: Source Image.
- `geoStages`: Recorded geometric PipelineStage list.
- `geoWs`: Input widths before each geometric stage.
- `geoHs`: Input heights before each geometric stage.
- `ox`: Output x coordinate.
- `oy`: Output y coordinate.

**Returns**: Packed RGBA32 pixel sampled from source.

### `applyFusedPixelStages`

```up
func applyFusedPixelStages(px: int, x: int, y: int, w: int, h: int, stages: List<PipelineStage>, startIdx: int, endIdx: int) -> int
```

Apply a sequence of fused pixelwise stages in-place to a single packed RGBA32 pixel.

**Parameters**

- `px`: Packed RGBA32 pixel integer.
- `x`: Output pixel x coordinate (used by Vignette).
- `y`: Output pixel y coordinate (used by Vignette).
- `w`: Output image width.
- `h`: Output image height.
- `stages`: PipelineStage list to evaluate.
- `startIdx`: Inclusive start stage index.
- `endIdx`: Exclusive end stage index.

**Returns**: Transformed packed RGBA32 pixel integer.

### `isLutFusibleStage`

```up
func isLutFusibleStage(op: int) -> bool
```

Return true if a PipelineOp is a channel-independent 1D transfer function eligible for 256 entry LUT fusion.

**Parameters**

- `op`: PipelineOp enum value.

**Returns**: True when op can be pre-composed into a 256 entry lookup table.

### `buildFusedLut1d`

```up
func buildFusedLut1d(stages: List<PipelineStage>, startIdx: int, endIdx: int) -> List<int>
```

Pre-compose a contiguous span of channel-independent 1D stages into a single 256 entry byte LUT with full float64 precision between stages.

**Parameters**

- `stages`: PipelineStage list.
- `startIdx`: Inclusive start stage index.
- `endIdx`: Exclusive end stage index.

**Returns**: 256 entry byte lookup table.

### `fusedLutStripWorker`

```up
func fusedLutStripWorker(srcPtr: Ptr, dstPtr: Ptr, lutPtr: Ptr, sw: int, sh: int, ow: int, oh: int, cropX: int, cropY: int, flipH: int, flipV: int, hasVignette: int, vigStr: float, vigRad: float, opScale: float, y0: int, y1: int) -> int
```

Parallel strip worker executing a pre-fused 256 entry LUT + optional vignette + optional opacity + crop/flip in one pass.

**Parameters**

- `srcPtr`: Pointer to source packed RGBA32 pixels.
- `dstPtr`: Pointer to destination packed RGBA32 pixels.
- `lutPtr`: Pointer to 256 entry i32 fused RGB LUT.
- `sw`: Source width.
- `sh`: Source height.
- `ow`: Output width.
- `oh`: Output height.
- `cropX`: Crop x offset.
- `cropY`: Crop y offset.
- `flipH`: Non-zero when horizontally flipped.
- `flipV`: Non-zero when vertically flipped.
- `hasVignette`: Non-zero when radial vignette is fused.
- `vigStr`: Vignette strength.
- `vigRad`: Vignette inner radius.
- `opScale`: Opacity scale factor in [0.0, 1.0].
- `y0`: Inclusive start row.
- `y1`: Exclusive end row.

**Returns**: Number of rows processed.

### `fusedPixelStripWorker`

```up
func fusedPixelStripWorker(srcPtr: Ptr, dstPtr: Ptr, sw: int, sh: int, ow: int, oh: int, cropX: int, cropY: int, flipH: int, flipV: int, opsPtr: Ptr, p1Ptr: Ptr, p2Ptr: Ptr, nOps: int, y0: int, y1: int) -> int
```

Parallel strip worker executing fused bytecode pixel stages over rows [y0, y1) directly in CMem.

**Parameters**

- `srcPtr`: Pointer to packed source uint32 pixel buffer.
- `dstPtr`: Pointer to packed destination uint32 pixel buffer.
- `sw`: Source image width.
- `sh`: Source image height.
- `ow`: Output image width.
- `oh`: Output image height.
- `cropX`: Horizontal crop offset into source.
- `cropY`: Vertical crop offset into source.
- `flipH`: Non-zero if horizontally flipped.
- `flipV`: Non-zero if vertically flipped.
- `opsPtr`: Pointer to encoded stage opcodes (i32 array).
- `p1Ptr`: Pointer to encoded stage float param 1 (f64 array).
- `p2Ptr`: Pointer to encoded stage float param 2 (f64 array).
- `nOps`: Number of fused pixelwise stages.
- `y0`: Inclusive start row.
- `y1`: Exclusive end row.

**Returns**: Number of rows processed.

### `ImagePipeline`

```up
class ImagePipeline
```

Lazy fused image transformation pipeline executing chained geometric, pixelwise, and tiled convolution stages in a single pass with zero intermediate full-frame Image allocations.

**Fields**: `source: Image`, `stages: List<PipelineStage>`, `tileHeight: int`, `workers: int`

```up
import { imgNew, rgb } from up.image
func main() {
    out = imgNew(32, 32, rgb(100, 140, 180)).lazy().crop(4, 4, 24, 24).adjustExposure(0.25).adjustContrast(1.1).eval()
    print(out.width, out.height)
}
```

### `ImagePipeline.init`

```up
ImagePipeline.init(source: Image)
```

Initialize a lazy ImagePipeline backed by source with default 64 row tiles and single-threaded execution.

**Parameters**

- `source`: Input RGBA8 Image.

### `ImagePipeline.crop`

```up
ImagePipeline.crop(x: int, y: int, w: int, h: int) -> ImagePipeline
```

Record a crop stage without allocating an intermediate Image.

**Parameters**

- `x`: Left crop coordinate.
- `y`: Top crop coordinate.
- `w`: Crop width.
- `h`: Crop height.

**Returns**: This ImagePipeline for fluent chaining.

### `ImagePipeline.flipH`

```up
ImagePipeline.flipH() -> ImagePipeline
```

Record a horizontal mirror flip stage.

**Returns**: This ImagePipeline.

### `ImagePipeline.flipV`

```up
ImagePipeline.flipV() -> ImagePipeline
```

Record a vertical mirror flip stage.

**Returns**: This ImagePipeline.

### `ImagePipeline.rotate90`

```up
ImagePipeline.rotate90() -> ImagePipeline
```

Record a 90 degree clockwise rotation stage.

**Returns**: This ImagePipeline.

### `ImagePipeline.rotate180`

```up
ImagePipeline.rotate180() -> ImagePipeline
```

Record a 180 degree rotation stage.

**Returns**: This ImagePipeline.

### `ImagePipeline.rotate270`

```up
ImagePipeline.rotate270() -> ImagePipeline
```

Record a 270 degree clockwise rotation stage.

**Returns**: This ImagePipeline.

### `ImagePipeline.scale`

```up
ImagePipeline.scale(sx: float, sy: float) -> ImagePipeline
```

Record a bilinear scaling stage with factors sx and sy.

**Parameters**

- `sx`: Horizontal scale factor.
- `sy`: Vertical scale factor.

**Returns**: This ImagePipeline.

### `ImagePipeline.affineTransform`

```up
ImagePipeline.affineTransform(m: List<float>, outW: int = 0, outH: int = 0) -> ImagePipeline
```

Record a 2x3 inverse affine transform stage.

**Parameters**

- `m`: 6 element affine matrix [a, b, tx, c, d, ty].
- `outW`: Output width (0 preserves current width).
- `outH`: Output height (0 preserves current height).

**Returns**: This ImagePipeline.

### `ImagePipeline.toLinearRgb`

```up
ImagePipeline.toLinearRgb() -> ImagePipeline
```

Convert pixel channels from sRGB to linear light inside the fused pixel loop.

**Returns**: This ImagePipeline.

### `ImagePipeline.toSrgb`

```up
ImagePipeline.toSrgb() -> ImagePipeline
```

Convert pixel channels from linear light back to sRGB inside the fused pixel loop.

**Returns**: This ImagePipeline.

### `ImagePipeline.adjustExposure`

```up
ImagePipeline.adjustExposure(ev: float = 0.0) -> ImagePipeline
```

Record an exposure adjustment stage in EV stops (multiplies RGB by 2^ev).

**Parameters**

- `ev`: Exposure compensation in stops.

**Returns**: This ImagePipeline.

### `ImagePipeline.adjustBrightness`

```up
ImagePipeline.adjustBrightness(delta: int) -> ImagePipeline
```

Record an additive brightness stage.

**Parameters**

- `delta`: Signed byte delta in [-255, 255].

**Returns**: This ImagePipeline.

### `ImagePipeline.adjustContrast`

```up
ImagePipeline.adjustContrast(factor: float = 1.0) -> ImagePipeline
```

Record a contrast adjustment stage around midpoint 128.

**Parameters**

- `factor`: Contrast multiplier (1.0 = identity).

**Returns**: This ImagePipeline.

### `ImagePipeline.adjustGamma`

```up
ImagePipeline.adjustGamma(gamma: float = 1.0) -> ImagePipeline
```

Record a gamma correction stage (pow(c, 1/gamma)).

**Parameters**

- `gamma`: Positive gamma exponent.

**Returns**: This ImagePipeline.

### `ImagePipeline.adjustSaturation`

```up
ImagePipeline.adjustSaturation(factor: float = 1.0) -> ImagePipeline
```

Record a saturation multiplier stage.

**Parameters**

- `factor`: Saturation scale (0.0 = grayscale, 1.0 = unchanged).

**Returns**: This ImagePipeline.

### `ImagePipeline.hueShift`

```up
ImagePipeline.hueShift(degrees: float = 0.0) -> ImagePipeline
```

Record a hue rotation stage in degrees.

**Parameters**

- `degrees`: Hue shift angle in degrees.

**Returns**: This ImagePipeline.

### `ImagePipeline.toGrayscale`

```up
ImagePipeline.toGrayscale() -> ImagePipeline
```

Record a Rec. 709 grayscale conversion stage.

**Returns**: This ImagePipeline.

### `ImagePipeline.invert`

```up
ImagePipeline.invert() -> ImagePipeline
```

Record an RGB channel inversion stage.

**Returns**: This ImagePipeline.

### `ImagePipeline.sepia`

```up
ImagePipeline.sepia(amount: float = 1.0) -> ImagePipeline
```

Record a sepia tone grading stage.

**Parameters**

- `amount`: Sepia blend strength in [0.0, 1.0] (default 1.0).

**Returns**: This ImagePipeline.

### `ImagePipeline.setOpacity`

```up
ImagePipeline.setOpacity(opacity: float = 1.0) -> ImagePipeline
```

Record an opacity scaling stage.

**Parameters**

- `opacity`: Alpha multiplier in [0.0, 1.0].

**Returns**: This ImagePipeline.

### `ImagePipeline.threshold`

```up
ImagePipeline.threshold(level: int = 128) -> ImagePipeline
```

Record a binary luminance threshold stage.

**Parameters**

- `level`: Cutoff threshold in [0, 255].

**Returns**: This ImagePipeline.

### `ImagePipeline.posterize`

```up
ImagePipeline.posterize(levels: int = 4) -> ImagePipeline
```

Record a posterize quantization stage.

**Parameters**

- `levels`: Quantization levels per channel (>= 2).

**Returns**: This ImagePipeline.

### `ImagePipeline.solarize`

```up
ImagePipeline.solarize(thresholdVal: int = 128) -> ImagePipeline
```

Record a solarize partial inversion stage.

**Parameters**

- `thresholdVal`: Cutoff byte above which channels invert.

**Returns**: This ImagePipeline.

### `ImagePipeline.applyColorMatrix`

```up
ImagePipeline.applyColorMatrix(m: List<float>) -> ImagePipeline
```

Record a 4x5 RGBA color matrix stage.

**Parameters**

- `m`: 20 element float matrix in row-major order.

**Returns**: This ImagePipeline.

### `ImagePipeline.vignette`

```up
ImagePipeline.vignette(strength: float = 0.5, radius: float = 0.75) -> ImagePipeline
```

Record a radial vignette darkening stage.

**Parameters**

- `strength`: Edge darkening amount in [0.0, 1.0].
- `radius`: Inner bright radius in normalized coordinates (default 0.75).

**Returns**: This ImagePipeline.

### `ImagePipeline.mapPixel`

```up
ImagePipeline.mapPixel(fn: (Color) -> Color) -> ImagePipeline
```

Record a custom per-pixel Color closure fused into the single evaluation pass.

**Parameters**

- `fn`: Color transform closure (Color) -> Color.

**Returns**: This ImagePipeline.

### `ImagePipeline.boxBlur`

```up
ImagePipeline.boxBlur(radius: int = 1) -> ImagePipeline
```

Record a tiled box blur spatial stage executed with halo strips (no full-frame intermediate buffer).

**Parameters**

- `radius`: Blur radius in pixels (default 1).

**Returns**: This ImagePipeline.

### `ImagePipeline.gaussianBlur`

```up
ImagePipeline.gaussianBlur(sigma: float = 1.2) -> ImagePipeline
```

Record a tiled Gaussian blur spatial stage executed with halo strips.

**Parameters**

- `sigma`: Gaussian standard deviation in pixels (default 1.2).

**Returns**: This ImagePipeline.

### `ImagePipeline.sharpen`

```up
ImagePipeline.sharpen(amount: float = 0.8) -> ImagePipeline
```

Record a tiled 3x3 sharpening spatial stage executed with halo strips.

**Parameters**

- `amount`: Sharpening intensity (default 0.8).

**Returns**: This ImagePipeline.

### `ImagePipeline.convolve2d`

```up
ImagePipeline.convolve2d(kernel: List<float>, kw: int, kh: int, divisor: float = 1.0, bias: float = 0.0) -> ImagePipeline
```

Record an arbitrary 2D convolution spatial stage executed in tiled strips.

**Parameters**

- `kernel`: Row-major kernel weights of length kw * kh.
- `kw`: Kernel width (odd).
- `kh`: Kernel height (odd).
- `divisor`: Normalization divisor (default 1.0).
- `bias`: Additive bias (default 0.0).

**Returns**: This ImagePipeline.

### `ImagePipeline.tileSize`

```up
ImagePipeline.tileSize(rows: int = 64) -> ImagePipeline
```

Configure the strip tile height in rows used during tiled spatial evaluation.

**Parameters**

- `rows`: Tile height in rows (clamped to >= 8).

**Returns**: This ImagePipeline.

### `ImagePipeline.parallel`

```up
ImagePipeline.parallel(workers: int = 4) -> ImagePipeline
```

Configure multi-core upflow strip parallelism for fused pipeline execution.

**Parameters**

- `workers`: Number of parallel upflow workers (1, 2, or 4).

**Returns**: This ImagePipeline.

### `ImagePipeline.stageCount`

```up
ImagePipeline.stageCount() -> int
```

Return the number of recorded pipeline stages.

**Returns**: Stage count.

### `ImagePipeline.allocationsSaved`

```up
ImagePipeline.allocationsSaved() -> int
```

Return the number of full-frame intermediate Image allocations eliminated by fusing this pipeline.

**Returns**: Saved intermediate buffer count (max(0, stageCount - 1)).

### `ImagePipeline.eval`

```up
ImagePipeline.eval() -> Image
```

Execute all recorded stages in a single fused tiled pass (optionally parallelized via upflow) and materialize the output Image.

**Returns**: Final materialized RGBA8 Image.

### `ImagePipeline.save`

```up
ImagePipeline.save(path: str, quality: int = 85) -> int
```

Materialize this lazy fused pipeline and save directly to disk at path.

**Parameters**

- `path`: Destination file path (auto-selects codec from extension).
- `quality`: Quality factor for JPEG/WebP (default 85).

**Returns**: Number of bytes written.

### `Image.lazy`

```up
func Image.lazy() -> ImagePipeline
```

Begin a lazy, zero-intermediate-allocation fused ImagePipeline from this Image.

**Returns**: Initialized ImagePipeline ready for fluent chaining and .eval().

```up
import { imgNew, rgb } from up.image
func main() {
    res = imgNew(24, 24, rgb(80, 120, 160)).lazy().toLinearRgb().adjustExposure(0.3).adjustContrast(1.1).toSrgb().eval()
    print(res.width, res.height)
}
```

## Parallel Engine & Asyncio Pipelines

Source: `src/parallel.up`

Speed up blurs, resizing, compositing, and batch image saves across multiple CPU cores and async I/O pipelines, with OpenCL and Vulkan accelerator detection.

### `AcceleratorBackend`

```up
enum AcceleratorBackend
```

Execution backend identifiers for hardware acceleration and parallel dispatch.

**Variants**: `Auto`, `CpuScalar`, `CpuSwar`, `CpuParallel`, `GpuOpenCL`

### `AcceleratorInfo`

```up
class AcceleratorInfo
```

Runtime hardware capability descriptor reporting SIMD/SWAR width, GPU driver availability, and default worker threads.

**Fields**: `backend: int`, `hasOpenCL: bool`, `hasVulkan: bool`, `defaultWorkers: int`, `swarWidthBits: int`

```up
import { detectAccelerator } from up.image
func main() {
    info = detectAccelerator()
    print(info.swarWidthBits, info.defaultWorkers)
}
```

### `AcceleratorInfo.init`

```up
AcceleratorInfo.init(backend: int, hasOpenCL: bool, hasVulkan: bool, defaultWorkers: int, swarWidthBits: int)
```

Construct an AcceleratorInfo record.

**Parameters**

- `backend`: Selected AcceleratorBackend enum value.
- `hasOpenCL`: True if a system OpenCL runtime library was detected.
- `hasVulkan`: True if a system Vulkan loader library was detected.
- `defaultWorkers`: Recommended parallel worker thread count.
- `swarWidthBits`: Packed integer SWAR register width in bits (64).

### `detectAccelerator`

```up
func detectAccelerator() -> AcceleratorInfo
```

Probe the host environment for GPU compute runtimes (OpenCL/Vulkan) and select the optimal up.image execution backend.

**Returns**: Populated AcceleratorInfo record.

```up
import { detectAccelerator } from up.image
func main() {
    info = detectAccelerator()
    print(info.backend >= 0, info.swarWidthBits)
}
```

### `imageToCmem`

```up
func imageToCmem(img: Image) -> Bytes
```

Copy an Image's packed RGBA32 List<int> buffer into a contiguous scope-owned CMem raw u32 buffer.

**Parameters**

- `img`: Source Image.

**Returns**: Scope-owned CMem buffer of width * height * 4 bytes.

### `ptrToImage`

```up
func ptrToImage(ptr: Ptr, w: int, h: int) -> Image
```

Copy a contiguous raw u32 Ptr pixel buffer back into a newly constructed Image.

**Parameters**

- `ptr`: Source Ptr pointing to w * h uint32 RGBA pixels.
- `w`: Image width in pixels.
- `h`: Image height in pixels.

**Returns**: Newly constructed Image.

### `gaussHorizStrip`

```up
func gaussHorizStrip(srcPtr: Ptr, dstPtr: Ptr, wPtr: Ptr, w: int, rad: int, y0: int, y1: int) -> int
```

Worker kernel: horizontal separable Gaussian blur over rows [y0, y1) using 64 bit SWAR fixed-point accumulation.

**Parameters**

- `srcPtr`: Input raw RGBA32 pointer.
- `dstPtr`: Output raw RGBA32 pointer.
- `wPtr`: Fixed-point kernel weight pointer (int32[2*rad+1] scaled by 16384).
- `w`: Image width.
- `rad`: Kernel radius.
- `y0`: Inclusive start row.
- `y1`: Exclusive end row.

**Returns**: Number of rows processed.

### `gaussVertStrip`

```up
func gaussVertStrip(srcPtr: Ptr, dstPtr: Ptr, wPtr: Ptr, w: int, h: int, rad: int, y0: int, y1: int) -> int
```

Worker kernel: vertical separable Gaussian blur over rows [y0, y1) using 64 bit SWAR fixed-point accumulation.

**Parameters**

- `srcPtr`: Intermediate raw RGBA32 pointer.
- `dstPtr`: Output raw RGBA32 pointer.
- `wPtr`: Fixed-point kernel weight pointer (int32[2*rad+1] scaled by 16384).
- `w`: Image width.
- `h`: Image height.
- `rad`: Kernel radius.
- `y0`: Inclusive start row.
- `y1`: Exclusive end row.

**Returns**: Number of rows processed.

### `gaussHoriz5Strip`

```up
func gaussHoriz5Strip(sp: Ptr, tp: Ptr, w: int, w0: int, w1: int, w2: int, w3: int, w4: int, w5: int, y0: int, y1: int) -> int
```

Specialized 11 tap (rad=5) sliding-window horizontal Gaussian blur worker using 1 pixel load per output pixel and 64 bit SWAR arithmetic.

**Parameters**

- `sp`: Input raw RGBA32 pointer.
- `tp`: Output raw RGBA32 pointer.
- `w`: Image width (must be >= 6).
- `w0`: Center 16 bit weight.
- `w1`: Tap +/-1 16 bit weight.
- `w2`: Tap +/-2 16 bit weight.
- `w3`: Tap +/-3 16 bit weight.
- `w4`: Tap +/-4 16 bit weight.
- `w5`: Tap +/-5 16 bit weight.
- `y0`: Inclusive start row.
- `y1`: Exclusive end row.

**Returns**: Number of rows processed.

### `gaussVert5Strip`

```up
func gaussVert5Strip(tp: Ptr, dp: Ptr, w: int, h: int, w0: int, w1: int, w2: int, w3: int, w4: int, w5: int, y0: int, y1: int) -> int
```

Specialized 11 tap (rad=5) vertical Gaussian blur worker with precomputed row offsets and 64 bit SWAR arithmetic.

**Parameters**

- `tp`: Intermediate raw RGBA32 pointer.
- `dp`: Output raw RGBA32 pointer.
- `w`: Image width.
- `h`: Image height.
- `w0`: Center 16 bit weight.
- `w1`: Tap +/-1 16 bit weight.
- `w2`: Tap +/-2 16 bit weight.
- `w3`: Tap +/-3 16 bit weight.
- `w4`: Tap +/-4 16 bit weight.
- `w5`: Tap +/-5 16 bit weight.
- `y0`: Inclusive start row.
- `y1`: Exclusive end row.

**Returns**: Number of rows processed.

### `gaussianBlurParallel`

```up
func gaussianBlurParallel(img: Image, sigma: float = 2.0, workers: int = 4) -> Image
```

Apply a multi-core parallel separable Gaussian blur across horizontal row strips using upflow workers and 64 bit SWAR arithmetic.

**Parameters**

- `img`: Source Image.
- `sigma`: Gaussian standard deviation (> 0.0, default 2.0).
- `workers`: Number of parallel worker flows (1, 2, 4, or 8; default 4).

**Returns**: Blurred Image.

```up
import { gaussianBlurParallel, genPlasma } from up.image
func main() {
    b = gaussianBlurParallel(genPlasma(64, 64, 3.0), 2.0, 4)
    print(b.width, b.height)
}
```

### `boxHorizStrip`

```up
func boxHorizStrip(srcPtr: Ptr, dstPtr: Ptr, w: int, rad: int, y0: int, y1: int) -> int
```

Worker kernel: O(1)-per-pixel sliding window horizontal box blur over rows [y0, y1).

**Parameters**

- `srcPtr`: Input raw RGBA32 pointer.
- `dstPtr`: Output raw RGBA32 pointer.
- `w`: Image width.
- `rad`: Box blur radius.
- `y0`: Inclusive start row.
- `y1`: Exclusive end row.

**Returns**: Rows processed.

### `boxVertStrip`

```up
func boxVertStrip(srcPtr: Ptr, dstPtr: Ptr, w: int, h: int, rad: int, x0: int, x1: int) -> int
```

Worker kernel: O(1)-per-pixel sliding window vertical box blur over columns [x0, x1).

**Parameters**

- `srcPtr`: Intermediate raw RGBA32 pointer.
- `dstPtr`: Output raw RGBA32 pointer.
- `w`: Image width.
- `h`: Image height.
- `rad`: Box blur radius.
- `x0`: Inclusive start column.
- `x1`: Exclusive end column.

**Returns**: Columns processed.

### `boxBlurParallel`

```up
func boxBlurParallel(img: Image, radius: int = 2, workers: int = 4) -> Image
```

Apply an O(1)-per-pixel multi-core parallel separable box blur.

**Parameters**

- `img`: Source Image.
- `radius`: Box radius in pixels (>= 1, default 2).
- `workers`: Number of parallel worker flows (default 4).

**Returns**: Box-blurred Image.

```up
import { boxBlurParallel, genPlasma } from up.image
func main() {
    b = boxBlurParallel(genPlasma(64, 64, 3.0), 3, 4)
    print(b.width, b.height)
}
```

### `resizeBilinearStrip`

```up
func resizeBilinearStrip(srcPtr: Ptr, dstPtr: Ptr, xTabPtr: Ptr, sw: int, sh: int, nw: int, nh: int, y0: int, y1: int) -> int
```

Worker kernel: multi-core SWAR fixed-point bilinear resize over output rows [y0, y1).

**Parameters**

- `srcPtr`: Input raw RGBA32 pointer.
- `dstPtr`: Output raw RGBA32 pointer.
- `xTabPtr`: Precomputed table [x0, x1, wx] int32 triples of length nw * 3.
- `sw`: Source width.
- `sh`: Source height.
- `nw`: Target width.
- `nh`: Target height.
- `y0`: Inclusive start output row.
- `y1`: Exclusive end output row.

**Returns**: Rows processed.

### `resizeBilinearParallel`

```up
func resizeBilinearParallel(img: Image, nw: int, nh: int, workers: int = 4) -> Image
```

Resize an Image to (nw, nh) in parallel across worker flows using SWAR fixed-point bilinear interpolation.

**Parameters**

- `img`: Source Image.
- `nw`: Target width in pixels.
- `nh`: Target height in pixels.
- `workers`: Parallel worker count (default 4).

**Returns**: Resized Image.

```up
import { genPlasma, resizeBilinearParallel } from up.image
func main() {
    r = resizeBilinearParallel(genPlasma(64, 64, 3.0), 32, 32, 4)
    print(r.width, r.height)
}
```

### `sobelStrip`

```up
func sobelStrip(lumaPtr: Ptr, dstPtr: Ptr, w: int, h: int, y0: int, y1: int) -> int
```

Worker kernel: Sobel 3x3 edge magnitude over rows [y0, y1) reading a precomputed uint8 luma plane.

**Parameters**

- `lumaPtr`: Input uint8 luminance plane pointer.
- `dstPtr`: Output raw RGBA32 pointer.
- `w`: Image width.
- `h`: Image height.
- `y0`: Inclusive start row.
- `y1`: Exclusive end row.

**Returns**: Rows processed.

### `sobelEdgesParallel`

```up
func sobelEdgesParallel(img: Image, workers: int = 4) -> Image
```

Run Sobel 3x3 edge detection in parallel across worker flows.

**Parameters**

- `img`: Source Image.
- `workers`: Parallel worker count (default 4).

**Returns**: Grayscale edge magnitude Image.

```up
import { genCheckerboard, rgb, sobelEdgesParallel } from up.image
func main() {
    e = sobelEdgesParallel(genCheckerboard(32, 32, 8, rgb(255, 255, 255), rgb(0, 0, 0)), 4)
    print(e.width, e.height)
}
```

### `compositeStrip`

```up
func compositeStrip(dstPtr: Ptr, srcPtr: Ptr, outPtr: Ptr, mode: int, opFixed: int, start: int, end: int) -> int
```

Worker kernel: parallel SWAR Porter-Duff SourceOver / Multiply / Screen / Overlay compositing over pixel range [start, end).

**Parameters**

- `dstPtr`: Base image raw RGBA32 pointer.
- `srcPtr`: Overlay image raw RGBA32 pointer.
- `outPtr`: Output raw RGBA32 pointer.
- `mode`: BlendMode enum value.
- `opFixed`: Global opacity fixed-point factor in [0, 256].
- `start`: Inclusive pixel index.
- `end`: Exclusive pixel index.

**Returns**: Pixels composited.

### `compositeParallel`

```up
func compositeParallel(base: Image, overlay: Image, mode: int = BlendMode.Normal, opacity: float = 1.0, workers: int = 4) -> Image
```

Composite 2 same-sized Images in parallel across worker flows with SWAR blending and global opacity.

**Parameters**

- `base`: Base Image.
- `overlay`: Foreground Image (must match base dimensions).
- `mode`: BlendMode enum value (default BlendMode.Normal).
- `opacity`: Global opacity in [0.0, 1.0] (default 1.0).
- `workers`: Parallel worker count (default 4).

**Returns**: Composited Image.

```up
import { BlendMode, compositeParallel, imgNew, rgb, rgba } from up.image
func main() {
    a = imgNew(32, 32, rgb(40, 60, 120))
    b = imgNew(32, 32, rgba(255, 180, 40, 180))
    c = compositeParallel(a, b, BlendMode.Overlay, 0.8, 4)
    print(c.width, c.height)
}
```

### `grayscaleStrip`

```up
func grayscaleStrip(srcPtr: Ptr, dstPtr: Ptr, start: int, end: int) -> int
```

Worker kernel: parallel Rec. 709 grayscale conversion over pixel range [start, end).

**Parameters**

- `srcPtr`: Input raw RGBA32 pointer.
- `dstPtr`: Output raw RGBA32 pointer.
- `start`: Inclusive pixel index.
- `end`: Exclusive pixel index.

**Returns**: Pixels converted.

### `toGrayscaleParallel`

```up
func toGrayscaleParallel(img: Image, workers: int = 4) -> Image
```

Convert an Image to grayscale in parallel across worker flows.

**Parameters**

- `img`: Source Image.
- `workers`: Parallel worker count (default 4).

**Returns**: Grayscale Image.

```up
import { genPlasma, toGrayscaleParallel } from up.image
func main() {
    g = toGrayscaleParallel(genPlasma(32, 32, 3.0), 4)
    print(g.width, g.height)
}
```

### `lutStrip`

```up
func lutStrip(srcPtr: Ptr, dstPtr: Ptr, lutPtr: Ptr, start: int, end: int) -> int
```

Worker kernel: parallel 1D RGB LUT tone-curve application over pixel range [start, end).

**Parameters**

- `srcPtr`: Input raw RGBA32 pointer.
- `dstPtr`: Output raw RGBA32 pointer.
- `lutPtr`: Packed 768 byte LUT pointer (256 R + 256 G + 256 B).
- `start`: Inclusive pixel index.
- `end`: Exclusive pixel index.

**Returns**: Pixels transformed.

### `applyLutParallel`

```up
func applyLutParallel(img: Image, lutR: List<int>, lutG: List<int>, lutB: List<int>, workers: int = 4) -> Image
```

Apply separate 256 entry RGB lookup tables in parallel across worker flows.

**Parameters**

- `img`: Source Image.
- `lutR`: 256 entry red LUT.
- `lutG`: 256 entry green LUT.
- `lutB`: 256 entry blue LUT.
- `workers`: Parallel worker count (default 4).

**Returns**: LUT-mapped Image.

```up
import { applyLutParallel, imgNew, rgb } from up.image
func main() {
    lut = listFill(256, 0)
    for i in range(256) { lut[i] = 255 - i }
    inv = applyLutParallel(imgNew(16, 16, rgb(10, 20, 30)), lut, lut, lut, 4)
    print(inv.getPixel(0, 0).r)
}
```

### `pixelateStrip`

```up
func pixelateStrip(srcPtr: Ptr, dstPtr: Ptr, w: int, h: int, bs: int, by0: int, by1: int) -> int
```

Worker kernel: parallel box-averaged mosaic pixelation over block rows [by0, by1).

**Parameters**

- `srcPtr`: Input raw RGBA32 pointer.
- `dstPtr`: Output raw RGBA32 pointer.
- `w`: Image width.
- `h`: Image height.
- `bs`: Block size in pixels.
- `by0`: Inclusive starting block row index.
- `by1`: Exclusive ending block row index.

**Returns**: Block rows processed.

### `pixelateParallel`

```up
func pixelateParallel(img: Image, blockSize: int = 8, workers: int = 4) -> Image
```

Apply mosaic pixelation in parallel across worker flows.

**Parameters**

- `img`: Source Image.
- `blockSize`: Block dimension in pixels (default 8).
- `workers`: Parallel worker count (default 4).

**Returns**: Pixelated Image.

```up
import { genPlasma, pixelateParallel } from up.image
func main() {
    px = pixelateParallel(genPlasma(32, 32, 3.0), 4, 4)
    print(px.width, px.height)
}
```

### `canUseIoUring`

```up
func canUseIoUring() -> bool
```

Return true when native Linux io_uring asyncio is available (native Linux outside seccomp-restricted containers).

**Returns**: True if asyncio.readFile/writeFile io_uring path should be used; false falls back to multi-threaded upflow file I/O.

```up
import { canUseIoUring } from up.image
func main() {
    print(canUseIoUring() || !canUseIoUring())
}
```

### `asyncReadFile`

```up
func asyncReadFile(path: str, maxBytes: int = 16777216) -> str
```

Asyncio helper reading a file via Linux io_uring (asyncio.readFile) when available, or portable file.readAll on macOS/Windows/containers.

**Parameters**

- `path`: File path to read.
- `maxBytes`: Maximum byte count to read (default 16 MiB).

**Returns**: File contents as string.

### `asyncWriteFile`

```up
func asyncWriteFile(path: str, content: str) -> int
```

Asyncio helper writing string bytes to a file via Linux io_uring (asyncio.writeFile) when available, or portable file.writeAll on macOS/Windows/containers.

**Parameters**

- `path`: Destination file path.
- `content`: Payload bytes as string.

**Returns**: Number of bytes written.

### `asyncWriteBytesPtr`

```up
func asyncWriteBytesPtr(path: str, p: Ptr, n: int) -> int
```

Asyncio helper writing raw binary Bytes via Ptr using Linux io_uring (asyncio.writeBytes) when available, or portable file.writeBytes.

**Parameters**

- `path`: Destination file path.
- `p`: Source byte pointer kept alive by caller until join.
- `n`: Byte length.

**Returns**: Number of bytes written.

### `asyncSaveImagesPpm`

```up
func asyncSaveImagesPpm(paths: List<str>, imgs: List<Image>) -> List<int>
```

Encode and save a batch of Images concurrently as PPM files using non-blocking asyncio upflows.

**Parameters**

- `paths`: Destination file paths matching len(imgs).
- `imgs`: List of Images to encode and write concurrently.

**Returns**: List of written byte counts per image.

```up
import { asyncSaveImagesPpm, imgNew, rgb } from up.image
import file
import path
func main() {
    p1 = path.join(file.tempDir(), "up_img_async_1.ppm")
    p2 = path.join(file.tempDir(), "up_img_async_2.ppm")
    counts = asyncSaveImagesPpm([p1, p2], [imgNew(8, 8, rgb(255, 0, 0)), imgNew(8, 8, rgb(0, 255, 0))])
    file.remove(p1)
    file.remove(p2)
    print(len(counts), counts[0] > 0)
}
```

### `asyncBatchProcess`

```up
func asyncBatchProcess(imgs: List<Image>, op: str, param: float = 2.0, workers: int = 4) -> List<Image>
```

Process a batch of Images using the multi-core parallel engine for a named operation ("gaussian", "box", "grayscale", "sobel", "pixelate", "invert").

**Parameters**

- `imgs`: List of input Images.
- `op`: Operation identifier string.
- `param`: Optional numeric parameter (sigma for gaussian, radius for box, blockSize for pixelate; default 2.0).
- `workers`: Parallel worker count per image (default 4).

**Returns**: List of processed Images.

```up
import { asyncBatchProcess, imgNew, rgb } from up.image
func main() {
    batch = [imgNew(16, 16, rgb(100, 150, 200)), imgNew(16, 16, rgb(200, 80, 40))]
    res = asyncBatchProcess(batch, "grayscale", 1.0, 4)
    print(len(res), res[0].width)
}
```

### `Image.gaussianBlurParallel`

```up
func Image.gaussianBlurParallel(sigma: float = 2.0, workers: int = 4) -> Image
```

Fluent parallel Gaussian blur method on Image.

**Parameters**

- `sigma`: Gaussian standard deviation (default 2.0).
- `workers`: Worker thread count (default 4).

**Returns**: Blurred Image.

### `Image.boxBlurParallel`

```up
func Image.boxBlurParallel(radius: int = 2, workers: int = 4) -> Image
```

Fluent parallel box blur method on Image.

**Parameters**

- `radius`: Box radius in pixels (default 2).
- `workers`: Worker thread count (default 4).

**Returns**: Box-blurred Image.

### `Image.resizeBilinearParallel`

```up
func Image.resizeBilinearParallel(nw: int, nh: int, workers: int = 4) -> Image
```

Fluent parallel bilinear resize method on Image.

**Parameters**

- `nw`: Target width in pixels.
- `nh`: Target height in pixels.
- `workers`: Worker thread count (default 4).

**Returns**: Resized Image.

### `Image.sobelParallel`

```up
func Image.sobelParallel(workers: int = 4) -> Image
```

Fluent parallel Sobel edge detection method on Image.

**Parameters**

- `workers`: Worker thread count (default 4).

**Returns**: Sobel edge magnitude Image.

### `Image.compositeParallel`

```up
func Image.compositeParallel(overlay: Image, mode: int = BlendMode.Normal, opacity: float = 1.0, workers: int = 4) -> Image
```

Fluent parallel compositing method on Image.

**Parameters**

- `overlay`: Same-sized foreground Image.
- `mode`: BlendMode enum value (default BlendMode.Normal).
- `opacity`: Global opacity in [0.0, 1.0] (default 1.0).
- `workers`: Worker thread count (default 4).

**Returns**: Composited Image.

### `Image.toGrayscaleParallel`

```up
func Image.toGrayscaleParallel(workers: int = 4) -> Image
```

Fluent parallel grayscale method on Image.

**Parameters**

- `workers`: Worker thread count (default 4).

**Returns**: Grayscale Image.

### `Image.applyLutParallel`

```up
func Image.applyLutParallel(lutR: List<int>, lutG: List<int>, lutB: List<int>, workers: int = 4) -> Image
```

Fluent parallel 1D LUT method on Image.

**Parameters**

- `lutR`: 256 entry red LUT.
- `lutG`: 256 entry green LUT.
- `lutB`: 256 entry blue LUT.
- `workers`: Worker thread count (default 4).

**Returns**: LUT-mapped Image.

### `Image.pixelateParallel`

```up
func Image.pixelateParallel(blockSize: int = 8, workers: int = 4) -> Image
```

Fluent parallel pixelate method on Image.

**Parameters**

- `blockSize`: Block dimension in pixels (default 8).
- `workers`: Worker thread count (default 4).

**Returns**: Pixelated Image.

## Parallel Heavy Kernels

Source: `src/parallel_kernels.up`

Multi-core upflow strip-parallel implementations for bicubic and Lanczos3 resizing, bilateral filtering, arbitrary 2D convolution, Canny edge detection, affine transforms, and perspective warps.

### `bicubicHorizStrip`

```up
func bicubicHorizStrip(sp: Ptr, tp: Ptr, xIdxP: Ptr, xWgtP: Ptr, sw: int, nw: int, y0: int, y1: int) -> int
```

Horizontal separable strip worker for precomputed 4 tap bicubic resampling.

**Parameters**

- `sp`: Source pixels pointer (sw x sh).
- `tp`: Temp pixels pointer (nw x sh).
- `xIdxP`: Precomputed 4*nw i32 clamped source x indices.
- `xWgtP`: Precomputed 4*nw f64 normalized weights.
- `sw`: Source width.
- `nw`: Target width.
- `y0`: Inclusive start row.
- `y1`: Exclusive end row.

**Returns**: Number of rows processed.

### `bicubicVertStrip`

```up
func bicubicVertStrip(tp: Ptr, dp: Ptr, yIdxP: Ptr, yWgtP: Ptr, nw: int, y0: int, y1: int) -> int
```

Vertical separable strip worker for precomputed 4 tap bicubic resampling.

**Parameters**

- `tp`: Temp pixels pointer (nw x sh).
- `dp`: Destination pixels pointer (nw x nh).
- `yIdxP`: Precomputed 4*nh i32 clamped source y indices.
- `yWgtP`: Precomputed 4*nh f64 normalized weights.
- `nw`: Target width.
- `y0`: Inclusive start output row.
- `y1`: Exclusive end output row.

**Returns**: Number of rows processed.

### `resizeBicubicParallel`

```up
func resizeBicubicParallel(img: Image, nw: int, nh: int, workers: int = 4) -> Image
```

Resize an Image using separable 2 pass Catmull-Rom bicubic interpolation distributed across parallel upflow workers.

**Parameters**

- `img`: Source Image.
- `nw`: Target width.
- `nh`: Target height.
- `workers`: Number of parallel upflow workers (default 4).

**Returns**: Resized RGBA8 Image.

### `lanczosHorizStrip`

```up
func lanczosHorizStrip(sp: Ptr, tp: Ptr, startP: Ptr, cntP: Ptr, wgtP: Ptr, maxTaps: int, sw: int, nw: int, y0: int, y1: int) -> int
```

Horizontal separable strip worker for precomputed Lanczos3 resampling.

**Parameters**

- `sp`: Source pixels pointer (sw x sh).
- `tp`: Temp pixels pointer (nw x sh).
- `startP`: Per-x start source index i32 array.
- `cntP`: Per-x tap count i32 array.
- `wgtP`: Per-x normalized f64 weights (stride maxTaps).
- `maxTaps`: Maximum tap stride per output coordinate.
- `sw`: Source width.
- `nw`: Target width.
- `y0`: Inclusive start row.
- `y1`: Exclusive end row.

**Returns**: Number of rows processed.

### `lanczosVertStrip`

```up
func lanczosVertStrip(tp: Ptr, dp: Ptr, startP: Ptr, cntP: Ptr, wgtP: Ptr, maxTaps: int, sh: int, nw: int, y0: int, y1: int) -> int
```

Vertical separable strip worker for precomputed Lanczos3 resampling.

**Parameters**

- `tp`: Temp pixels pointer (nw x sh).
- `dp`: Destination pixels pointer (nw x nh).
- `startP`: Per-y start source index i32 array.
- `cntP`: Per-y tap count i32 array.
- `wgtP`: Per-y normalized f64 weights (stride maxTaps).
- `maxTaps`: Maximum tap stride per output coordinate.
- `sh`: Source height.
- `nw`: Target width.
- `y0`: Inclusive start output row.
- `y1`: Exclusive end output row.

**Returns**: Number of rows processed.

### `resizeLanczosParallel`

```up
func resizeLanczosParallel(img: Image, nw: int, nh: int, workers: int = 4) -> Image
```

Resize an Image using separable 2 pass 3 lobe Lanczos resampling distributed across parallel upflow workers.

**Parameters**

- `img`: Source Image.
- `nw`: Target width.
- `nh`: Target height.
- `workers`: Number of parallel upflow workers (default 4).

**Returns**: Resized RGBA8 Image.

### `bilateralStrip`

```up
func bilateralStrip(sp: Ptr, dp: Ptr, w: int, h: int, radius: int, inv2ss: float, inv2sc: float, y0: int, y1: int) -> int
```

Parallel row-strip worker for edge-preserving bilateral filtering.

**Parameters**

- `sp`: Pointer to source pixels.
- `dp`: Pointer to destination pixels.
- `w`: Image width.
- `h`: Image height.
- `radius`: Filter radius in pixels.
- `inv2ss`: Precomputed -0.5 / (sigmaSpace^2).
- `inv2sc`: Precomputed -0.5 / (sigmaColor^2).
- `y0`: Inclusive start row.
- `y1`: Exclusive end row.

**Returns**: Number of rows processed.

### `bilateralFilterParallel`

```up
func bilateralFilterParallel(img: Image, radius: int = 2, sigmaSpace: float = 3.0, sigmaColor: float = 30.0, workers: int = 4) -> Image
```

Apply an edge-preserving bilateral filter distributed across parallel upflow workers.

**Parameters**

- `img`: Source Image.
- `radius`: Spatial neighborhood radius (default 2).
- `sigmaSpace`: Spatial Gaussian sigma (default 3.0).
- `sigmaColor`: Color-range Gaussian sigma (default 30.0).
- `workers`: Number of parallel upflow workers (default 4).

**Returns**: Denoised RGBA8 Image.

### `convolve2dStrip`

```up
func convolve2dStrip(sp: Ptr, dp: Ptr, kp: Ptr, w: int, h: int, kw: int, kh: int, invDiv: float, bias: float, border: int, y0: int, y1: int) -> int
```

Parallel row-strip worker for arbitrary kw x kh 2D convolution.

**Parameters**

- `sp`: Pointer to source pixels.
- `dp`: Pointer to destination pixels.
- `kp`: Pointer to f64 kernel array of length kw * kh.
- `w`: Image width.
- `h`: Image height.
- `kw`: Kernel width.
- `kh`: Kernel height.
- `invDiv`: Reciprocal of divisor.
- `bias`: Additive channel bias.
- `border`: BorderMode variant.
- `y0`: Inclusive start row.
- `y1`: Exclusive end row.

**Returns**: Number of rows processed.

### `convolve2dParallel`

```up
func convolve2dParallel(img: Image, kernel: List<float>, kw: int, kh: int, divisor: float = 1.0, bias: float = 0.0, border: int = BorderMode.Clamp, workers: int = 4) -> Image
```

Apply an arbitrary 2D convolution kernel distributed across parallel upflow workers.

**Parameters**

- `img`: Source Image.
- `kernel`: Row-major float kernel of length kw * kh.
- `kw`: Kernel width.
- `kh`: Kernel height.
- `divisor`: Normalization divisor (default 1.0).
- `bias`: Additive bias (default 0.0).
- `border`: BorderMode variant (default BorderMode.Clamp).
- `workers`: Number of parallel upflow workers (default 4).

**Returns**: Convolved RGBA8 Image.

### `cannyGradStrip`

```up
func cannyGradStrip(lp: Ptr, magP: Ptr, dirP: Ptr, w: int, h: int, y0: int, y1: int) -> int
```

Parallel strip worker computing Sobel gradient magnitude and quantized direction for Canny edge detection.

**Parameters**

- `lp`: Pointer to grayscale luminance f64 buffer.
- `magP`: Pointer to gradient magnitude f64 buffer.
- `dirP`: Pointer to quantized edge direction i32 buffer (0, 45, 90, 135).
- `w`: Image width.
- `h`: Image height.
- `y0`: Inclusive start row.
- `y1`: Exclusive end row.

**Returns**: Number of rows processed.

### `cannyEdgesParallel`

```up
func cannyEdgesParallel(img: Image, low: float = 30.0, high: float = 90.0, workers: int = 4) -> Image
```

Run Canny edge detection (parallel Gaussian smoothing + parallel Sobel gradients + NMS + hysteresis) across upflow workers.

**Parameters**

- `img`: Source Image.
- `low`: Low hysteresis threshold (default 30.0).
- `high`: High hysteresis threshold (default 90.0).
- `workers`: Number of parallel upflow workers (default 4).

**Returns**: Binary RGBA8 edge map Image.

### `affineStrip`

```up
func affineStrip(sp: Ptr, dp: Ptr, sw: int, sh: int, ow: int, oh: int, a00: float, a01: float, a02: float, a10: float, a11: float, a12: float, bgPacked: int, border: int, y0: int, y1: int) -> int
```

Parallel row-strip worker for inverse affine transformation with bilinear interpolation.

**Parameters**

- `sp`: Pointer to source pixels.
- `dp`: Pointer to destination pixels.
- `sw`: Source width.
- `sh`: Source height.
- `ow`: Output width.
- `oh`: Output height.
- `a00`: Inverse affine matrix [0,0].
- `a01`: Inverse affine matrix [0,1].
- `a02`: Inverse affine matrix [0,2].
- `a10`: Inverse affine matrix [1,0].
- `a11`: Inverse affine matrix [1,1].
- `a12`: Inverse affine matrix [1,2].
- `bgPacked`: Packed background pixel for out-of-bounds.
- `border`: BorderMode variant.
- `y0`: Inclusive start row.
- `y1`: Exclusive end row.

**Returns**: Number of rows processed.

### `affineTransformParallel`

```up
func affineTransformParallel(img: Image, m: List<float>, outW: int = 0, outH: int = 0, bg: Color = Color(0, 0, 0, 0), border: int = BorderMode.Constant, workers: int = 4) -> Image
```

Apply a 2x3 inverse affine transform distributed across parallel upflow workers.

**Parameters**

- `img`: Source Image.
- `m`: 6 element affine matrix [a00, a01, a02, a10, a11, a12].
- `outW`: Output width (0 preserves input width).
- `outH`: Output height (0 preserves input height).
- `bg`: Background Color for BorderMode.Constant.
- `border`: BorderMode variant (default BorderMode.Constant).
- `workers`: Number of parallel upflow workers (default 4).

**Returns**: Warped RGBA8 Image.

### `perspectiveStrip`

```up
func perspectiveStrip(sp: Ptr, dp: Ptr, hp: Ptr, sw: int, sh: int, ow: int, oh: int, bgPacked: int, y0: int, y1: int) -> int
```

Parallel row-strip worker for 3x3 homography perspective warp.

**Parameters**

- `sp`: Pointer to source pixels.
- `dp`: Pointer to destination pixels.
- `hp`: Pointer to 9 entry f64 inverse homography matrix.
- `sw`: Source width.
- `sh`: Source height.
- `ow`: Output width.
- `oh`: Output height.
- `bgPacked`: Packed background pixel.
- `y0`: Inclusive start row.
- `y1`: Exclusive end row.

**Returns**: Number of rows processed.

### `perspectiveWarpParallel`

```up
func perspectiveWarpParallel(img: Image, hMat: List<float>, outW: int = 0, outH: int = 0, bg: Color = Color(0, 0, 0, 0), workers: int = 4) -> Image
```

Apply a 3x3 homography perspective warp distributed across parallel upflow workers.

**Parameters**

- `img`: Source Image.
- `hMat`: 9 element row-major inverse homography matrix.
- `outW`: Output width (0 preserves input width).
- `outH`: Output height (0 preserves input height).
- `bg`: Background Color outside source bounds.
- `workers`: Number of parallel upflow workers (default 4).

**Returns**: Perspective-warped RGBA8 Image.

### `Image.resizeBicubicParallel`

```up
func Image.resizeBicubicParallel(nw: int, nh: int, workers: int = 4) -> Image
```

Multi-core upflow Catmull-Rom bicubic resize receiver.

**Parameters**

- `nw`: Target width.
- `nh`: Target height.
- `workers`: Worker count (default 4).

**Returns**: Resized RGBA8 Image.

### `Image.resizeLanczosParallel`

```up
func Image.resizeLanczosParallel(nw: int, nh: int, workers: int = 4) -> Image
```

Multi-core upflow Lanczos3 resize receiver.

**Parameters**

- `nw`: Target width.
- `nh`: Target height.
- `workers`: Worker count (default 4).

**Returns**: Resized RGBA8 Image.

### `Image.bilateralFilterParallel`

```up
func Image.bilateralFilterParallel(radius: int = 2, sigmaSpace: float = 3.0, sigmaColor: float = 30.0, workers: int = 4) -> Image
```

Multi-core upflow bilateral filter receiver.

**Parameters**

- `radius`: Filter radius (default 2).
- `sigmaSpace`: Spatial sigma (default 3.0).
- `sigmaColor`: Color sigma (default 30.0).
- `workers`: Worker count (default 4).

**Returns**: Filtered RGBA8 Image.

### `Image.convolve2dParallel`

```up
func Image.convolve2dParallel(kernel: List<float>, kw: int, kh: int, divisor: float = 1.0, bias: float = 0.0, border: int = BorderMode.Clamp, workers: int = 4) -> Image
```

Multi-core upflow arbitrary 2D convolution receiver.

**Parameters**

- `kernel`: Row-major float kernel.
- `kw`: Kernel width.
- `kh`: Kernel height.
- `divisor`: Normalization divisor (default 1.0).
- `bias`: Additive bias (default 0.0).
- `border`: BorderMode variant (default BorderMode.Clamp).
- `workers`: Worker count (default 4).

**Returns**: Convolved RGBA8 Image.

### `Image.cannyParallel`

```up
func Image.cannyParallel(low: float = 30.0, high: float = 90.0, workers: int = 4) -> Image
```

Multi-core upflow Canny edge detection receiver.

**Parameters**

- `low`: Low hysteresis threshold (default 30.0).
- `high`: High hysteresis threshold (default 90.0).
- `workers`: Worker count (default 4).

**Returns**: Binary edge map Image.

### `Image.affineTransformParallel`

```up
func Image.affineTransformParallel(m: List<float>, outW: int = 0, outH: int = 0, bg: Color = Color(0, 0, 0, 0), border: int = BorderMode.Constant, workers: int = 4) -> Image
```

Multi-core upflow 2x3 affine transform receiver.

**Parameters**

- `m`: 6 element affine matrix.
- `outW`: Output width (0 keeps source width).
- `outH`: Output height (0 keeps source height).
- `bg`: Background fill Color.
- `border`: BorderMode variant.
- `workers`: Worker count (default 4).

**Returns**: Transformed RGBA8 Image.

### `Image.perspectiveWarpParallel`

```up
func Image.perspectiveWarpParallel(hMat: List<float>, outW: int = 0, outH: int = 0, bg: Color = Color(0, 0, 0, 0), workers: int = 4) -> Image
```

Multi-core upflow 3x3 homography perspective warp receiver.

**Parameters**

- `hMat`: 9 element inverse homography matrix.
- `outW`: Output width (0 keeps source width).
- `outH`: Output height (0 keeps source height).
- `bg`: Background fill Color.
- `workers`: Worker count (default 4).

**Returns**: Warped RGBA8 Image.

## Parallel Batch Processor & FlowPool

Source: `src/batch.up`

Coordinate upflow + pipe worker pools and process directories or lists of images with fluent .parallel(), .map(), .filter(), .stream(), .collect(), and .saveTo() pipelines.

### `BatchProgressEvent`

```up
class BatchProgressEvent
```

Single progress event emitted by ImageBatch as each image completes processing or saving.

**Fields**: `index: int`, `total: int`, `name: str`, `outputPath: str`, `width: int`, `height: int`, `elapsedMs: int`

### `BatchProgressEvent.init`

```up
BatchProgressEvent.init(index: int, total: int, name: str, outputPath: str, width: int, height: int, elapsedMs: int)
```

Initialize a BatchProgressEvent.

**Parameters**

- `index`: Zero-based item index.
- `total`: Total batch item count.
- `name`: Logical image name or filename stem.
- `outputPath`: Saved output file path (empty for in-memory collect()).
- `width`: Resulting image width.
- `height`: Resulting image height.
- `elapsedMs`: Processing duration in milliseconds.

### `BatchProgressStream`

```up
class BatchProgressStream
```

Reactive stream of BatchProgressEvent notifications emitted by ImageBatch pipelines.

**Fields**: `listeners: List<(BatchProgressEvent) -> nil>`, `children: List<BatchProgressStream>`

### `BatchProgressStream.init`

```up
BatchProgressStream.init()
```

Initialize an empty BatchProgressStream.

### `BatchProgressStream.emit`

```up
BatchProgressStream.emit(ev: BatchProgressEvent) -> nil
```

Emit a BatchProgressEvent to all registered subscribers synchronously.

**Parameters**

- `ev`: Progress event to broadcast.

### `BatchProgressStream.subscribe`

```up
BatchProgressStream.subscribe(cb: (BatchProgressEvent) -> nil) -> BatchProgressStream
```

Subscribe a callback invoked for every completed batch image.

**Parameters**

- `cb`: Subscriber callback (BatchProgressEvent) -> nil.

**Returns**: This BatchProgressStream for chaining.

### `BatchProgressStream.filter`

```up
BatchProgressStream.filter(pred: (BatchProgressEvent) -> bool) -> BatchProgressStream
```

Derive a filtered BatchProgressStream passing only events matching pred.

**Parameters**

- `pred`: Filter predicate (BatchProgressEvent) -> bool.

**Returns**: Downstream filtered BatchProgressStream.

### `BatchProgressStream.collect`

```up
BatchProgressStream.collect() -> List<BatchProgressEvent>
```

Attach a sink list that captures every emitted BatchProgressEvent.

**Returns**: List<BatchProgressEvent> populated as events arrive.

### `flowPoolPipeWorker`

```up
func flowPoolPipeWorker(inPipe: int, outPipe: int, scale: int) -> int
```

Worker function executed inside an upflow task that pulls job indices from an input pipe and pushes results to an output pipe.

**Parameters**

- `inPipe`: Handle to bounded input pipe carrying task IDs (-1 = stop sentinel).
- `outPipe`: Handle to bounded output pipe receiving completed task IDs.
- `scale`: Multiplier applied to each task payload.

**Returns**: Count of tasks completed by this worker.

### `ImageFlowPool`

```up
class ImageFlowPool
```

Bounded upflow + pipe worker pool coordinating parallel tile and batch dispatch.

**Fields**: `workers: int`

### `ImageFlowPool.init`

```up
ImageFlowPool.init(workers: int = 4)
```

Create an ImageFlowPool with the requested concurrency level (clamped to [1, 8]).

**Parameters**

- `workers`: Number of concurrent upflow workers (default 4).

### `ImageFlowPool.dispatchCount`

```up
ImageFlowPool.dispatchCount(count: int, scale: int = 1) -> int
```

Dispatch integer tile/job IDs through a bounded pipe across parallel upflow workers and collect completion counts.

**Parameters**

- `count`: Number of jobs to schedule.
- `scale`: Verification multiplier applied by workers (default 1).

**Returns**: Total number of jobs acknowledged across the pipe.

### `batchFileWorker`

```up
func batchFileWorker(srcPath: str, dstPath: str, maxW: int, maxH: int, quality: int, donePipe: int) -> int
```

Parallel upflow worker that writes an encoded image file from disk path -> disk path with resize/filter or direct copy and signals completion on a pipe.

**Parameters**

- `srcPath`: Source image file path.
- `dstPath`: Destination file path.
- `maxW`: Optional max thumbnail width (<= 0 skips resize).
- `maxH`: Optional max thumbnail height (<= 0 skips resize).
- `quality`: Output quality in [1, 100].
- `donePipe`: Pipe handle receiving the written byte count.

**Returns**: Number of bytes written to dstPath.

### `batchFileStem`

```up
func batchFileStem(name: str) -> str
```

Strip file extension from a filename or path to derive an output stem.

**Parameters**

- `name`: Filename such as "photo.png".

**Returns**: Stem without final extension (e.g. "photo").

### `ImageBatch`

```up
class ImageBatch
```

Parallel upflow + pipe batch image processor supporting directory ingestion, fluent .map/.filter transforms, live .stream() progress, and .saveTo() export.

**Fields**: `paths: List<str>`, `images: List<Image>`, `names: List<str>`, `fromDisk: bool`, `workers: int`, `transforms: List<(Image) -> Image>`, `predicates: List<(Image) -> bool>`, `progressStream: BatchProgressStream`

```up
import { batchFromImages, imgNew, rgb } from up.image
func main() {
    imgs = [imgNew(32, 24, rgb(56, 189, 248)), imgNew(32, 24, rgb(244, 63, 94))]
    res = batchFromImages(imgs).parallel(2).map { it.invert() }.collect()
    print(len(res))
}
```

### `ImageBatch.init`

```up
ImageBatch.init(paths: List<str>, images: List<Image>, names: List<str>, fromDisk: bool)
```

Initialize an ImageBatch from file paths or in-memory Images.

**Parameters**

- `paths`: Source file paths when fromDisk is true.
- `images`: In-memory Images when fromDisk is false.
- `names`: Logical item names for output naming and progress events.
- `fromDisk`: True when items are loaded lazily from paths.

### `ImageBatch.parallel`

```up
ImageBatch.parallel(workers: int = 4) -> ImageBatch
```

Configure the number of parallel upflow workers used by this batch.

**Parameters**

- `workers`: Concurrency level (1..8, default 4).

**Returns**: This ImageBatch for chaining.

### `ImageBatch.map`

```up
ImageBatch.map(fn: (Image) -> Image) -> ImageBatch
```

Append an image transform stage applied to every image in the batch.

**Parameters**

- `fn`: Transform closure (Image) -> Image.

**Returns**: This ImageBatch for chaining.

### `ImageBatch.filter`

```up
ImageBatch.filter(pred: (Image) -> bool) -> ImageBatch
```

Append a filter predicate keeping only images for which pred returns true.

**Parameters**

- `pred`: Filter closure (Image) -> bool.

**Returns**: This ImageBatch for chaining.

### `ImageBatch.stream`

```up
ImageBatch.stream() -> BatchProgressStream
```

Access the reactive BatchProgressStream that emits a BatchProgressEvent after every processed image.

**Returns**: BatchProgressStream for .subscribe { ... } or .filter { ... }.

### `ImageBatch.onProgress`

```up
ImageBatch.onProgress(cb: (BatchProgressEvent) -> nil) -> ImageBatch
```

Convenience helper to subscribe a progress callback directly on this batch.

**Parameters**

- `cb`: Progress callback (BatchProgressEvent) -> nil.

**Returns**: This ImageBatch for chaining.

### `ImageBatch.count`

```up
ImageBatch.count() -> int
```

Return the number of source items currently queued in this batch.

**Returns**: Input item count.

### `ImageBatch.collect`

```up
ImageBatch.collect() -> List<Image>
```

Execute all transforms and filters on every batch item, emitting live BatchProgressEvent notifications, and return the resulting Images.

**Returns**: Processed List<Image>.

### `ImageBatch.saveTo`

```up
ImageBatch.saveTo(outDir: str, format: str = "png", quality: int = 85) -> List<str>
```

Process all images in this batch and save them into outDir using the requested format extension and quality.

**Parameters**

- `outDir`: Destination directory path (created recursively if missing).
- `format`: Output extension without dot such as "png", "webp", "jpg", "qoi" (default "png").
- `quality`: Quality factor in [1, 100] for JPEG/WebP (default 85).

**Returns**: List of written destination file paths.

### `batchFromDir`

```up
func batchFromDir(dir: str) -> ImageBatch
```

Scan a directory for supported image files and return an ImageBatch ready for parallel processing.

**Parameters**

- `dir`: Source directory path.

**Returns**: Initialized ImageBatch over all supported images found in dir.

```up
import { batchFromPaths } from up.image
func main() {
    b = batchFromPaths([])
    print(b.count())
}
```

### `batchFromPaths`

```up
func batchFromPaths(paths: List<str>) -> ImageBatch
```

Construct an ImageBatch from an explicit list of image file paths.

**Parameters**

- `paths`: List of source image paths.

**Returns**: Initialized disk-backed ImageBatch.

### `batchFromImages`

```up
func batchFromImages(imgs: List<Image>, names: List<str> = []) -> ImageBatch
```

Construct an ImageBatch from an in-memory List<Image> with optional logical names.

**Parameters**

- `imgs`: List of RGBA8 Images.
- `names`: Optional output stem names (defaults to "frame_0", "frame_1", ...).

**Returns**: Initialized memory-backed ImageBatch.

## Reactive Watch & Stream Filter Graphs

Source: `src/reactive.up`

Build live-updating image filter graphs driven by watched parameters (WatchFloat, WatchInt, WatchColor, WatchImage) and composable ImageStream pipelines.

### `ParamStream`

```up
class ParamStream
```

Composable reactive stream of float64 parameter updates supporting filter, map, subscribe, and collect.

**Fields**: `listeners: List<(float) -> nil>`, `children: List<ParamStream>`

### `ParamStream.init`

```up
ParamStream.init()
```

Initialize an empty ParamStream.

### `ParamStream.emit`

```up
ParamStream.emit(v: float) -> nil
```

Emit a float64 update to all downstream listeners synchronously.

**Parameters**

- `v`: New float64 value.

### `ParamStream.subscribe`

```up
ParamStream.subscribe(cb: (float) -> nil) -> ParamStream
```

Subscribe a callback invoked whenever a value arrives on this stream.

**Parameters**

- `cb`: Callback (float) -> nil.

**Returns**: This ParamStream for chaining.

### `ParamStream.filter`

```up
ParamStream.filter(pred: (float) -> bool) -> ParamStream
```

Derive a downstream ParamStream passing only values matching pred.

**Parameters**

- `pred`: Predicate (float) -> bool.

**Returns**: Filtered ParamStream.

### `ParamStream.map`

```up
ParamStream.map(f: (float) -> float) -> ParamStream
```

Derive a downstream ParamStream transforming each incoming value via f.

**Parameters**

- `f`: Mapping closure (float) -> float.

**Returns**: Transformed ParamStream.

### `ParamStream.collect`

```up
ParamStream.collect() -> List<float>
```

Attach a sink list capturing every emitted value.

**Returns**: List<float> populated as updates arrive.

### `WatchFloat`

```up
class WatchFloat
```

Reactive watched float64 signal triggering subscribers and downstream .stream() chains on update.

**Fields**: `val: float`, `changeSubs: List<(float, float) -> nil>`, `outStream: ParamStream`

### `WatchFloat.init`

```up
WatchFloat.init(initVal: float)
```

Initialize a WatchFloat with an initial value.

**Parameters**

- `initVal`: Starting float64 value.

### `WatchFloat.get`

```up
WatchFloat.get() -> float
```

Read the current float64 value.

**Returns**: Current value.

### `WatchFloat.set`

```up
WatchFloat.set(nextVal: float) -> nil
```

Update the watched value and broadcast (oldVal, nextVal) and .stream() notifications.

**Parameters**

- `nextVal`: New float64 value.

### `WatchFloat.subscribe`

```up
WatchFloat.subscribe(cb: (float, float) -> nil) -> WatchFloat
```

Subscribe to (oldVal, newVal) transitions.

**Parameters**

- `cb`: Transition callback (float, float) -> nil.

**Returns**: This WatchFloat for chaining.

### `WatchFloat.stream`

```up
WatchFloat.stream() -> ParamStream
```

Access the composable ParamStream driven by updates to this watched parameter.

**Returns**: Downstream ParamStream.

### `watchFloat`

```up
func watchFloat(initVal: float = 0.0) -> WatchFloat
```

Construct a reactive watched float64 parameter.

**Parameters**

- `initVal`: Initial value (default 0.0).

**Returns**: Initialized WatchFloat signal.

```up
import { watchFloat } from up.image
func main() {
    exposure = watchFloat(0.0)
    seen = exposure.stream().filter { it > 0.0 }.collect()
    exposure.set(0.5)
    print(len(seen))
}
```

### `WatchInt`

```up
class WatchInt
```

Reactive watched integer signal with transition callbacks.

**Fields**: `val: int`, `subs: List<(int, int) -> nil>`

### `WatchInt.init`

```up
WatchInt.init(initVal: int)
```

Initialize a WatchInt with initVal.

**Parameters**

- `initVal`: Starting integer value.

### `WatchInt.get`

```up
WatchInt.get() -> int
```

Read the current integer value.

**Returns**: Current value.

### `WatchInt.set`

```up
WatchInt.set(nextVal: int) -> nil
```

Update the watched integer and notify subscribers.

**Parameters**

- `nextVal`: New integer value.

### `WatchInt.subscribe`

```up
WatchInt.subscribe(cb: (int, int) -> nil) -> WatchInt
```

Subscribe to (oldVal, newVal) integer transitions.

**Parameters**

- `cb`: Callback (int, int) -> nil.

**Returns**: This WatchInt.

### `watchInt`

```up
func watchInt(initVal: int = 0) -> WatchInt
```

Construct a reactive watched integer signal.

**Parameters**

- `initVal`: Initial integer value (default 0).

**Returns**: Initialized WatchInt signal.

### `WatchColor`

```up
class WatchColor
```

Reactive watched Color signal with transition callbacks.

**Fields**: `val: Color`, `subs: List<(Color, Color) -> nil>`

### `WatchColor.init`

```up
WatchColor.init(initVal: Color)
```

Initialize a WatchColor signal.

**Parameters**

- `initVal`: Initial Color.

### `WatchColor.get`

```up
WatchColor.get() -> Color
```

Read the current Color.

**Returns**: Current Color.

### `WatchColor.set`

```up
WatchColor.set(nextVal: Color) -> nil
```

Update the watched Color and notify all subscribers.

**Parameters**

- `nextVal`: New Color.

### `WatchColor.subscribe`

```up
WatchColor.subscribe(cb: (Color, Color) -> nil) -> WatchColor
```

Subscribe to (oldColor, newColor) transitions.

**Parameters**

- `cb`: Callback (Color, Color) -> nil.

**Returns**: This WatchColor.

### `watchColor`

```up
func watchColor(initVal: Color) -> WatchColor
```

Construct a reactive watched Color signal.

**Parameters**

- `initVal`: Initial Color.

**Returns**: Initialized WatchColor signal.

### `ImageStream`

```up
class ImageStream
```

Composable reactive stream emitting rendered Image frames with map, filter, subscribe, collect, and animation export.

**Fields**: `listeners: List<(Image) -> nil>`, `children: List<ImageStream>`

### `ImageStream.init`

```up
ImageStream.init()
```

Initialize an empty ImageStream.

### `ImageStream.emit`

```up
ImageStream.emit(frame: Image) -> nil
```

Emit an Image frame to all attached subscribers synchronously.

**Parameters**

- `frame`: Rendered RGBA8 Image frame.

### `ImageStream.subscribe`

```up
ImageStream.subscribe(cb: (Image) -> nil) -> ImageStream
```

Subscribe a callback invoked whenever a new Image frame is emitted.

**Parameters**

- `cb`: Frame subscriber (Image) -> nil.

**Returns**: This ImageStream for chaining.

### `ImageStream.map`

```up
ImageStream.map(fn: (Image) -> Image) -> ImageStream
```

Derive a downstream ImageStream transforming each emitted frame via fn.

**Parameters**

- `fn`: Frame transform closure (Image) -> Image.

**Returns**: Transformed ImageStream.

### `ImageStream.filter`

```up
ImageStream.filter(pred: (Image) -> bool) -> ImageStream
```

Derive a downstream ImageStream passing only frames satisfying pred.

**Parameters**

- `pred`: Frame filter predicate (Image) -> bool.

**Returns**: Filtered ImageStream.

### `ImageStream.collect`

```up
ImageStream.collect() -> List<Image>
```

Attach a sink list capturing every emitted Image frame.

**Returns**: List<Image> populated as frames arrive.

### `ImageStream.recordFrames`

```up
ImageStream.recordFrames(delayCs: int = 10) -> ImageFrames
```

Record every emitted frame into an animated ImageFrames container with the given frame delay.

**Parameters**

- `delayCs`: Frame delay in centiseconds (default 10).

**Returns**: ImageFrames container accumulating every emitted frame.

### `WatchImage`

```up
class WatchImage
```

Reactive watched Image holder emitting snapshots into an ImageStream on every update.

**Fields**: `current: Image`, `outStream: ImageStream`

### `WatchImage.init`

```up
WatchImage.init(initImg: Image)
```

Initialize a WatchImage with an owned clone of initImg.

**Parameters**

- `initImg`: Starting Image.

### `WatchImage.get`

```up
WatchImage.get() -> Image
```

Read a snapshot clone of the latest Image.

**Returns**: Current Image.

### `WatchImage.set`

```up
WatchImage.set(nextImg: Image) -> nil
```

Replace the current Image snapshot and broadcast it downstream.

**Parameters**

- `nextImg`: New Image snapshot.

### `WatchImage.stream`

```up
WatchImage.stream() -> ImageStream
```

Access the composable ImageStream driven by updates to this WatchImage.

**Returns**: Downstream ImageStream.

### `watchImage`

```up
func watchImage(initImg: Image) -> WatchImage
```

Construct a reactive WatchImage container initialized with initImg.

**Parameters**

- `initImg`: Initial Image snapshot.

**Returns**: Initialized WatchImage.

### `ReactiveFilterGraph`

```up
class ReactiveFilterGraph
```

Acyclic reactive live-preview filter graph combining watched scalar parameters with a fused .lazy() evaluator and reactive .stream() output.

**Fields**: `sourceImg: Image`, `exposureVal: float`, `contrastVal: float`, `gammaVal: float`, `saturationVal: float`, `blurSigmaVal: float`, `vignetteVal: float`, `sepiaVal: float`, `opacityVal: float`, `workers: int`, `paused: bool`, `dirty: bool`, `recomputes: int`, `latestFrame: Image`, `extraStages: List<(Image) -> Image>`, `outStream: ImageStream`

```up
import { imgNew, rgb, watchFloat } from up.image
func main() {
    exposure = watchFloat(0.0)
    graph = imgNew(24, 24, rgb(120, 140, 160)).reactive().bindExposure(exposure)
    frames = graph.stream().collect()
    exposure.set(0.4)
    graph.setContrast(1.15)
    print(len(frames), graph.recomputeCount())
}
```

### `ReactiveFilterGraph.init`

```up
ReactiveFilterGraph.init(src: Image, workers: int = 1)
```

Initialize a ReactiveFilterGraph bound to an owned clone of src.

**Parameters**

- `src`: Initial source RGBA8 Image.
- `workers`: Parallel upflow worker count for fused preview recomputation (default 1).

### `ReactiveFilterGraph.markDirty`

```up
ReactiveFilterGraph.markDirty() -> nil
```

Trigger reactive invalidation (defers until endUpdate() while paused).

### `ReactiveFilterGraph.setSource`

```up
ReactiveFilterGraph.setSource(nextImg: Image) -> nil
```

Update the source image and trigger live recomputation.

**Parameters**

- `nextImg`: New source Image.

### `ReactiveFilterGraph.setExposure`

```up
ReactiveFilterGraph.setExposure(v: float) -> nil
```

Update exposure in EV stops and trigger live recomputation.

**Parameters**

- `v`: Exposure in stops.

### `ReactiveFilterGraph.setContrast`

```up
ReactiveFilterGraph.setContrast(v: float) -> nil
```

Update contrast multiplier and trigger live recomputation.

**Parameters**

- `v`: Contrast factor (1.0 = identity).

### `ReactiveFilterGraph.setGamma`

```up
ReactiveFilterGraph.setGamma(v: float) -> nil
```

Update gamma exponent and trigger live recomputation.

**Parameters**

- `v`: Gamma value (> 0.0).

### `ReactiveFilterGraph.setSaturation`

```up
ReactiveFilterGraph.setSaturation(v: float) -> nil
```

Update saturation multiplier and trigger live recomputation.

**Parameters**

- `v`: Saturation factor (1.0 = identity).

### `ReactiveFilterGraph.setBlurSigma`

```up
ReactiveFilterGraph.setBlurSigma(v: float) -> nil
```

Update Gaussian blur sigma and trigger live recomputation.

**Parameters**

- `v`: Blur sigma in pixels (0.0 disables blur).

### `ReactiveFilterGraph.setVignette`

```up
ReactiveFilterGraph.setVignette(v: float) -> nil
```

Update radial vignette strength and trigger live recomputation.

**Parameters**

- `v`: Vignette strength in [0.0, 1.0].

### `ReactiveFilterGraph.setSepia`

```up
ReactiveFilterGraph.setSepia(v: float) -> nil
```

Update sepia blend strength and trigger live recomputation.

**Parameters**

- `v`: Sepia amount in [0.0, 1.0].

### `ReactiveFilterGraph.setOpacity`

```up
ReactiveFilterGraph.setOpacity(v: float) -> nil
```

Update opacity scale and trigger live recomputation.

**Parameters**

- `v`: Opacity in [0.0, 1.0].

### `ReactiveFilterGraph.bindExposure`

```up
ReactiveFilterGraph.bindExposure(sig: WatchFloat) -> ReactiveFilterGraph
```

Bind an external WatchFloat signal to drive exposure reactively (acyclic, zero leaks).

**Parameters**

- `sig`: External WatchFloat signal.

**Returns**: This ReactiveFilterGraph for fluent binding.

### `ReactiveFilterGraph.bindContrast`

```up
ReactiveFilterGraph.bindContrast(sig: WatchFloat) -> ReactiveFilterGraph
```

Bind an external WatchFloat signal to drive contrast reactively.

**Parameters**

- `sig`: External WatchFloat signal.

**Returns**: This ReactiveFilterGraph for fluent binding.

### `ReactiveFilterGraph.bindBlurSigma`

```up
ReactiveFilterGraph.bindBlurSigma(sig: WatchFloat) -> ReactiveFilterGraph
```

Bind an external WatchFloat signal to drive Gaussian blur sigma reactively.

**Parameters**

- `sig`: External WatchFloat signal.

**Returns**: This ReactiveFilterGraph for fluent binding.

### `ReactiveFilterGraph.bindSource`

```up
ReactiveFilterGraph.bindSource(sig: WatchImage) -> ReactiveFilterGraph
```

Bind an external WatchImage signal to drive the source frame reactively.

**Parameters**

- `sig`: External WatchImage signal.

**Returns**: This ReactiveFilterGraph for fluent binding.

### `ReactiveFilterGraph.beginUpdate`

```up
ReactiveFilterGraph.beginUpdate() -> ReactiveFilterGraph
```

Pause automatic recomputation so multiple parameters can be updated atomically before endUpdate().

**Returns**: This ReactiveFilterGraph.

### `ReactiveFilterGraph.endUpdate`

```up
ReactiveFilterGraph.endUpdate() -> Image
```

Resume automatic recomputation and trigger a single fused evaluation if any parameter changed while paused.

**Returns**: Latest rendered Image.

### `ReactiveFilterGraph.addStage`

```up
ReactiveFilterGraph.addStage(fn: (Image) -> Image) -> ReactiveFilterGraph
```

Attach an additional custom Image transform stage executed after the fused lazy pipeline.

**Parameters**

- `fn`: Custom stage closure (Image) -> Image.

**Returns**: This ReactiveFilterGraph.

### `ReactiveFilterGraph.recompute`

```up
ReactiveFilterGraph.recompute() -> Image
```

Recompute the preview frame in a single fused lazy pass and emit it to .stream().

**Returns**: Newly rendered RGBA8 Image.

### `ReactiveFilterGraph.stream`

```up
ReactiveFilterGraph.stream() -> ImageStream
```

Access the composable ImageStream emitting every recomputed preview frame.

**Returns**: Downstream ImageStream.

### `ReactiveFilterGraph.latest`

```up
ReactiveFilterGraph.latest() -> Image
```

Return a clone of the most recently rendered preview Image.

**Returns**: Latest RGBA8 Image.

### `ReactiveFilterGraph.recomputeCount`

```up
ReactiveFilterGraph.recomputeCount() -> int
```

Return the total number of reactive preview recomputations triggered so far.

**Returns**: Recomputation counter.

### `Image.reactive`

```up
func Image.reactive(workers: int = 1) -> ReactiveFilterGraph
```

Wrap this Image in a live ReactiveFilterGraph driven by watched parameters and .stream() notifications.

**Parameters**

- `workers`: Parallel upflow worker count (default 1).

**Returns**: Initialized ReactiveFilterGraph.

```up
import { imgNew, rgb, watchFloat } from up.image
func main() {
    exposure = watchFloat(0.0)
    g = imgNew(16, 16, rgb(100, 150, 200)).reactive().bindExposure(exposure)
    exposure.set(0.3)
    print(g.recomputeCount())
}
```

## Pure-up Zlib/DEFLATE Engine

Source: `src/zlib_fast.up`

High-speed RFC 1950/1951 hash-chain LZ77 compressor, canonical 10-bit Huffman decompressor, Adler-32, and slicing-by-4 CRC-32 used by PNG, APNG, TIFF, and indexed PNG codecs.

### `fastAdler32Ptr`

```up
func fastAdler32Ptr(p: Ptr, off: int, n: int) -> int
```

Compute RFC 1950 Adler-32 checksum over n bytes starting at (p + off) using 8-byte unrolled loads.

**Parameters**

- `p`: Base raw pointer.
- `off`: Byte offset from p.
- `n`: Number of bytes to checksum.

**Returns**: Unsigned 32-bit Adler-32 checksum.

### `buildFastCrc32Table`

```up
func buildFastCrc32Table() -> Bytes
```

Build the 4-table slicing-by-4 IEEE 802.3 CRC-32 lookup table (4 x 256 x 4 = 4096 bytes) once at module init.

**Returns**: 4096-byte little-endian u32 lookup table.

### `fastCrc32Ptr`

```up
func fastCrc32Ptr(p: Ptr, off: int, n: int) -> int
```

Compute IEEE 802.3 CRC-32 checksum over n bytes starting at (p + off) using a cached 4-table slicing-by-4 lookup.

**Parameters**

- `p`: Base raw pointer.
- `off`: Byte offset from p.
- `n`: Number of bytes to checksum.

**Returns**: Unsigned 32-bit CRC-32 checksum.

### `bitReverse`

```up
func bitReverse(code: int, nbits: int) -> int
```

Reverse the lowest nbits of an integer code for RFC 1951 LSB-first canonical Huffman bitstreams.

**Parameters**

- `code`: Canonical MSB-first Huffman code.
- `nbits`: Bit width in [1, 15].

**Returns**: Bit-reversed integer value.

### `fastZlibStorePtr`

```up
func fastZlibStorePtr(srcPtr: Ptr, srcOff: int, srcLen: int, adler: int) -> Bytes
```

Encode an uncompressed RFC 1950 zlib stream using RFC 1951 Stored blocks (fallback for incompressible payloads).

**Parameters**

- `srcPtr`: Input byte pointer.
- `srcOff`: Start offset in srcPtr.
- `srcLen`: Input byte length.
- `adler`: Precomputed Adler-32 checksum of the input bytes.

**Returns**: Valid RFC 1950 zlib Bytes.

### `fastZlibCompressPtr`

```up
func fastZlibCompressPtr(srcPtr: Ptr, srcOff: int, srcLen: int) -> Bytes
```

Compress n bytes at (srcPtr + srcOff) into an RFC 1950 zlib stream using hash-table LZ77 + Fixed Huffman DEFLATE.

**Parameters**

- `srcPtr`: Input byte pointer.
- `srcOff`: Start offset in srcPtr.
- `srcLen`: Input byte length.

**Returns**: Valid RFC 1950 zlib Bytes.

### `buildHuffmanTable`

```up
func buildHuffmanTable(lensPtr: Ptr, numSyms: int, fastTab: Ptr, meta: Ptr, syms: Ptr) -> int
```

Build a 10-bit primary canonical Huffman lookup table plus slow-path overflow metadata for code lengths 11..15. Table layout: fastTab[0..1023]: i32 entry = (sym << 4) | nbits (for 1..10 bits), or 0 for >10-bit slow path. meta[0..15]: blCount[len], meta[16..31]: firstCode[len], meta[32..47]: firstOffset[len] syms[0..numSyms-1]: symbols sorted by canonical code length.

**Parameters**

- `lensPtr`: Pointer to i32 code lengths array of length numSyms.
- `numSyms`: Number of symbols in alphabet.
- `fastTab`: Pointer to 1024 i32 primary lookup table (4096 bytes).
- `meta`: Pointer to 48 i32 metadata entries (192 bytes).
- `syms`: Pointer to numSyms i32 sorted symbol table.

**Returns**: 1 on success, 0 on malformed Huffman code lengths.

### `decodeHuffmanSlow`

```up
func decodeHuffmanSlow(bitBuf: int, meta: Ptr, syms: Ptr) -> int
```

Decode a single >10-bit canonical Huffman symbol (11..15 bits) from the bit buffer.

**Parameters**

- `bitBuf`: Non-negative 64-bit LSB-first bit buffer holding at least 15 valid bits.
- `meta`: Pointer to 48 i32 Huffman metadata entries.
- `syms`: Pointer to sorted symbol array.

**Returns**: Packed (sym << 4) | nbits, or -1 if invalid.

### `fastZlibDecompressInto`

```up
func fastZlibDecompressInto(srcPtr: Ptr, srcOff: int, srcLen: int, dstPtr: Ptr, dstCap: int) -> int
```

Decompress an RFC 1950 zlib stream from (srcPtr + srcOff, srcLen) directly into a pre-allocated output pointer. Supports Stored (BTYPE=0), Fixed Huffman (BTYPE=1), and Dynamic Huffman (BTYPE=2) DEFLATE blocks with Adler-32 check.

**Parameters**

- `srcPtr`: Input zlib stream pointer.
- `srcOff`: Start offset in srcPtr.
- `srcLen`: Input zlib stream byte length.
- `dstPtr`: Pre-allocated output buffer pointer (must have at least dstCap + 16 bytes).
- `dstCap`: Maximum expected decompressed byte count.

**Returns**: Actual decompressed byte length, or -1 if stream needs fallback (e.g. preset dict or output > dstCap).

### `fastZlibDecompressBytes`

```up
func fastZlibDecompressBytes(data: Bytes, outHint: int = 0) -> Bytes
```

Decompress an RFC 1950 zlib Bytes buffer using the fast pure-up inflate engine with automatic fallback.

**Parameters**

- `data`: Zlib-compressed Bytes.
- `outHint`: Estimated decompressed byte count (0 to auto-estimate).

**Returns**: Decompressed Bytes.

## PNG Codec

Source: `src/codec_png.up`

High-speed RFC 2083 PNG encoder and strict CRC-32 validated decoder with Sub/Up/Average/Paeth filters, streaming scanline I/O, and iCCP/tEXt metadata.

### `PngFilter`

```up
enum PngFilter
```

RFC 2083 PNG scanline filter type identifiers.

**Variants**: `None`, `Sub`, `Up`, `Average`, `Paeth`

### `PngInfo`

```up
class PngInfo
```

Header and metadata summary probed from a PNG byte stream without decompressing pixel data.

**Fields**: `width: int`, `height: int`, `bitDepth: int`, `colorType: int`, `hasIccProfile: bool`, `iccProfileName: str`, `textChunkCount: int`

### `PngInfo.init`

```up
PngInfo.init(width: int, height: int, bitDepth: int, colorType: int, hasIccProfile: bool = false, iccProfileName: str = "", textChunkCount: int = 0)
```

Construct a PngInfo metadata descriptor.

**Parameters**

- `width`: Image width in pixels.
- `height`: Image height in pixels.
- `bitDepth`: Channel bit depth (typically 8).
- `colorType`: RFC 2083 color type (0=Gray, 2=RGB, 3=Palette, 4=GrayA, 6=RGBA).
- `hasIccProfile`: True if an iCCP chunk is present.
- `iccProfileName`: Embedded ICC profile name (empty if absent).
- `textChunkCount`: Number of tEXt metadata chunks found.

### `pngAppendChunk`

```up
func pngAppendChunk(chunks: List<Bytes>, tag: str, data: Bytes) -> nil
```

Append a length-prefixed PNG chunk with 4 byte ASCII tag, payload, and CRC-32 checksum to chunks.

**Parameters**

- `chunks`: Target list of encoded PNG byte chunks.
- `tag`: 4 character ASCII chunk type such as "IHDR", "IDAT", or "IEND".
- `data`: Raw chunk payload bytes.

### `pngFilterScanlinesPtr`

```up
func pngFilterScanlinesPtr(sp: Ptr, rp: Ptr, w: int, h: int, filterMode: int) -> nil
```

Filter an RGBA8 image into raw PNG scanlines in rawPtr using the specified PngFilter mode.

**Parameters**

- `sp`: Source image List<int> raw pointer (i64 per packed RGBA pixel).
- `rp`: Destination raw scanline pointer (size h * (w * 4 + 1)).
- `w`: Image width in pixels.
- `h`: Image height in pixels.
- `filterMode`: PngFilter enum value (0=None, 1=Sub, 2=Up, 3=Average, 4=Paeth).

### `pngAssembleRgba`

```up
func pngAssembleRgba(w: int, h: int, idatData: Bytes) -> Bytes
```

Assemble a complete RFC 2083 PNG Bytes buffer from IHDR parameters and compressed IDAT bytes.

**Parameters**

- `w`: Image width.
- `h`: Image height.
- `idatData`: Zlib-compressed IDAT payload bytes.

**Returns**: Complete PNG Bytes.

### `pngEncodeWithOptions`

```up
func pngEncodeWithOptions(img: Image, level: int = 1, filterMode: int = PngFilter.Sub) -> Bytes
```

Encode an RGBA8 Image into a standard RFC 2083 PNG byte stream with configurable zlib compression level and filter mode.

**Parameters**

- `img`: Source Image to encode.
- `level`: Compression level in [0, 9] (0=stored, 1..3=fast hash-table LZ77, 4..9=high-ratio dynamic Huffman; default 1).
- `filterMode`: PngFilter scanline filter mode (default PngFilter.Sub).

**Returns**: Encoded PNG file bytes.

```up
import { PngFilter, imgNew, pngEncodeWithOptions, rgb } from up.image
func main() {
    img = imgNew(32, 32, rgb(24, 24, 27))
    raw = pngEncodeWithOptions(img, 6, PngFilter.Paeth)
    print("png bytes:", raw.len())
}
```

### `pngEncode`

```up
func pngEncode(img: Image) -> Bytes
```

Encode an RGBA8 Image into a standard RFC 2083 PNG byte stream using SWAR Sub scanline filtering and fast hash-table DEFLATE.

**Parameters**

- `img`: Source Image to encode.

**Returns**: Encoded PNG file bytes.

```up
import { imgNew, pngEncode, rgb } from up.image
func main() {
    img = imgNew(32, 32, rgb(24, 24, 27))
    raw = pngEncode(img)
    print("png bytes:", raw.len())
}
```

### `pngUnfilterRgbaRowPtr`

```up
func pngUnfilterRgbaRowPtr(rawPtr: Ptr, sBase: int, ftype: int, dstPtr: Ptr, dRow: int, pRow: int, y: int, w: int) -> nil
```

Unfilter a single RGBA8 PNG scanline directly into dstPtr at row offset dRow without intermediate buffers.

**Parameters**

- `rawPtr`: Decompressed scanline stream pointer.
- `sBase`: Byte offset of scanline pixel data (after filter byte).
- `ftype`: Scanline filter type (0..4).
- `dstPtr`: Destination Image List<int> pointer.
- `dRow`: Byte offset of current row in dstPtr (y * w * 8).
- `pRow`: Byte offset of previous row in dstPtr ((y - 1) * w * 8).
- `y`: Current scanline row index.
- `w`: Image width in pixels.

### `pngDecode`

```up
func pngDecode(data: Bytes) -> Image
```

Decode an RFC 2083 PNG byte stream (1/2/4/8/16-bit grayscale, RGB, palette+tRNS, GrayA, RGBA, standard or Adam7 interlaced) into an RGBA8 Image.

**Parameters**

- `data`: Raw PNG file bytes.

**Returns**: Decoded RGBA8 Image. Throws Error on invalid signature, CRC mismatch, unsupported parameters, or truncated data.

```up
import { imgNew, pngDecode, pngEncode, rgb } from up.image
func main() {
    raw = pngEncode(imgNew(32, 32, rgb(24, 24, 27)))
    img = pngDecode(raw)
    print(img.width, img.height)
}
```

### `pngCopySubBytes`

```up
func pngCopySubBytes(src: Bytes, start: int, end: int) -> Bytes
```

Copy a sub-range [start, end) from a Bytes buffer without calling slice() inside chunk scan loops.

**Parameters**

- `src`: Source Bytes buffer.
- `start`: Inclusive start byte offset.
- `end`: Exclusive end byte offset.

**Returns**: Newly allocated Bytes containing bytes [start, end).

### `pngProbeHeader`

```up
func pngProbeHeader(data: Bytes) -> PngInfo
```

Probe PNG header dimensions, bit depth, color type, and iCCP/tEXt metadata without decompressing pixel data.

**Parameters**

- `data`: Raw PNG file bytes.

**Returns**: Populated PngInfo metadata descriptor.

```up
import { imgNew, pngEncode, pngProbeHeader, rgb } from up.image
func main() {
    info = pngProbeHeader(pngEncode(imgNew(64, 48, rgb(10, 20, 30))))
    print(info.width, info.height, info.colorType)
}
```

### `pngExtractIccProfile`

```up
func pngExtractIccProfile(data: Bytes) -> Bytes
```

Extract and decompress an embedded RFC 2083 iCCP ICC color profile from a PNG byte stream.

**Parameters**

- `data`: Raw PNG file bytes.

**Returns**: Decompressed ICC profile Bytes (empty Bytes if no iCCP chunk is present).

```up
import { imgNew, pngEmbedIccProfile, pngEncode, pngExtractIccProfile, rgb } from up.image
import bytes
func main() {
    raw = pngEmbedIccProfile(pngEncode(imgNew(8, 8, rgb(255, 0, 0))), "sRGB", bytes.fromStr("ICC_PROFILE_DEMO"))
    print(pngExtractIccProfile(raw).toStr())
}
```

### `pngEmbedIccProfile`

```up
func pngEmbedIccProfile(pngBytes: Bytes, profileName: str, iccData: Bytes) -> Bytes
```

Embed a compressed RFC 2083 iCCP ICC color profile chunk immediately after IHDR in a PNG byte stream.

**Parameters**

- `pngBytes`: Valid source PNG Bytes.
- `profileName`: ASCII ICC profile name (1..79 chars, e.g. "sRGB").
- `iccData`: Raw uncompressed ICC profile Bytes.

**Returns**: New PNG Bytes containing the embedded iCCP chunk.

### `pngExtractText`

```up
func pngExtractText(data: Bytes) -> Map<str,
```

Extract all RFC 2083 tEXt keyword/value metadata pairs from a PNG byte stream.

**Parameters**

- `data`: Raw PNG file bytes.

**Returns**: Map<str, str> of keyword -> text value entries.

```up
import { imgNew, pngEmbedText, pngEncode, pngExtractText, rgb } from up.image
func main() {
    raw = pngEmbedText(pngEncode(imgNew(8, 8, rgb(0, 0, 0))), "Software", "up.image")
    meta = pngExtractText(raw)
    print(meta["Software"])
}
```

### `pngEmbedText`

```up
func pngEmbedText(pngBytes: Bytes, key: str, value: str) -> Bytes
```

Embed an RFC 2083 tEXt metadata chunk immediately after IHDR in a PNG byte stream.

**Parameters**

- `pngBytes`: Valid source PNG Bytes.
- `key`: Keyword string (1..79 Latin-1 characters).
- `value`: Metadata value string.

**Returns**: New PNG Bytes containing the embedded tEXt chunk.

### `PngScanlineEncoder`

```up
class PngScanlineEncoder
```

Streaming row-by-row RGBA8 PNG scanline encoder supporting incremental row generation.

**Fields**: `width: int`, `height: int`, `filterMode: int`, `rowsWritten: int`, `rawBuf: Bytes`, `prevRow: List<int>`

```up
import { PngFilter, PngScanlineEncoder, packRgba, pngDecode } from up.image
func main() {
    enc = PngScanlineEncoder(8, 4, PngFilter.Sub)
    row = listFill(8, packRgba(24, 24, 27, 255))
    for _ in range(4) { enc.writeRow(row) }
    img = pngDecode(enc.finish())
    print(img.width, img.height)
}
```

### `PngScanlineEncoder.init`

```up
PngScanlineEncoder.init(width: int, height: int, filterMode: int = PngFilter.Sub)
```

Initialize a streaming RGBA8 PNG scanline encoder.

**Parameters**

- `width`: Target image width in pixels.
- `height`: Target image height in pixels.
- `filterMode`: PngFilter scanline mode (default PngFilter.Sub).

### `PngScanlineEncoder.writeRow`

```up
PngScanlineEncoder.writeRow(rowPixels: List<int>) -> nil
```

Push one RGBA8 scanline row (packed uint32 pixels of length >= width) into the stream.

**Parameters**

- `rowPixels`: List<int> of packed RGBA32 pixels for the next row.

### `PngScanlineEncoder.finish`

```up
PngScanlineEncoder.finish(level: int = 1) -> Bytes
```

Finalize the PNG stream and return the complete RFC 2083 PNG Bytes.

**Parameters**

- `level`: Compression level in [1, 9] (default 1 for fast LZ77).

**Returns**: Complete PNG Bytes.

### `PngScanlineDecoder`

```up
class PngScanlineDecoder
```

Streaming row-by-row PNG scanline decoder yielding one unpacked RGBA8 row at a time.

**Fields**: `width: int`, `height: int`, `colorType: int`, `curY: int`, `rawBuf: Bytes`, `prevRow: List<int>`

```up
import { PngScanlineDecoder, imgNew, pngEncode, rgb } from up.image
func main() {
    dec = PngScanlineDecoder(pngEncode(imgNew(8, 4, rgb(40, 80, 120))))
    rows = 0
    while dec.hasNext() { _ = dec.nextRow(); rows += 1 }
    print(dec.width, dec.height, rows)
}
```

### `PngScanlineDecoder.init`

```up
PngScanlineDecoder.init(data: Bytes)
```

Initialize a streaming PNG scanline decoder from raw PNG bytes.

**Parameters**

- `data`: Raw RFC 2083 PNG file bytes.

### `PngScanlineDecoder.hasNext`

```up
PngScanlineDecoder.hasNext() -> bool
```

Return true if more scanline rows remain to be read.

**Returns**: True while curY < height.

### `PngScanlineDecoder.nextRow`

```up
PngScanlineDecoder.nextRow() -> List<int>
```

Read and return the next RGBA8 scanline row as packed uint32 pixels.

**Returns**: List<int> of length width containing packed RGBA32 pixels.

### `PngScanlineDecoder.reset`

```up
PngScanlineDecoder.reset() -> nil
```

Reset the scanline cursor back to row 0.

### `savePng`

```up
func savePng(path: str, img: Image) -> int
```

Encode an Image as PNG and write the resulting bytes to disk at path.

**Parameters**

- `path`: Destination file path.
- `img`: Source Image.

**Returns**: Number of bytes written.

```up
import { imgNew, rgb, savePng } from up.image
func main() {
    img = imgNew(32, 32, rgb(24, 24, 27))
    written = savePng("out.png", img)
    print("written:", written)
}
```

### `loadPng`

```up
func loadPng(path: str) -> Image
```

Read a PNG file from disk at path and decode it into an RGBA8 Image.

**Parameters**

- `path`: Source PNG file path.

**Returns**: Decoded RGBA8 Image.

```up
import { imgNew, loadPng, rgb, savePng } from up.image
func main() {
    _ = savePng("input.png", imgNew(32, 32, rgb(24, 24, 27)))
    img = loadPng("input.png")
    print(img.width, img.height)
}
```

## Extended PNG (1/2/4/16-bit & Adam7)

Source: `src/codec_png_ext.up`

Full 1/2/4/8/16-bit depth PNG decoding, 7-pass Adam7 interlaced encoding and decoding, tRNS transparency, and lossless 16-bit RGBA16/Gray16 PNG I/O.

### `paethPredictor`

```up
func paethPredictor(a: int, b: int, c: int) -> int
```

Compute the RFC 2083 Paeth predictor from left (a), above (b), and upper-left (c) neighbor bytes.

**Parameters**

- `a`: Left byte.
- `b`: Above byte.
- `c`: Upper-left byte.

**Returns**: Selected predictor byte among a, b, or c.

### `pngWriteChunkPtr`

```up
func pngWriteChunkPtr(dstPtr: Ptr, off: int, tagU32: int, payloadPtr: Ptr, payloadLen: int) -> int
```

Write a length-prefixed PNG chunk directly into dstPtr at byte offset off with big-endian tag and CRC-32.

**Parameters**

- `dstPtr`: Destination raw byte pointer.
- `off`: Byte offset inside dstPtr.
- `tagU32`: Big-endian 32-bit ASCII chunk tag.
- `payloadPtr`: Pointer to payload bytes (ignored when payloadLen == 0).
- `payloadLen`: Payload length in bytes.

**Returns**: Next byte offset after the written chunk (off + 12 + payloadLen).

### `pngSamplesPerPixel`

```up
func pngSamplesPerPixel(colorType: int) -> int
```

Return the number of channels per pixel for a valid RFC 2083 PNG colorType (0, 2, 3, 4, 6).

**Parameters**

- `colorType`: PNG IHDR color type byte.

**Returns**: Samples per pixel (1, 2, 3, or 4), or -1 if invalid.

### `pngValidBitDepth`

```up
func pngValidBitDepth(bitDepth: int, colorType: int) -> bool
```

Validate an RFC 2083 (bitDepth, colorType) combination.

**Parameters**

- `bitDepth`: PNG IHDR bit depth (1, 2, 4, 8, or 16).
- `colorType`: PNG IHDR color type (0, 2, 3, 4, or 6).

**Returns**: True when the pair is valid according to RFC 2083.

### `pngExpectedRawBytes`

```up
func pngExpectedRawBytes(w: int, h: int, bitDepth: int, colorType: int, interlace: int) -> int
```

Compute the exact expected uncompressed scanline byte length for a PNG (non-interlaced or Adam7).

**Parameters**

- `w`: Image width in pixels.
- `h`: Image height in pixels.
- `bitDepth`: Bits per sample (1, 2, 4, 8, 16).
- `colorType`: PNG color type (0, 2, 3, 4, 6).
- `interlace`: 0 for standard, 1 for Adam7 interlaced.

**Returns**: Expected uncompressed byte count including filter bytes.

### `pngUnfilterRowPtr`

```up
func pngUnfilterRowPtr(rawPtr: Ptr, sBase: int, ftype: int, curPtr: Ptr, prevPtr: Ptr, stride: int, bpp: int) -> nil
```

Unfilter a single general PNG scanline (filter types 0..4, any bpp >= 1) from rawPtr into curPtr.

**Parameters**

- `rawPtr`: Decompressed scanline stream pointer.
- `sBase`: Byte offset of first filtered pixel byte (after filter type byte).
- `ftype`: PNG filter byte (0..4).
- `curPtr`: Destination unfiltered row buffer.
- `prevPtr`: Previous unfiltered row buffer (zeroed on row 0).
- `stride`: Unfiltered row byte length.
- `bpp`: Filter byte stride max(1, (spp * bitDepth + 7) / 8).

### `pngReadSubByteSample`

```up
func pngReadSubByteSample(rowPtr: Ptr, x: int, bitDepth: int) -> int
```

Extract a sub-byte sample (bitDepth 1, 2, or 4) at pixel index x from an unfiltered scanline pointer.

**Parameters**

- `rowPtr`: Unfiltered scanline pointer.
- `x`: Pixel index within scanline.
- `bitDepth`: 1, 2, or 4.

**Returns**: Sample integer in [0, (1 << bitDepth) - 1].

### `pngUnpackRowToRgba8`

```up
func pngUnpackRowToRgba8(dp: Ptr, rowPtr: Ptr, pw: int, dst: List<int>, w: int, yOut: int, xStart: int, xStep: int, bitDepth: int, colorType: int, plteStart: int, plteLen: int, trnsStart: int, trnsLen: int) -> nil
```

Unpack one unfiltered PNG scanline (any bitDepth 1/2/4/8/16 and colorType 0/2/3/4/6) into packed RGBA8 pixels at strided coordinates.

**Parameters**

- `dp`: Original PNG file Bytes pointer (for PLTE / tRNS lookup).
- `rowPtr`: Unfiltered scanline pointer.
- `pw`: Pass row pixel width.
- `dst`: Destination packed RGBA32 pixel list.
- `w`: Full image width.
- `yOut`: Destination row y.
- `xStart`: Starting x offset for Adam7 pass (0 for non-interlaced).
- `xStep`: Horizontal stride for Adam7 pass (1 for non-interlaced).
- `bitDepth`: Sample bit depth.
- `colorType`: PNG color type.
- `plteStart`: Byte offset of PLTE payload (-1 if absent).
- `plteLen`: Byte length of PLTE payload.
- `trnsStart`: Byte offset of tRNS payload (-1 if absent).
- `trnsLen`: Byte length of tRNS payload.

### `pngDecodeExtended`

```up
func pngDecodeExtended(dp: Ptr, rawPtr: Ptr, w: int, h: int, bitDepth: int, colorType: int, interlace: int, plteStart: int, plteLen: int, trnsStart: int, trnsLen: int) -> Image
```

Decode any RFC 2083 PNG scanline stream (1/2/4/8/16-bit, color types 0/2/3/4/6, standard or Adam7 interlaced) into an RGBA8 Image.

**Parameters**

- `dp`: Raw PNG file Bytes pointer.
- `rawPtr`: Decompressed scanline buffer pointer.
- `w`: Image width.
- `h`: Image height.
- `bitDepth`: Bit depth (1, 2, 4, 8, 16).
- `colorType`: Color type (0, 2, 3, 4, 6).
- `interlace`: 0 for non-interlaced, 1 for Adam7.
- `plteStart`: PLTE chunk payload offset or -1.
- `plteLen`: PLTE chunk payload length.
- `trnsStart`: tRNS chunk payload offset or -1.
- `trnsLen`: tRNS chunk payload length.

**Returns**: Decoded RGBA8 Image.

### `pngAssembleCustom`

```up
func pngAssembleCustom(w: int, h: int, bitDepth: int, colorType: int, interlace: int, idatData: Bytes, plteData: Bytes) -> Bytes
```

Assemble a complete PNG Bytes buffer with custom IHDR fields (bitDepth, colorType, interlace) and optional PLTE chunk.

**Parameters**

- `w`: Width in pixels.
- `h`: Height in pixels.
- `bitDepth`: Bit depth (1, 2, 4, 8, 16).
- `colorType`: Color type (0, 2, 3, 4, 6).
- `interlace`: 0 for standard, 1 for Adam7.
- `idatData`: Zlib-compressed IDAT bytes.
- `plteData`: Optional raw PLTE bytes (empty when not indexed).

**Returns**: Complete RFC 2083 PNG Bytes.

### `pngEncode16`

```up
func pngEncode16(img: Image16, level: int = 1) -> Bytes
```

Encode an Image16 (RGBA16 or Gray16) as a lossless 16-bit/channel big-endian RFC 2083 PNG.

**Parameters**

- `img`: Source Image16 (4 channels for RGBA16, 1 channel for Gray16).
- `level`: Compression level (1 = fast zlib_fast, >1 = stdlib zlib).

**Returns**: 16-bit PNG Bytes.

### `pngDecode16`

```up
func pngDecode16(data: Bytes) -> Image16
```

Decode a 16-bit PNG losslessly into an Image16 (RGBA16 or Gray16); also promotes 1/2/4/8-bit PNGs into Image16.

**Parameters**

- `data`: Raw PNG Bytes.

**Returns**: Decoded Image16 preserving full 16-bit channel precision.

### `pngEncodeInterlaced`

```up
func pngEncodeInterlaced(img: Image, level: int = 1) -> Bytes
```

Encode an RGBA8 Image as a 7-pass Adam7 interlaced RFC 2083 PNG.

**Parameters**

- `img`: Source RGBA8 Image.
- `level`: Compression level (default 1).

**Returns**: Adam7 interlaced PNG Bytes.

### `pngEncodeGraySubByte`

```up
func pngEncodeGraySubByte(img: Image, bitDepth: int) -> Bytes
```

Encode a grayscale Image as a sub-byte (1-bit, 2-bit, or 4-bit) RFC 2083 grayscale PNG (colorType 0).

**Parameters**

- `img`: Source Image (luminance quantized to 2^bitDepth levels).
- `bitDepth`: Target bit depth (1, 2, or 4).

**Returns**: Sub-byte grayscale PNG Bytes.

### `pngFilterAveragePtr`

```up
func pngFilterAveragePtr(sp: Ptr, rp: Ptr, w: int, h: int) -> nil
```

Internal helper applying PNG Average (type 3) scanline filtering.

**Parameters**

- `sp`: Source image List<int> raw pointer.
- `rp`: Destination raw scanline pointer.
- `w`: Image width.
- `h`: Image height.

### `pngFilterPaethPtr`

```up
func pngFilterPaethPtr(sp: Ptr, rp: Ptr, w: int, h: int) -> nil
```

Internal helper applying PNG Paeth (type 4) scanline filtering.

**Parameters**

- `sp`: Source image List<int> raw pointer.
- `rp`: Destination raw scanline pointer.
- `w`: Image width.
- `h`: Image height.

### `savePng16`

```up
func savePng16(path: str, img: Image16) -> int
```

Encode an Image16 as a 16-bit PNG and save it to disk at path.

**Parameters**

- `path`: Destination PNG file path.
- `img`: Source Image16.

**Returns**: Number of bytes written.

### `loadPng16`

```up
func loadPng16(path: str) -> Image16
```

Read a 16-bit PNG file from disk into an Image16.

**Parameters**

- `path`: Source PNG file path.

**Returns**: Decoded Image16.

## BMP, PPM, PGM, TGA, QOI & SVG Codecs

Source: `src/codec_formats.up`

Encode and decode lossless BMP, Netpbm PPM and PGM, TGA, and QOI images, compose filmstrips, and build SVG vector documents.

### `bmpEncode`

```up
func bmpEncode(img: Image) -> Bytes
```

Encode an RGBA8 Image into an uncompressed 32 bit BGRA Windows BMP byte stream.

**Parameters**

- `img`: Source Image.

**Returns**: Encoded BMP file bytes.

### `bmpDecode`

```up
func bmpDecode(data: Bytes) -> Image
```

Decode an uncompressed 24 bit or 32 bit BMP byte stream into an RGBA8 Image.

**Parameters**

- `data`: Raw BMP file bytes.

**Returns**: Decoded RGBA8 Image. Throws Error on invalid header or unsupported bit depth.

### `ppmEncode`

```up
func ppmEncode(img: Image) -> Bytes
```

Encode an Image into a binary Netpbm P6 PPM RGB byte stream (dropping alpha).

**Parameters**

- `img`: Source Image.

**Returns**: Encoded PPM file bytes.

### `ppmDecode`

```up
func ppmDecode(data: Bytes) -> Image
```

Decode a binary Netpbm P6 PPM byte stream into an opaque RGBA8 Image.

**Parameters**

- `data`: Raw PPM file bytes.

**Returns**: Decoded RGBA8 Image. Throws Error on invalid or incomplete header.

### `tgaEncode`

```up
func tgaEncode(img: Image) -> Bytes
```

Encode an RGBA8 Image into an uncompressed 32 bit top-left BGRA Truevision TGA byte stream.

**Parameters**

- `img`: Source Image.

**Returns**: Encoded TGA file bytes.

### `tgaDecode`

```up
func tgaDecode(data: Bytes) -> Image
```

Decode an uncompressed true-color 24 bit or 32 bit TGA byte stream into an RGBA8 Image.

**Parameters**

- `data`: Raw TGA file bytes.

**Returns**: Decoded RGBA8 Image. Throws Error on unsupported TGA type.

### `qoiEncode`

```up
func qoiEncode(img: Image) -> Bytes
```

Encode an RGBA8 Image into a lossless QOI (Quite OK Image) byte stream with full RUN, INDEX, DIFF, LUMA, RGB, and RGBA ops.

**Parameters**

- `img`: Source Image.

**Returns**: Encoded QOI file bytes.

```up
import { imgNew, qoiEncode, rgb } from up.image
func main() {
    img = imgNew(32, 32, rgb(24, 24, 27))
    raw = qoiEncode(img)
    print("qoi bytes:", raw.len())
}
```

### `qoiDecode`

```up
func qoiDecode(data: Bytes) -> Image
```

Decode a QOI (Quite OK Image) byte stream into an RGBA8 Image.

**Parameters**

- `data`: Raw QOI file bytes.

**Returns**: Decoded RGBA8 Image. Throws Error on invalid QOI signature.

```up
import { imgNew, qoiDecode, qoiEncode, rgb } from up.image
func main() {
    raw = qoiEncode(imgNew(32, 32, rgb(24, 24, 27)))
    img = qoiDecode(raw)
    print(img.width, img.height)
}
```

### `SvgDoc`

```up
class SvgDoc
```

Lightweight vector SVG document builder for emitting resolution-independent shapes and text.

**Fields**: `width: int`, `height: int`, `body: StrBuf`

```up
import { SvgDoc } from up.image
func main() {
    doc = SvgDoc(640, 360)
    doc.addRect(0.0, 0.0, 640.0, 360.0, 0.0, "#0a0a0a")
    print(len(doc.toSvg()))
}
```

### `SvgDoc.init`

```up
SvgDoc.init(w: int, h: int)
```

Create an empty SVG document with the given viewBox width and height.

**Parameters**

- `w`: Viewport width in SVG user units.
- `h`: Viewport height in SVG user units.

### `SvgDoc.addRect`

```up
SvgDoc.addRect(x: float, y: float, w: float, h: float, rx: float, fill: str) -> nil
```

Append a rectangle element with optional corner radius rx and CSS fill color.

**Parameters**

- `x`: Left coordinate.
- `y`: Top coordinate.
- `w`: Rectangle width.
- `h`: Rectangle height.
- `rx`: Corner radius.
- `fill`: CSS fill string such as "#111111".

### `SvgDoc.addCircle`

```up
SvgDoc.addCircle(cx: float, cy: float, r: float, fill: str, stroke: str, sw: float) -> nil
```

Append a circle element with fill, stroke color, and stroke width.

**Parameters**

- `cx`: Center x coordinate.
- `cy`: Center y coordinate.
- `r`: Circle radius.
- `fill`: CSS fill string.
- `stroke`: CSS stroke string.
- `sw`: Stroke width.

### `SvgDoc.addLine`

```up
SvgDoc.addLine(x1: float, y1: float, x2: float, y2: float, stroke: str, sw: float) -> nil
```

Append a round-capped line segment from (x1, y1) to (x2, y2).

**Parameters**

- `x1`: Start x coordinate.
- `y1`: Start y coordinate.
- `x2`: End x coordinate.
- `y2`: End y coordinate.
- `stroke`: CSS stroke string.
- `sw`: Stroke width.

### `SvgDoc.addText`

```up
SvgDoc.addText(text: str, x: float, y: float, size: int, fill: str) -> nil
```

Append a monospace text element at baseline coordinate (x, y).

**Parameters**

- `text`: Text content.
- `x`: Horizontal anchor coordinate.
- `y`: Baseline vertical coordinate.
- `size`: Font size in SVG user units.
- `fill`: CSS fill string.

### `SvgDoc.toSvg`

```up
SvgDoc.toSvg() -> str
```

Serialize the accumulated vector primitives into a standalone SVG XML document string.

**Returns**: Complete SVG XML string.

### `SvgDoc.save`

```up
SvgDoc.save(path: str) -> int
```

Write the serialized SVG document to disk at path.

**Parameters**

- `path`: Destination .svg file path.

**Returns**: Number of bytes written.

### `saveBmp`

```up
func saveBmp(path: str, img: Image) -> int
```

Encode an Image as 32 bit BMP and write it to disk at path.

**Parameters**

- `path`: Destination file path.
- `img`: Source Image.

**Returns**: Number of bytes written.

### `loadBmp`

```up
func loadBmp(path: str) -> Image
```

Read a BMP file from disk at path and decode it into an RGBA8 Image.

**Parameters**

- `path`: Source BMP file path.

**Returns**: Decoded RGBA8 Image.

### `savePpm`

```up
func savePpm(path: str, img: Image) -> int
```

Encode an Image as Netpbm P6 PPM and write it to disk at path.

**Parameters**

- `path`: Destination file path.
- `img`: Source Image.

**Returns**: Number of bytes written.

### `loadPpm`

```up
func loadPpm(path: str) -> Image
```

Read a P6 PPM file from disk at path and decode it into an opaque RGBA8 Image.

**Parameters**

- `path`: Source PPM file path.

**Returns**: Decoded RGBA8 Image.

### `saveTga`

```up
func saveTga(path: str, img: Image) -> int
```

Encode an Image as uncompressed 32 bit TGA and write it to disk at path.

**Parameters**

- `path`: Destination file path.
- `img`: Source Image.

**Returns**: Number of bytes written.

### `loadTga`

```up
func loadTga(path: str) -> Image
```

Read an uncompressed TGA file from disk at path and decode it into an RGBA8 Image.

**Parameters**

- `path`: Source TGA file path.

**Returns**: Decoded RGBA8 Image.

### `pgmEncode`

```up
func pgmEncode(img: Image) -> Bytes
```

Encode an Image into a binary Netpbm P5 PGM grayscale byte stream using Rec. 709 luminance.

**Parameters**

- `img`: Source Image.

**Returns**: Encoded PGM file bytes.

### `pgmDecode`

```up
func pgmDecode(data: Bytes) -> Image
```

Decode a binary Netpbm P5 PGM grayscale byte stream into an opaque RGBA8 Image.

**Parameters**

- `data`: Raw PGM file bytes.

**Returns**: Decoded grayscale RGBA8 Image. Throws Error on invalid or incomplete header.

### `createFilmstrip`

```up
func createFilmstrip(frames: List<Image>, gap: int, bg: Color) -> Image
```

Compose a list of Image frames side by side into a single horizontal filmstrip image.

**Parameters**

- `frames`: Ordered list of Image frames to arrange horizontally.
- `gap`: Horizontal spacing in pixels between adjacent frames (minimum 0).
- `bg`: Background fill Color for gaps and padding behind shorter frames.

**Returns**: Combined horizontal filmstrip Image.

```up
import { createFilmstrip, gaussianBlur, genMandelbrot, rgb, sobelEdges } from up.image
func main() {
    orig = genMandelbrot(64, 48, 32)
    strip = createFilmstrip([orig, gaussianBlur(orig, 1.5), sobelEdges(orig)], 8, rgb(16, 16, 16))
    print(strip.width, strip.height)
}
```

### `savePgm`

```up
func savePgm(path: str, img: Image) -> int
```

Encode an Image as Netpbm P5 PGM grayscale and write it to disk at path.

**Parameters**

- `path`: Destination file path.
- `img`: Source Image.

**Returns**: Number of bytes written.

### `loadPgm`

```up
func loadPgm(path: str) -> Image
```

Read a P5 PGM file from disk at path and decode it into an opaque RGBA8 Image.

**Parameters**

- `path`: Source PGM file path.

**Returns**: Decoded grayscale RGBA8 Image.

### `saveQoi`

```up
func saveQoi(path: str, img: Image) -> int
```

Encode an Image as lossless QOI and write it to disk at path.

**Parameters**

- `path`: Destination file path.
- `img`: Source Image.

**Returns**: Number of bytes written.

### `loadQoi`

```up
func loadQoi(path: str) -> Image
```

Read a QOI file from disk at path and decode it into an RGBA8 Image.

**Parameters**

- `path`: Source QOI file path.

**Returns**: Decoded RGBA8 Image.

## JPEG Core Codec & EXIF

Source: `src/codec_jpeg.up`

Pure up Baseline DCT JPEG encoder/decoder, DCT/IDCT kernels, validated Huffman/DQT tables, and EXIF APP1 orientation tag parsing and generation.

### `buildJpegCosTable`

```up
func buildJpegCosTable() -> List<float>
```

Precompute the 8x8 baseline DCT cosine basis table used by JPEG encode/decode.

### `jpegBaseLumaQuant`

```up
func jpegBaseLumaQuant() -> List<int>
```

Standard ITU-T T.81 Annex K luminance quantization matrix (quality = 50 base).

**Returns**: 64 entry luminance quantization table in natural row-major order.

### `jpegBaseChromaQuant`

```up
func jpegBaseChromaQuant() -> List<int>
```

Standard ITU-T T.81 Annex K chrominance quantization matrix (quality = 50 base).

**Returns**: 64 entry chrominance quantization table in natural row-major order.

### `jpegZigZagOrder`

```up
func jpegZigZagOrder() -> List<int>
```

ZigZag scan index mapping from ZigZag position 0..63 to natural 8x8 index.

**Returns**: 64 entry ZigZag index table.

### `jpegScaleQuant`

```up
func jpegScaleQuant(base: List<int>, quality: int) -> List<int>
```

Scale a 64 entry JPEG quantization table for a quality setting in [1, 100].

**Parameters**

- `base`: Base quality-50 quantization matrix.
- `quality`: Target JPEG quality in [1, 100].

**Returns**: Scaled 64 entry quantization table in ZigZag order.

### `jpegCosTable`

```up
func jpegCosTable() -> List<float>
```

Build an 8x8 DCT cosine lookup table cos((2*x + 1) * u * pi / 16) with orthonormal scaling.

**Returns**: 64 entry float table indexed by u * 8 + x.

### `jpegFdct8x8`

```up
func jpegFdct8x8(blk: List<float>, cosT: List<float>) -> List<float>
```

Compute the separable 2D 8x8 Forward DCT on an input block of 64 level-shifted floats.

**Parameters**

- `blk`: Input 64 float sample block in [-128.0, 127.0].
- `cosT`: Precomputed 64 entry cosine table from jpegCosTable().

**Returns**: 64 entry DCT coefficient list in natural 8x8 order.

### `jpegIdct8x8`

```up
func jpegIdct8x8(coeff: List<float>, cosT: List<float>) -> List<float>
```

Compute the separable 2D 8x8 Inverse DCT on 64 dequantized coefficients in natural order.

**Parameters**

- `coeff`: Input 64 float DCT coefficients.
- `cosT`: Precomputed 64 entry cosine table from jpegCosTable().

**Returns**: 64 entry spatial sample block (add 128.0 to reconstruct byte range).

### `jpegBuildHuffEnc`

```up
func jpegBuildHuffEnc(bits: List<int>, vals: List<int>) -> List<int>
```

Build canonical JPEG Huffman encoding tables (code values and bit lengths per symbol 0..255).

**Parameters**

- `bits`: 16 entry code count per bit length (1..16).
- `vals`: Ordered symbol list corresponding to bits.

**Returns**: 512 entry list: [0..255] are codes, [256..511] are bit lengths.

### `jpegCategory`

```up
func jpegCategory(v: int) -> int
```

Return the JPEG bit-category (0..11) for a signed integer magnitude.

**Parameters**

- `v`: Signed coefficient difference or AC value.

**Returns**: Category bit width in [0, 11].

### `jpegStdHuffSpec`

```up
func jpegStdHuffSpec(which: int) -> List<int>
```

Standard Annex K Huffman bit-length counts and symbol tables for baseline JPEG.

**Parameters**

- `which`: Table selector: 0 = DC Luma, 1 = DC Chroma, 2 = AC Luma, 3 = AC Chroma.

**Returns**: Concatenated [16 bit counts ..., symbols ...] integer list.

### `jpegWriteBits`

```up
func jpegWriteBits(out: ByteBuf, state: List<int>, bits: int, nbits: int) -> nil
```

Append nbits MSB-first into a JPEG entropy-coded ByteBuf with automatic 0xFF00 byte stuffing.

**Parameters**

- `out`: Output ByteBuf accumulator.
- `state`: 2 entry bit buffer state [bitBuf, bitCount].
- `bits`: Value whose lower nbits are emitted.
- `nbits`: Number of bits to emit.

### `jpegEncodeBlock`

```up
func jpegEncodeBlock(qBlk: List<int>, prevDc: int, dcEnc: List<int>, acEnc: List<int>, out: ByteBuf, state: List<int>) -> int
```

Encode a single 8x8 quantized block (DC delta + AC run-length symbols) into the JPEG bitstream.

**Parameters**

- `qBlk`: 64 entry quantized coefficients in ZigZag order.
- `prevDc`: Previous DC value for this component.
- `dcEnc`: 512 entry DC Huffman encode table.
- `acEnc`: 512 entry AC Huffman encode table.
- `out`: Output ByteBuf accumulator.
- `state`: 2 entry bit buffer state [bitBuf, bitCount].

**Returns**: Current DC coefficient for the next block predictor.

### `jpegBuildExifApp1`

```up
func jpegBuildExifApp1(orientation: int) -> Bytes
```

Build a minimal standard EXIF APP1 segment encoding an Orientation tag (1..8).

**Parameters**

- `orientation`: EXIF Orientation tag value in [1, 8].

**Returns**: Encoded Bytes for the full 0xFFE1 APP1 marker segment.

### `jpegEncode`

```up
func jpegEncode(img: Image, quality: int = 85) -> Bytes
```

Encode an Image into Baseline DCT JPEG bytes (YCbCr 4:4:4) with optional EXIF Orientation preservation.

**Parameters**

- `img`: Source RGBA8 Image.
- `quality`: Quality factor in [1, 100] (default 85).

**Returns**: Encoded JPEG Bytes.

```up
import { imgNew, jpegEncode, rgb } from up.image
func main() {
    img = imgNew(16, 16, rgb(56, 189, 248))
    jpg = jpegEncode(img, 85)
    print(jpg.len() > 100)
}
```

### `jpegParseExifOrientation`

```up
func jpegParseExifOrientation(data: Bytes) -> int
```

Extract EXIF Orientation tag (1..8) from an APP1 EXIF segment inside JPEG bytes.

**Parameters**

- `data`: Raw JPEG Bytes.

**Returns**: EXIF Orientation in [1, 8] (defaults to 1 when absent).

### `jpegReadBit`

```up
func jpegReadBit(data: Bytes, rState: List<int>) -> int
```

Read next bit from JPEG entropy-coded bitstream with 0xFF00 unstuffing.

**Parameters**

- `data`: Raw JPEG Bytes.
- `rState`: 3 entry reader state [bytePos, bitBuf, bitCount].

**Returns**: Next bit (0 or 1).

### `jpegReadBits`

```up
func jpegReadBits(data: Bytes, rState: List<int>, nbits: int) -> int
```

Read nbits unsigned value from JPEG entropy-coded bitstream.

**Parameters**

- `data`: Raw JPEG Bytes.
- `rState`: 3 entry reader state.
- `nbits`: Number of bits to read.

**Returns**: Unsigned integer formed from nbits.

### `jpegDecodeHuffSym`

```up
func jpegDecodeHuffSym(data: Bytes, rState: List<int>, counts: List<int>, syms: List<int>) -> int
```

Decode one canonical Huffman symbol from JPEG bitstream using length counts and ordered values.

**Parameters**

- `data`: Raw JPEG Bytes.
- `rState`: 3 entry reader state.
- `counts`: 16 entry code count per bit length.
- `syms`: Ordered Huffman symbol list.

**Returns**: Decoded symbol byte in [0, 255].

### `jpegReceiveExtend`

```up
func jpegReceiveExtend(data: Bytes, rState: List<int>, nbits: int) -> int
```

Decode a signed JPEG magnitude-coded integer of category nbits.

**Parameters**

- `data`: Raw JPEG Bytes.
- `rState`: 3 entry reader state.
- `nbits`: Category bit count in [0, 15].

**Returns**: Signed integer value.

### `jpegParseDqtSegment`

```up
func jpegParseDqtSegment(data: Bytes, start: int, segEnd: int, qTables: List<List<int>>) -> nil
```

Parse a JPEG DQT (0xDB) segment into qTables with bounds and zero-quantizer guards.

**Parameters**

- `data`: Raw JPEG Bytes.
- `start`: Start byte offset after length field.
- `segEnd`: Exclusive segment end offset.
- `qTables`: 4x64 quantization tables updated in-place.

### `jpegParseDhtSegment`

```up
func jpegParseDhtSegment(data: Bytes, start: int, segEnd: int, dcCounts: List<List<int>>, dcSyms: List<List<int>>, acCounts: List<List<int>>, acSyms: List<List<int>>) -> nil
```

Parse a JPEG DHT (0xC4) segment with strict Kraft-inequality and symbol-count validation.

**Parameters**

- `data`: Raw JPEG Bytes.
- `start`: Start byte offset after length field.
- `segEnd`: Exclusive segment end offset.
- `dcCounts`: 4x16 DC code-length counts.
- `dcSyms`: 4 DC symbol lists.
- `acCounts`: 4x16 AC code-length counts.
- `acSyms`: 4 AC symbol lists.

### `jpegDecodeBlock`

```up
func jpegDecodeBlock(data: Bytes, rState: List<int>, dcCounts: List<int>, dcSyms: List<int>, acCounts: List<int>, acSyms: List<int>, qTbl: List<int>, zz: List<int>, cosT: List<float>, dcOut: List<int>) -> List<float>
```

Decode a single 8x8 JPEG block into natural-order spatial samples in [-128.0, 127.0].

**Parameters**

- `data`: Raw JPEG Bytes.
- `rState`: 3 entry reader state.
- `dcCounts`: 16 entry DC Huffman counts.
- `dcSyms`: DC Huffman symbols.
- `acCounts`: 16 entry AC Huffman counts.
- `acSyms`: AC Huffman symbols.
- `qTbl`: 64 entry quantization table in ZigZag order.
- `zz`: 64 entry ZigZag index mapping.
- `cosT`: 64 entry cosine table.
- `dcOut`: 1 entry list holding and updating the running DC predictor.

**Returns**: 64 entry spatial sample list (add 128.0 for pixel range).

### `jpegPlanesToImage`

```up
func jpegPlanesToImage(w: int, h: int, yPlane: List<float>, cbPlane: List<float>, crPlane: List<float>, orient: int) -> Image
```

Convert YCbCr float planes to packed RGBA8 Image with preserved EXIF orientation.

**Parameters**

- `w`: Image width.
- `h`: Image height.
- `yPlane`: Luminance plane (length w*h).
- `cbPlane`: Cb chroma plane (length w*h).
- `crPlane`: Cr chroma plane (length w*h).
- `orient`: EXIF orientation tag 1..8.

**Returns**: RGBA8 Image.

### `jpegDecodeBaseline`

```up
func jpegDecodeBaseline(data: Bytes) -> Image
```

Decode Baseline DCT JPEG bytes (SOF0/SOF1, grayscale or YCbCr 4:4:4/4:2:2/4:2:0) into an RGBA8 Image.

**Parameters**

- `data`: Raw JPEG Bytes.

**Returns**: Decoded RGBA8 Image with exifOrientation populated from APP1 when present.

### `saveJpeg`

```up
func saveJpeg(path: str, img: Image, quality: int = 85) -> int
```

Encode an Image as JPEG and write it to disk at path.

**Parameters**

- `path`: Destination JPEG file path.
- `img`: Source Image.
- `quality`: Quality factor in [1, 100] (default 85).

**Returns**: Number of bytes written.

```up
import { imgNew, rgb, saveJpeg } from up.image
func main() {
    n = saveJpeg("sample.jpg", imgNew(16, 16, rgb(200, 120, 60)), 85)
    print(n > 100)
}
```

## Extended JPEG (Progressive SOF2, 4:2:0 & ICC/XMP)

Source: `src/codec_jpeg_ext.up`

YCbCr 4:4:4/4:2:2/4:2:0 subsampling, multi-scan Progressive JPEG (SOF2) encoding and decoding, EXIF auto-orient, and APP2 ICC / APP1 XMP metadata preservation.

### `JpegSubsampling`

```up
enum JpegSubsampling
```

Chroma subsampling modes for JPEG encoding.

### `jpegBuildIccApp2`

```up
func jpegBuildIccApp2(iccData: Bytes) -> Bytes
```

Build a JPEG APP2 ICC_PROFILE segment wrapping raw ICC profile bytes.

**Parameters**

- `iccData`: Raw ICC color profile Bytes.

**Returns**: Encoded APP2 marker Bytes (empty if iccData is empty).

### `jpegBuildXmpApp1`

```up
func jpegBuildXmpApp1(xmpXml: str) -> Bytes
```

Build a JPEG APP1 XMP segment wrapping an XMP XML packet string.

**Parameters**

- `xmpXml`: Raw XMP XML packet string.

**Returns**: Encoded APP1 XMP marker Bytes (empty if xmpXml is empty).

### `jpegExtractIccProfile`

```up
func jpegExtractIccProfile(data: Bytes) -> Bytes
```

Extract and reassemble an embedded ICC color profile from JPEG APP2 (ICC_PROFILE) markers.

**Parameters**

- `data`: Raw JPEG Bytes.

**Returns**: Raw ICC profile Bytes (empty when absent).

### `jpegExtractXmp`

```up
func jpegExtractXmp(data: Bytes) -> str
```

Extract an embedded XMP XML metadata packet from a JPEG APP1 segment.

**Parameters**

- `data`: Raw JPEG Bytes.

**Returns**: Extracted XMP XML string (empty when absent).

### `jpegInsertMarkerBytesAfterSoi`

```up
func jpegInsertMarkerBytesAfterSoi(jpegBytes: Bytes, marker: Bytes) -> Bytes
```

Internal helper inserting a Bytes marker segment immediately after JPEG SOI (0xFF 0xD8).

**Parameters**

- `jpegBytes`: Valid JPEG Bytes.
- `marker`: Marker segment Bytes to insert.

**Returns**: New JPEG Bytes containing the inserted marker segment.

### `jpegEmbedIccProfile`

```up
func jpegEmbedIccProfile(jpegBytes: Bytes, iccData: Bytes) -> Bytes
```

Embed an ICC color profile (APP2) into an existing JPEG byte stream.

**Parameters**

- `jpegBytes`: Valid source JPEG Bytes.
- `iccData`: Raw ICC profile Bytes.

**Returns**: New JPEG Bytes with embedded APP2 ICC profile.

### `jpegEmbedXmp`

```up
func jpegEmbedXmp(jpegBytes: Bytes, xmpXml: str) -> Bytes
```

Embed an XMP XML metadata packet (APP1) into an existing JPEG byte stream.

**Parameters**

- `jpegBytes`: Valid source JPEG Bytes.
- `xmpXml`: Raw XMP XML string.

**Returns**: New JPEG Bytes with embedded APP1 XMP packet.

### `jpegEmbedExifOrientation`

```up
func jpegEmbedExifOrientation(jpegBytes: Bytes, orientation: int) -> Bytes
```

Embed an EXIF Orientation tag (1..8) APP1 segment into an existing JPEG byte stream.

**Parameters**

- `jpegBytes`: Valid source JPEG Bytes.
- `orientation`: EXIF Orientation value in [1, 8].

**Returns**: New JPEG Bytes with embedded EXIF APP1 orientation.

### `jpegWriteCommonHeaders`

```up
func jpegWriteCommonHeaders(out: ByteBuf, w: int, h: int, sofMarker: int, yHv: int, qY: List<int>, qC: List<int>, orient: int, iccProfile: Bytes, xmpXml: str) -> nil
```

Internal helper writing common JPEG headers (SOI, APP0, optional EXIF/ICC/XMP, DQT, SOF, DHT).

**Parameters**

- `out`: Destination ByteBuf accumulator.
- `w`: Image width.
- `h`: Image height.
- `sofMarker`: 0xC0 for Baseline or 0xC2 for Progressive.
- `yHv`: Sampling byte for luma (0x11=4:4:4, 0x21=4:2:2, 0x22=4:2:0).
- `qY`: Luma quantization table.
- `qC`: Chroma quantization table.
- `orient`: EXIF orientation (1..8).
- `iccProfile`: Optional ICC profile bytes.
- `xmpXml`: Optional XMP XML packet.

### `jpegEncodeWithOptions`

```up
func jpegEncodeWithOptions(img: Image, quality: int = 85, subsampling: int = JpegSubsampling.Yuv444, iccProfile: Bytes = bytes.alloc(0), xmpXml: str = "") -> Bytes
```

Encode an Image as Baseline JPEG with configurable quality, chroma subsampling (4:4:4 / 4:2:2 / 4:2:0), and EXIF/ICC/XMP metadata.

**Parameters**

- `img`: Source RGBA8 Image.
- `quality`: Quality factor in [1, 100] (default 85).
- `subsampling`: JpegSubsampling enum (Yuv444, Yuv422, Yuv420; default Yuv444).
- `iccProfile`: Optional ICC profile Bytes to embed in APP2.
- `xmpXml`: Optional XMP XML string to embed in APP1.

**Returns**: Encoded JPEG Bytes.

### `jpegWriteProgressiveAcScan`

```up
func jpegWriteProgressiveAcScan(blocks: List<List<int>>, compId: int, acTableId: int, ss: int, se: int, acEnc: List<int>, out: ByteBuf) -> nil
```

Internal helper encoding a single non-interleaved Progressive AC spectral band [ss..se] (Ah=0, Al=0) for one component.

**Parameters**

- `blocks`: List of quantized 64-entry ZigZag blocks for this component.
- `compId`: Component ID (1=Y, 2=Cb, 3=Cr).
- `acTableId`: AC Huffman table ID (0 or 1).
- `ss`: Spectral selection start (1..63).
- `se`: Spectral selection end (ss..63).
- `acEnc`: Encoded AC Huffman lookup table.
- `out`: Destination JPEG ByteBuf stream.

### `jpegEncodeProgressive`

```up
func jpegEncodeProgressive(img: Image, quality: int = 85) -> Bytes
```

Encode an Image into a multi-scan Progressive DCT JPEG (SOF2) with successive approximation DC scans and spectral AC bands.

**Parameters**

- `img`: Source RGBA8 Image.
- `quality`: Quality factor in [1, 100] (default 85).

**Returns**: Progressive SOF2 JPEG Bytes.

### `jpegDecodeProgressiveAcScan`

```up
func jpegDecodeProgressiveAcScan(data: Bytes, rState: List<int>, compCoeffs: List<int>, numBlocks: int, acCnt: List<int>, acSym: List<int>, ss: int, se: int, ah: int, al: int) -> nil
```

Internal helper decoding one AC first or refinement scan over a single component's coefficient array.

**Parameters**

- `data`: Raw JPEG Bytes.
- `rState`: Bitstream reader state [bytePos, bitBuf, bitCount].
- `compCoeffs`: Flat ZigZag coefficient buffer for this component (numBlocks * 64 ints).
- `numBlocks`: Number of 8x8 blocks in this component.
- `acCnt`: Huffman code counts.
- `acSym`: Huffman symbol table.
- `ss`: Spectral selection start.
- `se`: Spectral selection end.
- `ah`: Successive approximation high bit.
- `al`: Successive approximation low bit.

### `jpegSkipToNextMarker`

```up
func jpegSkipToNextMarker(data: Bytes, pos: int) -> int
```

Advance JPEG byte offset past an entropy-coded scan to the next non-RST marker (0xFFxx).

**Parameters**

- `data`: Raw JPEG Bytes.
- `pos`: Starting scan position.

**Returns**: Byte offset of next 0xFF marker (or data.len()).

### `jpegDecodeProgressive`

```up
func jpegDecodeProgressive(data: Bytes) -> Image
```

Decode a Progressive DCT JPEG (SOF2, multi-scan spectral selection & successive approximation) into an RGBA8 Image.

**Parameters**

- `data`: Raw Progressive JPEG Bytes.

**Returns**: Decoded RGBA8 Image with exifOrientation preserved.

### `jpegIsProgressive`

```up
func jpegIsProgressive(data: Bytes) -> bool
```

Detect whether a JPEG byte stream uses Progressive DCT (SOF2, 0xFFC2).

**Parameters**

- `data`: Raw JPEG Bytes.

**Returns**: True when SOF2 marker is found before SOS.

### `jpegDecode`

```up
func jpegDecode(data: Bytes) -> Image
```

Decode Baseline (SOF0/SOF1) or Progressive (SOF2) JPEG bytes into an RGBA8 Image with EXIF orientation preserved.

**Parameters**

- `data`: Raw JPEG Bytes.

**Returns**: Decoded RGBA8 Image with exifOrientation populated from APP1 when present.

```up
import { imgNew, jpegDecode, jpegEncode, rgb } from up.image
func main() {
    src = imgNew(16, 16, rgb(120, 200, 90))
    dec = jpegDecode(jpegEncode(src, 90))
    print(dec.width, dec.height)
}
```

### `jpegDecodeAutoOrient`

```up
func jpegDecodeAutoOrient(data: Bytes) -> Image
```

Decode JPEG bytes (Baseline or Progressive) and automatically apply EXIF Orientation (1..8) rotation/flip.

**Parameters**

- `data`: Raw JPEG Bytes.

**Returns**: Upright RGBA8 Image with exifOrientation reset to 1.

### `loadJpeg`

```up
func loadJpeg(path: str) -> Image
```

Read a JPEG file from disk and decode it into an RGBA8 Image.

**Parameters**

- `path`: Source JPEG file path.

**Returns**: Decoded RGBA8 Image with exifOrientation preserved.

```up
import { imgNew, loadJpeg, rgb, saveJpeg } from up.image
func main() {
    _ = saveJpeg("in.jpg", imgNew(16, 16, rgb(90, 160, 220)), 90)
    img = loadJpeg("in.jpg")
    print(img.width, img.height)
}
```

## GIF89a & Animated ImageFrames Codec

Source: `src/codec_gif.up`

Pure up single-frame and animated multi-frame GIF89a LZW encoder and decoder with 256 color quantization, transparency, frame delays, and filmstrip export.

### `GifFrame`

```up
class GifFrame
```

Single frame inside an animated GIF sequence with display delay in centiseconds (1/100 s).

**Fields**: `image: Image`, `delayCs: int`

### `GifFrame.init`

```up
GifFrame.init(image: Image, delayCs: int = 10)
```

Create a GifFrame wrapping an Image and a frame delay in centiseconds.

**Parameters**

- `image`: RGBA8 Image for this animation frame.
- `delayCs`: Delay before advancing to the next frame in centiseconds (default 10 = 100 ms).

### `ImageFrames`

```up
class ImageFrames
```

Multi-frame animated image container supporting GIF89a encoding, decoding, and filmstrip export.

**Fields**: `frames: List<GifFrame>`, `loopCount: int`

### `ImageFrames.init`

```up
ImageFrames.init(frames: List<GifFrame>, loopCount: int = 0)
```

Initialize an ImageFrames sequence with optional initial frames and GIF loop count (0 = infinite).

**Parameters**

- `frames`: Initial list of GifFrame entries.
- `loopCount`: Number of animation loops (0 = loop forever).

### `ImageFrames.addFrame`

```up
ImageFrames.addFrame(img: Image, delayCs: int = 10) -> ImageFrames
```

Append a frame to this animation sequence and return this for chaining.

**Parameters**

- `img`: RGBA8 Image for the new frame.
- `delayCs`: Frame delay in centiseconds (default 10).

**Returns**: This ImageFrames sequence.

### `ImageFrames.frameCount`

```up
ImageFrames.frameCount() -> int
```

Return the number of frames in this sequence.

**Returns**: Frame count.

### `ImageFrames.frameAt`

```up
ImageFrames.frameAt(idx: int) -> Image
```

Return the Image at the given frame index.

**Parameters**

- `idx`: Zero-based frame index.

**Returns**: Frame Image.

### `ImageFrames.encodeGif`

```up
ImageFrames.encodeGif() -> Bytes
```

Encode all frames in this sequence into an animated GIF89a Bytes buffer.

**Returns**: Encoded GIF89a Bytes.

### `ImageFrames.saveGif`

```up
ImageFrames.saveGif(path: str) -> int
```

Encode and save all frames as an animated GIF89a file at path.

**Parameters**

- `path`: Destination GIF file path.

**Returns**: Number of bytes written.

### `ImageFrames.toFilmstrip`

```up
ImageFrames.toFilmstrip(gap: int = 2, bg: Color = Color(0, 0, 0, 255)) -> Image
```

Stitch all frames horizontally into a single filmstrip Image.

**Parameters**

- `gap`: Pixel spacing between frames (default 2).
- `bg`: Background fill Color (default opaque black).

**Returns**: Combined filmstrip Image.

### `imageFrames`

```up
func imageFrames(loopCount: int = 0) -> ImageFrames
```

Construct an empty ImageFrames container with the requested GIF loop count (0 = infinite).

**Parameters**

- `loopCount`: Loop count (0 = loop forever, default 0).

**Returns**: Empty ImageFrames container.

```up
import { imageFrames, imgNew, rgb } from up.image
func main() {
    anim = imageFrames(0).addFrame(imgNew(8, 8, rgb(255, 0, 0)), 10)
    print(anim.frameCount())
}
```

### `gifBuildPalette`

```up
func gifBuildPalette() -> List<int>
```

Build a standard 256 color GIF palette (6x6x6 RGB cube + 39 grayscale ramp + index 255 transparent).

**Returns**: 768 entry RGB byte list (256 * 3).

### `gifQuantizePixel`

```up
func gifQuantizePixel(p: int) -> int
```

Quantize a single RGBA8 pixel to the nearest index in the standard 256 entry GIF palette.

**Parameters**

- `p`: Packed RGBA32 pixel integer.

**Returns**: Palette index in [0, 255] (255 when alpha < 128).

### `gifLzwEmit`

```up
func gifLzwEmit(out: ByteBuf, bitState: List<int>, code: int, codeSize: int) -> nil
```

Emit an LSB-first LZW code into GIF sub-blocks.

**Parameters**

- `out`: ByteBuf accumulator for raw LZW bytes.
- `bitState`: 2 entry state [bitBuf, bitCount].
- `code`: LZW code value.
- `codeSize`: Current bit width in [3, 12].

### `gifLzwCompress`

```up
func gifLzwCompress(indices: List<int>) -> Bytes
```

Compress a list of 8 bit palette indices using GIF variable-width LZW (minCodeSize = 8).

**Parameters**

- `indices`: Palette index list of length w * h.

**Returns**: Compressed LZW Bytes stream (ready to split into <=255 byte GIF sub-blocks).

### `gifLzwDecompress`

```up
func gifLzwDecompress(lzwBytes: Bytes, minCodeSize: int, expectedCount: int) -> List<int>
```

Decompress a GIF LZW sub-block payload into palette indices.

**Parameters**

- `lzwBytes`: Concatenated raw LZW Bytes.
- `minCodeSize`: Minimum LZW code size (typically 2..8).
- `expectedCount`: Maximum number of pixels to output.

**Returns**: Decoded palette index list.

### `gifEncodeAnimated`

```up
func gifEncodeAnimated(anim: ImageFrames) -> Bytes
```

Encode an ImageFrames sequence into a standards-compliant animated GIF89a byte buffer.

**Parameters**

- `anim`: ImageFrames sequence containing 1 or more frames.

**Returns**: Encoded GIF89a Bytes.

```up
import { gifEncodeAnimated, imageFrames, imgNew, rgb } from up.image
func main() {
    anim = imageFrames(0).addFrame(imgNew(8, 8, rgb(255, 0, 0)), 10).addFrame(imgNew(8, 8, rgb(0, 0, 255)), 10)
    raw = gifEncodeAnimated(anim)
    print(raw.len() > 800)
}
```

### `gifEncode`

```up
func gifEncode(img: Image) -> Bytes
```

Encode a single Image into GIF89a bytes.

**Parameters**

- `img`: Source RGBA8 Image.

**Returns**: Encoded GIF89a Bytes.

```up
import { gifEncode, imgNew, rgb } from up.image
func main() {
    raw = gifEncode(imgNew(16, 16, rgb(56, 189, 248)))
    print(raw.len() > 768)
}
```

### `gifDecodeAnimated`

```up
func gifDecodeAnimated(data: Bytes) -> ImageFrames
```

Decode all frames of a GIF87a or GIF89a byte buffer into an ImageFrames sequence.

**Parameters**

- `data`: Raw GIF Bytes.

**Returns**: Decoded ImageFrames container with per-frame RGBA8 Images and delays.

```up
import { gifDecodeAnimated, gifEncodeAnimated, imageFrames, imgNew, rgb } from up.image
func main() {
    anim = imageFrames(0).addFrame(imgNew(8, 8, rgb(255, 0, 0)), 12).addFrame(imgNew(8, 8, rgb(0, 255, 0)), 15)
    dec = gifDecodeAnimated(gifEncodeAnimated(anim))
    print(dec.frameCount(), dec.frames[1].delayCs)
}
```

### `gifDecode`

```up
func gifDecode(data: Bytes) -> Image
```

Decode the first frame of a GIF byte buffer into an RGBA8 Image.

**Parameters**

- `data`: Raw GIF Bytes.

**Returns**: Decoded first frame RGBA8 Image.

```up
import { gifDecode, gifEncode, imgNew, rgb } from up.image
func main() {
    dec = gifDecode(gifEncode(imgNew(12, 12, rgb(255, 102, 0))))
    print(dec.width, dec.height)
}
```

### `saveGif`

```up
func saveGif(path: str, img: Image) -> int
```

Encode a single Image as GIF89a and save it to disk.

**Parameters**

- `path`: Destination GIF file path.
- `img`: Source Image.

**Returns**: Number of bytes written.

### `loadGif`

```up
func loadGif(path: str) -> Image
```

Read and decode the first frame of a GIF file from disk.

**Parameters**

- `path`: Source GIF file path.

**Returns**: Decoded RGBA8 Image.

### `saveGifAnimated`

```up
func saveGifAnimated(path: str, frames: ImageFrames) -> int
```

Encode an animated ImageFrames sequence as GIF89a and save it to disk.

**Parameters**

- `path`: Destination GIF file path.
- `frames`: Animated ImageFrames sequence.

**Returns**: Number of bytes written.

### `loadGifAnimated`

```up
func loadGifAnimated(path: str) -> ImageFrames
```

Read and decode all frames of an animated GIF file from disk.

**Parameters**

- `path`: Source GIF file path.

**Returns**: Decoded ImageFrames sequence.

## WebP (VP8L/ALPH) & Windows ICO Codecs

Source: `src/codec_webp_ico.up`

Pure up RFC 9649 RIFF WebP VP8L lossless encoder/decoder with LZ77/color cache/ALPH support plus multi-resolution Windows ICO container codec.

### `webpReverseBits`

```up
func webpReverseBits(val: int, nbits: int) -> int
```

Reverse the lowest nbits of an integer for VP8L canonical LSB-first Huffman codes.

**Parameters**

- `val`: Unsigned code value.
- `nbits`: Bit width in [1, 15].

**Returns**: Bit-reversed integer of width nbits.

### `webpWriteBits`

```up
func webpWriteBits(out: ByteBuf, state: List<int>, val: int, nbits: int) -> nil
```

Append nbits LSB-first into a WebP VP8L ByteBuf accumulator.

**Parameters**

- `out`: Output ByteBuf.
- `state`: 2 entry bit writer state [bitBuf, bitCount].
- `val`: Unsigned bit payload.
- `nbits`: Number of bits to write.

### `webpReadBits`

```up
func webpReadBits(data: Bytes, rState: List<int>, nbits: int) -> int
```

Read nbits LSB-first from a WebP VP8L byte stream.

**Parameters**

- `data`: Raw WebP Bytes.
- `rState`: 3 entry reader state [bytePos, bitBuf, bitCount].
- `nbits`: Number of bits to read.

**Returns**: Unsigned value of width nbits.

### `webpWriteUniform8Code`

```up
func webpWriteUniform8Code(out: ByteBuf, state: List<int>, trailingZeros: int) -> nil
```

Emit a VP8L canonical uniform 8 bit prefix code covering symbols 0..255 (exact RFC 9649 format).

**Parameters**

- `out`: Output ByteBuf.
- `state`: Bit writer state [bitBuf, bitCount].
- `trailingZeros`: Number of trailing unused zero-length symbols after 255 (24 for Green alphabet 280, 0 for R/B/A 256).

### `webpWriteSingleZeroCode`

```up
func webpWriteSingleZeroCode(out: ByteBuf, state: List<int>) -> nil
```

Emit a VP8L 1 symbol simple prefix code for symbol 0 (used for unused Distance alphabet).

**Parameters**

- `out`: Output ByteBuf.
- `state`: Bit writer state [bitBuf, bitCount].

### `webpEncodeVp8lPayload`

```up
func webpEncodeVp8lPayload(img: Image, quality: int = 100) -> Bytes
```

Encode an RGBA8 Image into a raw VP8L lossless bitstream payload (without the outer RIFF/WEBP container).

**Parameters**

- `img`: Source RGBA8 Image.
- `quality`: Quality hint in [1, 100] (100 = bit-exact lossless).

**Returns**: Raw VP8L bitstream Bytes starting with 0x2F signature.

### `webpEncode`

```up
func webpEncode(img: Image, quality: int = 95) -> Bytes
```

Encode an RGBA8 Image into RFC 9649 RIFF WebP (VP8L) bytes.

**Parameters**

- `img`: Source RGBA8 Image.
- `quality`: Quality hint in [1, 100]; 100 encodes exact lossless pixels, lower values apply gentle channel quantization before VP8L coding (default 95).

**Returns**: Standards-compliant RIFF WEBP VP8L Bytes.

```up
import { imgNew, rgb, webpEncode } from up.image
func main() {
    raw = webpEncode(imgNew(16, 16, rgb(56, 189, 248)), 100)
    print(raw.len() > 20)
}
```

### `Vp8lCode`

```up
class Vp8lCode
```

Canonical VP8L prefix-code lookup table holding [tableSize, code0..N, len0..N, sym0..N].

**Fields**: `maxBits: int`, `syms: List<int>`, `lens: List<int>`

### `Vp8lCode.init`

```up
Vp8lCode.init(codeLengths: List<int>)
```

Build a canonical VP8L prefix-code table from per-symbol bit lengths.

**Parameters**

- `codeLengths`: Bit length (0..15) for each symbol in the alphabet.

### `Vp8lCode.decode`

```up
Vp8lCode.decode(data: Bytes, rState: List<int>) -> int
```

Decode one symbol from the LSB-first VP8L bitstream.

**Parameters**

- `data`: Raw WebP Bytes.
- `rState`: 3 entry reader state [bytePos, bitBuf, bitCount].

**Returns**: Decoded symbol integer.

### `webpReadPrefixCode`

```up
func webpReadPrefixCode(data: Bytes, rState: List<int>, alphabetSize: int) -> Vp8lCode
```

Read a single VP8L prefix code (simple 1/2 symbol or normal canonical) from the bitstream.

**Parameters**

- `data`: Raw WebP Bytes.
- `rState`: Bitstream reader state.
- `alphabetSize`: Alphabet size for this channel.

**Returns**: Constructed Vp8lCode decoder table.

### `webpDecodeLz77Prefix`

```up
func webpDecodeLz77Prefix(code: int, data: Bytes, rState: List<int>) -> int
```

Decode a VP8L LZ77 prefix code symbol (length or distance) into a positive integer.

**Parameters**

- `code`: Prefix code index (>= 0).
- `data`: Raw WebP Bytes.
- `rState`: Bitstream reader state.

**Returns**: Decoded length or distance >= 1.

### `webpDecodeVp8lPayload`

```up
func webpDecodeVp8lPayload(data: Bytes, vp8lPos: int, chunkLen: int) -> Image
```

Decode a raw VP8L lossless bitstream payload starting at byte offset vp8lPos into an RGBA8 Image. Supports literals, LZ77 backward references, color cache, and SubtractGreen transform.

**Parameters**

- `data`: Raw WebP Bytes containing the VP8L payload.
- `vp8lPos`: Start byte offset of the VP8L signature byte (0x2F).
- `chunkLen`: Byte length of the VP8L payload.

**Returns**: Decoded RGBA8 Image.

### `webpApplyAlphChunk`

```up
func webpApplyAlphChunk(img: Image, data: Bytes, alphPos: int, alphLen: int) -> Image
```

Apply an RFC 9649 WebP ALPH chunk (uncompressed or VP8L-compressed, filter modes 0..3) onto an Image's alpha channel.

**Parameters**

- `img`: Base decoded Image.
- `data`: Raw WebP Bytes.
- `alphPos`: Start offset of ALPH chunk payload.
- `alphLen`: Byte length of ALPH chunk payload.

**Returns**: Image with ALPH transparency plane applied.

### `webpDecode`

```up
func webpDecode(data: Bytes) -> Image
```

Decode an RFC 9649 RIFF WebP (VP8L, extended VP8X with ALPH/ICCP/EXIF/XMP, or first frame of animated ANMF) into an RGBA8 Image.

**Parameters**

- `data`: Raw WebP Bytes.

**Returns**: Decoded RGBA8 Image.

```up
import { imgNew, rgba, webpDecode, webpEncode } from up.image
func main() {
    src = imgNew(16, 16, rgba(56, 189, 248, 220))
    dec = webpDecode(webpEncode(src, 100))
    print(dec.width, dec.height, dec.getPixel(0, 0).a)
}
```

### `saveWebp`

```up
func saveWebp(path: str, img: Image, quality: int = 95) -> int
```

Encode an Image as WebP (VP8L) and write it to disk.

**Parameters**

- `path`: Destination WebP file path.
- `img`: Source Image.
- `quality`: Quality hint in [1, 100] (default 95).

**Returns**: Number of bytes written.

### `loadWebp`

```up
func loadWebp(path: str) -> Image
```

Read a WebP file from disk and decode it into an RGBA8 Image.

**Parameters**

- `path`: Source WebP file path.

**Returns**: Decoded RGBA8 Image.

### `icoEncodeMulti`

```up
func icoEncodeMulti(imgs: List<Image>) -> Bytes
```

Encode multiple Images into a single Windows ICO container using PNG-encoded icon frames.

**Parameters**

- `imgs`: List of 1 or more RGBA8 Images (typically 16x16, 32x32, 64x64, or 256x256).

**Returns**: Encoded Windows ICO Bytes.

```up
import { icoEncodeMulti, imgNew, rgb } from up.image
func main() {
    raw = icoEncodeMulti([imgNew(16, 16, rgb(56, 189, 248)), imgNew(32, 32, rgb(56, 189, 248))])
    print(raw.len() > 40)
}
```

### `icoEncode`

```up
func icoEncode(img: Image) -> Bytes
```

Encode a single Image into a Windows ICO byte buffer.

**Parameters**

- `img`: Source RGBA8 Image.

**Returns**: Encoded Windows ICO Bytes.

```up
import { icoEncode, imgNew, rgb } from up.image
func main() {
    raw = icoEncode(imgNew(32, 32, rgb(16, 185, 129)))
    print(raw.len() > 22)
}
```

### `icoDecodeAll`

```up
func icoDecodeAll(data: Bytes) -> List<Image>
```

Decode all icon frames stored inside a Windows ICO byte buffer.

**Parameters**

- `data`: Raw ICO Bytes.

**Returns**: List of decoded RGBA8 Images (PNG-wrapped and 32 bit DIB frames supported).

```up
import { icoDecodeAll, icoEncodeMulti, imgNew, rgb } from up.image
func main() {
    imgs = icoDecodeAll(icoEncodeMulti([imgNew(16, 16, rgb(255, 0, 0)), imgNew(32, 32, rgb(0, 0, 255))]))
    print(len(imgs), imgs[1].width)
}
```

### `icoDecode`

```up
func icoDecode(data: Bytes) -> Image
```

Decode the highest-resolution frame from a Windows ICO byte buffer.

**Parameters**

- `data`: Raw ICO Bytes.

**Returns**: Largest decoded RGBA8 Image in the ICO container.

### `saveIco`

```up
func saveIco(path: str, img: Image) -> int
```

Encode an Image as Windows ICO and write it to disk.

**Parameters**

- `path`: Destination ICO file path.
- `img`: Source Image.

**Returns**: Number of bytes written.

### `loadIco`

```up
func loadIco(path: str) -> Image
```

Read a Windows ICO file from disk and decode its largest icon frame.

**Parameters**

- `path`: Source ICO file path.

**Returns**: Decoded RGBA8 Image.

## Extended & Animated WebP (VP8X/ANIM/ANMF)

Source: `src/codec_webp_ext.up`

Extended VP8X WebP container with ALPH alpha planes, Animated WebP (ANIM/ANMF) multi-frame encoding and decoding, and ICCP/EXIF/XMP metadata.

### `webpAppendRiffChunk`

```up
func webpAppendRiffChunk(out: ByteBuf, fourCc: str, payload: Bytes) -> nil
```

Append a 4-byte FourCC + little-endian size + payload (+ 1-byte zero pad if odd) RIFF chunk to out.

**Parameters**

- `out`: Destination ByteBuf accumulator.
- `fourCc`: 4 character ASCII chunk FourCC (e.g. "VP8X", "ANIM", "ANMF", "ALPH", "ICCP", "EXIF", "XMP ").
- `payload`: Raw chunk payload Bytes.

### `webpWrapRiff`

```up
func webpWrapRiff(chunksBody: ByteBuf) -> Bytes
```

Wrap a ByteBuf of RIFF chunk body bytes in a complete "RIFF" + size + "WEBP" header.

**Parameters**

- `chunksBody`: Pre-encoded RIFF sub-chunks ByteBuf.

**Returns**: Complete RIFF WEBP Bytes.

### `webpBuildVp8xPayload`

```up
func webpBuildVp8xPayload(w: int, h: int, hasIcc: bool, hasAlpha: bool, hasExif: bool, hasXmp: bool, hasAnim: bool) -> Bytes
```

Build a 10-byte VP8X extended WebP header chunk payload.

**Parameters**

- `w`: Canvas width in pixels.
- `h`: Canvas height in pixels.
- `hasIcc`: True when ICCP chunk is present (bit 5).
- `hasAlpha`: True when alpha channel is present (bit 4).
- `hasExif`: True when EXIF chunk is present (bit 3).
- `hasXmp`: True when XMP chunk is present (bit 2).
- `hasAnim`: True when ANIM/ANMF chunks are present (bit 1).

**Returns**: 10-byte VP8X payload Bytes.

### `webpEncodeExtended`

```up
func webpEncodeExtended(img: Image, iccProfile: Bytes = bytes.alloc(0), exifData: Bytes = bytes.alloc(0), xmpXml: str = "") -> Bytes
```

Encode an RGBA8 Image as an Extended WebP (VP8X) with explicit ALPH chunk, VP8L image payload, and optional ICC/EXIF/XMP metadata.

**Parameters**

- `img`: Source RGBA8 Image.
- `iccProfile`: Optional raw ICC profile Bytes.
- `exifData`: Optional raw EXIF payload Bytes.
- `xmpXml`: Optional XMP XML string.

**Returns**: Extended VP8X WebP Bytes.

### `webpExtractChunk`

```up
func webpExtractChunk(data: Bytes, fourCc: str) -> Bytes
```

Find and copy the payload of a named 4-character RIFF chunk inside a WebP byte buffer.

**Parameters**

- `data`: Raw WebP Bytes.
- `fourCc`: Target 4-character ASCII FourCC (e.g. "ICCP", "EXIF", "XMP ").

**Returns**: Copied chunk payload Bytes (empty when absent).

### `webpExtractIccProfile`

```up
func webpExtractIccProfile(data: Bytes) -> Bytes
```

Extract an embedded ICC color profile (ICCP chunk) from a WebP byte stream.

**Parameters**

- `data`: Raw WebP Bytes.

**Returns**: Raw ICC profile Bytes (empty if absent).

### `webpExtractExif`

```up
func webpExtractExif(data: Bytes) -> Bytes
```

Extract an embedded EXIF metadata block (EXIF chunk) from a WebP byte stream.

**Parameters**

- `data`: Raw WebP Bytes.

**Returns**: Raw EXIF Bytes (empty if absent).

### `webpExtractXmp`

```up
func webpExtractXmp(data: Bytes) -> str
```

Extract an embedded XMP XML metadata packet (XMP  chunk) from a WebP byte stream.

**Parameters**

- `data`: Raw WebP Bytes.

**Returns**: XMP XML string (empty if absent).

### `webpEncodeAnimated`

```up
func webpEncodeAnimated(anim: Animation, loopCount: int = -1) -> Bytes
```

Encode a multi-frame Animation timeline into an RFC 9649 Animated WebP (VP8X + ANIM + ANMF chunks) with lossless VP8L frames.

**Parameters**

- `anim`: Source Animation containing 1 or more frames with millisecond durations.
- `loopCount`: Loop count override (< 0 uses anim.loopCount; 0 = infinite loop).

**Returns**: Animated RIFF WebP Bytes.

```up
import { Animation, AnimationFrame, imgNew, rgb, webpDecodeAnimated, webpEncodeAnimated } from up.image
func main() {
    a = Animation([AnimationFrame(imgNew(8, 8, rgb(255, 0, 0)), 80), AnimationFrame(imgNew(8, 8, rgb(0, 0, 255)), 120)], 0)
    raw = webpEncodeAnimated(a)
    dec = webpDecodeAnimated(raw)
    print(len(dec.frames), dec.frames[1].delayMs)
}
```

### `webpDecodeAnimated`

```up
func webpDecodeAnimated(data: Bytes) -> Animation
```

Decode an RFC 9649 Animated WebP (VP8X + ANIM + ANMF chunks) into a full Animation timeline with frame compositing and disposal handling.

**Parameters**

- `data`: Raw Animated WebP Bytes.

**Returns**: Decoded Animation preserving frame images, millisecond delays, and loop count.

### `saveWebpAnimated`

```up
func saveWebpAnimated(path: str, anim: Animation, loopCount: int = -1) -> int
```

Encode an Animation as Animated WebP and save to disk at path.

**Parameters**

- `path`: Destination .webp file path.
- `anim`: Source Animation.
- `loopCount`: Optional loop count override (< 0 uses anim.loopCount).

**Returns**: Number of bytes written.

### `loadWebpAnimated`

```up
func loadWebpAnimated(path: str) -> Animation
```

Read an Animated WebP file from disk into an Animation timeline.

**Parameters**

- `path`: Source .webp file path.

**Returns**: Decoded Animation.

## TIFF 6.0 Codec (Uncompressed, Deflate & PackBits)

Source: `src/codec_tiff.up`

Little-endian and big-endian Baseline & Extended TIFF 6.0 encoder/decoder supporting Uncompressed, Deflate, and PackBits compression across 8-bit and 16-bit Gray/RGB/RGBA.

### `TiffCompression`

```up
enum TiffCompression
```

TIFF 6.0 compression tag values supported by tiffEncode and tiffDecode.

### `tiffReadU16`

```up
func tiffReadU16(data: Bytes, off: int, bigEnd: bool) -> int
```

Read a 16-bit unsigned integer from data at byte offset off honoring endianness.

**Parameters**

- `data`: Raw TIFF Bytes.
- `off`: Byte offset.
- `bigEnd`: True for Motorola big-endian ("MM"), false for Intel little-endian ("II").

**Returns**: Unsigned 16-bit integer.

### `tiffReadU32`

```up
func tiffReadU32(data: Bytes, off: int, bigEnd: bool) -> int
```

Read a 32-bit unsigned integer from data at byte offset off honoring endianness.

**Parameters**

- `data`: Raw TIFF Bytes.
- `off`: Byte offset.
- `bigEnd`: True for big-endian ("MM"), false for little-endian ("II").

**Returns**: Unsigned 32-bit integer.

### `tiffWriteU16`

```up
func tiffWriteU16(out: Bytes, off: int, val: int, bigEnd: bool) -> nil
```

Write a 16-bit unsigned integer into out at byte offset off honoring endianness.

**Parameters**

- `out`: Destination Bytes buffer.
- `off`: Byte offset.
- `val`: Unsigned 16-bit value.
- `bigEnd`: True for big-endian, false for little-endian.

### `tiffWriteU32`

```up
func tiffWriteU32(out: Bytes, off: int, val: int, bigEnd: bool) -> nil
```

Write a 32-bit unsigned integer into out at byte offset off honoring endianness.

**Parameters**

- `out`: Destination Bytes buffer.
- `off`: Byte offset.
- `val`: Unsigned 32-bit value.
- `bigEnd`: True for big-endian, false for little-endian.

### `tiffPackBitsEncode`

```up
func tiffPackBitsEncode(src: Bytes) -> Bytes
```

Compress raw bytes using TIFF PackBits (RFC 1951 / Apple PackBits run-length encoding).

**Parameters**

- `src`: Raw uncompressed Bytes.

**Returns**: PackBits-compressed Bytes.

### `tiffPackBitsDecode`

```up
func tiffPackBitsDecode(src: Bytes, start: int, length: int, expectedLen: int) -> Bytes
```

Decompress PackBits-encoded strip bytes into a fixed-length output Bytes buffer.

**Parameters**

- `src`: Full TIFF Bytes buffer.
- `start`: Start byte offset of compressed strip.
- `length`: Byte length of compressed strip.
- `expectedLen`: Expected uncompressed byte count.

**Returns**: Uncompressed Bytes of length expectedLen.

### `tiffReadEntryValue`

```up
func tiffReadEntryValue(data: Bytes, entryPos: int, bigEnd: bool) -> int
```

Read a single scalar integer value from a 12-byte TIFF IFD entry (handles SHORT or LONG).

**Parameters**

- `data`: Raw TIFF Bytes.
- `entryPos`: Byte offset of the 12-byte IFD entry.
- `bigEnd`: Endianness flag.

**Returns**: Decoded integer value.

### `tiffReadEntryArray`

```up
func tiffReadEntryArray(data: Bytes, entryPos: int, bigEnd: bool) -> List<int>
```

Read a list of integer values (SHORT or LONG) from a 12-byte TIFF IFD entry.

**Parameters**

- `data`: Raw TIFF Bytes.
- `entryPos`: Byte offset of the 12-byte IFD entry.
- `bigEnd`: Endianness flag.

**Returns**: List of integer values.

### `tiffWriteIfdEntry`

```up
func tiffWriteIfdEntry(out: Bytes, pos: int, tag: int, ftype: int, count: int, valOrOff: int, bigEnd: bool) -> nil
```

Write a single 12-byte TIFF IFD entry into out at byte offset pos.

**Parameters**

- `out`: Destination Bytes buffer.
- `pos`: Byte offset of entry.
- `tag`: 16-bit TIFF tag ID.
- `ftype`: 16-bit field type (3=SHORT, 4=LONG).
- `count`: 32-bit value count.
- `valOrOff`: Inline value or file offset.
- `bigEnd`: Endianness flag.

### `tiffBuildContainer`

```up
func tiffBuildContainer(w: int, h: int, samplesPerPixel: int, bitsPerSample: int, compression: int, rawPixels: Bytes, bigEnd: bool) -> Bytes
```

Internal TIFF container builder writing 10-tag IFD + BitsPerSample array + compressed single strip.

**Parameters**

- `w`: Width in pixels.
- `h`: Height in pixels.
- `samplesPerPixel`: 1 (Gray) or 4 (RGBA).
- `bitsPerSample`: 8 or 16.
- `compression`: TiffCompression enum (None, Deflate, PackBits).
- `rawPixels`: Uncompressed interleaved pixel bytes.
- `bigEnd`: Write big-endian ("MM") when true, little-endian ("II") when false.

**Returns**: Complete TIFF Bytes.

### `tiffEncode`

```up
func tiffEncode(img: Image, compression: int = TiffCompression.Deflate, bigEndian: bool = false) -> Bytes
```

Encode an RGBA8 Image into a standards-compliant TIFF 6.0 file (Uncompressed, Deflate, or PackBits, LE or BE).

**Parameters**

- `img`: Source RGBA8 Image.
- `compression`: TiffCompression enum (default TiffCompression.Deflate).
- `bigEndian`: Emit big-endian Motorola ("MM") TIFF when true, Intel ("II") when false (default false).

**Returns**: Encoded TIFF Bytes.

```up
import { TiffCompression, imgNew, rgb, tiffDecode, tiffEncode } from up.image
func main() {
    raw = tiffEncode(imgNew(16, 16, rgb(56, 189, 248)), TiffCompression.Deflate)
    dec = tiffDecode(raw)
    print(dec.width, dec.height)
}
```

### `tiffEncode16`

```up
func tiffEncode16(img: Image16, compression: int = TiffCompression.Deflate, bigEndian: bool = false) -> Bytes
```

Encode a 16-bit Image16 (RGBA16 or Gray16) into a lossless 16-bit/channel TIFF 6.0 file.

**Parameters**

- `img`: Source Image16.
- `compression`: TiffCompression enum (default TiffCompression.Deflate).
- `bigEndian`: Emit big-endian Motorola ("MM") TIFF when true, Intel ("II") when false (default false).

**Returns**: Encoded 16-bit TIFF Bytes.

### `TiffHeader`

```up
class TiffHeader
```

Parsed TIFF IFD metadata bundle returned by tiffParseIfd.

**Fields**: `width: int`, `height: int`, `bitsPerSample: int`, `compression: int`, `photometric: int`, `samplesPerPixel: int`, `rowsPerStrip: int`, `bigEndian: bool`, `stripOffsets: List<int>`, `stripCounts: List<int>`

### `TiffHeader.init`

```up
TiffHeader.init(width: int, height: int, bitsPerSample: int, compression: int, photometric: int, samplesPerPixel: int, rowsPerStrip: int, bigEndian: bool, stripOffsets: List<int>, stripCounts: List<int>)
```

Construct a parsed TiffHeader descriptor.

**Parameters**

- `width`: Image width.
- `height`: Image height.
- `bitsPerSample`: Bits per sample (8 or 16).
- `compression`: TIFF compression code.
- `photometric`: Photometric interpretation.
- `samplesPerPixel`: Samples per pixel (1, 3, or 4).
- `rowsPerStrip`: Rows per strip.
- `bigEndian`: Endianness flag.
- `stripOffsets`: List of strip file offsets.
- `stripCounts`: List of strip byte counts.

### `tiffParseIfd`

```up
func tiffParseIfd(data: Bytes) -> TiffHeader
```

Parse and validate the first TIFF IFD from raw bytes.

**Parameters**

- `data`: Raw TIFF Bytes.

**Returns**: Validated TiffHeader.

### `tiffDecompressStrips`

```up
func tiffDecompressStrips(data: Bytes, hdr: TiffHeader) -> Bytes
```

Decompress all TIFF strips into one contiguous uncompressed pixel Bytes buffer.

**Parameters**

- `data`: Raw TIFF Bytes.
- `hdr`: Parsed TiffHeader.

**Returns**: Uncompressed pixel Bytes of length width * height * samplesPerPixel * (bitsPerSample / 8).

### `tiffDecode`

```up
func tiffDecode(data: Bytes) -> Image
```

Decode a TIFF 6.0 file (LE/BE, Uncompressed/Deflate/PackBits, 8-bit or 16-bit Gray/RGB/RGBA) into an RGBA8 Image.

**Parameters**

- `data`: Raw TIFF Bytes.

**Returns**: Decoded RGBA8 Image.

### `tiffDecode16`

```up
func tiffDecode16(data: Bytes) -> Image16
```

Decode a 16-bit (or 8-bit promoted) TIFF 6.0 file into an Image16 preserving full 16-bit sample precision.

**Parameters**

- `data`: Raw TIFF Bytes.

**Returns**: Decoded Image16 (Gray16 when SamplesPerPixel == 1, RGBA16 otherwise).

### `saveTiff`

```up
func saveTiff(path: str, img: Image, compression: int = TiffCompression.Deflate) -> int
```

Encode an Image as TIFF and write it to disk at path.

**Parameters**

- `path`: Destination .tif/.tiff file path.
- `img`: Source RGBA8 Image.
- `compression`: TiffCompression enum (default TiffCompression.Deflate).

**Returns**: Number of bytes written.

### `loadTiff`

```up
func loadTiff(path: str) -> Image
```

Read a TIFF file from disk and decode it into an RGBA8 Image.

**Parameters**

- `path`: Source .tif/.tiff file path.

**Returns**: Decoded RGBA8 Image.

### `saveTiff16`

```up
func saveTiff16(path: str, img: Image16, compression: int = TiffCompression.Deflate) -> int
```

Encode an Image16 as a 16-bit TIFF and write it to disk at path.

**Parameters**

- `path`: Destination .tif/.tiff file path.
- `img`: Source Image16.
- `compression`: TiffCompression enum (default TiffCompression.Deflate).

**Returns**: Number of bytes written.

### `loadTiff16`

```up
func loadTiff16(path: str) -> Image16
```

Read a 16-bit TIFF file from disk into an Image16.

**Parameters**

- `path`: Source .tif/.tiff file path.

**Returns**: Decoded Image16.

## Unified Auto-Detecting Image I/O

Source: `src/codec_io.up`

Magic-byte format detection, header probing, EXIF metadata extraction, openImage/decodeImage/saveImage, and fluent Bytes and Image receiver extensions for all 12 formats.

### `ImageFormat`

```up
enum ImageFormat
```

Image container format identifiers supported by up.image's unified open/decode/save API.

**Variants**: `Unknown`, `Png`, `Jpeg`, `Webp`, `Gif`, `Bmp`, `Tga`, `Qoi`, `Ppm`, `Pgm`, `Ico`, `Svg`, `Tiff`

### `ImageInfo`

```up
class ImageInfo
```

Lightweight container header summary probed without full pixel decompression.

**Fields**: `format: int`, `width: int`, `height: int`, `channels: int`, `hasAlpha: bool`, `hasIccProfile: bool`, `orientation: int`

### `ImageInfo.init`

```up
ImageInfo.init(format: int = ImageFormat.Unknown, width: int = 0, height: int = 0, channels: int = 4, hasAlpha: bool = true, hasIccProfile: bool = false, orientation: int = 1)
```

Construct an ImageInfo header probe result.

**Parameters**

- `format`: Detected ImageFormat enum value.
- `width`: Image width in pixels.
- `height`: Image height in pixels.
- `channels`: Channel count (1, 2, 3, or 4).
- `hasAlpha`: True if the container carries an alpha channel.
- `hasIccProfile`: True if an embedded ICC color profile was detected.
- `orientation`: EXIF orientation value in [1, 8].

### `ExifMetadata`

```up
class ExifMetadata
```

Parsed EXIF and container metadata attached to or extracted from an encoded image file.

**Fields**: `orientation: int`, `format: int`, `width: int`, `height: int`, `software: str`

### `ExifMetadata.init`

```up
ExifMetadata.init(orientation: int = 1, format: int = ImageFormat.Unknown, width: int = 0, height: int = 0, software: str = "up.image")
```

Initialize an ExifMetadata record.

**Parameters**

- `orientation`: EXIF Orientation tag value in [1, 8].
- `format`: ImageFormat variant.
- `width`: Image width in pixels (0 if unknown).
- `height`: Image height in pixels (0 if unknown).
- `software`: Software tag string.

### `formatName`

```up
func formatName(fmt: int) -> str
```

Return the lowercase canonical format name string for an ImageFormat enum value.

**Parameters**

- `fmt`: ImageFormat enum value.

**Returns**: Format name such as "png", "jpeg", "webp", "gif", "ico", or "unknown".

### `detectImageFormat`

```up
func detectImageFormat(data: Bytes) -> int
```

Detect the ImageFormat of an encoded byte buffer by inspecting magic header bytes.

**Parameters**

- `data`: Raw encoded image Bytes.

**Returns**: Detected ImageFormat enum value (or ImageFormat.Unknown).

```up
import { detectImageFormat, formatName, imgNew, rgb } from up.image
func main() {
    raw = imgNew(8, 8, rgb(56, 189, 248)).encodeWebp()
    print(formatName(detectImageFormat(raw)))
}
```

### `formatFromPath`

```up
func formatFromPath(path: str) -> int
```

Infer the target ImageFormat from a file path extension (case-insensitive).

**Parameters**

- `path`: File path or filename such as "photo.webp" or "icon.ico".

**Returns**: Matching ImageFormat enum value (or ImageFormat.Unknown).

### `parseExifFromBytes`

```up
func parseExifFromBytes(data: Bytes) -> ExifMetadata
```

Parse EXIF Orientation and container format metadata from raw encoded image bytes.

**Parameters**

- `data`: Raw encoded image Bytes.

**Returns**: ExifMetadata record with orientation and format populated.

```up
import { formatName, imgNew, parseExifFromBytes, rgb } from up.image
func main() {
    raw = imgNew(16, 12, rgb(255, 0, 0)).withExifOrientation(6).encodeJpeg(90)
    meta = parseExifFromBytes(raw)
    print(meta.orientation, formatName(meta.format))
}
```

### `probeImageInfo`

```up
func probeImageInfo(data: Bytes) -> ImageInfo
```

Probe image format, dimensions, channel layout, ICC presence, and EXIF orientation without decoding pixels. Supports PNG, JPEG, WebP (VP8L/VP8/VP8X), GIF, BMP, and QOI headers directly.

**Parameters**

- `data`: Raw encoded image Bytes.

**Returns**: Populated ImageInfo descriptor.

```up
import { formatName, imgNew, probeImageInfo, rgb } from up.image
func main() {
    raw = imgNew(40, 24, rgb(24, 24, 27)).encodePng()
    info = probeImageInfo(raw)
    print(formatName(info.format), info.width, info.height)
}
```

### `decodeImage`

```up
func decodeImage(data: Bytes) -> Image
```

Decode any supported image format from raw bytes using magic-byte auto-detection.

**Parameters**

- `data`: Encoded PNG, JPEG, WebP, GIF, BMP, TGA, QOI, PPM, PGM, ICO, or SVG Bytes.

**Returns**: Decoded RGBA8 Image with EXIF orientation preserved when present.

```up
import { decodeImage, imgNew, rgb } from up.image
func main() {
    raw = imgNew(12, 10, rgb(34, 197, 94)).encodePng()
    img = decodeImage(raw)
    print(img.width, img.height)
}
```

### `openImage`

```up
func openImage(path: str) -> Image
```

Read an image file from disk and decode it automatically via magic-byte detection.

**Parameters**

- `path`: Source file path (PNG, JPEG, WebP, GIF, BMP, TGA, QOI, PPM, PGM, ICO, or SVG).

**Returns**: Decoded RGBA8 Image.

```up
import { imgNew, openImage, rgb } from up.image
func main() {
    _ = imgNew(12, 12, rgb(56, 189, 248)).save("auto_test.webp")
    img = openImage("auto_test.webp")
    print(img.width, img.height)
}
```

### `encodeImage`

```up
func encodeImage(img: Image, fmt: int, quality: int = 85) -> Bytes
```

Encode an Image into the requested ImageFormat.

**Parameters**

- `img`: Source RGBA8 Image.
- `fmt`: Target ImageFormat enum value.
- `quality`: Quality factor in [1, 100] used by JPEG and WebP (default 85).

**Returns**: Encoded image Bytes.

### `saveImage`

```up
func saveImage(img: Image, path: str, quality: int = 85) -> int
```

Encode an Image based on the destination file extension and write it to disk.

**Parameters**

- `img`: Source RGBA8 Image.
- `path`: Destination path (.png, .jpg/.jpeg, .webp, .gif, .bmp, .tga, .qoi, .ppm, .pgm, .ico).
- `quality`: Quality factor in [1, 100] for JPEG/WebP (default 85).

**Returns**: Number of bytes written.

### `Bytes.detectImageFormat`

```up
func Bytes.detectImageFormat() -> int
```

Detect the ImageFormat of this encoded Bytes buffer via magic bytes.

**Returns**: ImageFormat enum value.

### `Bytes.decodeImage`

```up
func Bytes.decodeImage() -> Image
```

Decode this Bytes buffer into an RGBA8 Image using magic-byte auto-detection.

**Returns**: Decoded RGBA8 Image.

```up
import { decodeImage, imgNew, rgb } from up.image
func main() {
    img = imgNew(10, 10, rgb(244, 63, 94)).encodeQoi().decodeImage()
    print(img.width, img.height)
}
```

### `Bytes.decodeGifFrames`

```up
func Bytes.decodeGifFrames() -> ImageFrames
```

Decode this animated GIF Bytes buffer into an ImageFrames container.

**Returns**: Decoded ImageFrames sequence.

### `Bytes.extractExif`

```up
func Bytes.extractExif() -> ExifMetadata
```

Parse EXIF orientation and container metadata from this encoded Bytes buffer.

**Returns**: ExifMetadata record.

### `Bytes.probeImageInfo`

```up
func Bytes.probeImageInfo() -> ImageInfo
```

Probe format, dimensions, channel layout, and ICC/EXIF metadata from this Bytes buffer without decoding pixels.

**Returns**: ImageInfo descriptor.

### `Image.encodePng`

```up
func Image.encodePng() -> Bytes
```

Encode this Image as lossless PNG bytes.

**Returns**: PNG Bytes.

### `Image.encodeJpeg`

```up
func Image.encodeJpeg(quality: int = 85) -> Bytes
```

Encode this Image as Baseline DCT JPEG bytes (preserving exifOrientation in APP1).

**Parameters**

- `quality`: Quality factor in [1, 100] (default 85).

**Returns**: JPEG Bytes.

### `Image.encodeWebp`

```up
func Image.encodeWebp(quality: int = 95) -> Bytes
```

Encode this Image as RFC 9649 WebP (VP8L) bytes.

**Parameters**

- `quality`: Quality hint in [1, 100] (default 95).

**Returns**: WebP Bytes.

### `Image.encodeGif`

```up
func Image.encodeGif() -> Bytes
```

Encode this Image as GIF89a bytes.

**Returns**: GIF Bytes.

### `Image.encodeBmp`

```up
func Image.encodeBmp() -> Bytes
```

Encode this Image as uncompressed 24 bit BMP bytes.

**Returns**: BMP Bytes.

### `Image.encodeTga`

```up
func Image.encodeTga() -> Bytes
```

Encode this Image as uncompressed 32 bit TGA bytes.

**Returns**: TGA Bytes.

### `Image.encodeQoi`

```up
func Image.encodeQoi() -> Bytes
```

Encode this Image as lossless QOI bytes.

**Returns**: QOI Bytes.

### `Image.encodePpm`

```up
func Image.encodePpm() -> Bytes
```

Encode this Image as Netpbm P6 PPM bytes.

**Returns**: PPM Bytes.

### `Image.encodePgm`

```up
func Image.encodePgm() -> Bytes
```

Encode this Image as Netpbm P5 PGM grayscale bytes.

**Returns**: PGM Bytes.

### `Image.encodeIco`

```up
func Image.encodeIco() -> Bytes
```

Encode this Image as Windows ICO bytes.

**Returns**: ICO Bytes.

### `Image.encodeTiff`

```up
func Image.encodeTiff(compression: int = TiffCompression.Deflate) -> Bytes
```

Encode this Image as lossless Deflate-compressed TIFF 6.0 bytes.

**Parameters**

- `compression`: TiffCompression enum (default TiffCompression.Deflate).

**Returns**: TIFF Bytes.

### `Image.save`

```up
func Image.save(path: str, quality: int = 85) -> int
```

Save this Image to disk, auto-selecting the codec from the file extension (.png, .jpg, .webp, .gif, .bmp, .tga, .qoi, .ppm, .pgm, .ico).

**Parameters**

- `path`: Destination file path.
- `quality`: Quality factor in [1, 100] for JPEG/WebP (default 85).

**Returns**: Number of bytes written.

```up
import { imgNew, rgb } from up.image
func main() {
    n = imgNew(16, 16, rgb(56, 189, 248)).adjustContrast(1.1).save("fluent_out.png")
    print(n > 50)
}
```

### `Image.withExifOrientation`

```up
func Image.withExifOrientation(orientation: int) -> Image
```

Clone this Image with an updated EXIF Orientation tag (1..8) for fluent EXIF metadata preservation.

**Parameters**

- `orientation`: EXIF Orientation tag in [1, 8].

**Returns**: Cloned Image carrying the requested exifOrientation.

### `Image.toExifMetadata`

```up
func Image.toExifMetadata() -> ExifMetadata
```

Export an ExifMetadata summary for this Image.

**Returns**: ExifMetadata record containing current orientation and dimensions.
