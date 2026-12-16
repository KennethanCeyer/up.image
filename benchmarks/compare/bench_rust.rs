// Cross-language benchmark suite: Rust (rustc -C opt-level=3 -C target-cpu=native)
// Identical algorithms and deterministic inputs to up.image, C++, Go, and Java.

use std::time::Instant;

#[derive(Clone)]
struct Image {
    w: usize,
    h: usize,
    px: Vec<u8>,
}

impl Image {
    fn new(w: usize, h: usize) -> Self {
        Self { w, h, px: vec![0u8; w * h * 4] }
    }
}

fn make_pattern(w: usize, h: usize) -> Image {
    let mut img = Image::new(w, h);
    for y in 0..h {
        let by = y >> 3;
        for x in 0..w {
            let bx = x >> 3;
            let (r, g, b) = if ((bx + by) & 3) == 0 {
                (((bx * 37) & 255) as u8, ((by * 53) & 255) as u8, (((bx + by) * 29) & 255) as u8)
            } else {
                (((x * 3 + y * 5) & 255) as u8, (((x ^ y) * 7 + y) & 255) as u8, ((x * 11 + y * 13) & 255) as u8)
            };
            let o = (y * w + x) * 4;
            img.px[o] = r; img.px[o + 1] = g; img.px[o + 2] = b; img.px[o + 3] = 255;
        }
    }
    img
}

fn make_overlay(w: usize, h: usize) -> Image {
    let mut img = Image::new(w, h);
    for y in 0..h {
        for x in 0..w {
            let o = (y * w + x) * 4;
            img.px[o] = ((x * 5 + 31) & 255) as u8;
            img.px[o + 1] = ((y * 7 + 63) & 255) as u8;
            img.px[o + 2] = (((x + y) * 3) & 255) as u8;
            img.px[o + 3] = (128 + ((x + y) & 63)) as u8;
        }
    }
    img
}

fn checksum_img(img: &Image) -> u64 {
    img.px.iter().map(|&v| v as u64).sum()
}

#[inline]
fn clamp_u8(v: i32) -> u8 {
    if v < 0 { 0 } else if v > 255 { 255 } else { v as u8 }
}

fn gaussian_blur(src: &Image, sigma: f64) -> Image {
    let rad = (sigma * 2.5).ceil().max(1.0) as isize;
    let sz = (rad * 2 + 1) as usize;
    let mut k = vec![0.0f32; sz];
    let inv2s2 = 1.0 / (2.0 * sigma * sigma);
    let mut tot = 0.0f64;
    for i in -rad..=rad {
        let v = (-(i * i) as f64 * inv2s2).exp();
        k[(i + rad) as usize] = v as f32;
        tot += v;
    }
    for v in &mut k { *v = (*v as f64 / tot) as f32; }

    let (w, h) = (src.w, src.h);
    let mut tmp = Image::new(w, h);
    let mut out = Image::new(w, h);

    for y in 0..h {
        let row = y * w;
        for x in 0..w {
            let (mut sr, mut sg, mut sb, mut sa) = (0.0f32, 0.0f32, 0.0f32, 0.0f32);
            for d in -rad..=rad {
                let sx = (x as isize + d).clamp(0, (w - 1) as isize) as usize;
                let wt = k[(d + rad) as usize];
                let o = (row + sx) * 4;
                sr += src.px[o] as f32 * wt;
                sg += src.px[o + 1] as f32 * wt;
                sb += src.px[o + 2] as f32 * wt;
                sa += src.px[o + 3] as f32 * wt;
            }
            let d_off = (row + x) * 4;
            tmp.px[d_off] = clamp_u8(sr.round() as i32);
            tmp.px[d_off + 1] = clamp_u8(sg.round() as i32);
            tmp.px[d_off + 2] = clamp_u8(sb.round() as i32);
            tmp.px[d_off + 3] = clamp_u8(sa.round() as i32);
        }
    }
    for y in 0..h {
        for x in 0..w {
            let (mut sr, mut sg, mut sb, mut sa) = (0.0f32, 0.0f32, 0.0f32, 0.0f32);
            for d in -rad..=rad {
                let sy = (y as isize + d).clamp(0, (h - 1) as isize) as usize;
                let wt = k[(d + rad) as usize];
                let o = (sy * w + x) * 4;
                sr += tmp.px[o] as f32 * wt;
                sg += tmp.px[o + 1] as f32 * wt;
                sb += tmp.px[o + 2] as f32 * wt;
                sa += tmp.px[o + 3] as f32 * wt;
            }
            let d_off = (y * w + x) * 4;
            out.px[d_off] = clamp_u8(sr.round() as i32);
            out.px[d_off + 1] = clamp_u8(sg.round() as i32);
            out.px[d_off + 2] = clamp_u8(sb.round() as i32);
            out.px[d_off + 3] = clamp_u8(sa.round() as i32);
        }
    }
    out
}

fn sobel_edges(src: &Image) -> Image {
    let (w, h) = (src.w, src.h);
    let mut luma = vec![0.0f32; w * h];
    for i in 0..(w * h) {
        let o = i * 4;
        luma[i] = 0.2126 * src.px[o] as f32 + 0.7152 * src.px[o + 1] as f32 + 0.0722 * src.px[o + 2] as f32;
    }
    let mut out = Image::new(w, h);
    for y in 0..h {
        let ym = y.saturating_sub(1);
        let yp = (y + 1).min(h - 1);
        for x in 0..w {
            let xm = x.saturating_sub(1);
            let xp = (x + 1).min(w - 1);
            let p00 = luma[ym * w + xm]; let p10 = luma[ym * w + x]; let p20 = luma[ym * w + xp];
            let p01 = luma[y * w + xm];                              let p21 = luma[y * w + xp];
            let p02 = luma[yp * w + xm]; let p12 = luma[yp * w + x]; let p22 = luma[yp * w + xp];
            let gx = -p00 + p20 - 2.0 * p01 + 2.0 * p21 - p02 + p22;
            let gy = -p00 - 2.0 * p10 - p20 + p02 + 2.0 * p12 + p22;
            let mag = clamp_u8((gx * gx + gy * gy).sqrt().round() as i32);
            let o = (y * w + x) * 4;
            out.px[o] = mag; out.px[o + 1] = mag; out.px[o + 2] = mag; out.px[o + 3] = 255;
        }
    }
    out
}

fn resize_bilinear(src: &Image, nw: usize, nh: usize) -> Image {
    let mut out = Image::new(nw, nh);
    let sx = src.w as f32 / nw as f32;
    let sy = src.h as f32 / nh as f32;
    for y in 0..nh {
        let fy = (y as f32 + 0.5) * sy - 0.5;
        let y0i = fy.floor() as isize;
        let ty = fy - y0i as f32;
        let y0 = y0i.clamp(0, (src.h - 1) as isize) as usize;
        let y1 = (y0i + 1).clamp(0, (src.h - 1) as isize) as usize;
        for x in 0..nw {
            let fx = (x as f32 + 0.5) * sx - 0.5;
            let x0i = fx.floor() as isize;
            let tx = fx - x0i as f32;
            let x0 = x0i.clamp(0, (src.w - 1) as isize) as usize;
            let x1 = (x0i + 1).clamp(0, (src.w - 1) as isize) as usize;
            let o00 = (y0 * src.w + x0) * 4;
            let o10 = (y0 * src.w + x1) * 4;
            let o01 = (y1 * src.w + x0) * 4;
            let o11 = (y1 * src.w + x1) * 4;
            let od = (y * nw + x) * 4;
            for c in 0..4 {
                let top = src.px[o00 + c] as f32 + (src.px[o10 + c] as f32 - src.px[o00 + c] as f32) * tx;
                let bot = src.px[o01 + c] as f32 + (src.px[o11 + c] as f32 - src.px[o01 + c] as f32) * tx;
                out.px[od + c] = clamp_u8((top + (bot - top) * ty).round() as i32);
            }
        }
    }
    out
}

fn alpha_composite(dst: &mut Image, src: &Image) {
    let n = dst.w * dst.h;
    for i in 0..n {
        let o = i * 4;
        let sa = src.px[o + 3] as i32;
        if sa == 0 { continue; }
        if sa == 255 {
            dst.px[o..o + 4].copy_from_slice(&src.px[o..o + 4]);
            continue;
        }
        let inv = 255 - sa;
        dst.px[o] = ((src.px[o] as i32 * sa + dst.px[o] as i32 * inv + 127) / 255) as u8;
        dst.px[o + 1] = ((src.px[o + 1] as i32 * sa + dst.px[o + 1] as i32 * inv + 127) / 255) as u8;
        dst.px[o + 2] = ((src.px[o + 2] as i32 * sa + dst.px[o + 2] as i32 * inv + 127) / 255) as u8;
        dst.px[o + 3] = 255;
    }
}

fn qoi_encode(img: &Image) -> Vec<u8> {
    let n = img.w * img.h;
    let mut out = Vec::with_capacity(14 + n * 5 + 8);
    out.extend_from_slice(b"qoif");
    out.extend_from_slice(&(img.w as u32).to_be_bytes());
    out.extend_from_slice(&(img.h as u32).to_be_bytes());
    out.push(4); out.push(0);

    let mut idx = [0u32; 64];
    let (mut pr, mut pg, mut pb, mut pa) = (0u8, 0u8, 0u8, 255u8);
    let mut run = 0u8;
    for i in 0..n {
        let o = i * 4;
        let (r, g, b, a) = (img.px[o], img.px[o + 1], img.px[o + 2], img.px[o + 3]);
        if r == pr && g == pg && b == pb && a == pa {
            run += 1;
            if run == 62 || i == n - 1 { out.push(0xC0 | (run - 1)); run = 0; }
        } else {
            if run > 0 { out.push(0xC0 | (run - 1)); run = 0; }
            let px = (r as u32) | ((g as u32) << 8) | ((b as u32) << 16) | ((a as u32) << 24);
            let hp = ((r as usize * 3 + g as usize * 5 + b as usize * 7 + a as usize * 11) & 63) as usize;
            if idx[hp] == px {
                out.push(hp as u8);
            } else {
                idx[hp] = px;
                if a == pa {
                    let vr = r.wrapping_sub(pr) as i8;
                    let vg = g.wrapping_sub(pg) as i8;
                    let vb = b.wrapping_sub(pb) as i8;
                    let vgr = vr.wrapping_sub(vg);
                    let vgb = vb.wrapping_sub(vg);
                    if vr >= -2 && vr <= 1 && vg >= -2 && vg <= 1 && vb >= -2 && vb <= 1 {
                        out.push(0x40 | (((vr + 2) as u8) << 4) | (((vg + 2) as u8) << 2) | ((vb + 2) as u8));
                    } else if vg >= -32 && vg <= 31 && vgr >= -8 && vgr <= 7 && vgb >= -8 && vgb <= 7 {
                        out.push(0x80 | ((vg + 32) as u8));
                        out.push((((vgr + 8) as u8) << 4) | ((vgb + 8) as u8));
                    } else {
                        out.push(0xFE); out.push(r); out.push(g); out.push(b);
                    }
                } else {
                    out.push(0xFF); out.push(r); out.push(g); out.push(b); out.push(a);
                }
            }
            pr = r; pg = g; pb = b; pa = a;
        }
    }
    out.extend_from_slice(&[0, 0, 0, 0, 0, 0, 0, 1]);
    out
}

fn qoi_decode(data: &[u8]) -> Image {
    let w = u32::from_be_bytes([data[4], data[5], data[6], data[7]]) as usize;
    let h = u32::from_be_bytes([data[8], data[9], data[10], data[11]]) as usize;
    let mut out = Image::new(w, h);
    let mut idx = [0u32; 64];
    let (mut r, mut g, mut b, mut a) = (0u8, 0u8, 0u8, 255u8);
    let mut run = 0u8;
    let mut pos = 14usize;
    let end_pos = data.len() - 8;
    for i in 0..(w * h) {
        if run > 0 {
            run -= 1;
        } else if pos < end_pos {
            let b1 = data[pos]; pos += 1;
            if b1 == 0xFE {
                r = data[pos]; g = data[pos + 1]; b = data[pos + 2]; pos += 3;
            } else if b1 == 0xFF {
                r = data[pos]; g = data[pos + 1]; b = data[pos + 2]; a = data[pos + 3]; pos += 4;
            } else if (b1 & 0xC0) == 0x00 {
                let p = idx[b1 as usize];
                r = p as u8; g = (p >> 8) as u8; b = (p >> 16) as u8; a = (p >> 24) as u8;
            } else if (b1 & 0xC0) == 0x40 {
                r = r.wrapping_add(((b1 >> 4) & 3).wrapping_sub(2));
                g = g.wrapping_add(((b1 >> 2) & 3).wrapping_sub(2));
                b = b.wrapping_add((b1 & 3).wrapping_sub(2));
            } else if (b1 & 0xC0) == 0x80 {
                let b2 = data[pos]; pos += 1;
                let vg = ((b1 & 63) as i32) - 32;
                r = r.wrapping_add((vg - 8 + ((b2 >> 4) & 15) as i32) as u8);
                g = g.wrapping_add(vg as u8);
                b = b.wrapping_add((vg - 8 + (b2 & 15) as i32) as u8);
            } else {
                run = b1 & 63;
            }
            let hp = (r as usize * 3 + g as usize * 5 + b as usize * 7 + a as usize * 11) & 63;
            idx[hp] = (r as u32) | ((g as u32) << 8) | ((b as u32) << 16) | ((a as u32) << 24);
        }
        let o = i * 4;
        out.px[o] = r; out.px[o + 1] = g; out.px[o + 2] = b; out.px[o + 3] = a;
    }
    out
}

fn report(name: &str, samples: &mut [f64], chk: u64, extra: usize) {
    samples.sort_by(|a, b| a.partial_cmp(b).unwrap());
    let med = samples[samples.len() / 2];
    let p95 = samples[((samples.len() - 1) as f64 * 0.95) as usize];
    println!("BENCH|{}|{:.4}|{:.4}|{}|{}", name, med, p95, chk, extra);
}

fn main() {
    let warmup = 3;
    let iters = 9;
    let img1080 = make_pattern(1920, 1080);
    let img1024 = make_pattern(1024, 1024);
    let ov1024 = make_overlay(1024, 1024);

    let mut res = Image::new(1, 1);
    macro_rules! bench_op {
        ($name:expr, $extra:expr, $body:expr, $chk:expr) => {{
            for _ in 0..warmup { $body; }
            let mut samples = vec![0.0f64; iters];
            for it in 0..iters {
                let t0 = Instant::now();
                $body;
                samples[it] = t0.elapsed().as_secs_f64() * 1000.0;
            }
            report($name, &mut samples, $chk, $extra);
        }};
    }

    bench_op!("gaussian_blur_1080p", 1920 * 1080, { res = gaussian_blur(&img1080, 2.0); }, checksum_img(&res));
    bench_op!("sobel_edges_1024", 1024 * 1024, { res = sobel_edges(&img1024); }, checksum_img(&res));
    bench_op!("resize_bilinear_1024", 512 * 512, { res = resize_bilinear(&img1024, 512, 512); }, checksum_img(&res));
    {
        for _ in 0..warmup { let mut b = img1024.clone(); alpha_composite(&mut b, &ov1024); }
        let mut samples = vec![0.0f64; iters];
        let mut chk = 0u64;
        for it in 0..iters {
            let mut b = img1024.clone();
            let t0 = Instant::now();
            alpha_composite(&mut b, &ov1024);
            samples[it] = t0.elapsed().as_secs_f64() * 1000.0;
            chk = checksum_img(&b);
        }
        report("alpha_composite_1024", &mut samples, chk, 1024 * 1024);
    }
    let mut qoi_bytes: Vec<u8> = Vec::new();
    bench_op!("qoi_encode_1024", 1024 * 1024, { qoi_bytes = qoi_encode(&img1024); }, qoi_bytes.len() as u64);
    bench_op!("qoi_decode_1024", 1024 * 1024, { res = qoi_decode(&qoi_bytes); }, checksum_img(&res));
}
