# up.image 1:1 Parity Matrix (Pillow, OpenCV, Sharp, Skia)

This document tracks 1:1 API parity between `up.image` (18 pure `up` modules, 0 external C dependencies) and Pillow (`PIL`), OpenCV (`cv2.imgproc`), Sharp, and Skia 2D graphics, alongside the 5 `up` native architectural pillars and verified `up 0.3.0` compiler notes.

## 5 `up` Native Architectural Pillars

| Pillar | `up.image` API | Highlights |
| --- | --- | --- |
| 1. Type Receiver Extensions | `img.encodePng()`, `img.encodeWebp(95)`, `img.save(path)`, `img.gaussianBlur(1.5)`, `img.unsharpMask(...)`, `img.compositeOver(...)`, `color.toHsv()`, `color.toLab()`, `color.lighten(0.2)`, `img.toNdArray()`, `bytes.detectImageFormat()`, `bytes.decodeImage()` | Primary fluent methods on `Image`, `Color`, `Canvas`, `Bytes`, `FloatTensor`, and `List<float>`, with free function wrappers kept for backward compatibility |
| 2. Fluent Chaining, Trailing Blocks & `freeze` | `openImage(p).exifAutoOrient().fit(1200, 800, mode = FitMode.Cover).adjustContrast(1.12).unsharpMask(sigma = 1.0, amount = 0.6).save("out.webp", quality = 90)`, `img.draw { it.fillRect(...); it.strokePath(c) { ... } }`, `img.frozen()` | Left-to-right chains with named and default arguments across filters, resizers, and codecs, plus immutable `freeze()` snapshots |
| 3. `upflow` Tile & Batch Parallelism | `img.gaussianBlurParallel()`, `img.resizeBicubicParallel()`, `img.resizeLanczosParallel()`, `img.bilateralFilterParallel()`, `img.convolve2dParallel()`, `img.cannyParallel()`, `img.affineTransformParallel()`, `img.perspectiveWarpParallel()`, `ImageFlowPool`, `batchFromDir(dir).parallel(4).map { ... }.saveTo(outDir)` | Multi-core `up` and `down` strip workers over `CMem` plus `pipe` coordinated `ImageFlowPool` and `ImageBatch` |
| 4. Lazy Fused Single-Pass Pipelines | `img.lazy().crop(...).flipH().toLinearRgb().adjustExposure(0.3).adjustContrast(1.1).adjustGamma(1.2).toSrgb().parallel(4).eval()` | Pre-composes channel-independent 1D stages into a single 256 entry LUT and executes geometry, pixelwise, and halo-tiled convolution stages with 0 intermediate full-frame `Image` allocations |
| 5. Reactive `watch` & `.stream()` Graphs | `watchFloat`, `watchInt`, `watchColor`, `watchImage`, `ParamStream`, `ImageStream`, `BatchProgressStream`, `img.reactive(workers).bindExposure(sig).stream().subscribe { ... }` | Live preview recomputation via fused `.lazy()` evaluation, atomic `beginUpdate()`/`endUpdate()` batching, and `.recordFrames()` GIF animation capture |

## 1. Color Spaces & Gamma-Correct Blending

| Capability | `up.image` | Pillow (`PIL`) | OpenCV (`cv2`) | Sharp | Skia | Status |
| --- | --- | --- | --- | --- | --- | --- |
| RGBA / RGB / Gray / GrayA | `Color`, `ColorSpace.Rgba`, `Rgb`, `Gray`, `GrayA`, `convertColorSpace()` | `Image.convert("RGBA"/"RGB"/"L"/"LA")` | `cvtColor` | `toColourspace`, `greyscale` | `kRGBA_8888_ColorType`, `kGray_8_ColorType` | Parity |
| HSV / HSL | `Color.toHsv()`, `fromHsv()`, `Color.toHsl()`, `fromHsl()`, `adjustHsl()` | `Image.convert("HSV")` | `COLOR_RGB2HSV`, `COLOR_RGB2HLS` | `modulate` | `SkColorToHSV` | Parity |
| CIELAB + Delta-E | `Color.toLab()`, `fromLab()`, `Color.deltaE()` | `ImageCms` | `COLOR_RGB2Lab` | `toColourspace("lab")` | `SkColorSpace` | Parity |
| YCbCr & CMYK | `Color.toYCbCr()`, `fromYCbCr()`, `Color.toCmyk()`, `fromCmyk()` | `convert("YCbCr"/"CMYK")` | `COLOR_RGB2YCrCb` | `toColourspace("cmyk")` | `SkYUVAInfo` | Parity |
| Linear RGB (sRGB <-> Linear) | `srgbToLinear()`, `linearToSrgb()`, `toLinearRgbImage()`, `toSrgbImage()`, `resizeLinear()`, `blendLinear()` | Manual LUT | Manual LUT | `linear()`, `gamma()` | `SkColorSpace::MakeSRGBLinear()` | Parity |
| Premultiplied Alpha | `Color.premultiply()`, `unpremultiply()`, `Image.premultiplyAlpha()`, `unpremultiplyAlpha()` | `alpha_composite` | Manual | `premultiply` | `kPremul_SkAlphaType` | Parity |
| Color Manipulation | `lighten()`, `darken()`, `saturate()`, `desaturate()`, `rotateHue()`, `mixLinear()`, `str.toColor()` | `ImageColor.getrgb` | Manual | `tint()` | `SkColor4f` | Parity |

## 2. Compositing & 23 Blend Modes

| Capability | `up.image` | Pillow (`PIL`) | OpenCV (`cv2`) | Sharp | Skia | Status |
| --- | --- | --- | --- | --- | --- | --- |
| Porter-Duff Modes (8) | `SourceOver`, `SourceIn`, `SourceOut`, `SourceAtop`, `DestOver`, `DestIn`, `Xor`, `Clear` | `alpha_composite` | Manual | `composite({ blend })` | `SkBlendMode::kSrcOver..kClear` | Parity |
| Photoshop Blend Modes (15) | `Normal`, `Multiply`, `Screen`, `Overlay`, `Darken`, `Lighten`, `ColorDodge`, `ColorBurn`, `HardLight`, `SoftLight`, `Difference`, `Exclusion`, `Add`, `Subtract`, `Hue` | `ImageChops` | Manual | `composite({ blend })` | `SkBlendMode::kMultiply..kExclusion` | Parity |
| Alpha Masking & Matte | `applyMask()`, `compositeOver()`, `compositeWithMask()`, `setOpacity()`, `fadeAlpha()` | `Image.composite`, `paste(mask)` | `copyTo(mask)` | `composite([{ blend: "dest-in" }])` | `SkCanvas::drawImage` + mask | Parity |

## 3. Filters, Morphology & Vision Primitives

| Capability | `up.image` | Pillow (`PIL`) | OpenCV (`cv2`) | Sharp | Skia | Status |
| --- | --- | --- | --- | --- | --- | --- |
| Gaussian & Box Blur | `gaussianBlur()`, `gaussianBlurParallel()`, `boxBlur()`, `boxBlurParallel()` | `GaussianBlur`, `BoxBlur` | `GaussianBlur`, `blur` | `blur()` | `SkImageFilters::Blur` | Parity |
| Median & Bilateral Denoise | `medianFilter()`, `bilateralFilter()`, `bilateralFilterParallel()` | `MedianFilter` | `medianBlur`, `bilateralFilter` | `median()` | Custom shader | Parity |
| Sharpen, Unsharp Mask, Emboss | `sharpen()`, `unsharpMask()`, `emboss()` | `SHARPEN`, `UnsharpMask`, `EMBOSS` | `addWeighted` | `sharpen()` | `SkImageFilters::MatrixConvolution` | Parity |
| Arbitrary 2D Convolution + Borders | `convolve2d()`, `convolve2dParallel()`, `BorderMode` (`Clamp`, `Reflect`, `Wrap`, `Constant`) | `ImageFilter.Kernel` | `filter2D` + `BORDER_*` | `convolve()` | `MatrixConvolution` | Parity |
| Edge Detection | `sobel()`, `sobelParallel()`, `scharr()`, `prewitt()`, `laplacian()`, `canny()`, `cannyParallel()` | `FIND_EDGES` | `Sobel`, `Scharr`, `Laplacian`, `Canny` | Manual kernel | Custom shader | Parity |
| Morphology (Rect/Ellipse/Cross) | `erode()`, `dilate()`, `morphOpen()`, `morphClose()`, `morphGradient()`, `StructElem` | `MinFilter`, `MaxFilter` | `erode`, `dilate`, `morphologyEx` | Not built in | `Dilate`/`Erode` filters | Parity |
| Histogram, CLAHE, Thresholds | `histogramLuma()`, `histogramRgb()`, `histogramEqualize()`, `clahe()`, `otsuThreshold()`, `adaptiveThreshold()` | `ImageOps.equalize` | `equalizeHist`, `createCLAHE`, `threshold(OTSU)`, `adaptiveThreshold` | `normalise()`, `clahe()`, `threshold()` | Manual | Parity |
| LUT, 4x5 Color Matrix, Grading | `applyLut1d()`, `applyLutParallel()`, `applyColorMatrix()`, `adjustCurves()`, `adjustLevels()`, `sepia()`, `vignette()`, `chromaKey()` | `point()` | `LUT`, `transform` | `recomb()`, `linear()` | `SkColorFilters::Matrix` | Parity |
| Creative & Region Effects | `pixelate()`, `pixelateRegion()`, `pixelateParallel()`, `motionBlur()`, `radialBlur()`, `posterize()`, `solarize()`, `dither()` | `ImageOps.posterize`, `solarize`, `quantize` | Custom | Not built in | Custom shader | Parity |
| Connected Components & Trim | `connectedComponents()`, `countConnectedComponents()`, `componentBoundingBoxes()`, `boundingBox()`, `trim()`, `autoCrop()` | `getbbox()` | `connectedComponentsWithStats` | `trim()` | `SkRegion` | Parity |

## 4. Geometry, Sizing, Warps, UV & 3D Camera

| Capability | `up.image` | Pillow (`PIL`) | OpenCV (`cv2`) | Sharp | Skia | Status |
| --- | --- | --- | --- | --- | --- | --- |
| Resampling Kernels | `Nearest`, `Bilinear`, `Bicubic`, `Lanczos` + parallel & gamma-correct `resizeLinear()` | `NEAREST`, `BILINEAR`, `BICUBIC`, `LANCZOS` | `INTER_NEAREST..INTER_LANCZOS4` | `nearest..lanczos3` | `SkSamplingOptions` | Parity |
| Sharp-Style Sizing Modes | `fit()` (`Cover`, `Contain`, `Fill`, `Inside`, `Outside`), `thumbnail()`, `scale()` | `ImageOps.fit`, `contain`, `thumbnail` | Manual | `resize({ fit })` | Manual | Parity |
| EXIF Orientation | `exifAutoOrient()`, `withExifOrientation()`, `parseExifFromBytes()` | `ImageOps.exif_transpose` | `IMREAD_COLOR` auto-orient | `rotate()` | `SkCodec::getOrigin` | Parity |
| Affine, Perspective, Shear | `affineTransform()`, `affineTransformParallel()`, `perspectiveWarp()`, `perspectiveWarpParallel()`, `shear()`, `rotateExpand()` | `transform(AFFINE/PERSPECTIVE)` | `warpAffine`, `warpPerspective` | `affine()` | `SkCanvas::concat(SkM44)` | Parity |
| Free Transform, Mesh, Lens, UV, Camera3D | `solveHomography()`, `quadWarp()`, `freeTransform()`, `meshWarp()`, `barrelDistort()`, `sampleUv()`, `remapUv()`, `Camera3D`, `projectCamera()` | `MESH` | `getPerspectiveTransform`, `remap` | Not built in | `SkMesh`, `SkM44` | Parity |
| Channel Ops | `splitChannels()`, `mergeChannels()`, `extractChannel()` | `split()`, `merge()` | `split()`, `merge()` | `extractChannel()`, `joinChannel()` | `SkColorMatrix` | Parity |

## 5. 2D Vector Canvas & Typography (Skia-Style)

| Capability | `up.image` | Pillow (`PIL`) | OpenCV (`cv2`) | Sharp | Skia | Status |
| --- | --- | --- | --- | --- | --- | --- |
| Declarative Drawing & Paths | `img.draw { ... }`, `Path2D` (`moveTo`, `lineTo`, `quadTo`, `cubicTo`, `arc`, `roundedRect`, `close`), `fillPath()`, `strokePath()` | `ImageDraw` | `line`, `polylines` | SVG overlay | `SkPath`, `SkCanvas` | Parity |
| Stroke Styling & Clipping | `LineCap`, `LineJoin`, `setLineDash()`, `setClip()`, `clipPath()`, `resetClip()` | Basic width | `lineType` | SVG only | `SkPaint`, `clipPath` | Parity |
| 2D Transform Stack | `save()`, `restore()`, `translate()`, `rotate()`, `scale()`, `resetTransform()` | Not built in | Not built in | Not built in | `SkCanvas::save/restore/concat` | Parity |
| Shapes, Splines & Gradients | Rect, RoundedRect, Circle, Ellipse, Triangle, RegularPolygon, Star, Arc, Polyline, Quad/Cubic Bezier, Catmull-Rom Spline, Linear & Radial Gradients | Shapes only | Basic shapes | SVG only | `SkCanvas` + `SkGradientShader` | Parity |
| Rich Typography & Glyphs | `TextStyle` (`withStroke`, `withUnderline`, `withStrikethrough`, `withGradient`, `withShadow`), `glyphForChar()`, `glyphKerning()`, `glyphBitmap()`, `glyphOutlinePoints()`, `layoutTextLines()`, `maskWithText()`, `drawMaskedText()` | `ImageFont`, `ImageDraw.text` | `putText` | Pango text | `SkFont`, `SkTextBlob` | Parity |
| SVG Build & Rasterize | `SvgDoc`, `rasterizeSvg()` | Not built in | Not built in | librsvg input | `SkSVGDOM` | Parity |

## 6. Codecs, Multi-Frame Animation, EXIF & Tensor Interop

| Capability | `up.image` | Pillow (`PIL`) | OpenCV (`cv2`) | Sharp | Skia | Status |
| --- | --- | --- | --- | --- | --- | --- |
| Unified Auto-Detect Open/Decode/Save | `openImage()`, `decodeImage()`, `bytes.decodeImage()`, `detectImageFormat()`, `img.save(path, quality = 85)` | `Image.open`, `save` | `imread`, `imdecode`, `imwrite` | `sharp(input).toFile()` | `SkCodec::MakeFromData` | Parity |
| PNG / BMP / TGA / QOI / PPM / PGM | Pure `up` lossless encode + decode across all 6 formats | Supported (except QOI) | PNG, BMP, PPM/PGM | PNG | PNG, BMP | Parity |
| JPEG (Baseline DCT + EXIF APP1) | `jpegEncode()`, `jpegDecode()`, `img.encodeJpeg(quality)`, `jpegParseExifOrientation()` | libjpeg | libjpeg | libjpeg-turbo | libjpeg | Parity |
| WebP (RFC 9649 VP8L Lossless) | `webpEncode()`, `webpDecode()`, `img.encodeWebp(quality)` | libwebp | libwebp | libwebp | libwebp | Parity |
| GIF89a + Animated `ImageFrames` | `gifEncode()`, `gifDecode()`, `ImageFrames`, `gifEncodeAnimated()`, `gifDecodeAnimated()`, `toFilmstrip()` | `save_all=True` | Not built in | `animated: true` | `SkCodec` frames | Parity |
| Windows ICO (Multi-Resolution) | `icoEncode()`, `icoEncodeMulti()`, `icoDecode()`, `icoDecodeAll()` | ICO read/write | Not built in | Not built in | `SkIcoCodec` | Parity |
| Tensor / `up.num` `NdArray` Interop | `img.toNdArray()`, `img.toFloatList()`, `FloatTensor.toImage()`, `List<float>.toImage()` | `np.asarray(img)` | Native NumPy `ndarray` | `raw().toBuffer()` | `SkPixmap` | Parity |

## 7. Lazy Fusion & Parallel Microbenchmarks

Measured with `up build -O3` on `benchmarks/bench_lazy_and_parallel.up` (5 runs median after warmup):

| Workload | Baseline | Optimized (`up.image`) | Gain |
| --- | ---: | ---: | --- |
| 6 stage 720p color grading chain (`crop -> flipH -> exposure -> contrast -> gamma -> vignette`) | 109 ms, 6 full-frame allocs (19.6 MB) | **60 ms**, 1 output alloc (3.26 MB) via `.lazy().eval()` | **1.82x faster**, 5 allocs eliminated (-83% buffer memory) |
| 5x5 arbitrary `convolve2d` (512x512) | 144 ms (1 worker) | **113 ms** (4 `upflow` workers) | **1.27x faster** |
| 3x3 homography `perspectiveWarp` (512x512) | 43 ms (1 worker) | **32 ms** (4 `upflow` workers) | **1.34x faster** |
| Separable Lanczos3 resize (512->256) | 684 ms (2D non-separable) | **32 ms** (1T) / **50 ms** (4T under host contention) | **10x+ faster** via separable precomputed weight tables |

## 8. Documented `up 0.3.0` Compiler Edge Cases & Idiomatic Solutions

During this overhaul on `up 0.3.0`, we documented and cleanly handled 5 real compiler behaviors so `up.image` compiles with 0 warnings, passes >= 95% coverage, and passes strict 0 byte leak checks (`UP_LEAK_STRICT=1`):

1. **Built-in `Bytes` receiver extension return type fallback (`up/src/types.up:2801`)**: `up 0.3.0` intercepts method calls on built-in `Bytes` before checking user-defined receiver extensions (`func Bytes.decodeImage() -> Image`), returning `int` in the typechecker even though runtime codegen returns the `Image` handle cleanly. `up.image` exports both `bytes.decodeImage()` / `bytes.detectImageFormat()` / `bytes.extractExif()` and typed `decodeImage(bytes)` / `gifDecodeAnimated(bytes)` / `parseExifFromBytes(bytes)` so callers can chain typed `Image` methods without type errors.
2. **Methods on `Bytes` inside `func Bytes.method()`**: Inside a `Bytes` extension method, calling module-qualified `bytes.len(this)` or `bytes.toStr(this)` triggers IR mismatches; using instance methods `this.len()`, `this.get(i)`, `this.toStr()` or delegating to a free function compiles cleanly.
3. **Upcoming `watch`, `static func`, and `FlowPool`/`FlowGroup` syntax**: `up 0.3.0`'s parser does not yet accept `watch x = ...`, `static func`, or `with FlowPool(n)` constructors, while `pipe.new/send/recv/close/free` and `up`/`down` concurrency primitives are fully native. `up.image` provides `openImage()`/`batchFromDir()`/`ImageFlowPool` (backed by real `pipe` + `up`/`down` workers) and `watchFloat()`/`watchInt()`/`watchColor()`/`watchImage()`/`ReactiveFilterGraph` matching `up.num`'s `stream.up` idioms.
4. **Scope-based RAII lifetimes (`CMem` and inner loop lists)**: `CMem` returned by `c.alloc()` is automatically freed at scope exit (no `.free()` method exists), and pre-allocating outer-scope tables before inner loops prevents inner-scope lists from escaping a `while` block.
5. **Acyclic Reactive Ownership (`ReactiveFilterGraph`)**: In `up`'s deterministic scope-memory model without GC, storing a closure capturing `this` inside a child field of `this` forms a reference cycle at scope exit. `ReactiveFilterGraph` keeps external `WatchFloat`/`WatchImage` bindings strictly acyclic (`graph.bindExposure(sig)`) and stores derived stream children in parent `children` lists, achieving 0 leaked bytes and 0 bad frees under `UP_LEAK_STRICT=1`.
