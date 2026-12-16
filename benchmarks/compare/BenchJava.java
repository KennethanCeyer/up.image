// Cross-language benchmark suite: Java 21 HotSpot JIT (DataBufferInt + ImageIO)
// Identical algorithms and deterministic inputs to up.image, C++, Rust, and Go.

import java.awt.image.BufferedImage;
import java.awt.image.DataBufferInt;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.util.Arrays;
import javax.imageio.ImageIO;

public class BenchJava {
    static class Img {
        final int w, h;
        final int[] px; // packed RGBA32: r | (g<<8) | (b<<16) | (a<<24)
        Img(int w, int h) { this.w = w; this.h = h; this.px = new int[w * h]; }
    }

    static Img makePattern(int w, int h) {
        Img img = new Img(w, h);
        for (int y = 0; y < h; y++) {
            int by = y >> 3;
            int row = y * w;
            for (int x = 0; x < w; x++) {
                int bx = x >> 3;
                int r, g, b;
                if (((bx + by) & 3) == 0) {
                    r = (bx * 37) & 255;
                    g = (by * 53) & 255;
                    b = ((bx + by) * 29) & 255;
                } else {
                    r = (x * 3 + y * 5) & 255;
                    g = ((x ^ y) * 7 + y) & 255;
                    b = (x * 11 + y * 13) & 255;
                }
                img.px[row + x] = r | (g << 8) | (b << 16) | (255 << 24);
            }
        }
        return img;
    }

    static Img makeOverlay(int w, int h) {
        Img img = new Img(w, h);
        for (int y = 0; y < h; y++) {
            int row = y * w;
            for (int x = 0; x < w; x++) {
                int r = (x * 5 + 31) & 255;
                int g = (y * 7 + 63) & 255;
                int b = ((x + y) * 3) & 255;
                int a = 128 + ((x + y) & 63);
                img.px[row + x] = r | (g << 8) | (b << 16) | (a << 24);
            }
        }
        return img;
    }

    static long checksumImg(Img img) {
        long s = 0;
        for (int p : img.px) {
            s += (p & 255) + ((p >>> 8) & 255) + ((p >>> 16) & 255) + ((p >>> 24) & 255);
        }
        return s;
    }

    static int clampI(int v, int lo, int hi) { return v < lo ? lo : (v > hi ? hi : v); }
    static int clampU8(int v) { return v < 0 ? 0 : (v > 255 ? 255 : v); }

    static Img gaussianBlur(Img src, double sigma) {
        int rad = Math.max(1, (int) Math.ceil(sigma * 2.5));
        int sz = rad * 2 + 1;
        float[] k = new float[sz];
        double inv2s2 = 1.0 / (2.0 * sigma * sigma), tot = 0.0;
        for (int i = -rad; i <= rad; i++) {
            double v = Math.exp(-(double)(i * i) * inv2s2);
            k[i + rad] = (float) v;
            tot += v;
        }
        for (int i = 0; i < sz; i++) k[i] = (float)(k[i] / tot);

        int w = src.w, h = src.h;
        Img tmp = new Img(w, h), out = new Img(w, h);
        int[] spx = src.px, tpx = tmp.px, opx = out.px;
        for (int y = 0; y < h; y++) {
            int row = y * w;
            for (int x = 0; x < w; x++) {
                float sr = 0, sg = 0, sb = 0, sa = 0;
                for (int d = -rad; d <= rad; d++) {
                    int p = spx[row + clampI(x + d, 0, w - 1)];
                    float wt = k[d + rad];
                    sr += (p & 255) * wt; sg += ((p >>> 8) & 255) * wt;
                    sb += ((p >>> 16) & 255) * wt; sa += ((p >>> 24) & 255) * wt;
                }
                tpx[row + x] = clampU8(Math.round(sr)) | (clampU8(Math.round(sg)) << 8)
                    | (clampU8(Math.round(sb)) << 16) | (clampU8(Math.round(sa)) << 24);
            }
        }
        for (int y = 0; y < h; y++) {
            int row = y * w;
            for (int x = 0; x < w; x++) {
                float sr = 0, sg = 0, sb = 0, sa = 0;
                for (int d = -rad; d <= rad; d++) {
                    int p = tpx[clampI(y + d, 0, h - 1) * w + x];
                    float wt = k[d + rad];
                    sr += (p & 255) * wt; sg += ((p >>> 8) & 255) * wt;
                    sb += ((p >>> 16) & 255) * wt; sa += ((p >>> 24) & 255) * wt;
                }
                opx[row + x] = clampU8(Math.round(sr)) | (clampU8(Math.round(sg)) << 8)
                    | (clampU8(Math.round(sb)) << 16) | (clampU8(Math.round(sa)) << 24);
            }
        }
        return out;
    }

    static Img sobelEdges(Img src) {
        int w = src.w, h = src.h;
        float[] luma = new float[w * h];
        int[] spx = src.px;
        for (int i = 0; i < spx.length; i++) {
            int p = spx[i];
            luma[i] = 0.2126f * (p & 255) + 0.7152f * ((p >>> 8) & 255) + 0.0722f * ((p >>> 16) & 255);
        }
        Img out = new Img(w, h);
        int[] opx = out.px;
        for (int y = 0; y < h; y++) {
            int ym = clampI(y - 1, 0, h - 1), yp = clampI(y + 1, 0, h - 1);
            for (int x = 0; x < w; x++) {
                int xm = clampI(x - 1, 0, w - 1), xp = clampI(x + 1, 0, w - 1);
                float p00 = luma[ym * w + xm], p10 = luma[ym * w + x], p20 = luma[ym * w + xp];
                float p01 = luma[y * w + xm],                          p21 = luma[y * w + xp];
                float p02 = luma[yp * w + xm], p12 = luma[yp * w + x], p22 = luma[yp * w + xp];
                float gx = -p00 + p20 - 2f * p01 + 2f * p21 - p02 + p22;
                float gy = -p00 - 2f * p10 - p20 + p02 + 2f * p12 + p22;
                int mag = clampU8((int) Math.round(Math.sqrt(gx * gx + gy * gy)));
                opx[y * w + x] = mag | (mag << 8) | (mag << 16) | (255 << 24);
            }
        }
        return out;
    }

    static Img resizeBilinear(Img src, int nw, int nh) {
        Img out = new Img(nw, nh);
        int[] spx = src.px, opx = out.px;
        float sx = (float) src.w / nw, sy = (float) src.h / nh;
        for (int y = 0; y < nh; y++) {
            float fy = (y + 0.5f) * sy - 0.5f;
            int y0 = (int) Math.floor(fy);
            float ty = fy - y0;
            int y1 = clampI(y0 + 1, 0, src.h - 1);
            y0 = clampI(y0, 0, src.h - 1);
            for (int x = 0; x < nw; x++) {
                float fx = (x + 0.5f) * sx - 0.5f;
                int x0 = (int) Math.floor(fx);
                float tx = fx - x0;
                int x1 = clampI(x0 + 1, 0, src.w - 1);
                x0 = clampI(x0, 0, src.w - 1);
                int p00 = spx[y0 * src.w + x0], p10 = spx[y0 * src.w + x1];
                int p01 = spx[y1 * src.w + x0], p11 = spx[y1 * src.w + x1];
                int res = 0;
                for (int c = 0; c < 4; c++) {
                    int sh = c * 8;
                    float v00 = (p00 >>> sh) & 255, v10 = (p10 >>> sh) & 255;
                    float v01 = (p01 >>> sh) & 255, v11 = (p11 >>> sh) & 255;
                    float top = v00 + (v10 - v00) * tx;
                    float bot = v01 + (v11 - v01) * tx;
                    res |= clampU8(Math.round(top + (bot - top) * ty)) << sh;
                }
                opx[y * nw + x] = res;
            }
        }
        return out;
    }

    static void alphaComposite(Img dst, Img src) {
        int[] dpx = dst.px, spx = src.px;
        for (int i = 0; i < dpx.length; i++) {
            int sp = spx[i];
            int sa = (sp >>> 24) & 255;
            if (sa == 0) continue;
            if (sa == 255) { dpx[i] = sp; continue; }
            int dp = dpx[i], inv = 255 - sa;
            int r = ((sp & 255) * sa + (dp & 255) * inv + 127) / 255;
            int g = (((sp >>> 8) & 255) * sa + ((dp >>> 8) & 255) * inv + 127) / 255;
            int b = (((sp >>> 16) & 255) * sa + ((dp >>> 16) & 255) * inv + 127) / 255;
            dpx[i] = r | (g << 8) | (b << 16) | (255 << 24);
        }
    }

    static byte[] qoiEncode(Img img) {
        int n = img.w * img.h;
        byte[] out = new byte[14 + n * 5 + 8];
        out[0] = 'q'; out[1] = 'o'; out[2] = 'i'; out[3] = 'f';
        out[4] = (byte)(img.w >>> 24); out[5] = (byte)(img.w >>> 16); out[6] = (byte)(img.w >>> 8); out[7] = (byte) img.w;
        out[8] = (byte)(img.h >>> 24); out[9] = (byte)(img.h >>> 16); out[10] = (byte)(img.h >>> 8); out[11] = (byte) img.h;
        out[12] = 4; out[13] = 0;
        int pos = 14;
        int[] idx = new int[64];
        int pr = 0, pg = 0, pb = 0, pa = 255, prev = 255 << 24, run = 0;
        int[] spx = img.px;
        for (int i = 0; i < n; i++) {
            int px = spx[i];
            if (px == prev) {
                run++;
                if (run == 62 || i == n - 1) { out[pos++] = (byte)(0xC0 | (run - 1)); run = 0; }
            } else {
                if (run > 0) { out[pos++] = (byte)(0xC0 | (run - 1)); run = 0; }
                int r = px & 255, g = (px >>> 8) & 255, b = (px >>> 16) & 255, a = (px >>> 24) & 255;
                int hp = (r * 3 + g * 5 + b * 7 + a * 11) & 63;
                if (idx[hp] == px) {
                    out[pos++] = (byte) hp;
                } else {
                    idx[hp] = px;
                    if (a == pa) {
                        byte vr = (byte)(r - pr), vg = (byte)(g - pg), vb = (byte)(b - pb);
                        byte vgr = (byte)(vr - vg), vgb = (byte)(vb - vg);
                        if (vr >= -2 && vr <= 1 && vg >= -2 && vg <= 1 && vb >= -2 && vb <= 1) {
                            out[pos++] = (byte)(0x40 | ((vr + 2) << 4) | ((vg + 2) << 2) | (vb + 2));
                        } else if (vg >= -32 && vg <= 31 && vgr >= -8 && vgr <= 7 && vgb >= -8 && vgb <= 7) {
                            out[pos++] = (byte)(0x80 | (vg + 32));
                            out[pos++] = (byte)(((vgr + 8) << 4) | (vgb + 8));
                        } else {
                            out[pos++] = (byte) 0xFE; out[pos++] = (byte) r; out[pos++] = (byte) g; out[pos++] = (byte) b;
                        }
                    } else {
                        out[pos++] = (byte) 0xFF; out[pos++] = (byte) r; out[pos++] = (byte) g; out[pos++] = (byte) b; out[pos++] = (byte) a;
                    }
                }
                prev = px; pr = r; pg = g; pb = b; pa = a;
            }
        }
        out[pos + 7] = 1;
        return Arrays.copyOf(out, pos + 8);
    }

    static Img qoiDecode(byte[] data) {
        int w = ((data[4] & 255) << 24) | ((data[5] & 255) << 16) | ((data[6] & 255) << 8) | (data[7] & 255);
        int h = ((data[8] & 255) << 24) | ((data[9] & 255) << 16) | ((data[10] & 255) << 8) | (data[11] & 255);
        Img out = new Img(w, h);
        int[] opx = out.px, idx = new int[64];
        int r = 0, g = 0, b = 0, a = 255, px = 255 << 24, run = 0;
        int pos = 14, endPos = data.length - 8;
        for (int i = 0; i < w * h; i++) {
            if (run > 0) {
                run--;
            } else if (pos < endPos) {
                int b1 = data[pos++] & 255;
                if (b1 == 0xFE) {
                    r = data[pos++] & 255; g = data[pos++] & 255; b = data[pos++] & 255;
                } else if (b1 == 0xFF) {
                    r = data[pos++] & 255; g = data[pos++] & 255; b = data[pos++] & 255; a = data[pos++] & 255;
                } else if ((b1 & 0xC0) == 0x00) {
                    int p = idx[b1];
                    r = p & 255; g = (p >>> 8) & 255; b = (p >>> 16) & 255; a = (p >>> 24) & 255;
                } else if ((b1 & 0xC0) == 0x40) {
                    r = (r + ((b1 >>> 4) & 3) - 2) & 255;
                    g = (g + ((b1 >>> 2) & 3) - 2) & 255;
                    b = (b + (b1 & 3) - 2) & 255;
                } else if ((b1 & 0xC0) == 0x80) {
                    int b2 = data[pos++] & 255;
                    int vg = (b1 & 63) - 32;
                    r = (r + vg - 8 + ((b2 >>> 4) & 15)) & 255;
                    g = (g + vg) & 255;
                    b = (b + vg - 8 + (b2 & 15)) & 255;
                } else {
                    run = b1 & 63;
                }
                px = r | (g << 8) | (b << 16) | (a << 24);
                idx[(r * 3 + g * 5 + b * 7 + a * 11) & 63] = px;
            }
            opx[i] = px;
        }
        return out;
    }

    static void report(String name, double[] s, long chk, int extra) {
        Arrays.sort(s);
        double med = s[s.length / 2];
        double p95 = s[(int)((s.length - 1) * 0.95)];
        System.out.printf("BENCH|%s|%.4f|%.4f|%d|%d%n", name, med, p95, chk, extra);
    }

    interface BenchAction { void run() throws Exception; }
    interface CheckFn { long check() throws Exception; }

    static void runBench(String name, int extra, int warmup, int iters, BenchAction fn, CheckFn chkFn) throws Exception {
        for (int w = 0; w < warmup; w++) fn.run();
        double[] samples = new double[iters];
        for (int it = 0; it < iters; it++) {
            long t0 = System.nanoTime();
            fn.run();
            samples[it] = (System.nanoTime() - t0) / 1e6;
        }
        report(name, samples, chkFn.check(), extra);
    }

    public static void main(String[] args) throws Exception {
        int warmup = 5, iters = 9;
        Img img1080 = makePattern(1920, 1080);
        Img img1024 = makePattern(1024, 1024);
        Img ov1024 = makeOverlay(1024, 1024);
        Img img512 = makePattern(512, 512);

        BufferedImage bi512 = new BufferedImage(512, 512, BufferedImage.TYPE_INT_ARGB);
        int[] biPx = ((DataBufferInt) bi512.getRaster().getDataBuffer()).getData();
        for (int i = 0; i < img512.px.length; i++) {
            int p = img512.px[i];
            biPx[i] = ((p >>> 24) << 24) | ((p & 255) << 16) | (((p >>> 8) & 255) << 8) | ((p >>> 16) & 255);
        }

        final Img[] res = new Img[1];
        runBench("gaussian_blur_1080p", 1920 * 1080, warmup, iters, () -> res[0] = gaussianBlur(img1080, 2.0), () -> checksumImg(res[0]));
        runBench("sobel_edges_1024", 1024 * 1024, warmup, iters, () -> res[0] = sobelEdges(img1024), () -> checksumImg(res[0]));
        runBench("resize_bilinear_1024", 512 * 512, warmup, iters, () -> res[0] = resizeBilinear(img1024, 512, 512), () -> checksumImg(res[0]));
        {
            for (int w = 0; w < warmup; w++) {
                Img b = new Img(img1024.w, img1024.h);
                System.arraycopy(img1024.px, 0, b.px, 0, img1024.px.length);
                alphaComposite(b, ov1024);
            }
            double[] samples = new double[iters];
            long chk = 0;
            for (int it = 0; it < iters; it++) {
                Img b = new Img(img1024.w, img1024.h);
                System.arraycopy(img1024.px, 0, b.px, 0, img1024.px.length);
                long t0 = System.nanoTime();
                alphaComposite(b, ov1024);
                samples[it] = (System.nanoTime() - t0) / 1e6;
                chk = checksumImg(b);
            }
            report("alpha_composite_1024", samples, chk, 1024 * 1024);
        }
        final byte[][] qoiHolder = new byte[1][];
        runBench("qoi_encode_1024", 1024 * 1024, warmup, iters, () -> qoiHolder[0] = qoiEncode(img1024), () -> qoiHolder[0].length);
        runBench("qoi_decode_1024", 1024 * 1024, warmup, iters, () -> res[0] = qoiDecode(qoiHolder[0]), () -> checksumImg(res[0]));

        final byte[][] pngHolder = new byte[1][];
        runBench("png_encode_512", 512 * 512, warmup, iters, () -> {
            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            ImageIO.write(bi512, "png", baos);
            pngHolder[0] = baos.toByteArray();
        }, () -> pngHolder[0].length);
        final BufferedImage[] decHolder = new BufferedImage[1];
        runBench("png_decode_512", 512 * 512, warmup, iters, () -> {
            decHolder[0] = ImageIO.read(new ByteArrayInputStream(pngHolder[0]));
        }, () -> {
            BufferedImage dec = decHolder[0];
            long s = 0;
            for (int y = 0; y < dec.getHeight(); y++) {
                for (int x = 0; x < dec.getWidth(); x++) {
                    int argb = dec.getRGB(x, y);
                    s += ((argb >>> 16) & 255) + ((argb >>> 8) & 255) + (argb & 255) + ((argb >>> 24) & 255);
                }
            }
            return s;
        });
    }
}
