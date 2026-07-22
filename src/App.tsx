import { useEffect, useState } from 'react'
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ensureSeedData } from '@/lib/db'
import { cleanupOrphanImages } from '@/lib/image'
import { useThemeStore } from '@/stores/theme'
import { I18nProvider } from '@/i18n'
import { Layout } from '@/components/Layout'
import { Dashboard } from '@/pages/Dashboard'
import { Items } from '@/pages/Items'
import { ItemForm } from '@/pages/ItemForm'
import { ItemDetail } from '@/pages/ItemDetail'
import { Sold } from '@/pages/Sold'
import { Categories } from '@/pages/Categories'
import { Settings } from '@/pages/Settings'

export default function App() {
  const [ready, setReady] = useState(false)
  const initTheme = useThemeStore((s) => s.init)

  useEffect(() => {
    Promise.all([ensureSeedData(), initTheme()])
      .then(() => cleanupOrphanImages().catch(() => 0))
      .then(() => setReady(true))
  }, [initTheme])

  if (!ready) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-zinc-50 text-zinc-500 dark:bg-zinc-950">
        Loading…
      </div>
    )
  }

  return (
    <I18nProvider>
      <HashRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="items" element={<Items />} />
            <Route path="items/new" element={<ItemForm />} />
            <Route path="items/:id" element={<ItemDetail />} />
            <Route path="items/:id/edit" element={<ItemForm />} />
            <Route path="sold" element={<Sold />} />
            <Route path="categories" element={<Categories />} />
            <Route path="settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </HashRouter>
    </I18nProvider>
  )
}
