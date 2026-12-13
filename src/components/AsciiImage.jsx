import { useEffect, useState } from 'react'

// Wandelt ein Bild in ASCII-Zeichen um: dunkle Stellen = dichte Zeichen.
const CHARS = " .'`:-~=+?7JY5PGS$#"

export default function AsciiImage({ src, cols = 72, alt, caption }) {
  const [text, setText] = useState('')

  useEffect(() => {
    const img = new Image()
    img.onload = () => {
      const rows = Math.round(cols * (img.height / img.width) * 0.55) // Zeichen sind höher als breit
      const c = document.createElement('canvas')
      c.width = cols
      c.height = rows
      const ctx = c.getContext('2d', { willReadFrequently: true })
      ctx.drawImage(img, 0, 0, cols, rows)
      const d = ctx.getImageData(0, 0, cols, rows).data
      let out = ''
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const i = (y * cols + x) * 4
          const lum = (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255
          const dark = Math.min(1, Math.max(0, (1 - lum - 0.28) / 0.55))
          out += CHARS[Math.round(dark * (CHARS.length - 1))]
        }
        out += '\n'
      }
      setText(out)
    }
    img.src = src
  }, [src, cols])

  return (
    <figure className="ascii">
      <pre role="img" aria-label={alt} style={{ '--cols': cols }}>
        {text}
      </pre>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  )
}
