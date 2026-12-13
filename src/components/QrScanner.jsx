import { useEffect, useRef, useState } from 'react'
import jsQR from 'jsqr'

// Rückkamera öffnen und QR-Codes lesen. onResult(text) wird einmal pro erkanntem Code aufgerufen.
export default function QrScanner({ onResult }) {
  const video = useRef(null)
  const [error, setError] = useState('')
  const cb = useRef(onResult)
  cb.current = onResult

  useEffect(() => {
    let stream, raf, stopped = false, last = 0
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d', { willReadFrequently: true })

    async function start() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false })
        if (stopped) return stream.getTracks().forEach((t) => t.stop())
        video.current.srcObject = stream
        await video.current.play()
        raf = requestAnimationFrame(scan)
      } catch (e) {
        setError(
          e?.name === 'NotAllowedError'
            ? 'Kamera-Zugriff wurde verweigert. Erlaube die Kamera in den Browser-Einstellungen.'
            : 'Kamera konnte nicht gestartet werden.',
        )
      }
    }

    function scan(now) {
      raf = requestAnimationFrame(scan)
      const v = video.current
      if (!v || v.readyState < 2 || now - last < 120) return
      last = now
      const w = 480, h = Math.round((v.videoHeight / v.videoWidth) * w) || 360
      canvas.width = w
      canvas.height = h
      ctx.drawImage(v, 0, 0, w, h)
      const code = jsQR(ctx.getImageData(0, 0, w, h).data, w, h, { inversionAttempts: 'dontInvert' })
      if (code?.data) cb.current(code.data)
    }

    start()
    return () => {
      stopped = true
      cancelAnimationFrame(raf)
      stream?.getTracks().forEach((t) => t.stop())
    }
  }, [])

  return (
    <div className="scanner">
      {error ? <p className="err">{error}</p> : <video ref={video} playsInline muted />}
      {!error && <div className="frame" aria-hidden="true" />}
    </div>
  )
}
