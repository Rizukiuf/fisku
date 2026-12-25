import { Suspense, lazy, useEffect, useState } from 'react'
import { Shell } from './components/Shell'
import { Dashboard } from './pages/Dashboard'
import { Transactions } from './pages/Transactions'
import { TransactionForm } from './components/TransactionForm'
import { ConfirmDialog } from './components/ConfirmDialog'
import { ToastHost } from './components/ToastHost'
import { OnboardingDialog } from './components/OnboardingDialog'
import { ImportDialog } from './components/ImportDialog'
import { WorkspaceNotice } from './components/WorkspaceNotice'
import type { Page } from './components/BottomNav'
import { useFinance } from './lib/store'
import { useAutoSync } from './hooks/useAutoSync'

function getPageFromHash(): Page {
  const hash = window.location.hash.replace('#/', '')
  if (['transactions', 'budgets', 'settings'].includes(hash)) return hash as Page
  return 'dashboard'
}

// Halaman sekunder dimuat saat dibuka; Dasbor dan Transaksi tetap di bundel awal.
const Budgets = lazy(() => import('./pages/Budgets').then(m => ({ default: m.Budgets })))
const Settings = lazy(() => import('./pages/Settings').then(m => ({ default: m.Settings })))

export default function App() {
  const s = useFinance()
  const [page, setPageState] = useState<Page>(getPageFromHash())
  const [formOpen, setFormOpen] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [reviewCloud, setReviewCloud] = useState(false)

  useAutoSync()

  useEffect(() => {
    const onHashChange = () => setPageState(getPageFromHash())
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const setPage = (newPage: Page) => {
    const currentPage = getPageFromHash()
    if (newPage === currentPage) return

    if (newPage === 'dashboard') {
      window.history.back()
    } else {
      if (currentPage === 'dashboard') {
        window.history.pushState(null, '', `#/${newPage}`)
      } else {
        window.history.replaceState(null, '', `#/${newPage}`)
      }
      setPageState(newPage)
    }
  }

  useEffect(() => {
    const apply = () => {
      const mode = s.settings.theme
      const resolved = mode === 'system'
        ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
        : mode
      const root = document.documentElement
      root.classList.remove('light', 'dark')
      root.classList.add(resolved)
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', resolved === 'dark' ? '#0F1115' : '#F7F8FA')
    }
    apply()
    if (s.settings.theme !== 'system') return
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    mq.addEventListener('change', apply)
    return () => mq.removeEventListener('change', apply)
  }, [s.settings.theme])

  useEffect(() => { document.documentElement.lang = s.settings.lang }, [s.settings.lang])

  const openAdd = () => { setEditId(null); setFormOpen(true) }
  const openEdit = (id: string) => { setEditId(id); setFormOpen(true) }
  useEffect(() => {
    if (!reviewCloud || page !== 'settings') return
    // Settings dimuat lazy: tunggu bagian cloud muncul (maksimal sekitar dua detik) sebelum memfokuskannya.
    let frame = 0
    let attempts = 0
    const focusSection = () => {
      const section = document.getElementById('cloud-sync-section')
      if (section) {
        section.focus({ preventScroll: true }); section.scrollIntoView({ block: 'start' })
        setReviewCloud(false)
      } else if (++attempts < 120) frame = requestAnimationFrame(focusSection)
      else setReviewCloud(false)
    }
    focusSection()
    return () => cancelAnimationFrame(frame)
  }, [reviewCloud, page])

  return (
    <>
      <Shell page={page} onChange={setPage} onAdd={openAdd}>
        <WorkspaceNotice onReviewSync={() => { setPage('settings'); setReviewCloud(true) }} />
        {page === 'dashboard' && <Dashboard onAdd={openAdd} onEdit={openEdit} />}
        {page === 'transactions' && <Transactions onAdd={openAdd} onEdit={openEdit} />}
        <Suspense fallback={null}>
          {page === 'budgets' && <Budgets />}
          {page === 'settings' && <Settings />}
        </Suspense>
      </Shell>
      <TransactionForm open={formOpen} onClose={() => setFormOpen(false)} editId={editId} />
      <ConfirmDialog />
      <ToastHost />
      <OnboardingDialog />
      <ImportDialog />
    </>
  )
}
