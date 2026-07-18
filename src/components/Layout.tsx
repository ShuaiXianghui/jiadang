import { NavLink, Outlet } from 'react-router-dom'
import { BarChart3, History, LayoutGrid, Package, Settings } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useI18n } from '@/i18n'

export function Layout() {
  const { t } = useI18n()

  const nav = [
    { to: '/', label: t('nav.dashboard'), icon: BarChart3, end: true },
    { to: '/items', label: t('nav.items'), icon: Package },
    { to: '/sold', label: t('nav.review'), icon: History },
    { to: '/categories', label: t('nav.categories'), icon: LayoutGrid },
    { to: '/settings', label: t('nav.settings'), icon: Settings },
  ]

  return (
    <div className="min-h-dvh bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50">
      <header className="sticky top-0 z-20 border-b border-zinc-200/80 bg-white/90 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/90">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-sm font-bold text-white">
              家
            </div>
            <div>
              <h1 className="text-base font-semibold leading-tight">{t('app.title')}</h1>
              <p className="text-[10px] leading-none text-zinc-400">{t('app.subtitle')}</p>
            </div>
          </div>
          <nav className="hidden items-center gap-1 sm:flex">
            {nav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm transition',
                    isActive
                      ? 'bg-emerald-50 font-medium text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                      : 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800',
                  )
                }
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6 pb-24 sm:pb-6">
        <Outlet />
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-zinc-200/80 bg-white/95 backdrop-blur sm:hidden dark:border-zinc-800 dark:bg-zinc-950/95">
        <div className="mx-auto flex max-w-5xl items-center justify-around px-2 py-1">
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'flex flex-1 flex-col items-center gap-0.5 rounded-lg py-2 text-[10px]',
                  isActive
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-zinc-500 dark:text-zinc-400',
                )
              }
            >
              <item.icon className="h-5 w-5" />
              {item.label}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
