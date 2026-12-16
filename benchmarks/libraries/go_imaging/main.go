package main

import (
	"bytes"
	"fmt"
	"image"
	"image/png"
	"sort"
	"time"

	"github.com/disintegration/imaging"
)

func makePattern(w, h int) *image.NRGBA {
	img := image.NewNRGBA(image.Rect(0, 0, w, h))
	for y := 0; y < h; y++ {
		for x := 0; x < w; x++ {
			off := img.PixOffset(x, y)
			img.Pix[off] = uint8((x*3 + y*5) & 255)
			img.Pix[off+1] = uint8((x*7 + y*2 + 40) & 255)
			img.Pix[off+2] = uint8((x*11 + y*13 + 80) & 255)
			img.Pix[off+3] = 255
		}
	}
	return img
}

func makeOverlay(w, h int) *image.NRGBA {
	img := image.NewNRGBA(image.Rect(0, 0, w, h))
	for y := 0; y < h; y++ {
		for x := 0; x < w; x++ {
			off := img.PixOffset(x, y)
			img.Pix[off] = uint8((255 - ((x + y) & 255)) & 255)
			img.Pix[off+1] = uint8((x * 5) & 255)
			img.Pix[off+2] = uint8((y * 3) & 255)
			img.Pix[off+3] = 160
		}
	}
	return img
}

func bench(fn func() int, warmup, iters, inner int) (float64, int) {
	last := 0
	for i := 0; i < warmup; i++ {
		last = fn()
	}
	times := make([]float64, iters)
	for i := 0; i < iters; i++ {
		t0 := time.Now()
		for j := 0; j < inner; j++ {
			last = fn()
		}
		times[i] = float64(time.Since(t0).Nanoseconds()) / 1e6 / float64(inner)
	}
	sort.Float64s(times)
	return times[iters/2], last
}

func main() {
	fmt.Println("VERSION|Go imaging 1.6.2")
	img1080 := makePattern(1920, 1080)
	img1024 := makePattern(1024, 1024)
	ov1024 := makeOverlay(1024, 1024)
	img512 := makePattern(512, 512)

	var pngBuf bytes.Buffer
	if err := png.Encode(&pngBuf, img512); err != nil {
		panic(err)
	}
	pngBytes := pngBuf.Bytes()

	t, r := bench(func() int {
		out := imaging.Blur(img1080, 2.0)
		return int(out.NRGBAAt(500, 500).R)
	}, 2, 7, 1)
	fmt.Printf("BENCH|gaussian_1080p|%.3f|%d\n", t, r)

	t, r = bench(func() int {
		out := imaging.Resize(img1024, 512, 512, imaging.Linear)
		return int(out.NRGBAAt(200, 200).R)
	}, 2, 7, 3)
	fmt.Printf("BENCH|resize_1024|%.3f|%d\n", t, r)

	t, r = bench(func() int {
		out := imaging.Overlay(img1024, ov1024, image.Pt(0, 0), 1.0)
		return int(out.NRGBAAt(200, 200).R)
	}, 2, 7, 3)
	fmt.Printf("BENCH|alpha_1024|%.3f|%d\n", t, r)

	t, r = bench(func() int {
		out := imaging.Grayscale(img1080)
		return int(out.NRGBAAt(500, 500).R)
	}, 2, 7, 3)
	fmt.Printf("BENCH|grayscale_1080p|%.3f|%d\n", t, r)

	t, r = bench(func() int {
		var b bytes.Buffer
		_ = png.Encode(&b, img512)
		return b.Len()
	}, 2, 7, 1)
	fmt.Printf("BENCH|png_encode_512|%.3f|%d\n", t, r)

	t, r = bench(func() int {
		im, _ := png.Decode(bytes.NewReader(pngBytes))
		rr, _, _, _ := im.At(100, 100).RGBA()
		return int(rr >> 8)
	}, 2, 7, 1)
	fmt.Printf("BENCH|png_decode_512|%.3f|%d\n", t, r)
}
