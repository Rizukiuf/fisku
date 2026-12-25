import { useEffect, useId, useRef } from 'react'
import { useUI, resolveConfirm } from '../lib/ui'
import { useMessage, useT } from '../lib/i18n'

// <dialog> modal native: fokus terkunci, konten luar inert, Escape/gestur kembali menutup, dan fokus kembali ke pemicu.
// Wadah penuh-layar transparan menjaga tata letak lama; klik di luar kartu membatalkan.
export function ConfirmDialog() {
  const { confirm } = useUI()
  const t = useT()
  const message = useMessage()
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const visible = Boolean(confirm)
  // Elemen <dialog> tetap ada di DOM: close() harus dipanggil sebelum dilepas agar browser mengembalikan fokus ke pemicu.
  useEffect(() => {
    const element = dialog.current
    if (!element) return
    if (visible && !element.open) element.showModal()
    else if (!visible && element.open) element.close()
  }, [visible])

  const options = confirm?.options
  const danger = options?.tone === 'danger'

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      className="fixed inset-0 z-[100] m-0 size-full max-h-none max-w-none items-center justify-center bg-transparent p-4 text-ink open:flex backdrop:bg-black/50"
      onCancel={(event) => { event.preventDefault(); resolveConfirm(false) }}
      onClick={(event) => { if (event.target === event.currentTarget) resolveConfirm(false) }}
    >
      {options && <div className="w-full max-w-sm rounded-card border border-line bg-surface p-5 shadow-xl">
        <h2 id={titleId} className="text-[15px] font-semibold text-ink">{message(options.title)}</h2>
        {options.description && (
          <p className="mt-1.5 text-[13px] leading-relaxed text-ink-muted">{message(options.description)}</p>
        )}
        <div className="mt-5 flex gap-2">
          <button
            autoFocus
            onClick={() => resolveConfirm(false)}
            className="flex-1 rounded-button border border-line py-2 text-[13px] font-medium text-ink-muted hover:text-ink transition"
          >
            {message(options.cancelLabel ?? t('cancel'))}
          </button>
          <button
            onClick={() => resolveConfirm(true)}
            className={`flex-1 rounded-button py-2 text-[13px] font-semibold text-white transition ${danger ? 'bg-negative hover:opacity-95' : 'bg-accent hover:opacity-95'}`}
          >
            {message(options.confirmLabel ?? t('ok'))}
          </button>
        </div>
      </div>}
    </dialog>
  )
}
