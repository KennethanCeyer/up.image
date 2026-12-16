# up.image API Reference

Complete API reference for `up.image` across 7 modules (147 public symbols).

## Modules

- [Module Entry (`src/mod.up`)](#mod): 1 symbols
- [Color & Blending (`src/color.up`)](#color): 26 symbols
- [Image Buffer (`src/image.up`)](#image): 42 symbols
- [2D Vector Canvas (`src/canvas.up`)](#canvas): 23 symbols
- [Image Filters (`src/filter.up`)](#filter): 20 symbols
- [PNG Codec (`src/codec_png.up`)](#codec-png): 6 symbols
- [BMP, PPM, TGA, QOI & SVG Codecs (`src/codec_formats.up`)](#codec-formats): 29 symbols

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

RGBA8 color values, HSL and HSV conversions, hex parsing, and Porter-Duff blend modes.

### `BlendMode`

```up
enum BlendMode
```

Compositing blend modes used by blendChannel, blendPixel, and Image.composite.

**Variants**: `Normal`, `Multiply`, `Screen`, `Overlay`, `Darken`, `Lighten`, `Difference`, `Add`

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
func fromLinearRgb(r: float, g: float, b: float, a: int) -> Color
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

Parse a hexadecimal color string (#RRGGBB or #RRGGBBAA, with or without leading '#').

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
func fromHsl(hDeg: float, s: float, l: float, a: int) -> Color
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
func fromHsv(hDeg: float, s: float, v: float, a: int) -> Color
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

### `blendChannel`

```up
func blendChannel(d: float, s: float, mode: int) -> float
```

Evaluate a single normalized color channel blend equation for a given BlendMode.

**Parameters**

- `d`: Destination channel value in [0.0, 1.0].
- `s`: Source channel value in [0.0, 1.0].
- `mode`: BlendMode enum value.

**Returns**: Blended channel value in [0.0, 1.0].

### `blendPixel`

```up
func blendPixel(dst: Color, src: Color, mode: int) -> Color
```

Composite a source color over a destination color using Porter-Duff source-over alpha and the chosen BlendMode.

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

## Image Buffer

Source: `src/image.up`

Contiguous RGBA8 raster buffers, geometric transforms, resampling, tone curves, histograms, and compositing.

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

**Fields**: `width: int`, `height: int`, `data: List<int>`, `pixels: Bytes`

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

## 2D Vector Canvas

Source: `src/canvas.up`

Anti-aliased SDF primitives, quadratic and cubic Bezier curves, supersampled polygons, gradients, and 5x7 typography.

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

### `Canvas`

```up
class Canvas
```

2D anti-aliased vector and raster drawing surface backed by an RGBA8 Image with clipping support.

**Fields**: `img: Image`, `clipX: int`, `clipY: int`, `clipW: int`, `clipH: int`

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

Reset the clipping rectangle to the entire canvas dimensions.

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

## Image Filters

Source: `src/filter.up`

Separable Gaussian and box blurs, 3x3 convolution, Sobel and Laplacian edge detectors, bilateral filtering, morphology, dithering, and procedural textures.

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

## BMP, PPM, TGA, QOI & SVG Codecs

Source: `src/codec_formats.up`

Lossless raster encoders and decoders for BMP, Netpbm PPM, TGA, and QOI alongside an SVG vector document builder.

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
