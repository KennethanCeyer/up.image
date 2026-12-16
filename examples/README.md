# up.image Examples

Every folder below is a self-contained runnable example compiled natively with `up run -O3`.

| Example | Description | Run Command |
| --- | --- | --- |
| [01. Vector Canvas](./01_vector_canvas/) | SDF rounded cards, anti-aliased circles, gradients, supersampled polygons, cubic Bezier paths, and 5x7 text. | `up run -O3 examples/01_vector_canvas/main.up` |
| [02. Procedural Art](./02_procedural_art/) | Mandelbrot fractal and harmonic plasma textures composed side by side. | `up run -O3 examples/02_procedural_art/main.up` |
| [03. Edge and Spatial Filters](./03_edge_and_filters/) | Gaussian blur, Sobel edges, 4-stage Canny edge detection, and unsharp masking. | `up run -O3 examples/03_edge_and_filters/main.up` |
| [04. Color and Dithering](./04_color_and_dither/) | Luminance CDF histogram equalization, HSL hue rotation, and Floyd-Steinberg dithering. | `up run -O3 examples/04_color_and_dither/main.up` |
| [05. Compositing and Resize](./05_compositing_and_resize/) | Porter-Duff Normal vs Screen alpha compositing and Nearest vs Lanczos3 resampling. | `up run -O3 examples/05_compositing_and_resize/main.up` |
| [06. Codecs and SVG Export](./06_codecs_and_svg/) | Native lossless PNG, QOI, BMP, TGA, PPM, PGM roundtrip and SvgDoc vector export. | `up run -O3 examples/06_codecs_and_svg/main.up` |
| [07. Typography and Glyphs](./07_typography_and_glyphs/) | Anti-aliased strokes, underline, strikethrough, gradient text, texture-masked stencil text, kerning, and glyph outline contours. | `up run -O3 examples/07_typography_and_glyphs/main.up` |
| [08. Warps, UV and Camera3D](./08_warps_uv_camera3d/) | `rotateExpand`, 4-corner `freeTransform` homography, 3D pinhole `Camera3D` projection, and UV map texture remapping. | `up run -O3 examples/08_warps_uv_camera3d/main.up` |
| [09. Color Curves and Blends](./09_color_curves_and_blends/) | Monotone spline tone curves (`adjustCurves`), selective hue replacement, color replacement, opacity fade, and Multiply/Overlay/Screen/Exclusion blends. | `up run -O3 examples/09_color_curves_and_blends/main.up` |
| [10. Pixelate, Motion & Parallel](./10_pixelate_motion_and_parallel/) | Multi-core `gaussianBlurParallel`, `pixelateParallel`, directional `motionBlur`, zoom `radialBlur`, and `asyncio` concurrent batch save. | `up run -O3 examples/10_pixelate_motion_and_parallel/main.up` |
