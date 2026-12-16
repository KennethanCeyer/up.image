#!/usr/bin/env python3
"""Pillow (PIL) benchmark harness for head-to-head comparison with up.image."""
import io
import statistics
import time
from PIL import Image, ImageFilter, ImageOps
import PIL


def make_pattern(w: int, h: int) -> Image.Image:
    buf = bytearray(w * h * 4)
    idx = 0
    for y in range(h):
        for x in range(w):
            buf[idx] = (x * 3 + y * 5) & 255
            buf[idx + 1] = (x * 7 + y * 2 + 40) & 255
            buf[idx + 2] = (x * 11 + y * 13 + 80) & 255
            buf[idx + 3] = 255
            idx += 4
    return Image.frombytes("RGBA", (w, h), bytes(buf))


def make_overlay(w: int, h: int) -> Image.Image:
    buf = bytearray(w * h * 4)
    idx = 0
    for y in range(h):
        for x in range(w):
            buf[idx] = (255 - ((x + y) & 255)) & 255
            buf[idx + 1] = (x * 5) & 255
            buf[idx + 2] = (y * 3) & 255
            buf[idx + 3] = 160
            idx += 4
    return Image.frombytes("RGBA", (w, h), bytes(buf))


def bench(fn, warmup=2, iters=7, inner=1):
    res = None
    for _ in range(warmup):
        res = fn()
    times = []
    for _ in range(iters):
        t0 = time.perf_counter()
        for _ in range(inner):
            res = fn()
        t1 = time.perf_counter()
        times.append((t1 - t0) * 1000.0 / inner)
    return statistics.median(times), res


def main():
    print(f"VERSION|Pillow {PIL.__version__}")
    img1080 = make_pattern(1920, 1080)
    img1024 = make_pattern(1024, 1024)
    ov1024 = make_overlay(1024, 1024)
    img512 = make_pattern(512, 512)

    png_buf = io.BytesIO()
    img512.save(png_buf, format="PNG")
    png_bytes = png_buf.getvalue()

    t, r = bench(lambda: img1080.filter(ImageFilter.GaussianBlur(radius=2.0)))
    print(f"BENCH|gaussian_1080p|{t:.3f}|{r.getpixel((500, 500))[0]}")

    t, r = bench(lambda: img1024.resize((512, 512), Image.Resampling.BILINEAR), inner=5)
    print(f"BENCH|resize_1024|{t:.3f}|{r.getpixel((200, 200))[0]}")

    t, r = bench(lambda: Image.alpha_composite(img1024, ov1024), inner=5)
    print(f"BENCH|alpha_1024|{t:.3f}|{r.getpixel((200, 200))[0]}")

    t, r = bench(lambda: ImageOps.grayscale(img1080), inner=5)
    print(f"BENCH|grayscale_1080p|{t:.3f}|{r.getpixel((500, 500))}")

    def enc_png():
        b = io.BytesIO()
        img512.save(b, format="PNG")
        return b.getvalue()

    t, r = bench(enc_png)
    print(f"BENCH|png_encode_512|{t:.3f}|{len(r)}")

    def dec_png():
        im = Image.open(io.BytesIO(png_bytes))
        im.load()
        return im

    t, r = bench(dec_png)
    print(f"BENCH|png_decode_512|{t:.3f}|{r.getpixel((100, 100))[0]}")


if __name__ == "__main__":
    main()
