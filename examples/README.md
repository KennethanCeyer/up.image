# up.image Examples

Every folder below is a self-contained runnable example compiled natively with `up run -O3`.

| Example | Description | Run Command |
| --- | --- | --- |
| [Vector Canvas](./01_vector_canvas/) | SDF rounded cards, anti-aliased circles, gradients, supersampled polygons, cubic Bezier paths, and 5x7 text. | `up run -O3 examples/01_vector_canvas/main.up` |
| [Procedural Art](./02_procedural_art/) | Mandelbrot fractal and harmonic plasma textures composed side by side. | `up run -O3 examples/02_procedural_art/main.up` |
| [Edge and Spatial Filters](./03_edge_and_filters/) | Gaussian blur, Sobel edges, 4 stage Canny edge detection, and unsharp masking. | `up run -O3 examples/03_edge_and_filters/main.up` |
| [Color and Dithering](./04_color_and_dither/) | Luminance CDF histogram equalization, HSL hue rotation, and Floyd-Steinberg dithering. | `up run -O3 examples/04_color_and_dither/main.up` |
| [Compositing and Resize](./05_compositing_and_resize/) | Porter-Duff Normal vs Screen alpha compositing and Nearest vs Lanczos3 resampling. | `up run -O3 examples/05_compositing_and_resize/main.up` |
| [Codecs and SVG Export](./06_codecs_and_svg/) | Native lossless PNG, QOI, BMP, TGA, PPM, PGM roundtrip and SvgDoc vector export. | `up run -O3 examples/06_codecs_and_svg/main.up` |
