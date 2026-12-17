/* ImageMagick C MagickWand benchmark harness (zero CLI startup overhead) */
#include <stdio.h>
#include <stdlib.h>
#include <stdint.h>
#include <string.h>
#include <time.h>

#if defined(IM_V7)
#include <MagickWand/MagickWand.h>
#else
#include <wand/MagickWand.h>
#endif

static double now_ms(void) {
    struct timespec ts;
    clock_gettime(CLOCK_MONOTONIC, &ts);
    return (double)ts.tv_sec * 1000.0 + (double)ts.tv_nsec / 1e6;
}

static int cmp_double(const void *a, const void *b) {
    double da = *(const double *)a;
    double db = *(const double *)b;
    return (da > db) - (da < db);
}

static double median(double *arr, int n) {
    qsort(arr, (size_t)n, sizeof(double), cmp_double);
    return arr[n / 2];
}

static uint8_t *make_pattern(size_t w, size_t h) {
    uint8_t *buf = (uint8_t *)malloc(w * h * 4);
    for (size_t y = 0; y < h; y++) {
        for (size_t x = 0; x < w; x++) {
            size_t off = (y * w + x) * 4;
            buf[off]     = (uint8_t)((x * 3 + y * 5) & 255);
            buf[off + 1] = (uint8_t)((x * 7 + y * 2 + 40) & 255);
            buf[off + 2] = (uint8_t)((x * 11 + y * 13 + 80) & 255);
            buf[off + 3] = 255;
        }
    }
    return buf;
}

static uint8_t *make_overlay(size_t w, size_t h) {
    uint8_t *buf = (uint8_t *)malloc(w * h * 4);
    for (size_t y = 0; y < h; y++) {
        for (size_t x = 0; x < w; x++) {
            size_t off = (y * w + x) * 4;
            buf[off]     = (uint8_t)((255 - ((x + y) & 255)) & 255);
            buf[off + 1] = (uint8_t)((x * 5) & 255);
            buf[off + 2] = (uint8_t)((y * 3) & 255);
            buf[off + 3] = 160;
        }
    }
    return buf;
}

static MagickWand *wand_from_rgba(const uint8_t *buf, size_t w, size_t h) {
    MagickWand *mw = NewMagickWand();
    PixelWand *bg = NewPixelWand();
    PixelSetColor(bg, "none");
    MagickNewImage(mw, w, h, bg);
    MagickImportImagePixels(mw, 0, 0, w, h, "RGBA", CharPixel, buf);
    DestroyPixelWand(bg);
    return mw;
}

int main(void) {
    MagickWandGenesis();
    size_t verNum = 0;
    const char *verStr = MagickGetVersion(&verNum);
    printf("VERSION|%s\n", verStr ? verStr : "ImageMagick");

    uint8_t *p1080 = make_pattern(1920, 1080);
    uint8_t *p1024 = make_pattern(1024, 1024);
    uint8_t *o1024 = make_overlay(1024, 1024);
    uint8_t *p512  = make_pattern(512, 512);

    MagickWand *w1080 = wand_from_rgba(p1080, 1920, 1080);
    MagickWand *w1024 = wand_from_rgba(p1024, 1024, 1024);
    MagickWand *ov1024 = wand_from_rgba(o1024, 1024, 1024);
    MagickWand *w512  = wand_from_rgba(p512, 512, 512);
    MagickSetImageFormat(w512, "PNG");
    size_t pngLen = 0;
    unsigned char *pngBlob = MagickGetImageBlob(w512, &pngLen);

    const int warmup = 2;
    const int iters = 7;
    double times[7];
    uint8_t chk = 0;

    /* 1. Separable Gaussian Blur 1080p (sigma=2.0) — MagickBlurImage is ImageMagick's fast 2-pass separable Gaussian */
    for (int i = 0; i < warmup + iters; i++) {
        MagickWand *c = CloneMagickWand(w1080);
        double t0 = now_ms();
        MagickBlurImage(c, 0.0, 2.0);
        double t1 = now_ms();
        if (i >= warmup) times[i - warmup] = t1 - t0;
        if (i == warmup + iters - 1) {
            MagickExportImagePixels(c, 500, 500, 1, 1, "R", CharPixel, &chk);
        }
        DestroyMagickWand(c);
    }
    printf("BENCH|gaussian_1080p|%.3f|%u\n", median(times, iters), (unsigned)chk);

    /* 2. Bilinear Resize 1024x1024 -> 512x512 */
    for (int i = 0; i < warmup + iters; i++) {
        MagickWand *c = CloneMagickWand(w1024);
        double t0 = now_ms();
#if defined(IM_V7)
        MagickResizeImage(c, 512, 512, TriangleFilter);
#else
        MagickResizeImage(c, 512, 512, TriangleFilter, 1.0);
#endif
        double t1 = now_ms();
        if (i >= warmup) times[i - warmup] = t1 - t0;
        if (i == warmup + iters - 1) {
            MagickExportImagePixels(c, 200, 200, 1, 1, "R", CharPixel, &chk);
        }
        DestroyMagickWand(c);
    }
    printf("BENCH|resize_1024|%.3f|%u\n", median(times, iters), (unsigned)chk);

    /* 3. Alpha Composite 1024x1024 */
    for (int i = 0; i < warmup + iters; i++) {
        MagickWand *c = CloneMagickWand(w1024);
        double t0 = now_ms();
#if defined(IM_V7)
        MagickCompositeImage(c, ov1024, OverCompositeOp, MagickTrue, 0, 0);
#else
        MagickCompositeImage(c, ov1024, OverCompositeOp, 0, 0);
#endif
        double t1 = now_ms();
        if (i >= warmup) times[i - warmup] = t1 - t0;
        if (i == warmup + iters - 1) {
            MagickExportImagePixels(c, 200, 200, 1, 1, "R", CharPixel, &chk);
        }
        DestroyMagickWand(c);
    }
    printf("BENCH|alpha_1024|%.3f|%u\n", median(times, iters), (unsigned)chk);

    /* 4. Grayscale 1080p */
    for (int i = 0; i < warmup + iters; i++) {
        MagickWand *c = CloneMagickWand(w1080);
        double t0 = now_ms();
        MagickTransformImageColorspace(c, GRAYColorspace);
        double t1 = now_ms();
        if (i >= warmup) times[i - warmup] = t1 - t0;
        if (i == warmup + iters - 1) {
            MagickExportImagePixels(c, 500, 500, 1, 1, "R", CharPixel, &chk);
        }
        DestroyMagickWand(c);
    }
    printf("BENCH|grayscale_1080p|%.3f|%u\n", median(times, iters), (unsigned)chk);

    /* 5. PNG Encode 512x512 */
    size_t lastPngSz = pngLen;
    for (int i = 0; i < warmup + iters; i++) {
        double t0 = now_ms();
        size_t sz = 0;
        unsigned char *b = MagickGetImageBlob(w512, &sz);
        double t1 = now_ms();
        if (i >= warmup) times[i - warmup] = t1 - t0;
        lastPngSz = sz;
        MagickRelinquishMemory(b);
    }
    printf("BENCH|png_encode_512|%.3f|%zu\n", median(times, iters), lastPngSz);

    /* 6. PNG Decode 512x512 */
    for (int i = 0; i < warmup + iters; i++) {
        MagickWand *d = NewMagickWand();
        double t0 = now_ms();
        MagickReadImageBlob(d, pngBlob, pngLen);
        double t1 = now_ms();
        if (i >= warmup) times[i - warmup] = t1 - t0;
        if (i == warmup + iters - 1) {
            MagickExportImagePixels(d, 100, 100, 1, 1, "R", CharPixel, &chk);
        }
        DestroyMagickWand(d);
    }
    printf("BENCH|png_decode_512|%.3f|%u\n", median(times, iters), (unsigned)chk);

    MagickRelinquishMemory(pngBlob);
    DestroyMagickWand(w1080);
    DestroyMagickWand(w1024);
    DestroyMagickWand(ov1024);
    DestroyMagickWand(w512);
    free(p1080); free(p1024); free(o1024); free(p512);
    MagickWandTerminus();
    return 0;
}
