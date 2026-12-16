# up.image API Reference

Complete API reference for `up.image` across 10 modules (396 public symbols).

## Modules

- [Module Entry (`src/mod.up`)](#mod): 1 symbols
- [Color & Blending (`src/color.up`)](#color): 51 symbols
- [Image Buffer (`src/image.up`)](#image): 42 symbols
- [Geometry, Warps, UV, Camera3D & Color Curves (`src/geometry.up`)](#geometry): 66 symbols
- [2D Vector Canvas (`src/canvas.up`)](#canvas): 66 symbols
- [Typography & Glyph Processing (`src/text.up`)](#text): 25 symbols
- [Image Filters (`src/filter.up`)](#filter): 71 symbols
- [Parallel Engine & Asyncio Pipelines (`src/parallel.up`)](#parallel): 39 symbols
- [PNG Codec (`src/codec_png.up`)](#codec-png): 6 symbols
- [BMP, PPM, PGM, TGA, QOI & SVG Codecs (`src/codec_formats.up`)](#codec-formats): 29 symbols

## Module Entry

Source: `src/mod.up`

Top-level package entry point and version metadata.

### `upImageVersion`

```up
func upImageVersion() -> str
```

Return the semantic version string of the up.image package.

**Returns**: Package version string such as "0.1.0".

```up
import up.image
func main() {
    print(upImageVersion())
}
```

## Color & Blending

Source: `src/color.up`

RGBA8, HSL, HSV, CIE Lab, YCbCr, CMYK, and Linear RGB conversions, premultiplied alpha, and 23 Photoshop & Porter-Duff blend modes.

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
import up.image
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
import up.image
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
import up.image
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
import up.image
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
import up.image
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
import up.image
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
import up.image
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
import up.image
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
import up.image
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
import up.image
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

Return true if a BlendMode value is one of the Porter-Duff alpha compositing operators.

**Parameters**

- `mode`: BlendMode enum value.

**Returns**: True when mode is Clear, Xor, SourceIn/Out/Atop, or DestOver/In/Out/Atop.

### `porterDuffBlend`

```up
func porterDuffBlend(dst: Color, src: Color, mode: int) -> Color
```

Composite two colors using an exact Porter-Duff alpha compositing operator.

**Parameters**

- `dst`: Destination (backdrop) Color.
- `src`: Source (foreground) Color.
- `mode`: Porter-Duff BlendMode (SourceOver, SourceIn, SourceOut, SourceAtop, DestOver, DestIn, DestOut, DestAtop, Xor, Clear).

**Returns**: Composited RGBA8 Color.

```up
import up.image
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
import up.image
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
import up.image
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
import up.image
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
import up.image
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
import up.image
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
import up.image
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
import up.image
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
import up.image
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
import up.image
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
import up.image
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
import up.image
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
import up.image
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
import up.image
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
import up.image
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
import up.image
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
import up.image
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
import up.image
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
import up.image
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
import up.image
func main() {
    c = "#38bdf8".toColor()
    print(c.r, c.g, c.b)
}
```

## Image Buffer

Source: `src/image.up`

Contiguous SWAR packed RGBA32 raster buffers, basic geometric transforms, Bilinear/Bicubic/Lanczos3 resampling, histograms, and compositing.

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
import up.image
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
import mod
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
import mod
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
import mod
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

### `Image.toGrayscale`

```up
Image.toGrayscale() -> Image
```

Convert the image to grayscale using Rec. 709 luminance while preserving the alpha channel.

**Returns**: Grayscale Image.

### `Image.invert`

```up
Image.invert() -> Image
```

Invert RGB channels (255 - channel) while preserving alpha.

**Returns**: Color-inverted Image.

### `Image.adjustBrightness`

```up
Image.adjustBrightness(delta: int) -> Image
```

Shift RGB channel brightness by a signed integer offset, clamping to [0, 255].

**Parameters**

- `delta`: Signed brightness offset in [-255, 255].

**Returns**: Brightness-adjusted Image.

### `Image.adjustContrast`

```up
Image.adjustContrast(factor: float) -> Image
```

Scale RGB contrast around midpoint 128 by a multiplicative factor using a 256 entry LUT.

**Parameters**

- `factor`: Contrast multiplier (1.0 leaves contrast unchanged, > 1.0 increases contrast).

**Returns**: Contrast-adjusted Image.

### `Image.adjustGamma`

```up
Image.adjustGamma(gamma: float) -> Image
```

Apply gamma correction using a precomputed 256 entry lookup table.

**Parameters**

- `gamma`: Positive gamma exponent (values > 1.0 brighten midtones, < 1.0 darken midtones).

**Returns**: Gamma-corrected Image.

### `Image.adjustSaturation`

```up
Image.adjustSaturation(factor: float) -> Image
```

Scale HSL color saturation across all pixels while preserving hue, lightness, and alpha.

**Parameters**

- `factor`: Saturation multiplier (0.0 desaturates to gray, 1.0 leaves unchanged, > 1.0 boosts chroma).

**Returns**: Saturation-adjusted Image.

```up
import mod
func main() {
    img = genPlasma(64, 48, 3.0)
    vivid = img.adjustSaturation(1.35)
    print(vivid.width, vivid.height)
}
```

### `Image.hueShift`

```up
Image.hueShift(degrees: float) -> Image
```

Rotate the HSL hue of every pixel by degrees while preserving saturation, lightness, and alpha.

**Parameters**

- `degrees`: Hue rotation in degrees (positive or negative).

**Returns**: Hue-shifted Image.

```up
import mod
func main() {
    img = genPlasma(64, 48, 3.0)
    shifted = img.hueShift(90.0)
    print(shifted.width, shifted.height)
}
```

### `Image.threshold`

```up
Image.threshold(level: int) -> Image
```

Binarize the image to black (0) or white (255) by comparing luminance against a threshold level.

**Parameters**

- `level`: Luminance cutoff in [0, 255].

**Returns**: Binary thresholded Image preserving original alpha.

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
import mod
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

### `Image.composite`

```up
Image.composite(overlay: Image, ox: int, oy: int, mode: int) -> nil
```

Composite an overlay Image onto this image at offset (ox, oy) using the specified BlendMode.

**Parameters**

- `overlay`: Source Image to draw on top.
- `ox`: Horizontal destination offset in pixels.
- `oy`: Vertical destination offset in pixels.
- `mode`: BlendMode enum value.

### `Image.compositeWithOpacity`

```up
Image.compositeWithOpacity(overlay: Image, ox: int, oy: int, mode: int, opacity: float) -> nil
```

Composite an overlay Image onto this image at offset (ox, oy) with a global opacity multiplier in [0.0, 1.0].

**Parameters**

- `overlay`: Source Image to draw on top.
- `ox`: Horizontal destination offset in pixels.
- `oy`: Vertical destination offset in pixels.
- `mode`: BlendMode enum value.
- `opacity`: Global opacity multiplier clamped to [0.0, 1.0].

```up
import mod
func main() {
    base = imgNew(64, 64, rgb(24, 24, 27))
    badge = imgNew(32, 32, rgb(255, 255, 255))
    base.compositeWithOpacity(badge, 16, 16, BlendMode.Screen, 0.75)
    print(base.getPixel(20, 20).toHex())
}
```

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
import up.image
func main() {
    img = imgNew(64, 64, rgb(0, 0, 0))
    print(img.width, img.height)
}
```

## Geometry, Warps, UV, Camera3D & Color Curves

Source: `src/geometry.up`

Sharp-style fit/cover/contain/thumbnail sizing, EXIF auto-orient, affine/perspective/quad/mesh warps, UV texture mapping, 3D pinhole camera projection, opacity, color replacement, monotone spline tone curves, levels, and FloatTensor interop.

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

**Variants**: `Nearest`, `Bilinear`, `Bicubic`, `Lanczos`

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

### `Camera3D`

```up
class Camera3D
```

Pinhole 3D perspective camera parameters for projecting 2D image planes and 3D points.

**Fields**: `fovDeg: float`, `yawDeg: float`, `pitchDeg: float`, `rollDeg: float`, `distance: float`, `tx: float`, `ty: float`, `tz: float`

```up
import up.image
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
import up.image
func main() {
    cam = camera3d(50.0, 15.0, 10.0, 0.0, 2.0)
    print(cam.distance)
}
```

### `FloatTensor`

```up
class FloatTensor
```

Lightweight H x W x C float64 tensor compatible with up.num NdArray memory layout.

**Fields**: `shape: List<int>`, `data: List<float>`, `size: int`

```up
import up.image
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
import up.image
func main() {
    img = imgNew(32, 32, rgb(40, 120, 220)).resize(16, 16, filter = ResampleFilter.Bilinear)
    print(img.width, img.height)
}
```

### `Image.resizeLinear`

```up
func Image.resizeLinear(nw: int, nh: int) -> Image
```

Resize this Image using bilinear resampling in gamma-correct premultiplied linear-light RGB space.

**Parameters**

- `nw`: Target width in pixels.
- `nh`: Target height in pixels.

**Returns**: Gamma-correct resized Image.

```up
import up.image
func main() {
    img = imgNew(16, 16, rgb(255, 128, 0)).resizeLinear(8, 8)
    print(img.width, img.height)
}
```

### `Image.fit`

```up
func Image.fit(w: int, h: int, mode: int = FitMode.Cover, bg: Color = Color(0, 0, 0, 0)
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
import up.image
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
import up.image
func main() {
    thumb = imgNew(64, 32, rgb(100, 180, 255)).thumbnail(32, 32)
    print(thumb.width, thumb.height)
}
```

### `Image.exifAutoOrient`

```up
func Image.exifAutoOrient() -> Image
```

Apply the stored EXIF Orientation tag (1..8) to normalize pixel orientation and reset exifOrientation to 1.

**Returns**: Upright oriented Image with exifOrientation = 1.

```up
import up.image
func main() {
    img = imgNew(12, 8, rgb(255, 0, 0))
    img.exifOrientation = 6
    upright = img.exifAutoOrient()
    print(upright.width, upright.height)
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
func Image.affineTransform(m: List<float>, outW: int = 0, outH: int = 0, bg: Color = Color(0, 0, 0, 0)
```

Apply a 2x3 forward affine transformation matrix [a, b, tx, c, d, ty] using bilinear inverse mapping.

**Parameters**

- `m`: 6-element affine matrix [a, b, tx, c, d, ty] mapping source (x, y) to dst (a*x+b*y+tx, c*x+d*y+ty).
- `outW`: Output width in pixels (0 keeps source width).
- `outH`: Output height in pixels (0 keeps source height).
- `bg`: Fill Color for BorderMode.Constant pixels outside source bounds.
- `border`: BorderMode enum value (default BorderMode.Constant).

**Returns**: Affine-transformed Image.

```up
import up.image
func main() {
    img = imgNew(16, 16, rgb(40, 200, 120))
    moved = img.affineTransform([1.0, 0.0, 2.0, 0.0, 1.0, 1.0])
    print(moved.width, moved.height)
}
```

### `Image.perspectiveWarp`

```up
func Image.perspectiveWarp(hMat: List<float>, outW: int = 0, outH: int = 0, bg: Color = Color(0, 0, 0, 0)
```

Apply a 3x3 projective homography warp [h0..h8] mapping source coordinates to destination coordinates via bilinear inverse projection.

**Parameters**

- `hMat`: 9-element row-major 3x3 homography matrix.
- `outW`: Output width in pixels (0 keeps source width).
- `outH`: Output height in pixels (0 keeps source height).
- `bg`: Fill Color for out-of-bounds pixels.

**Returns**: Perspective-warped Image.

```up
import up.image
func main() {
    img = imgNew(16, 16, rgb(255, 160, 40))
    warped = img.perspectiveWarp([1.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.002, 0.0, 1.0])
    print(warped.width, warped.height)
}
```

### `Image.shear`

```up
func Image.shear(sx: float = 0.0, sy: float = 0.0, bg: Color = Color(0, 0, 0, 0)
```

Shear this Image horizontally by sx and vertically by sy around the image center.

**Parameters**

- `sx`: Horizontal shear factor (default 0.0).
- `sy`: Vertical shear factor (default 0.0).
- `bg`: Fill Color for exposed regions.

**Returns**: Sheared Image.

```up
import up.image
func main() {
    sheared = imgNew(16, 16, rgb(80, 120, 240)).shear(sx = 0.25)
    print(sheared.width, sheared.height)
}
```

### `Image.extractChannel`

```up
func Image.extractChannel(ch: int) -> Image
```

Extract a single RGBA channel (0=R, 1=G, 2=B, 3=A) as an opaque grayscale Image.

**Parameters**

- `ch`: Channel index in 0..3.

**Returns**: Grayscale Image containing the selected channel in R, G, B with alpha = 255.

```up
import up.image
func main() {
    red = imgNew(8, 8, rgba(200, 100, 50, 255)).extractChannel(0)
    print(red.getPixel(0, 0).r)
}
```

### `Image.splitChannels`

```up
func Image.splitChannels() -> List<Image>
```

Split this Image into four single-channel grayscale Images [R, G, B, A].

**Returns**: 4-element List<Image> for Red, Green, Blue, and Alpha planes.

```up
import up.image
func main() {
    planes = imgNew(4, 4, rgba(10, 20, 30, 40)).splitChannels()
    print(planes[0].getPixel(0, 0).r, planes[3].getPixel(0, 0).r)
}
```

### `mergeChannels`

```up
func mergeChannels(r: Image, g: Image, b: Image, a: Image) -> Image
```

Merge four same-sized channel Images (reading the red byte of each) into a single RGBA8 Image.

**Parameters**

- `r`: Red channel Image.
- `g`: Green channel Image.
- `b`: Blue channel Image.
- `a`: Alpha channel Image.

**Returns**: Combined RGBA8 Image.

```up
import up.image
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
import up.image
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
import up.image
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
import up.image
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
import up.image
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
import up.image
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

**Returns**: 4-element list [x, y, w, h] of the trimmed bounding box.

```up
import up.image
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
import up.image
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
import up.image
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

Convert every pixel of this sRGB Image into linear-light RGB stored in 8-bit channels.

**Returns**: Linear-light Image.

```up
import up.image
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
import up.image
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
import up.image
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
import up.image
func main() {
    bright = imgNew(8, 8, rgb(100, 100, 100)).adjustExposure(0.5)
    print(bright.getPixel(0, 0).r > 100)
}
```

### `Image.applyLut1d`

```up
func Image.applyLut1d(lutR: List<int>, lutG: List<int>, lutB: List<int>) -> Image
```

Apply separate 256-entry 1D lookup tables to the R, G, and B channels while preserving alpha.

**Parameters**

- `lutR`: 256-entry red LUT.
- `lutG`: 256-entry green LUT.
- `lutB`: 256-entry blue LUT.

**Returns**: Tone-mapped Image.

```up
import up.image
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

- `m`: 20-element color matrix [r0..r4, g0..g4, b0..b4, a0..a4].

**Returns**: Color-transformed Image.

```up
import up.image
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
import up.image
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
import up.image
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
import up.image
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
import up.image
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
import up.image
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
import up.image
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
import up.image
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
import up.image
func main() {
    t = imgNew(4, 4, rgb(50, 100, 150)).toNdArray()
    rebuilt = t.toImage()
    print(rebuilt.getPixel(0, 0).b)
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
import up.image
func main() {
    s = imgNew(20, 10, rgb(90, 180, 240)).scale(1.5, 2.0)
    print(s.width, s.height)
}
```

### `Image.rotateExpand`

```up
func Image.rotateExpand(deg: float, bg: Color = Color(0, 0, 0, 0)
```

Rotate this Image around its center by an arbitrary angle in degrees, expanding canvas dimensions so no corners are clipped.

**Parameters**

- `deg`: Clockwise rotation angle in degrees.
- `bg`: Background fill Color for exposed corner triangles (default transparent black).

**Returns**: Expanded rotated Image.

```up
import up.image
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

- `srcPts`: 8-element list [x0, y0, x1, y1, x2, y2, x3, y3] of source quad corners.
- `dstPts`: 8-element list [u0, v0, u1, v1, u2, v2, u3, v3] of destination quad corners.

**Returns**: 9-element row-major 3x3 homography matrix [h0..h7, 1.0].

```up
import up.image
func main() {
    h = solveHomography([0.0, 0.0, 10.0, 0.0, 10.0, 10.0, 0.0, 10.0], [1.0, 0.0, 9.0, 1.0, 10.0, 10.0, 0.0, 9.0])
    print(len(h))
}
```

### `Image.quadWarp`

```up
func Image.quadWarp(srcQuad: List<float>, dstQuad: List<float>, outW: int = 0, outH: int = 0, bg: Color = Color(0, 0, 0, 0)
```

Warp a quadrilateral region srcQuad of this Image onto dstQuad using an exact projective homography.

**Parameters**

- `srcQuad`: 8-element source corner list [x0, y0, x1, y1, x2, y2, x3, y3].
- `dstQuad`: 8-element destination corner list [u0, v0, u1, v1, u2, v2, u3, v3].
- `outW`: Output width in pixels (0 keeps source width).
- `outH`: Output height in pixels (0 keeps source height).
- `bg`: Fill Color for pixels outside the warped quad.

**Returns**: Projectively warped Image.

```up
import up.image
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
func Image.freeTransform(dstQuad: List<float>, outW: int = 0, outH: int = 0, bg: Color = Color(0, 0, 0, 0)
```

Free-form 4-corner perspective transform mapping the entire Image onto arbitrary destination corners [tlX, tlY, trX, trY, brX, brY, blX, blY].

**Parameters**

- `dstQuad`: 8-element destination corner coordinates (top-left, top-right, bottom-right, bottom-left).
- `outW`: Output width in pixels (0 keeps source width).
- `outH`: Output height in pixels (0 keeps source height).
- `bg`: Fill Color for background pixels outside the quad.

**Returns**: Free-transformed Image.

```up
import up.image
func main() {
    img = imgNew(24, 24, rgb(255, 90, 90))
    ft = img.freeTransform([3.0, 2.0, 20.0, 0.0, 23.0, 22.0, 1.0, 20.0])
    print(ft.width, ft.height)
}
```

### `Image.meshWarp`

```up
func Image.meshWarp(cols: int, rows: int, dxGrid: List<float>, dyGrid: List<float>, bg: Color = Color(0, 0, 0, 0)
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
import up.image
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
func Image.barrelDistort(k1: float, k2: float = 0.0, bg: Color = Color(0, 0, 0, 0)
```

Apply Brown-Conrady radial barrel (k1 > 0) or pincushion (k1 < 0) lens distortion around the image center.

**Parameters**

- `k1`: Primary radial distortion coefficient (e.g. 0.25 barrel, -0.25 pincushion).
- `k2`: Secondary quartic radial distortion coefficient (default 0.0).
- `bg`: Fill Color for exposed edges.

**Returns**: Lens-distorted Image.

```up
import up.image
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
import up.image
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
import up.image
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

**Returns**: 9-element row-major 3x3 homography matrix suitable for Image.perspectiveWarp.

```up
import up.image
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

**Returns**: 3-element list [screenX, screenY, depthZ].

```up
import up.image
func main() {
    pt = projectPoint3D(0.5, -0.5, 0.0, camera3d(45.0, 20.0, 0.0, 0.0, 2.0), 100, 100)
    print(len(pt), pt[2] > 0.0)
}
```

### `Image.projectCamera`

```up
func Image.projectCamera(cam: Camera3D, outW: int = 0, outH: int = 0, bg: Color = Color(0, 0, 0, 0)
```

Project this 2D Image in 3D space through a pinhole Camera3D (yaw/pitch/roll/FOV/distance perspective projection).

**Parameters**

- `cam`: Camera3D configuration.
- `outW`: Output width in pixels (0 keeps source width).
- `outH`: Output height in pixels (0 keeps source height).
- `bg`: Fill Color for empty background regions.

**Returns**: 3D camera-projected Image.

```up
import up.image
func main() {
    card = genCheckerboard(32, 32, 8, rgb(255, 255, 255), rgb(40, 120, 220))
    proj = card.projectCamera(camera3d(45.0, 25.0, -15.0, 5.0, 2.2))
    print(proj.width, proj.height)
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
import up.image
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
import up.image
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
import up.image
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
import up.image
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
import up.image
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
import up.image
func main() {
    out = imgNew(8, 8, rgb(220, 80, 60)).adjustHsl(120.0, 0.1, 0.05)
    print(out.getPixel(0, 0).g > out.getPixel(0, 0).r)
}
```

### `buildCurveLut`

```up
func buildCurveLut(points: List<float>) -> List<int>
```

Build a smooth 256-entry tone curve lookup table from control points [x0, y0, x1, y1, ...] in [0, 255] using Fritsch-Carlson monotone cubic Hermite interpolation.

**Parameters**

- `points`: Flat list of (x, y) curve control points sorted by ascending x (minimum 2 points / 4 floats).

**Returns**: 256-entry integer LUT clamped to [0, 255].

```up
import up.image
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
import up.image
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
import up.image
func main() {
    out = imgNew(8, 8, rgb(128, 128, 128)).adjustLevels(20, 235, 1.2)
    print(out.getPixel(0, 0).r > 128)
}
```

## 2D Vector Canvas

Source: `src/canvas.up`

Anti-aliased SDF primitives, triangles/stars/arcs/splines, quadratic and cubic Bezier curves, Path2D with transform stacks, clipping, gradients, and SVG rasterization.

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
import up.image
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
import up.image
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

Draw an anti-aliased cubic Bezier curve from (x0, y0) to (x1, y1) using two control points.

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

### `Canvas.strokeEllipse`

```up
Canvas.strokeEllipse(cx: float, cy: float, rx: float, ry: float, c: Color, thickness: float) -> nil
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
Canvas.fillTriangle(x0: float, y0: float, x1: float, y1: float, x2: float, y2: float, c: Color) -> nil
```

Fill an anti-aliased triangle defined by three 2D vertices.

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
Canvas.strokeTriangle(x0: float, y0: float, x1: float, y1: float, x2: float, y2: float, c: Color, thickness: float) -> nil
```

Stroke the outline of an anti-aliased triangle defined by three 2D vertices.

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
Canvas.fillRegularPolygon(cx: float, cy: float, r: float, sides: int, rotRad: float, c: Color) -> nil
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
Canvas.fillStar(cx: float, cy: float, outerR: float, innerR: float, points: int, rotRad: float, c: Color) -> nil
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
Canvas.drawArc(cx: float, cy: float, r: float, startRad: float, endRad: float, c: Color, thickness: float, steps: int = 32) -> nil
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
Canvas.drawPolyline(xs: List<float>, ys: List<float>, c: Color, thickness: float) -> nil
```

Draw an open anti-aliased polyline connecting sequential points (xs[i], ys[i]).

**Parameters**

- `xs`: List of x coordinates (length >= 2).
- `ys`: List of y coordinates matching len(xs).
- `c`: Stroke Color.
- `thickness`: Stroke width in pixels.

### `Canvas.drawSpline`

```up
Canvas.drawSpline(xs: List<float>, ys: List<float>, c: Color, thickness: float, stepsPerSeg: int = 16) -> nil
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
Canvas.strokePolygon(xs: List<float>, ys: List<float>, c: Color, thickness: float) -> nil
```

Stroke the closed outline of an arbitrary polygon defined by vertex coordinate lists xs and ys.

**Parameters**

- `xs`: List of vertex x coordinates (length >= 3).
- `ys`: List of vertex y coordinates matching len(xs).
- `c`: Stroke Color.
- `thickness`: Stroke width in pixels.

### `Canvas.fillLinearGradient`

```up
Canvas.fillLinearGradient(x: int, y: int, w: int, h: int, c0: Color, c1: Color, horizontal: bool) -> nil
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
Canvas.fillRadialGradient(cx: float, cy: float, r: float, cInner: Color, cOuter: Color) -> nil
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
Canvas.measureTextWidth(text: str, scale: int) -> int
```

Measure the pixel width of a string rendered with the built-in 5x7 bitmap font at integer scale.

**Parameters**

- `text`: Input ASCII string.
- `scale`: Integer pixel scale factor (minimum 1).

**Returns**: Rendered width in pixels.

### `Canvas.drawText`

```up
Canvas.drawText(text: str, x: int, y: int, scale: int, c: Color) -> nil
```

Render ASCII text at top-left coordinate (x, y) using the built-in 5x7 bitmap font.

**Parameters**

- `text`: Input ASCII string.
- `x`: Left coordinate in pixels.
- `y`: Top coordinate in pixels.
- `scale`: Integer pixel scale factor (minimum 1).
- `c`: Text Color.

```up
import mod
func main() {
    cv = Canvas(240, 80, rgb(12, 14, 18))
    cv.drawText("UP.IMAGE", 24, 24, 3, rgb(255, 255, 255))
    print(cv.measureTextWidth("UP.IMAGE", 3))
}
```

### `Canvas.measureTextHeight`

```up
Canvas.measureTextHeight(scale: int = 1) -> int
```

Measure the height in pixels of a single line of text rendered with the built-in 5x7 font at scale.

**Parameters**

- `scale`: Integer pixel scale factor (default 1).

**Returns**: Height in pixels (7 * max(1, scale)).

### `Canvas.measureTextBox`

```up
Canvas.measureTextBox(text: str, scale: int = 1) -> List<int>
```

Measure both width and height [w, h] of text rendered at the given integer scale.

**Parameters**

- `text`: Input string.
- `scale`: Integer pixel scale factor (default 1).

**Returns**: 2-element list [widthPx, heightPx].

### `Canvas.drawStyledSegment`

```up
Canvas.drawStyledSegment(x0: float, y0: float, x1: float, y1: float, c: Color, thickness: float) -> nil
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
Canvas.fillPath(c: Color, build: (Path2D) -> nil)
```

Fill a vector Path2D constructed via a trailing block, respecting the active 2D transform stack and clip mask.

**Parameters**

- `c`: Fill Color.
- `build`: Trailing-block path builder (Path2D) -> nil.

**Returns**: This Canvas for fluent chaining.

```up
import up.image
func main() {
    cv = Canvas(48, 48, rgb(12, 14, 18))
    _ = cv.fillPath(rgb(56, 189, 248)) { p => p.moveTo(8.0, 8.0).lineTo(40.0, 8.0).lineTo(24.0, 40.0).close() }
    print(cv.img.getPixel(24, 20).b > 100)
}
```

### `Canvas.strokePath`

```up
Canvas.strokePath(c: Color, thickness: float = 1.5, build: (Path2D) -> nil)
```

Stroke a vector Path2D constructed via a trailing block, honoring the active transform stack, LineCap, LineJoin, and LineDash pattern.

**Parameters**

- `c`: Stroke Color.
- `thickness`: Stroke width in pixels (default 1.5).
- `build`: Trailing-block path builder (Path2D) -> nil.

**Returns**: This Canvas for fluent chaining.

```up
import up.image
func main() {
    cv = Canvas(48, 48, rgb(12, 14, 18))
    _ = cv.strokePath(rgb(255, 255, 255), thickness = 2.0) { p => p.moveTo(4.0, 24.0).cubicTo(16.0, 4.0, 32.0, 44.0, 44.0, 24.0) }
    print(cv.img.width)
}
```

### `Canvas.clipPath`

```up
Canvas.clipPath(build: (Path2D) -> nil)
```

Activate an anti-aliased clipping mask from a vector Path2D constructed via a trailing block.

**Parameters**

- `build`: Trailing-block path builder (Path2D) -> nil.

**Returns**: This Canvas for fluent chaining.

```up
import up.image
func main() {
    cv = Canvas(32, 32, rgb(0, 0, 0))
    _ = cv.clipPath { p => p.roundedRect(4.0, 4.0, 24.0, 24.0, 6.0) }
    cv.fillRect(0, 0, 32, 32, rgb(255, 80, 40))
    print(cv.img.getPixel(0, 0).r, cv.img.getPixel(16, 16).r)
}
```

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
func Image.draw(fn: (Canvas) -> nil)
```

Declaratively draw onto a cloned copy of this Image using a trailing Canvas block and return the rendered Image.

**Parameters**

- `fn`: Trailing drawing block receiving the Canvas (Canvas) -> nil.

**Returns**: Newly rendered Image copy.

```up
import up.image
func main() {
    out = imgNew(48, 32, rgb(12, 14, 18)).draw {
        it.fillRoundedRect(4.0, 4.0, 40.0, 24.0, 6.0, rgb(56, 189, 248))
        it.drawText("UP", 14, 12, 1, rgb(12, 14, 18))
    }
    print(out.width, out.height)
}
```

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

### `rasterizeSvg`

```up
func rasterizeSvg(svg: str) -> Image
```

Rasterize an SVG vector document supporting <svg>, <rect>, <circle>, <ellipse>, <line>, <polygon>, <polyline>, <path d="M L H V Q C Z">, and <text>.

**Parameters**

- `svg`: Raw SVG XML string.

**Returns**: Rasterized RGBA8 Image.

```up
import up.image
func main() {
    img = rasterizeSvg("<svg width=\"48\" height=\"48\"><rect x=\"4\" y=\"4\" width=\"40\" height=\"40\" rx=\"6\" fill=\"#38bdf8\"/><circle cx=\"24\" cy=\"24\" r=\"10\" fill=\"#ffffff\"/></svg>")
    print(img.width, img.height)
}
```

## Typography & Glyph Processing

Source: `src/text.up`

Glyph metrics, pair kerning, outline contour extraction, anti-aliased strokes, underline, strikethrough, drop shadows, gradient text, word-wrap, and text masking/stenciling.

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
import up.image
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
- `rows`: 7-row 5-bit bitmap mask list.

### `TextStyle`

```up
class TextStyle
```

Rich typographic styling configuration supporting strokes, underline, strikethrough, gradients, shadows, kerning, and alignment.

**Fields**: `scale: int`, `color: Color`, `strokeColor: Color`, `strokeWidth: float`, `underline: bool`, `underlineOffset: int`, `underlineThickness: int`, `strikethrough: bool`, `strikethroughThickness: int`, `letterSpacing: int`, `lineHeight: float`, `useKerning: bool`, `align: int`, `gradientEnabled: bool`, `gradientStart: Color`, `gradientEnd: Color`, `gradientHorizontal: bool`, `shadowColor: Color`, `shadowOffsetX: int`, `shadowOffsetY: int`

```up
import up.image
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
func textStyle(scale: int = 2, color: Color = Color(255, 255, 255, 255)
```

Construct a TextStyle with default typographic settings.

**Parameters**

- `scale`: Integer pixel scale factor (default 2).
- `color`: Foreground fill Color (default white).

**Returns**: Newly initialized TextStyle.

```up
import up.image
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

**Returns**: 7-element list of 5-bit row masks.

### `glyphForChar`

```up
func glyphForChar(code: int) -> GlyphMetrics
```

Compute full GlyphMetrics (ink bounds, bearings, advance, and bitmap rows) for an ASCII character code.

**Parameters**

- `code`: ASCII character code.

**Returns**: Populated GlyphMetrics instance.

```up
import up.image
func main() {
    g = glyphForChar(73)
    print(g.width, g.advance)
}
```

### `glyphKerning`

```up
func glyphKerning(leftCode: int, rightCode: int) -> int
```

Return the horizontal typographic kerning adjustment (in font units) between two adjacent characters.

**Parameters**

- `leftCode`: Left ASCII character code.
- `rightCode`: Right ASCII character code.

**Returns**: Signed kerning delta (e.g. -1 for AV, AW, TA, TO, LT, VA, WA).

```up
import up.image
func main() {
    print(glyphKerning(65, 86), glyphKerning(65, 66))
}
```

### `glyphBitmap`

```up
func glyphBitmap(code: int, scale: int = 2, color: Color = Color(255, 255, 255, 255)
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
import up.image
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

**Returns**: List of 2-element [x, y] contour points along glyph edges.

```up
import up.image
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
import up.image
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

**Returns**: 2-element list [width, height] in pixels.

```up
import up.image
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
import up.image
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
import up.image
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
import up.image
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
import up.image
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
import up.image
func main() {
    cv = Canvas(140, 48, rgb(12, 14, 20))
    tex = genPlasma(140, 48, 3.5)
    st = textStyle(3).withStroke(1.5, rgb(255, 255, 255))
    _ = cv.drawMaskedText("TEXT", 14, 12, tex, st)
    print(cv.img.width, cv.img.height)
}
```

## Image Filters

Source: `src/filter.up`

Separable Gaussian/box blurs, motion/radial blur, pixelate/mosaic, posterize/solarize, 2D convolution, Sobel/Scharr/Prewitt/Laplacian/Canny edges, bilateral filtering, morphology, CLAHE, dithering, connected components, and procedural generators.

### `StructElem`

```up
enum StructElem
```

Structuring element kernel shapes for morphological operations (erode, dilate, open, close, gradient).

**Variants**: `Rect`, `Ellipse`, `Cross`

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

### `gaussianKernel1D`

```up
func gaussianKernel1D(sigma: float) -> List<float>
```

Build a normalized 1D Gaussian kernel with radius ceil(sigma * 2.5) and minimum sigma 0.3.

**Parameters**

- `sigma`: Standard deviation in pixels.

**Returns**: Normalized 1D weight list summing to 1.0.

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
import up.image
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
import up.image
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
import up.image
func main() {
    img = genMandelbrot(64, 48, 32)
    edges = cannyEdges(img, 30.0, 90.0)
    print(edges.width, edges.height)
}
```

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
import up.image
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
import up.image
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
import up.image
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
import up.image
func main() {
    img = imgNew(16, 16, rgb(120, 120, 120))
    out = convolve2d(img, [0.0, -1.0, 0.0, -1.0, 5.0, -1.0, 0.0, -1.0, 0.0], 3, 3)
    print(out.getPixel(8, 8).r)
}
```

### `scharrEdges`

```up
func scharrEdges(img: Image) -> Image
```

Compute Scharr gradient edge magnitude using the 3x3 rotationally symmetric Scharr kernels.

**Parameters**

- `img`: Source Image.

**Returns**: Grayscale edge-magnitude Image.

```up
import up.image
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
import up.image
func main() {
    edges = genCheckerboard(16, 16, 4, rgb(0, 0, 0), rgb(255, 255, 255)).prewitt()
    print(edges.width, edges.height)
}
```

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
import up.image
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
import up.image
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
import up.image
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
import up.image
func main() {
    bw = genPlasma(24, 24, 2.0).adaptiveThreshold(blockSize = 7, cOffset = 2.0)
    print(bw.width, bw.height)
}
```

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

Label 4-connected foreground components (pixels with luminance >= thresholdVal) using two-pass union-find.

**Parameters**

- `img`: Source Image.
- `thresholdVal`: Luminance threshold separating foreground from background (default 128).

**Returns**: Row-major List<int> of length width * height where 0 is background and 1..K are contiguous component IDs.

```up
import up.image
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

### `Image.gaussianBlur`

```up
func Image.gaussianBlur(sigma: float = 1.5) -> Image
```

Apply a separable Gaussian blur to this Image via a fluent receiver extension.

**Parameters**

- `sigma`: Standard deviation in pixels (default 1.5).

**Returns**: Blurred Image.

```up
import up.image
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
import up.image
func main() {
    out = genPlasma(16, 16, 2.0).unsharpMask(sigma = 1.0, amount = 0.6)
    print(out.width, out.height)
}
```

### `Image.emboss`

```up
func Image.emboss() -> Image
```

Apply a directional 3x3 emboss filter to this Image via a fluent receiver extension.

**Returns**: Embossed Image.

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

### `Image.dither`

```up
func Image.dither(levels: int = 2) -> Image
```

Apply Floyd-Steinberg error-diffusion dithering to this Image.

**Parameters**

- `levels`: Quantization levels per channel (default 2).

**Returns**: Dithered Image.

### `Image.connectedComponents`

```up
func Image.connectedComponents(thresholdVal: int = 128) -> List<int>
```

Label 4-connected foreground components of this Image above thresholdVal.

**Parameters**

- `thresholdVal`: Luminance threshold (default 128).

**Returns**: Label map of length width * height.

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
import up.image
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
import up.image
func main() {
    censored = pixelateRegion(genPlasma(32, 32, 3.0), 8, 8, 16, 16, 4)
    print(censored.width, censored.height)
}
```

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
import up.image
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
import up.image
func main() {
    rb = radialBlur(genCheckerboard(24, 24, 6, rgb(255, 255, 255), rgb(0, 0, 0)), 12.0, 12.0, 0.1, 8)
    print(rb.width, rb.height)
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
import up.image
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
import up.image
func main() {
    s = solarize(imgNew(8, 8, rgb(200, 100, 50)), 128)
    print(s.getPixel(0, 0).r, s.getPixel(0, 0).g)
}
```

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

## Parallel Engine & Asyncio Pipelines

Source: `src/parallel.up`

Multi-core upflow SWAR pixel workers over scope-owned raw pointers, OpenCL/Vulkan accelerator probing, and non-blocking asyncio concurrent image batch I/O.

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
import up.image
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
import up.image
func main() {
    info = detectAccelerator()
    print(info.backend >= 0, info.swarWidthBits)
}
```

### `imageToCmem`

```up
func imageToCmem(img: Image) -> CMem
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

Worker kernel: horizontal separable Gaussian blur over rows [y0, y1) using 64-bit SWAR fixed-point accumulation.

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

Worker kernel: vertical separable Gaussian blur over rows [y0, y1) using 64-bit SWAR fixed-point accumulation.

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

Specialized 11-tap (rad=5) sliding-window horizontal Gaussian blur worker using 1 pixel load per output pixel and 64-bit SWAR arithmetic.

**Parameters**

- `sp`: Input raw RGBA32 pointer.
- `tp`: Output raw RGBA32 pointer.
- `w`: Image width (must be >= 6).
- `w0`: Center 16-bit weight.
- `w1`: Tap +/-1 16-bit weight.
- `w2`: Tap +/-2 16-bit weight.
- `w3`: Tap +/-3 16-bit weight.
- `w4`: Tap +/-4 16-bit weight.
- `w5`: Tap +/-5 16-bit weight.
- `y0`: Inclusive start row.
- `y1`: Exclusive end row.

**Returns**: Number of rows processed.

### `gaussVert5Strip`

```up
func gaussVert5Strip(tp: Ptr, dp: Ptr, w: int, h: int, w0: int, w1: int, w2: int, w3: int, w4: int, w5: int, y0: int, y1: int) -> int
```

Specialized 11-tap (rad=5) vertical Gaussian blur worker with precomputed row offsets and 64-bit SWAR arithmetic.

**Parameters**

- `tp`: Intermediate raw RGBA32 pointer.
- `dp`: Output raw RGBA32 pointer.
- `w`: Image width.
- `h`: Image height.
- `w0`: Center 16-bit weight.
- `w1`: Tap +/-1 16-bit weight.
- `w2`: Tap +/-2 16-bit weight.
- `w3`: Tap +/-3 16-bit weight.
- `w4`: Tap +/-4 16-bit weight.
- `w5`: Tap +/-5 16-bit weight.
- `y0`: Inclusive start row.
- `y1`: Exclusive end row.

**Returns**: Number of rows processed.

### `gaussianBlurParallel`

```up
func gaussianBlurParallel(img: Image, sigma: float = 2.0, workers: int = 4) -> Image
```

Apply a multi-core parallel separable Gaussian blur across horizontal row strips using upflow workers and 64-bit SWAR arithmetic.

**Parameters**

- `img`: Source Image.
- `sigma`: Gaussian standard deviation (> 0.0, default 2.0).
- `workers`: Number of parallel worker flows (1, 2, 4, or 8; default 4).

**Returns**: Blurred Image.

```up
import up.image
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
import up.image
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
import up.image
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
import up.image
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

Composite two same-sized Images in parallel across worker flows with SWAR blending and global opacity.

**Parameters**

- `base`: Base Image.
- `overlay`: Foreground Image (must match base dimensions).
- `mode`: BlendMode enum value (default BlendMode.Normal).
- `opacity`: Global opacity in [0.0, 1.0] (default 1.0).
- `workers`: Parallel worker count (default 4).

**Returns**: Composited Image.

```up
import up.image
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
import up.image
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
- `lutPtr`: Packed 768-byte LUT pointer (256 R + 256 G + 256 B).
- `start`: Inclusive pixel index.
- `end`: Exclusive pixel index.

**Returns**: Pixels transformed.

### `applyLutParallel`

```up
func applyLutParallel(img: Image, lutR: List<int>, lutG: List<int>, lutB: List<int>, workers: int = 4) -> Image
```

Apply separate 256-entry RGB lookup tables in parallel across worker flows.

**Parameters**

- `img`: Source Image.
- `lutR`: 256-entry red LUT.
- `lutG`: 256-entry green LUT.
- `lutB`: 256-entry blue LUT.
- `workers`: Parallel worker count (default 4).

**Returns**: LUT-mapped Image.

```up
import up.image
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
import up.image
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
import up.image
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
import up.image
import file
import path
func main() {
    p1 = path.join(file.tempDir(), "up_img_async_1.ppm")
    p2 = path.join(file.tempDir(), "up_img_async_2.ppm")
    counts = asyncSaveImagesPpm([p1, p2], [imgNew(8, 8, rgb(255, 0, 0)), imgNew(8, 8, rgb(0, 255, 0))])
    file.remove(p1); file.remove(p2)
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
import up.image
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

- `lutR`: 256-entry red LUT.
- `lutG`: 256-entry green LUT.
- `lutB`: 256-entry blue LUT.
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

## PNG Codec

Source: `src/codec_png.up`

RFC 2083 PNG encoder and decoder with Sub/Up/Average/Paeth scanline filters and zlib compression.

### `paethPredictor`

```up
func paethPredictor(a: int, b: int, c: int) -> int
```

Evaluate the RFC 2083 Paeth scanline filter predictor from left (a), above (b), and upper-left (c) bytes.

**Parameters**

- `a`: Left neighbor byte.
- `b`: Above neighbor byte.
- `c`: Upper-left neighbor byte.

**Returns**: Predicted byte value chosen from a, b, or c.

### `pngAppendChunk`

```up
func pngAppendChunk(chunks: List<Bytes>, tag: str, data: Bytes) -> nil
```

Append a length-prefixed PNG chunk with 4 byte ASCII tag, payload, and CRC-32 checksum to chunks.

**Parameters**

- `chunks`: Target list of encoded PNG byte chunks.
- `tag`: 4 character ASCII chunk type such as "IHDR", "IDAT", or "IEND".
- `data`: Raw chunk payload bytes.

### `pngEncode`

```up
func pngEncode(img: Image) -> Bytes
```

Encode an RGBA8 Image into a standard RFC 2083 PNG byte stream using Sub scanline filtering and zlib level 6.

**Parameters**

- `img`: Source Image to encode.

**Returns**: Encoded PNG file bytes.

```up
import up.image
func main() {
    img = imgNew(32, 32, rgb(24, 24, 27))
    raw = pngEncode(img)
    print("png bytes:", raw.len())
}
```

### `pngDecode`

```up
func pngDecode(data: Bytes) -> Image
```

Decode an RFC 2083 PNG byte stream (grayscale, RGB, palette, grayscale+alpha, or RGBA) into an RGBA8 Image.

**Parameters**

- `data`: Raw PNG file bytes.

**Returns**: Decoded RGBA8 Image. Throws Error on invalid signature, unsupported bit depth, or truncated data.

```up
import up.image
func main() {
    raw = pngEncode(imgNew(32, 32, rgb(24, 24, 27)))
    img = pngDecode(raw)
    print(img.width, img.height)
}
```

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
import up.image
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
import up.image
func main() {
    _ = savePng("input.png", imgNew(32, 32, rgb(24, 24, 27)))
    img = loadPng("input.png")
    print(img.width, img.height)
}
```

## BMP, PPM, PGM, TGA, QOI & SVG Codecs

Source: `src/codec_formats.up`

Lossless raster encoders and decoders for BMP, Netpbm PPM/PGM, TGA, and QOI alongside an SVG vector document builder and filmstrip generator.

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
import up.image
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
import up.image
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
import up.image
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
import up.image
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
