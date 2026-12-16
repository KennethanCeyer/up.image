// Cross-language benchmark suite: Go (go build, stdlib image + image/png)
// Identical algorithms and deterministic inputs to up.image, C++, Rust, and Java.

package main

import (
	"bytes"
	"encoding/binary"
	"fmt"
	"image"
	"image/png"
	"math"
	"sort"
	"time"
)

func makePattern(w, h int) *image.RGBA {
	img := image.NewRGBA(image.Rect(0, 0, w, h))
	px := img.Pix
	for y := 0; y < h; y++ {
		by := y >> 3
		for x := 0; x < w; x++ {
			bx := x >> 3
			var r, g, b uint8
			if ((bx + by) & 3) == 0 {
				r = uint8((bx * 37) & 255)
				g = uint8((by * 53) & 255)
				b = uint8(((bx + by) * 29) & 255)
			} else {
				r = uint8((x*3 + y*5) & 255)
				g = uint8(((x^y)*7 + y) & 255)
				b = uint8((x*11 + y*13) & 255)
			}
			o := (y*w + x) * 4
			px[o], px[o+1], px[o+2], px[o+3] = r, g, b, 255
		}
	}
	return img
}

func makeOverlay(w, h int) *image.RGBA {
	img := image.NewRGBA(image.Rect(0, 0, w, h))
	px := img.Pix
	for y := 0; y < h; y++ {
		for x := 0; x < w; x++ {
			o := (y*w + x) * 4
			px[o] = uint8((x*5 + 31) & 255)
			px[o+1] = uint8((y*7 + 63) & 255)
			px[o+2] = uint8(((x + y) * 3) & 255)
			px[o+3] = uint8(128 + ((x + y) & 63))
		}
	}
	return img
}

func checksumImg(img *image.RGBA) uint64 {
	var s uint64
	for _, v := range img.Pix {
		s += uint64(v)
	}
	return s
}

func clampI(v, lo, hi int) int {
	if v < lo {
		return lo
	}
	if v > hi {
		return hi
	}
	return v
}

func clampU8(v int) uint8 {
	if v < 0 {
		return 0
	}
	if v > 255 {
		return 255
	}
	return uint8(v)
}

func gaussianBlur(src *image.RGBA, sigma float64) *image.RGBA {
	rad := int(math.Ceil(sigma * 2.5))
	if rad < 1 {
		rad = 1
	}
	sz := rad*2 + 1
	k := make([]float64, sz)
	inv2s2 := 1.0 / (2.0 * sigma * sigma)
	tot := 0.0
	for i := -rad; i <= rad; i++ {
		v := math.Exp(-float64(i*i) * inv2s2)
		k[i+rad] = v
		tot += v
	}
	for i := range k {
		k[i] /= tot
	}
	w, h := src.Rect.Dx(), src.Rect.Dy()
	tmp := image.NewRGBA(image.Rect(0, 0, w, h))
	out := image.NewRGBA(image.Rect(0, 0, w, h))
	spx, tpx, opx := src.Pix, tmp.Pix, out.Pix

	for y := 0; y < h; y++ {
		row := y * w
		for x := 0; x < w; x++ {
			sr, sg, sb, sa := 0.0, 0.0, 0.0, 0.0
			for d := -rad; d <= rad; d++ {
				sx := clampI(x+d, 0, w-1)
				wt := k[d+rad]
				o := (row + sx) * 4
				sr += float64(spx[o]) * wt
				sg += float64(spx[o+1]) * wt
				sb += float64(spx[o+2]) * wt
				sa += float64(spx[o+3]) * wt
			}
			do := (row + x) * 4
			tpx[do] = clampU8(int(math.Round(sr)))
			tpx[do+1] = clampU8(int(math.Round(sg)))
			tpx[do+2] = clampU8(int(math.Round(sb)))
			tpx[do+3] = clampU8(int(math.Round(sa)))
		}
	}
	for y := 0; y < h; y++ {
		for x := 0; x < w; x++ {
			sr, sg, sb, sa := 0.0, 0.0, 0.0, 0.0
			for d := -rad; d <= rad; d++ {
				sy := clampI(y+d, 0, h-1)
				wt := k[d+rad]
				o := (sy*w + x) * 4
				sr += float64(tpx[o]) * wt
				sg += float64(tpx[o+1]) * wt
				sb += float64(tpx[o+2]) * wt
				sa += float64(tpx[o+3]) * wt
			}
			do := (y*w + x) * 4
			opx[do] = clampU8(int(math.Round(sr)))
			opx[do+1] = clampU8(int(math.Round(sg)))
			opx[do+2] = clampU8(int(math.Round(sb)))
			opx[do+3] = clampU8(int(math.Round(sa)))
		}
	}
	return out
}

func sobelEdges(src *image.RGBA) *image.RGBA {
	w, h := src.Rect.Dx(), src.Rect.Dy()
	luma := make([]float64, w*h)
	spx := src.Pix
	for i := 0; i < w*h; i++ {
		o := i * 4
		luma[i] = 0.2126*float64(spx[o]) + 0.7152*float64(spx[o+1]) + 0.0722*float64(spx[o+2])
	}
	out := image.NewRGBA(image.Rect(0, 0, w, h))
	opx := out.Pix
	for y := 0; y < h; y++ {
		ym, yp := clampI(y-1, 0, h-1), clampI(y+1, 0, h-1)
		for x := 0; x < w; x++ {
			xm, xp := clampI(x-1, 0, w-1), clampI(x+1, 0, w-1)
			p00, p10, p20 := luma[ym*w+xm], luma[ym*w+x], luma[ym*w+xp]
			p01, p21 := luma[y*w+xm], luma[y*w+xp]
			p02, p12, p22 := luma[yp*w+xm], luma[yp*w+x], luma[yp*w+xp]
			gx := -p00 + p20 - 2*p01 + 2*p21 - p02 + p22
			gy := -p00 - 2*p10 - p20 + p02 + 2*p12 + p22
			mag := clampU8(int(math.Round(math.Sqrt(gx*gx + gy*gy))))
			o := (y*w + x) * 4
			opx[o], opx[o+1], opx[o+2], opx[o+3] = mag, mag, mag, 255
		}
	}
	return out
}

func resizeBilinear(src *image.RGBA, nw, nh int) *image.RGBA {
	sw, sh := src.Rect.Dx(), src.Rect.Dy()
	out := image.NewRGBA(image.Rect(0, 0, nw, nh))
	spx, opx := src.Pix, out.Pix
	sx, sy := float64(sw)/float64(nw), float64(sh)/float64(nh)
	for y := 0; y < nh; y++ {
		fy := (float64(y)+0.5)*sy - 0.5
		y0 := int(math.Floor(fy))
		ty := fy - float64(y0)
		y1 := clampI(y0+1, 0, sh-1)
		y0 = clampI(y0, 0, sh-1)
		for x := 0; x < nw; x++ {
			fx := (float64(x)+0.5)*sx - 0.5
			x0 := int(math.Floor(fx))
			tx := fx - float64(x0)
			x1 := clampI(x0+1, 0, sw-1)
			x0 = clampI(x0, 0, sw-1)
			o00, o10 := (y0*sw+x0)*4, (y0*sw+x1)*4
			o01, o11 := (y1*sw+x0)*4, (y1*sw+x1)*4
			od := (y*nw + x) * 4
			for c := 0; c < 4; c++ {
				top := float64(spx[o00+c]) + (float64(spx[o10+c])-float64(spx[o00+c]))*tx
				bot := float64(spx[o01+c]) + (float64(spx[o11+c])-float64(spx[o01+c]))*tx
				opx[od+c] = clampU8(int(math.Round(top + (bot-top)*ty)))
			}
		}
	}
	return out
}

func alphaComposite(dst, src *image.RGBA) {
	dpx, spx := dst.Pix, src.Pix
	n := dst.Rect.Dx() * dst.Rect.Dy()
	for i := 0; i < n; i++ {
		o := i * 4
		sa := int(spx[o+3])
		if sa == 0 {
			continue
		}
		if sa == 255 {
			copy(dpx[o:o+4], spx[o:o+4])
			continue
		}
		inv := 255 - sa
		dpx[o] = uint8((int(spx[o])*sa + int(dpx[o])*inv + 127) / 255)
		dpx[o+1] = uint8((int(spx[o+1])*sa + int(dpx[o+1])*inv + 127) / 255)
		dpx[o+2] = uint8((int(spx[o+2])*sa + int(dpx[o+2])*inv + 127) / 255)
		dpx[o+3] = 255
	}
}

func qoiEncode(img *image.RGBA) []byte {
	w, h := img.Rect.Dx(), img.Rect.Dy()
	n := w * h
	out := make([]byte, 0, 14+n*5+8)
	out = append(out, 'q', 'o', 'i', 'f',
		byte(w>>24), byte(w>>16), byte(w>>8), byte(w),
		byte(h>>24), byte(h>>16), byte(h>>8), byte(h),
		4, 0)
	var idx [64]uint32
	var pr, pg, pb, pa uint8 = 0, 0, 0, 255
	run := 0
	spx := img.Pix
	for i := 0; i < n; i++ {
		o := i * 4
		r, g, b, a := spx[o], spx[o+1], spx[o+2], spx[o+3]
		if r == pr && g == pg && b == pb && a == pa {
			run++
			if run == 62 || i == n-1 {
				out = append(out, byte(0xC0|(run-1)))
				run = 0
			}
		} else {
			if run > 0 {
				out = append(out, byte(0xC0|(run-1)))
				run = 0
			}
			px := uint32(r) | (uint32(g) << 8) | (uint32(b) << 16) | (uint32(a) << 24)
			hp := (int(r)*3 + int(g)*5 + int(b)*7 + int(a)*11) & 63
			if idx[hp] == px {
				out = append(out, byte(hp))
			} else {
				idx[hp] = px
				if a == pa {
					vr, vg, vb := int8(r-pr), int8(g-pg), int8(b-pb)
					vgr, vgb := int8(vr-vg), int8(vb-vg)
					if vr >= -2 && vr <= 1 && vg >= -2 && vg <= 1 && vb >= -2 && vb <= 1 {
						out = append(out, byte(0x40|(uint8(vr+2)<<4)|(uint8(vg+2)<<2)|uint8(vb+2)))
					} else if vg >= -32 && vg <= 31 && vgr >= -8 && vgr <= 7 && vgb >= -8 && vgb <= 7 {
						out = append(out, byte(0x80|uint8(vg+32)), byte((uint8(vgr+8)<<4)|uint8(vgb+8)))
					} else {
						out = append(out, 0xFE, r, g, b)
					}
				} else {
					out = append(out, 0xFF, r, g, b, a)
				}
			}
			pr, pg, pb, pa = r, g, b, a
		}
	}
	out = append(out, 0, 0, 0, 0, 0, 0, 0, 1)
	return out
}

func qoiDecode(data []byte) *image.RGBA {
	w := int(binary.BigEndian.Uint32(data[4:8]))
	h := int(binary.BigEndian.Uint32(data[8:12]))
	out := image.NewRGBA(image.Rect(0, 0, w, h))
	opx := out.Pix
	var idx [64]uint32
	var r, g, b, a uint8 = 0, 0, 0, 255
	run := 0
	pos, endPos := 14, len(data)-8
	for i := 0; i < w*h; i++ {
		if run > 0 {
			run--
		} else if pos < endPos {
			b1 := data[pos]
			pos++
			if b1 == 0xFE {
				r, g, b = data[pos], data[pos+1], data[pos+2]
				pos += 3
			} else if b1 == 0xFF {
				r, g, b, a = data[pos], data[pos+1], data[pos+2], data[pos+3]
				pos += 4
			} else if (b1 & 0xC0) == 0x00 {
				p := idx[b1]
				r, g, b, a = uint8(p), uint8(p>>8), uint8(p>>16), uint8(p>>24)
			} else if (b1 & 0xC0) == 0x40 {
				r += ((b1 >> 4) & 3) - 2
				g += ((b1 >> 2) & 3) - 2
				b += (b1 & 3) - 2
			} else if (b1 & 0xC0) == 0x80 {
				b2 := data[pos]
				pos++
				vg := int(b1&63) - 32
				r += uint8(vg - 8 + int((b2>>4)&15))
				g += uint8(vg)
				b += uint8(vg - 8 + int(b2&15))
			} else {
				run = int(b1 & 63)
			}
			hp := (int(r)*3 + int(g)*5 + int(b)*7 + int(a)*11) & 63
			idx[hp] = uint32(r) | (uint32(g) << 8) | (uint32(b) << 16) | (uint32(a) << 24)
		}
		o := i * 4
		opx[o], opx[o+1], opx[o+2], opx[o+3] = r, g, b, a
	}
	return out
}

func report(name string, samples []float64, chk uint64, extra int) {
	sort.Float64s(samples)
	med := samples[len(samples)/2]
	p95 := samples[int(float64(len(samples)-1)*0.95)]
	fmt.Printf("BENCH|%s|%.4f|%.4f|%d|%d\n", name, med, p95, chk, extra)
}

func main() {
	warmup, iters := 3, 9
	img1080 := makePattern(1920, 1080)
	img1024 := makePattern(1024, 1024)
	ov1024 := makeOverlay(1024, 1024)
	img512 := makePattern(512, 512)

	runBench := func(name string, extra int, fn func(), chkFn func() uint64) {
		for w := 0; w < warmup; w++ {
			fn()
		}
		samples := make([]float64, iters)
		for it := 0; it < iters; it++ {
			t0 := time.Now()
			fn()
			samples[it] = float64(time.Since(t0).Nanoseconds()) / 1e6
		}
		report(name, samples, chkFn(), extra)
	}

	var res *image.RGBA
	runBench("gaussian_blur_1080p", 1920*1080, func() { res = gaussianBlur(img1080, 2.0) }, func() uint64 { return checksumImg(res) })
	runBench("sobel_edges_1024", 1024*1024, func() { res = sobelEdges(img1024) }, func() uint64 { return checksumImg(res) })
	runBench("resize_bilinear_1024", 512*512, func() { res = resizeBilinear(img1024, 512, 512) }, func() uint64 { return checksumImg(res) })
	{
		for w := 0; w < warmup; w++ {
			b := image.NewRGBA(img1024.Rect)
			copy(b.Pix, img1024.Pix)
			alphaComposite(b, ov1024)
		}
		samples := make([]float64, iters)
		var chk uint64
		for it := 0; it < iters; it++ {
			b := image.NewRGBA(img1024.Rect)
			copy(b.Pix, img1024.Pix)
			t0 := time.Now()
			alphaComposite(b, ov1024)
			samples[it] = float64(time.Since(t0).Nanoseconds()) / 1e6
			chk = checksumImg(b)
		}
		report("alpha_composite_1024", samples, chk, 1024*1024)
	}
	var qoiBytes []byte
	runBench("qoi_encode_1024", 1024*1024, func() { qoiBytes = qoiEncode(img1024) }, func() uint64 { return uint64(len(qoiBytes)) })
	runBench("qoi_decode_1024", 1024*1024, func() { res = qoiDecode(qoiBytes) }, func() uint64 { return checksumImg(res) })

	var pngBuf bytes.Buffer
	runBench("png_encode_512", 512*512, func() {
		pngBuf.Reset()
		_ = png.Encode(&pngBuf, img512)
	}, func() uint64 { return uint64(pngBuf.Len()) })
	pngRaw := append([]byte(nil), pngBuf.Bytes()...)
	var decImg image.Image
	runBench("png_decode_512", 512*512, func() {
		decImg, _ = png.Decode(bytes.NewReader(pngRaw))
	}, func() uint64 {
		return checksumImg(decImg.(*image.RGBA))
	})
}
