use image::codecs::png::{PngDecoder, PngEncoder};
use image::{imageops, ColorType, ImageDecoder, ImageEncoder, Rgba, RgbaImage};
use std::io::Cursor;
use std::time::Instant;

fn make_pattern(w: u32, h: u32) -> RgbaImage {
    let mut img = RgbaImage::new(w, h);
    for y in 0..h {
        for x in 0..w {
            let r = ((x * 3 + y * 5) & 255) as u8;
            let g = ((x * 7 + y * 2 + 40) & 255) as u8;
            let b = ((x * 11 + y * 13 + 80) & 255) as u8;
            img.put_pixel(x, y, Rgba([r, g, b, 255]));
        }
    }
    img
}

fn make_overlay(w: u32, h: u32) -> RgbaImage {
    let mut img = RgbaImage::new(w, h);
    for y in 0..h {
        for x in 0..w {
            let r = (255 - ((x + y) & 255)) as u8;
            let g = ((x * 5) & 255) as u8;
            let b = ((y * 3) & 255) as u8;
            img.put_pixel(x, y, Rgba([r, g, b, 160]));
        }
    }
    img
}

fn bench<T, F: FnMut() -> T>(mut f: F, warmup: usize, iters: usize, inner: usize) -> (f64, T) {
    let mut last = f();
    for _ in 1..warmup {
        last = f();
    }
    let mut times = Vec::with_capacity(iters);
    for _ in 0..iters {
        let t0 = Instant::now();
        for _ in 0..inner {
            last = f();
        }
        let dt = t0.elapsed().as_secs_f64() * 1000.0 / (inner as f64);
        times.push(dt);
    }
    times.sort_by(|a, b| a.partial_cmp(b).unwrap());
    (times[iters / 2], last)
}

fn main() {
    println!("VERSION|Rust image 0.25");
    let img1080 = make_pattern(1920, 1080);
    let img1024 = make_pattern(1024, 1024);
    let ov1024 = make_overlay(1024, 1024);
    let img512 = make_pattern(512, 512);

    let mut png_bytes = Vec::new();
    PngEncoder::new(&mut png_bytes)
        .write_image(img512.as_raw(), 512, 512, ColorType::Rgba8.into())
        .unwrap();

    let (t, r) = bench(|| imageops::blur(&img1080, 2.0), 2, 7, 1);
    println!("BENCH|gaussian_1080p|{:.3}|{}", t, r.get_pixel(500, 500)[0]);

    let (t, r) = bench(
        || imageops::resize(&img1024, 512, 512, imageops::FilterType::Triangle),
        2,
        7,
        3,
    );
    println!("BENCH|resize_1024|{:.3}|{}", t, r.get_pixel(200, 200)[0]);

    let mut comp_buf = img1024.clone();
    let (t, _) = bench(
        || {
            imageops::overlay(&mut comp_buf, &ov1024, 0, 0);
            comp_buf.get_pixel(200, 200)[0]
        },
        2,
        7,
        3,
    );
    let mut comp_verify = img1024.clone();
    imageops::overlay(&mut comp_verify, &ov1024, 0, 0);
    println!("BENCH|alpha_1024|{:.3}|{}", t, comp_verify.get_pixel(200, 200)[0]);

    let (t, r) = bench(|| imageops::grayscale(&img1080), 2, 7, 3);
    println!("BENCH|grayscale_1080p|{:.3}|{}", t, r.get_pixel(500, 500)[0]);

    let (t, sz) = bench(
        || {
            let mut out = Vec::with_capacity(png_bytes.len());
            PngEncoder::new(&mut out)
                .write_image(img512.as_raw(), 512, 512, ColorType::Rgba8.into())
                .unwrap();
            out.len()
        },
        2,
        7,
        1,
    );
    println!("BENCH|png_encode_512|{:.3}|{}", t, sz);

    let (t, b0) = bench(
        || {
            let dec = PngDecoder::new(Cursor::new(&png_bytes)).unwrap();
            let mut buf = vec![0u8; dec.total_bytes() as usize];
            dec.read_image(&mut buf).unwrap();
            buf[(100 * 512 + 100) * 4]
        },
        2,
        7,
        1,
    );
    println!("BENCH|png_decode_512|{:.3}|{}", t, b0);
}
