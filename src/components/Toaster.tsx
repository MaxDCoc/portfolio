import { useEffect, useRef, useState } from 'react'

const EVENT = 'app:toast'

/** Shows a short confirmation ("Email copied"). Safe to call from anywhere. */
export function toast(message: string): void {
  window.dispatchEvent(new CustomEvent<string>(EVENT, { detail: message }))
}

export function Toaster() {
  const [message, setMessage] = useState('')
  const [show, setShow] = useState(false)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => {
    const onToast = (e: Event) => {
      setMessage((e as CustomEvent<string>).detail)
      setShow(true)
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => setShow(false), 2200)
    }
    window.addEventListener(EVENT, onToast)
    return () => {
      window.removeEventListener(EVENT, onToast)
      window.clearTimeout(timer.current)
    }
  }, [])

  return (
    <div className="toast" role="status" aria-live="polite" data-show={show}>
      {message}
    </div>
  )
}
