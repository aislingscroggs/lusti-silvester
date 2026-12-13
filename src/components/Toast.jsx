import { useCallback, useRef, useState } from 'react'

export function useToast() {
  const [msg, setMsg] = useState('')
  const [show, setShow] = useState(false)
  const timer = useRef()
  const showToast = useCallback((text) => {
    setMsg(text)
    setShow(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setShow(false), 1800)
  }, [])
  const el = (
    <div className={`toast${show ? ' show' : ''}`} role="status">
      {msg}
    </div>
  )
  return [el, showToast]
}

export async function copyText(text, toast) {
  try {
    await navigator.clipboard.writeText(text)
    toast('Kopiert')
  } catch {
    toast('Kopieren nicht erlaubt – bitte markieren und kopieren')
  }
}
