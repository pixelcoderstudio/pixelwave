import { useLayoutEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'

// Use the native top layer so the page behind the artwork is inert, including its sticky nav.
export function StudioDialog({ children, label, onDismiss, className = '', onKeyDown }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const node = ref.current
    node.showModal()
    return () => node.close()
  }, [])
  // Portal events also bubble through the carousel that opened the dialog.
  return createPortal(
    <dialog
      ref={ref}
      className={`studio-dialog night ${className}`}
      onCancel={(event) => {
        event.preventDefault()
        onDismiss()
      }}
      onKeyDown={(event) => {
        event.stopPropagation()
        onKeyDown?.(event)
      }}
      onTouchStart={(event) => event.stopPropagation()}
      onTouchEnd={(event) => event.stopPropagation()}
      onPointerMove={(event) => event.stopPropagation()}
      aria-label={label}
    >
      <button type="button" className="circle dialog-close" aria-label={`Close ${label}`} onClick={onDismiss}>
        <X />
      </button>
      {children}
    </dialog>,
    document.body,
  )
}
