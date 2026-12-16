# `up.image` Rendering & Filter Guide

## 1. Anti-Aliased Vector Canvas

`Canvas` renders anti-aliased signed-distance-field shapes, thick strokes, quadratic/cubic Bezier curves, 2×2 supersampled polygons, linear/radial gradients, clipping rects, and built-in crisp scalable typography:

```up
import up.image

cv = Canvas(640, 360, rgb(12, 14, 20))
cv.fillLinearGradient(0, 0, 640, 360, rgb(14, 18, 28), rgb(28, 36, 56), true)
cv.fillCircle(320.0, 180.0, 90.0, rgba(56, 189, 248, 220))
cv.drawCubicBezier(40.0, 300.0, 200.0, 120.0, 440.0, 340.0, 600.0, 160.0, rgb(250, 204, 21), 4.0)
cv.drawText("UP.IMAGE", 48, 48, 3, rgb(255, 255, 255))
_ = savePng("canvas.png", cv.img)
```

![Vector Poster](./assets/vector_poster.png)

## 2. Spatial Filtering & Procedural Textures

```up
plasma = genPlasma(320, 240, 4.0)
blurred = gaussianBlur(plasma, 2.5)
edges = sobelEdges(plasma)
dithered = ditherFloydSteinberg(plasma, 2)
```

![Filter Strip](./assets/filter_strip.png)

## 3. Codecs (`PNG`, `BMP`, `PPM`, `TGA`, `QOI`, `SVG`)

`savePng` / `loadPng` use `up`'s built-in RFC 1950/1951 `compress` runtime directly with zero external C libraries. Lossless `QOI`, `BMP`, `PPM`, `TGA`, and vector `SvgDoc` export are also included.
