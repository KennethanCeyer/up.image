// Cross-language benchmark suite: C++20 (-O3 -march=native)
// Identical algorithms and deterministic inputs to up.image, Rust, Go, and Java.

#include <algorithm>
#include <chrono>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <vector>

struct Image {
    int w, h;
    std::vector<uint8_t> px;
    Image(int w_, int h_) : w(w_), h(h_), px(size_t(w_) * h_ * 4, 0) {}
};

static Image make_pattern(int w, int h) {
    Image img(w, h);
    for (int y = 0; y < h; ++y) {
        int by = y >> 3;
        for (int x = 0; x < w; ++x) {
            int bx = x >> 3;
            uint8_t r, g, b;
            if (((bx + by) & 3) == 0) {
                r = uint8_t((bx * 37) & 255);
                g = uint8_t((by * 53) & 255);
                b = uint8_t(((bx + by) * 29) & 255);
            } else {
                r = uint8_t((x * 3 + y * 5) & 255);
                g = uint8_t(((x ^ y) * 7 + y) & 255);
                b = uint8_t((x * 11 + y * 13) & 255);
            }
            size_t off = (size_t(y) * w + x) * 4;
            img.px[off] = r; img.px[off + 1] = g; img.px[off + 2] = b; img.px[off + 3] = 255;
        }
    }
    return img;
}

static Image make_overlay(int w, int h) {
    Image img(w, h);
    for (int y = 0; y < h; ++y) {
        for (int x = 0; x < w; ++x) {
            size_t off = (size_t(y) * w + x) * 4;
            img.px[off] = uint8_t((x * 5 + 31) & 255);
            img.px[off + 1] = uint8_t((y * 7 + 63) & 255);
            img.px[off + 2] = uint8_t(((x + y) * 3) & 255);
            img.px[off + 3] = uint8_t(128 + ((x + y) & 63));
        }
    }
    return img;
}

static uint64_t checksum_img(const Image& img) {
    uint64_t s = 0;
    for (uint8_t v : img.px) s += v;
    return s;
}

static inline int clampi(int v, int lo, int hi) {
    return v < lo ? lo : (v > hi ? hi : v);
}

static inline uint8_t clamp_u8(int v) {
    return v < 0 ? 0 : (v > 255 ? 255 : uint8_t(v));
}

static Image gaussian_blur(const Image& src, double sigma) {
    int rad = std::max(1, int(std::ceil(sigma * 2.5)));
    int sz = rad * 2 + 1;
    std::vector<float> k(sz);
    double tot = 0.0, inv2s2 = 1.0 / (2.0 * sigma * sigma);
    for (int i = -rad; i <= rad; ++i) {
        double v = std::exp(-double(i * i) * inv2s2);
        k[i + rad] = float(v);
        tot += v;
    }
    for (int i = 0; i < sz; ++i) k[i] = float(k[i] / tot);

    int w = src.w, h = src.h;
    Image tmp(w, h), out(w, h);
    for (int y = 0; y < h; ++y) {
        size_t row = size_t(y) * w;
        for (int x = 0; x < w; ++x) {
            float sr = 0, sg = 0, sb = 0, sa = 0;
            for (int d = -rad; d <= rad; ++d) {
                int sx = clampi(x + d, 0, w - 1);
                float wt = k[d + rad];
                size_t off = (row + sx) * 4;
                sr += src.px[off] * wt;
                sg += src.px[off + 1] * wt;
                sb += src.px[off + 2] * wt;
                sa += src.px[off + 3] * wt;
            }
            size_t doff = (row + x) * 4;
            tmp.px[doff] = clamp_u8(int(std::lround(sr)));
            tmp.px[doff + 1] = clamp_u8(int(std::lround(sg)));
            tmp.px[doff + 2] = clamp_u8(int(std::lround(sb)));
            tmp.px[doff + 3] = clamp_u8(int(std::lround(sa)));
        }
    }
    for (int y = 0; y < h; ++y) {
        for (int x = 0; x < w; ++x) {
            float sr = 0, sg = 0, sb = 0, sa = 0;
            for (int d = -rad; d <= rad; ++d) {
                int sy = clampi(y + d, 0, h - 1);
                float wt = k[d + rad];
                size_t off = (size_t(sy) * w + x) * 4;
                sr += tmp.px[off] * wt;
                sg += tmp.px[off + 1] * wt;
                sb += tmp.px[off + 2] * wt;
                sa += tmp.px[off + 3] * wt;
            }
            size_t doff = (size_t(y) * w + x) * 4;
            out.px[doff] = clamp_u8(int(std::lround(sr)));
            out.px[doff + 1] = clamp_u8(int(std::lround(sg)));
            out.px[doff + 2] = clamp_u8(int(std::lround(sb)));
            out.px[doff + 3] = clamp_u8(int(std::lround(sa)));
        }
    }
    return out;
}

static Image sobel_edges(const Image& src) {
    int w = src.w, h = src.h;
    std::vector<float> luma(size_t(w) * h);
    for (size_t i = 0; i < luma.size(); ++i) {
        size_t o = i * 4;
        luma[i] = 0.2126f * src.px[o] + 0.7152f * src.px[o + 1] + 0.0722f * src.px[o + 2];
    }
    Image out(w, h);
    for (int y = 0; y < h; ++y) {
        int ym = clampi(y - 1, 0, h - 1), yp = clampi(y + 1, 0, h - 1);
        for (int x = 0; x < w; ++x) {
            int xm = clampi(x - 1, 0, w - 1), xp = clampi(x + 1, 0, w - 1);
            float p00 = luma[size_t(ym) * w + xm], p10 = luma[size_t(ym) * w + x], p20 = luma[size_t(ym) * w + xp];
            float p01 = luma[size_t(y) * w + xm],                                   p21 = luma[size_t(y) * w + xp];
            float p02 = luma[size_t(yp) * w + xm], p12 = luma[size_t(yp) * w + x], p22 = luma[size_t(yp) * w + xp];
            float gx = -p00 + p20 - 2.0f * p01 + 2.0f * p21 - p02 + p22;
            float gy = -p00 - 2.0f * p10 - p20 + p02 + 2.0f * p12 + p22;
            uint8_t mag = clamp_u8(int(std::lround(std::sqrt(gx * gx + gy * gy))));
            size_t o = (size_t(y) * w + x) * 4;
            out.px[o] = mag; out.px[o + 1] = mag; out.px[o + 2] = mag; out.px[o + 3] = 255;
        }
    }
    return out;
}

static Image resize_bilinear(const Image& src, int nw, int nh) {
    Image out(nw, nh);
    float sx = float(src.w) / float(nw), sy = float(src.h) / float(nh);
    for (int y = 0; y < nh; ++y) {
        float fy = (y + 0.5f) * sy - 0.5f;
        int y0 = int(std::floor(fy)), y1 = y0 + 1;
        float ty = fy - y0;
        y0 = clampi(y0, 0, src.h - 1); y1 = clampi(y1, 0, src.h - 1);
        for (int x = 0; x < nw; ++x) {
            float fx = (x + 0.5f) * sx - 0.5f;
            int x0 = int(std::floor(fx)), x1 = x0 + 1;
            float tx = fx - x0;
            x0 = clampi(x0, 0, src.w - 1); x1 = clampi(x1, 0, src.w - 1);
            size_t o00 = (size_t(y0) * src.w + x0) * 4;
            size_t o10 = (size_t(y0) * src.w + x1) * 4;
            size_t o01 = (size_t(y1) * src.w + x0) * 4;
            size_t o11 = (size_t(y1) * src.w + x1) * 4;
            size_t od = (size_t(y) * nw + x) * 4;
            for (int c = 0; c < 4; ++c) {
                float top = src.px[o00 + c] + (src.px[o10 + c] - src.px[o00 + c]) * tx;
                float bot = src.px[o01 + c] + (src.px[o11 + c] - src.px[o01 + c]) * tx;
                out.px[od + c] = clamp_u8(int(std::lround(top + (bot - top) * ty)));
            }
        }
    }
    return out;
}

static void alpha_composite(Image& dst, const Image& src) {
    size_t n = size_t(dst.w) * dst.h;
    for (size_t i = 0; i < n; ++i) {
        size_t o = i * 4;
        int sa = src.px[o + 3];
        if (sa == 0) continue;
        if (sa == 255) {
            dst.px[o] = src.px[o]; dst.px[o + 1] = src.px[o + 1];
            dst.px[o + 2] = src.px[o + 2]; dst.px[o + 3] = 255;
            continue;
        }
        int inv = 255 - sa;
        dst.px[o] = uint8_t((src.px[o] * sa + dst.px[o] * inv + 127) / 255);
        dst.px[o + 1] = uint8_t((src.px[o + 1] * sa + dst.px[o + 1] * inv + 127) / 255);
        dst.px[o + 2] = uint8_t((src.px[o + 2] * sa + dst.px[o + 2] * inv + 127) / 255);
        dst.px[o + 3] = 255;
    }
}

static std::vector<uint8_t> qoi_encode(const Image& img) {
    size_t n = size_t(img.w) * img.h;
    std::vector<uint8_t> out;
    out.reserve(14 + n * 5 + 8);
    out.push_back('q'); out.push_back('o'); out.push_back('i'); out.push_back('f');
    out.push_back((img.w >> 24) & 255); out.push_back((img.w >> 16) & 255); out.push_back((img.w >> 8) & 255); out.push_back(img.w & 255);
    out.push_back((img.h >> 24) & 255); out.push_back((img.h >> 16) & 255); out.push_back((img.h >> 8) & 255); out.push_back(img.h & 255);
    out.push_back(4); out.push_back(0);

    uint32_t idx[64] = {0};
    uint8_t pr = 0, pg = 0, pb = 0, pa = 255;
    int run = 0;
    for (size_t i = 0; i < n; ++i) {
        size_t o = i * 4;
        uint8_t r = img.px[o], g = img.px[o + 1], b = img.px[o + 2], a = img.px[o + 3];
        if (r == pr && g == pg && b == pb && a == pa) {
            run++;
            if (run == 62 || i == n - 1) { out.push_back(uint8_t(0xC0 | (run - 1))); run = 0; }
        } else {
            if (run > 0) { out.push_back(uint8_t(0xC0 | (run - 1))); run = 0; }
            uint32_t px = uint32_t(r) | (uint32_t(g) << 8) | (uint32_t(b) << 16) | (uint32_t(a) << 24);
            int hp = (r * 3 + g * 5 + b * 7 + a * 11) & 63;
            if (idx[hp] == px) {
                out.push_back(uint8_t(hp));
            } else {
                idx[hp] = px;
                if (a == pa) {
                    int8_t vr = int8_t(r - pr), vg = int8_t(g - pg), vb = int8_t(b - pb);
                    int8_t vgr = int8_t(vr - vg), vgb = int8_t(vb - vg);
                    if (vr >= -2 && vr <= 1 && vg >= -2 && vg <= 1 && vb >= -2 && vb <= 1) {
                        out.push_back(uint8_t(0x40 | ((vr + 2) << 4) | ((vg + 2) << 2) | (vb + 2)));
                    } else if (vg >= -32 && vg <= 31 && vgr >= -8 && vgr <= 7 && vgb >= -8 && vgb <= 7) {
                        out.push_back(uint8_t(0x80 | (vg + 32)));
                        out.push_back(uint8_t(((vgr + 8) << 4) | (vgb + 8)));
                    } else {
                        out.push_back(0xFE); out.push_back(r); out.push_back(g); out.push_back(b);
                    }
                } else {
                    out.push_back(0xFF); out.push_back(r); out.push_back(g); out.push_back(b); out.push_back(a);
                }
            }
            pr = r; pg = g; pb = b; pa = a;
        }
    }
    for (int k = 0; k < 7; ++k) out.push_back(0);
    out.push_back(1);
    return out;
}

static Image qoi_decode(const std::vector<uint8_t>& data) {
    int w = (data[4] << 24) | (data[5] << 16) | (data[6] << 8) | data[7];
    int h = (data[8] << 24) | (data[9] << 16) | (data[10] << 8) | data[11];
    Image out(w, h);
    uint32_t idx[64] = {0};
    uint8_t r = 0, g = 0, b = 0, a = 255;
    int run = 0;
    size_t pos = 14, endPos = data.size() - 8, n = size_t(w) * h;
    for (size_t i = 0; i < n; ++i) {
        if (run > 0) {
            run--;
        } else if (pos < endPos) {
            uint8_t b1 = data[pos++];
            if (b1 == 0xFE) { r = data[pos++]; g = data[pos++]; b = data[pos++]; }
            else if (b1 == 0xFF) { r = data[pos++]; g = data[pos++]; b = data[pos++]; a = data[pos++]; }
            else if ((b1 & 0xC0) == 0x00) {
                uint32_t p = idx[b1];
                r = p & 255; g = (p >> 8) & 255; b = (p >> 16) & 255; a = (p >> 24) & 255;
            } else if ((b1 & 0xC0) == 0x40) {
                r += ((b1 >> 4) & 3) - 2; g += ((b1 >> 2) & 3) - 2; b += (b1 & 3) - 2;
            } else if ((b1 & 0xC0) == 0x80) {
                uint8_t b2 = data[pos++];
                int vg = (b1 & 63) - 32;
                r += vg - 8 + ((b2 >> 4) & 15); g += vg; b += vg - 8 + (b2 & 15);
            } else {
                run = b1 & 63;
            }
            int hp = (r * 3 + g * 5 + b * 7 + a * 11) & 63;
            idx[hp] = uint32_t(r) | (uint32_t(g) << 8) | (uint32_t(b) << 16) | (uint32_t(a) << 24);
        }
        size_t o = i * 4;
        out.px[o] = r; out.px[o + 1] = g; out.px[o + 2] = b; out.px[o + 3] = a;
    }
    return out;
}

static void report(const char* name, std::vector<double>& s, uint64_t chk, size_t extra) {
    std::sort(s.begin(), s.end());
    double med = s[s.size() / 2];
    double p95 = s[size_t((s.size() - 1) * 0.95)];
    std::printf("BENCH|%s|%.4f|%.4f|%llu|%zu\n", name, med, p95, (unsigned long long)chk, extra);
}

int main() {
    using clk = std::chrono::steady_clock;
    const int warmup = 3, iters = 9;
    Image img1080 = make_pattern(1920, 1080);
    Image img1024 = make_pattern(1024, 1024);
    Image ov1024 = make_overlay(1024, 1024);

    auto run_bench = [&](const char* name, size_t extra, auto fn, auto check_fn) {
        for (int w = 0; w < warmup; ++w) fn();
        std::vector<double> samples(iters);
        for (int it = 0; it < iters; ++it) {
            auto t0 = clk::now();
            fn();
            auto t1 = clk::now();
            samples[it] = std::chrono::duration<double, std::milli>(t1 - t0).count();
        }
        report(name, samples, check_fn(), extra);
    };

    Image res(1, 1);
    run_bench("gaussian_blur_1080p", 1920 * 1080, [&]() { res = gaussian_blur(img1080, 2.0); }, [&]() { return checksum_img(res); });
    run_bench("sobel_edges_1024", 1024 * 1024, [&]() { res = sobel_edges(img1024); }, [&]() { return checksum_img(res); });
    run_bench("resize_bilinear_1024", 512 * 512, [&]() { res = resize_bilinear(img1024, 512, 512); }, [&]() { return checksum_img(res); });
    {
        for (int w = 0; w < warmup; ++w) { Image b = img1024; alpha_composite(b, ov1024); }
        std::vector<double> samples(iters);
        uint64_t chk = 0;
        for (int it = 0; it < iters; ++it) {
            Image b = img1024;
            auto t0 = clk::now();
            alpha_composite(b, ov1024);
            auto t1 = clk::now();
            samples[it] = std::chrono::duration<double, std::milli>(t1 - t0).count();
            chk = checksum_img(b);
        }
        report("alpha_composite_1024", samples, chk, 1024 * 1024);
    }
    std::vector<uint8_t> qoiBytes;
    run_bench("qoi_encode_1024", 1024 * 1024, [&]() { qoiBytes = qoi_encode(img1024); }, [&]() { return uint64_t(qoiBytes.size()); });
    run_bench("qoi_decode_1024", 1024 * 1024, [&]() { res = qoi_decode(qoiBytes); }, [&]() { return checksum_img(res); });
    return 0;
}
