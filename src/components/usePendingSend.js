import { useCallback, useEffect, useRef, useState } from 'react'

// Ein Klick startet den Versand nach kurzer Wartezeit – so lange kann man noch abbrechen.
export const SEND_DELAY = 5

export function usePendingSend(send) {
  const [pending, setPending] = useState({}) // id -> Sekunden bis zum Versand
  const [busy, setBusy] = useState({}) // id -> wird gerade gesendet
  const jobs = useRef({})
  const sendRef = useRef(send)
  sendRef.current = send

  const tick = useCallback((id) => {
    const job = jobs.current[id]
    if (!job) return
    job.left -= 1
    if (job.left > 0) {
      setPending((p) => ({ ...p, [id]: job.left }))
      job.timer = setTimeout(() => tick(id), 1000)
      return
    }
    delete jobs.current[id]
    setPending(({ [id]: _, ...rest }) => rest)
    setBusy((b) => ({ ...b, [id]: true }))
    Promise.resolve(sendRef.current(id, job.payload)).finally(() =>
      setBusy(({ [id]: _, ...rest }) => rest),
    )
  }, [])

  const start = useCallback(
    (id, payload) => {
      if (jobs.current[id]) return
      jobs.current[id] = { left: SEND_DELAY, payload }
      setPending((p) => ({ ...p, [id]: SEND_DELAY }))
      jobs.current[id].timer = setTimeout(() => tick(id), 1000)
    },
    [tick],
  )

  const cancel = useCallback((id) => {
    clearTimeout(jobs.current[id]?.timer)
    delete jobs.current[id]
    setPending(({ [id]: _, ...rest }) => rest)
  }, [])

  useEffect(() => () => Object.values(jobs.current).forEach((j) => clearTimeout(j.timer)), [])

  return { pending, busy, start, cancel }
}
