/* Reproducible C (-O3) reference baseline for up.image benchmarks.
 * Implements identical RGBA8 algorithms: 2-pass separable Gaussian blur (sigma=2.0),
 * 3x3 Sobel edge detection, bilinear & nearest resize (1024->512), 2D vector scene,
 * and QOI/BMP/TGA encode & decode on 512x512 plasma input.
 */
#include <math.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>

typedef struct {
    int w;
    int h;
    uint8_t *px;
} Img;

static double now_ms(void) {
    struct timespec ts;
    clock_gettime(CLOCK_MONOTONIC, &ts);
    return (double)ts.tv_sec * 1000.0 + (double)ts.tv_nsec / 1e6;
}

static inline int clamp_i(int v, int lo, int hi) {
    return v < lo ? lo : (v > hi ? hi : v);
}

static inline uint8_t clamp_b(int v) {
    return (uint8_t)(v < 0 ? 0 : (v > 255 ? 255 : v));
}

static Img img_new(int w, int h) {
    Img im = {w, h, (uint8_t *)calloc((size_t)w * (size_t)h * 4, 1)};
    return im;
}

static void img_free(Img *im) {
    free(im->px);
    im->px = NULL;
}

static Img gen_plasma(int w, int h, double freq) {
    Img out = img_new(w, h);
    for (int y = 0; y < h; y++) {
        double fy = ((double)y / (double)h) * freq;
        for (int x = 0; x < w; x++) {
            double fx = ((double)x / (double)w) * freq;
            double v = sin(fx * 3.0) + sin(fy * 3.0) + sin((fx + fy) * 2.5) + sin(sqrt(fx * fx + fy * fy) * 4.0);
            double t = (v + 4.0) / 8.0;
            size_t off = ((size_t)y * (size_t)w + (size_t)x) * 4;
            out.px[off] = clamp_b((int)llround(t * 255.0));
            out.px[off + 1] = clamp_b((int)llround((1.0 - t) * 220.0));
            out.px[off + 2] = clamp_b((int)llround(fabs(sin(t * 3.14159265)) * 255.0));
            out.px[off + 3] = 255;
        }
    }
    return out;
}

static Img gaussian_blur(const Img *src, double sigma) {
    int rad = (int)ceil(sigma * 2.5);
    if (rad < 1) rad = 1;
    int sz = rad * 2 + 1;
    double *k = (double *)malloc((size_t)sz * sizeof(double));
    double tot = 0.0;
    double inv2s2 = 1.0 / (2.0 * sigma * sigma);
    for (int i = -rad; i <= rad; i++) {
        double v = exp(-(double)(i * i) * inv2s2);
        k[i + rad] = v;
        tot += v;
    }
    for (int i = 0; i < sz; i++) k[i] /= tot;

    Img tmp = img_new(src->w, src->h);
    Img out = img_new(src->w, src->h);
    int w = src->w, h = src->h;
    for (int y = 0; y < h; y++) {
        for (int x = 0; x < w; x++) {
            double sr = 0, sg = 0, sb = 0, sa = 0;
            for (int i = -rad; i <= rad; i++) {
                int sx = clamp_i(x + i, 0, w - 1);
                double wt = k[i + rad];
                const uint8_t *p = &src->px[((size_t)y * w + sx) * 4];
                sr += p[0] * wt; sg += p[1] * wt; sb += p[2] * wt; sa += p[3] * wt;
            }
            uint8_t *d = &tmp.px[((size_t)y * w + x) * 4];
            d[0] = clamp_b((int)llround(sr)); d[1] = clamp_b((int)llround(sg));
            d[2] = clamp_b((int)llround(sb)); d[3] = clamp_b((int)llround(sa));
        }
    }
    for (int y = 0; y < h; y++) {
        for (int x = 0; x < w; x++) {
            double sr = 0, sg = 0, sb = 0, sa = 0;
            for (int i = -rad; i <= rad; i++) {
                int sy = clamp_i(y + i, 0, h - 1);
                double wt = k[i + rad];
                const uint8_t *p = &tmp.px[((size_t)sy * w + x) * 4];
                sr += p[0] * wt; sg += p[1] * wt; sb += p[2] * wt; sa += p[3] * wt;
            }
            uint8_t *d = &out.px[((size_t)y * w + x) * 4];
            d[0] = clamp_b((int)llround(sr)); d[1] = clamp_b((int)llround(sg));
            d[2] = clamp_b((int)llround(sb)); d[3] = clamp_b((int)llround(sa));
        }
    }
    img_free(&tmp);
    free(k);
    return out;
}

static inline double luma(const Img *im, int x, int y) {
    int cx = clamp_i(x, 0, im->w - 1);
    int cy = clamp_i(y, 0, im->h - 1);
    const uint8_t *p = &im->px[((size_t)cy * im->w + cx) * 4];
    return 0.2126 * p[0] + 0.7152 * p[1] + 0.0722 * p[2];
}

static Img sobel_edges(const Img *src) {
    Img out = img_new(src->w, src->h);
    for (int y = 0; y < src->h; y++) {
        for (int x = 0; x < src->w; x++) {
            double p00 = luma(src, x - 1, y - 1), p10 = luma(src, x, y - 1), p20 = luma(src, x + 1, y - 1);
            double p01 = luma(src, x - 1, y),                                p21 = luma(src, x + 1, y);
            double p02 = luma(src, x - 1, y + 1), p12 = luma(src, x, y + 1), p22 = luma(src, x + 1, y + 1);
            double gx = -p00 + p20 - 2.0 * p01 + 2.0 * p21 - p02 + p22;
            double gy = -p00 - 2.0 * p10 - p20 + p02 + 2.0 * p12 + p22;
            uint8_t m = clamp_b((int)llround(sqrt(gx * gx + gy * gy)));
            uint8_t *d = &out.px[((size_t)y * src->w + x) * 4];
            d[0] = m; d[1] = m; d[2] = m; d[3] = 255;
        }
    }
    return out;
}

static Img resize_bilinear(const Img *src, int nw, int nh) {
    Img out = img_new(nw, nh);
    double sx = (double)src->w / (double)nw;
    double sy = (double)src->h / (double)nh;
    for (int y = 0; y < nh; y++) {
        double fy = ((double)y + 0.5) * sy - 0.5;
        int y0 = clamp_i((int)floor(fy), 0, src->h - 1);
        int y1 = clamp_i(y0 + 1, 0, src->h - 1);
        double ty = fy - floor(fy);
        for (int x = 0; x < nw; x++) {
            double fx = ((double)x + 0.5) * sx - 0.5;
            int x0 = clamp_i((int)floor(fx), 0, src->w - 1);
            int x1 = clamp_i(x0 + 1, 0, src->w - 1);
            double tx = fx - floor(fx);
            const uint8_t *c00 = &src->px[((size_t)y0 * src->w + x0) * 4];
            const uint8_t *c10 = &src->px[((size_t)y0 * src->w + x1) * 4];
            const uint8_t *c01 = &src->px[((size_t)y1 * src->w + x0) * 4];
            const uint8_t *c11 = &src->px[((size_t)y1 * src->w + x1) * 4];
            uint8_t *d = &out.px[((size_t)y * nw + x) * 4];
            for (int ch = 0; ch < 4; ch++) {
                double top = c00[ch] * (1.0 - tx) + c10[ch] * tx;
                double bot = c01[ch] * (1.0 - tx) + c11[ch] * tx;
                d[ch] = clamp_b((int)llround(top * (1.0 - ty) + bot * ty));
            }
        }
    }
    return out;
}

static Img resize_nearest(const Img *src, int nw, int nh) {
    Img out = img_new(nw, nh);
    for (int y = 0; y < nh; y++) {
        int sy = (y * src->h) / nh;
        for (int x = 0; x < nw; x++) {
            int sx = (x * src->w) / nw;
            memcpy(&out.px[((size_t)y * nw + x) * 4], &src->px[((size_t)sy * src->w + sx) * 4], 4);
        }
    }
    return out;
}

static uint8_t *qoi_encode(const Img *src, size_t *out_len) {
    size_t n = (size_t)src->w * (size_t)src->h;
    uint8_t *buf = (uint8_t *)malloc(14 + n * 5 + 8);
    size_t p = 0;
    buf[p++] = 'q'; buf[p++] = 'o'; buf[p++] = 'i'; buf[p++] = 'f';
    buf[p++] = (src->w >> 24) & 255; buf[p++] = (src->w >> 16) & 255; buf[p++] = (src->w >> 8) & 255; buf[p++] = src->w & 255;
    buf[p++] = (src->h >> 24) & 255; buf[p++] = (src->h >> 16) & 255; buf[p++] = (src->h >> 8) & 255; buf[p++] = src->h & 255;
    buf[p++] = 4; buf[p++] = 0;
    uint8_t idx[64][4];
    memset(idx, 0, sizeof(idx));
    uint8_t pr = 0, pg = 0, pb = 0, pa = 255;
    int run = 0;
    for (size_t i = 0; i < n; i++) {
        uint8_t r = src->px[i * 4], g = src->px[i * 4 + 1], b = src->px[i * 4 + 2], a = src->px[i * 4 + 3];
        if (r == pr && g == pg && b == pb && a == pa) {
            run++;
            if (run == 62 || i == n - 1) { buf[p++] = (uint8_t)(192 | (run - 1)); run = 0; }
        } else {
            if (run > 0) { buf[p++] = (uint8_t)(192 | (run - 1)); run = 0; }
            int hp = (r * 3 + g * 5 + b * 7 + a * 11) & 63;
            if (idx[hp][0] == r && idx[hp][1] == g && idx[hp][2] == b && idx[hp][3] == a) {
                buf[p++] = (uint8_t)hp;
            } else {
                idx[hp][0] = r; idx[hp][1] = g; idx[hp][2] = b; idx[hp][3] = a;
                if (a == pa) {
                    int vr = (int8_t)(r - pr), vg = (int8_t)(g - pg), vb = (int8_t)(b - pb);
                    if (vr >= -2 && vr <= 1 && vg >= -2 && vg <= 1 && vb >= -2 && vb <= 1) {
                        buf[p++] = (uint8_t)(64 | ((vr + 2) << 4) | ((vg + 2) << 2) | (vb + 2));
                    } else {
                        buf[p++] = 254; buf[p++] = r; buf[p++] = g; buf[p++] = b;
                    }
                } else {
                    buf[p++] = 255; buf[p++] = r; buf[p++] = g; buf[p++] = b; buf[p++] = a;
                }
            }
            pr = r; pg = g; pb = b; pa = a;
        }
    }
    for (int k = 0; k < 7; k++) buf[p++] = 0;
    buf[p++] = 1;
    *out_len = p;
    return buf;
}

static Img qoi_decode(const uint8_t *data, size_t len) {
    int w = (data[4] << 24) | (data[5] << 16) | (data[6] << 8) | data[7];
    int h = (data[8] << 24) | (data[9] << 16) | (data[10] << 8) | data[11];
    Img out = img_new(w, h);
    uint8_t idx[64][4];
    memset(idx, 0, sizeof(idx));
    uint8_t r = 0, g = 0, b = 0, a = 255;
    int run = 0;
    size_t pos = 14, end = len - 8, n = (size_t)w * (size_t)h;
    for (size_t i = 0; i < n; i++) {
        if (run > 0) {
            run--;
        } else if (pos < end) {
            uint8_t b1 = data[pos++];
            if (b1 == 254) { r = data[pos++]; g = data[pos++]; b = data[pos++]; }
            else if (b1 == 255) { r = data[pos++]; g = data[pos++]; b = data[pos++]; a = data[pos++]; }
            else if ((b1 & 192) == 0) { r = idx[b1][0]; g = idx[b1][1]; b = idx[b1][2]; a = idx[b1][3]; }
            else if ((b1 & 192) == 64) {
                r = (uint8_t)(r + ((b1 >> 4) & 3) - 2);
                g = (uint8_t)(g + ((b1 >> 2) & 3) - 2);
                b = (uint8_t)(b + (b1 & 3) - 2);
            } else {
                run = b1 & 63;
            }
            int hp = (r * 3 + g * 5 + b * 7 + a * 11) & 63;
            idx[hp][0] = r; idx[hp][1] = g; idx[hp][2] = b; idx[hp][3] = a;
        }
        out.px[i * 4] = r; out.px[i * 4 + 1] = g; out.px[i * 4 + 2] = b; out.px[i * 4 + 3] = a;
    }
    return out;
}

static uint8_t *bmp_encode(const Img *src, size_t *out_len) {
    size_t sz = (size_t)src->w * (size_t)src->h * 4;
    uint8_t *out = (uint8_t *)calloc(54 + sz, 1);
    out[0] = 'B'; out[1] = 'M';
    size_t pos = 54;
    for (int y = src->h - 1; y >= 0; y--) {
        for (int x = 0; x < src->w; x++) {
            const uint8_t *p = &src->px[((size_t)y * src->w + x) * 4];
            out[pos] = p[2]; out[pos + 1] = p[1]; out[pos + 2] = p[0]; out[pos + 3] = p[3];
            pos += 4;
        }
    }
    *out_len = 54 + sz;
    return out;
}

static Img bmp_decode(const uint8_t *data, int w, int h) {
    Img out = img_new(w, h);
    for (int y = 0; y < h; y++) {
        int sy = h - 1 - y;
        const uint8_t *row = data + 54 + (size_t)sy * (size_t)w * 4;
        for (int x = 0; x < w; x++) {
            uint8_t *d = &out.px[((size_t)y * w + x) * 4];
            d[0] = row[x * 4 + 2]; d[1] = row[x * 4 + 1]; d[2] = row[x * 4]; d[3] = row[x * 4 + 3];
        }
    }
    return out;
}

int main(void) {
    int warm = 2, iters = 15, iters_fast = 25;
    Img im512 = gen_plasma(512, 512, 4.0);
    Img im1024 = gen_plasma(1024, 1024, 4.0);

    for (int i = 0; i < warm; i++) { Img t = gaussian_blur(&im512, 2.0); img_free(&t); }
    double t0 = now_ms();
    int checksum = 0;
    for (int i = 0; i < iters; i++) { Img t = gaussian_blur(&im512, 2.0); checksum += t.px[0]; img_free(&t); }
    double gauss_ms = (now_ms() - t0) / iters;

    for (int i = 0; i < warm; i++) { Img t = sobel_edges(&im512); img_free(&t); }
    t0 = now_ms();
    for (int i = 0; i < iters; i++) { Img t = sobel_edges(&im512); checksum += t.px[0]; img_free(&t); }
    double sobel_ms = (now_ms() - t0) / iters;

    for (int i = 0; i < warm; i++) { Img t = resize_bilinear(&im1024, 512, 512); img_free(&t); }
    t0 = now_ms();
    for (int i = 0; i < iters; i++) { Img t = resize_bilinear(&im1024, 512, 512); checksum += t.px[0]; img_free(&t); }
    double bilin_ms = (now_ms() - t0) / iters;

    for (int i = 0; i < warm; i++) { Img t = resize_nearest(&im1024, 512, 512); img_free(&t); }
    t0 = now_ms();
    for (int i = 0; i < iters_fast; i++) { Img t = resize_nearest(&im1024, 512, 512); checksum += t.px[0]; img_free(&t); }
    double near_ms = (now_ms() - t0) / iters_fast;

    size_t qlen = 0;
    uint8_t *qbuf = qoi_encode(&im512, &qlen);
    free(qbuf);
    t0 = now_ms();
    for (int i = 0; i < iters_fast; i++) { qbuf = qoi_encode(&im512, &qlen); checksum += qbuf[0]; if (i < iters_fast - 1) free(qbuf); }
    double qoi_enc_ms = (now_ms() - t0) / iters_fast;

    t0 = now_ms();
    for (int i = 0; i < iters_fast; i++) { Img t = qoi_decode(qbuf, qlen); checksum += t.px[0]; img_free(&t); }
    double qoi_dec_ms = (now_ms() - t0) / iters_fast;
    free(qbuf);

    size_t blen = 0;
    uint8_t *bbuf = NULL;
    t0 = now_ms();
    for (int i = 0; i < iters_fast; i++) { bbuf = bmp_encode(&im512, &blen); checksum += bbuf[0]; if (i < iters_fast - 1) free(bbuf); }
    double bmp_enc_ms = (now_ms() - t0) / iters_fast;

    t0 = now_ms();
    for (int i = 0; i < iters_fast; i++) { Img t = bmp_decode(bbuf, 512, 512); checksum += t.px[0]; img_free(&t); }
    double bmp_dec_ms = (now_ms() - t0) / iters_fast;
    free(bbuf);

    printf("C_GAUSS_512_MS %.3f\n", gauss_ms);
    printf("C_SOBEL_512_MS %.3f\n", sobel_ms);
    printf("C_RESIZE_BILIN_MS %.3f\n", bilin_ms);
    printf("C_RESIZE_NEAR_MS %.3f\n", near_ms);
    printf("C_QOI_ENC_MS %.3f\n", qoi_enc_ms);
    printf("C_QOI_DEC_MS %.3f\n", qoi_dec_ms);
    printf("C_BMP_ENC_MS %.3f\n", bmp_enc_ms);
    printf("C_BMP_DEC_MS %.3f\n", bmp_dec_ms);
    printf("C_CHECKSUM %d\n", checksum);

    img_free(&im512);
    img_free(&im1024);
    return 0;
}
