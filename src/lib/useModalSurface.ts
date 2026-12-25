import { useEffect, useRef, type KeyboardEvent } from 'react'

// Overlay form kustom (bukan <dialog>) tetap dipakai agar toast dan modal pembuatan akun/kategori bertumpuk
// tanpa tersembunyi di balik top layer. Karena itu perilaku modal diberikan di sini: konten luar `inert`,
// fokus berpindah ke overlay lalu dikembalikan ke pemicu, dan Escape menutup.
let depth = 0
let opener: HTMLElement | null = null

// Menonaktifkan semua saudara di sepanjang jalur dari overlay ke <body>, sehingga overlay (yang bisa berada di dalam
// halaman) tetap aktif. Elemen bertanda data-modal-exempt (toast) tetap dapat dipakai.
function inertOutside(surface: HTMLElement): () => void {
  const changed: Element[] = []
  let node: Element = surface
  while (node.parentElement && node !== document.body) {
    for (const sibling of node.parentElement.children) {
      if (sibling === node || sibling.hasAttribute('inert') || sibling.hasAttribute('data-modal-exempt')) continue
      sibling.setAttribute('inert', ''); changed.push(sibling)
    }
    node = node.parentElement
  }
  return () => changed.forEach(element => element.removeAttribute('inert'))
}

export function useModalSurface<T extends HTMLElement>(active: boolean, onClose: () => void) {
  const surface = useRef<T>(null)
  const close = useRef(onClose)
  useEffect(() => { close.current = onClose })
  useEffect(() => {
    const element = surface.current
    if (!active || !element) return
    if (depth === 0 && document.activeElement instanceof HTMLElement && document.activeElement !== document.body) opener = document.activeElement
    depth++
    const restoreInert = inertOutside(element)
    if (!element.contains(document.activeElement)) element.focus({ preventScroll: true })
    return () => {
      depth--
      restoreInert()
      // Penundaan satu microtask menjembatani pergantian TransactionForm -> modal pembuatan referensi.
      queueMicrotask(() => {
        if (depth > 0) return
        if (opener?.isConnected) opener.focus({ preventScroll: true })
        opener = null
      })
    }
  }, [active])
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || event.nativeEvent.isComposing) return
    event.stopPropagation(); close.current()
  }
  return { ref: surface, onKeyDown }
}
