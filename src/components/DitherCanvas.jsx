import { useEffect, useRef } from 'react'

// Animierter, geditherter Farbfleck (4x4-Bayer-Raster) in Phosphor-Grün.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16)
const CELL = 3 // Bildschirmpixel pro Dither-Punkt
const FPS = 15
const GREEN = [124, 255, 79]

export default function DitherCanvas({ className, color = GREEN }) {
  const ref = useRef(null)

  useEffect(() => {
    const cv = ref.current
    const ctx = cv.getContext('2d')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let w = 0, h = 0, img = null, raf = 0, last = 0, t0 = performance.now()

    function draw(now) {
      if (!img) return
      const s = (now - t0) / 1000
      const d = img.data
      const aspect = w / h
      // drei wandernde Blobs, eher rechts, damit der Titel links lesbar bleibt
      const blobs = [
        [0.78 + 0.12 * Math.sin(s * 0.31), 0.42 + 0.22 * Math.cos(s * 0.23), 0.2],
        [0.6 + 0.18 * Math.cos(s * 0.19), 0.8 + 0.15 * Math.sin(s * 0.27), 0.16],
        [0.95 + 0.06 * Math.sin(s * 0.43), 0.15 + 0.12 * Math.cos(s * 0.37), 0.14],
      ]
      for (let y = 0; y < h; y++) {
        const v0 = y / h
        for (let x = 0; x < w; x++) {
          const u = (x / w) * aspect
          let f = 0
          for (const [bx, by, r] of blobs) {
            const dx = u - bx * aspect, dy = v0 - by
            f += (r * r) / (dx * dx + dy * dy + 0.002)
          }
          f *= 0.32 + 0.08 * Math.sin(u * 9 + v0 * 6 + s * 1.3)
          const i = (y * w + x) * 4
          if (f > BAYER[((y & 3) << 2) | (x & 3)]) {
            d[i] = color[0]; d[i + 1] = color[1]; d[i + 2] = color[2]; d[i + 3] = 255
          } else d[i + 3] = 0
        }
      }
      ctx.putImageData(img, 0, 0)
    }

    function resize() {
      w = Math.max(1, Math.ceil(cv.clientWidth / CELL))
      h = Math.max(1, Math.ceil(cv.clientHeight / CELL))
      cv.width = w
      cv.height = h
      img = ctx.createImageData(w, h)
      draw(performance.now())
    }

    function loop(now) {
      raf = requestAnimationFrame(loop)
      if (now - last < 1000 / FPS) return
      last = now
      draw(now)
    }

    const ro = new ResizeObserver(resize)
    ro.observe(cv)
    if (!reduce) raf = requestAnimationFrame(loop)
    return () => {
      ro.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [color])

  return <canvas ref={ref} className={className} aria-hidden="true" />
}
