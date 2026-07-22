import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts'
import { ArrowRight, Plus, TrendingDown, Wallet } from 'lucide-react'
import { db } from '@/lib/db'
import {
  calcItemMetrics,
  calcNetWorth,
  calcTodayTotalDaily,
  countByStatus,
} from '@/lib/calc'
import { categoryLabel } from '@/lib/categories'
import { formatDailyCost, formatMoney } from '@/lib/utils'
import { useI18n } from '@/i18n'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Empty } from '@/components/ui/Empty'
import { ItemCard } from '@/components/ItemCard'

const COLORS = ['#059669', '#0ea5e9', '#f59e0b', '#8b5cf6', '#ef4444', '#64748b']

export function Dashboard() {
  const items = useLiveQuery(() => db.items.toArray(), []) ?? []
  const categories = useLiveQuery(() => db.categories.orderBy('sort').toArray(), []) ?? []
  const { t, currency } = useI18n()

  const categoryMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c])),
    [categories],
  )

  const { netWorth, todayDaily, statusCount, catStats, best, worst, recent } = useMemo(() => {
    const active = items.filter((i) => i.status === 'active')
    const ranked = active
      .map((item) => ({ item, metrics: calcItemMetrics(item) }))
      .sort((a, b) => a.metrics.dailyCost - b.metrics.dailyCost)

    const stats = categories
      .map((cat) => {
        const catItems = active.filter((i) => i.categoryId === cat.id)
        const total = catItems.reduce((s, i) => s + i.purchasePrice, 0)
        return {
          name: categoryLabel(cat.name, t),
          value: total,
          count: catItems.length,
        }
      })
      .filter((c) => c.value > 0)

    return {
      netWorth: calcNetWorth(items),
      todayDaily: calcTodayTotalDaily(items),
      statusCount: countByStatus(items),
      catStats: stats,
      best: ranked.slice(0, 3),
      worst: [...ranked].reverse().slice(0, 3),
      recent: [...active].sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 4),
    }
  }, [items, categories, t])

  if (items.length === 0) {
    return (
      <Empty
        title={t('dashboard.emptyTitle')}
        description={t('dashboard.emptyDesc')}
        action={
          <div className="flex w-full max-w-sm flex-col items-center gap-4">
            <ul className="w-full space-y-2 rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-left text-sm text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
              <li>· {t('dashboard.emptyTip1')}</li>
              <li>· {t('dashboard.emptyTip2')}</li>
              <li>· {t('dashboard.emptyTip3')}</li>
            </ul>
            <Link to="/items/new">
              <Button>
                <Plus className="h-4 w-4" />
                {t('dashboard.addItem')}
              </Button>
            </Link>
          </div>
        }
      />
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">{t('dashboard.title')}</h2>
          <p className="text-sm text-zinc-500">{t('dashboard.subtitle')}</p>
        </div>
        <Link to="/items/new">
          <Button size="sm">
            <Plus className="h-4 w-4" />
            {t('dashboard.add')}
          </Button>
        </Link>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border-0 bg-gradient-to-br from-emerald-600 to-emerald-700 text-white">
          <div className="flex items-center gap-2 text-emerald-100">
            <Wallet className="h-4 w-4" />
            <span className="text-sm">{t('dashboard.netWorth')}</span>
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums">{formatMoney(netWorth, currency)}</p>
          <p className="mt-1 text-xs text-emerald-100">{t('dashboard.netWorthHint')}</p>
          <p className="mt-0.5 text-xs text-emerald-100/80">{t('dashboard.activeCount', { count: statusCount.active })}</p>
        </Card>
        <Card>
          <div className="flex items-center gap-2 text-zinc-500">
            <TrendingDown className="h-4 w-4" />
            <span className="text-sm">{t('dashboard.todayDaily')}</span>
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums text-sky-600 dark:text-sky-400">
            {formatDailyCost(todayDaily, currency)}
          </p>
          <p className="mt-1 text-xs text-zinc-400">{t('dashboard.todayDailyDesc')}</p>
        </Card>
        <Card>
          <p className="text-sm text-zinc-500">{t('dashboard.retired')}</p>
          <p className="mt-2 text-2xl font-bold tabular-nums">{statusCount.retired}</p>
          <p className="mt-1 text-xs text-zinc-400">{t('dashboard.unit')}</p>
        </Card>
        <Card>
          <p className="text-sm text-zinc-500">{t('dashboard.sold')}</p>
          <p className="mt-2 text-2xl font-bold tabular-nums">{statusCount.sold}</p>
          <p className="mt-1 text-xs text-zinc-400">{t('dashboard.unit')}</p>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <h3 className="mb-4 font-medium">{t('dashboard.categoryBreakdown')}</h3>
          {catStats.length === 0 ? (
            <p className="py-8 text-center text-sm text-zinc-400">{t('dashboard.noActiveAssets')}</p>
          ) : (
            <div className="flex items-center gap-4">
              <div className="h-48 w-48 shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={catStats}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={45}
                      outerRadius={70}
                      paddingAngle={2}
                    >
                      {catStats.map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value) => formatMoney(Number(value ?? 0), currency)}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <ul className="min-w-0 flex-1 space-y-2">
                {catStats.map((c, i) => (
                  <li key={c.name} className="flex items-center justify-between gap-2 text-sm">
                    <span className="flex items-center gap-2 truncate">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ background: COLORS[i % COLORS.length] }}
                      />
                      {c.name}
                      <span className="text-zinc-400">({c.count})</span>
                    </span>
                    <span className="tabular-nums text-zinc-600 dark:text-zinc-300">
                      {formatMoney(c.value, currency)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Card>

        <div className="space-y-4">
          <Card>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-medium text-emerald-700 dark:text-emerald-400">{t('dashboard.bestValue')}</h3>
              <span className="text-xs text-zinc-400">{t('dashboard.lowestDaily')}</span>
            </div>
            <div className="space-y-2">
              {best.length === 0 ? (
                <p className="text-sm text-zinc-400">{t('empty.default')}</p>
              ) : (
                best.map(({ item, metrics }) => (
                  <Link
                    key={item.id}
                    to={`/items/${item.id}`}
                    className="flex items-center justify-between rounded-xl bg-zinc-50 px-3 py-2 text-sm hover:bg-zinc-100 dark:bg-zinc-800/50 dark:hover:bg-zinc-800"
                  >
                    <span className="truncate">{item.name}</span>
                    <span className="shrink-0 tabular-nums text-emerald-600">
                      {t('dashboard.perDay', { cost: formatDailyCost(metrics.dailyCost, currency) })}
                    </span>
                  </Link>
                ))
              )}
            </div>
          </Card>
          <Card>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-medium text-amber-700 dark:text-amber-400">{t('dashboard.worstValue')}</h3>
              <span className="text-xs text-zinc-400">{t('dashboard.highestDaily')}</span>
            </div>
            <div className="space-y-2">
              {worst.length === 0 ? (
                <p className="text-sm text-zinc-400">{t('empty.default')}</p>
              ) : (
                worst.map(({ item, metrics }) => (
                  <Link
                    key={item.id}
                    to={`/items/${item.id}`}
                    className="flex items-center justify-between rounded-xl bg-zinc-50 px-3 py-2 text-sm hover:bg-zinc-100 dark:bg-zinc-800/50 dark:hover:bg-zinc-800"
                  >
                    <span className="truncate">{item.name}</span>
                    <span className="shrink-0 tabular-nums text-amber-600">
                      {t('dashboard.perDay', { cost: formatDailyCost(metrics.dailyCost, currency) })}
                    </span>
                  </Link>
                ))
              )}
            </div>
          </Card>
        </div>
      </div>

      <div>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-medium">{t('dashboard.recentActive')}</h3>
          <Link
            to="/items"
            className="flex items-center gap-1 text-sm text-emerald-600 hover:underline"
          >
            {t('dashboard.viewAll')} <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {recent.map((item) => (
            <ItemCard
              key={item.id}
              item={item}
              category={categoryMap.get(item.categoryId)}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
