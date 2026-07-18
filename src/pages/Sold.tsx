import { Link } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '@/lib/db'
import { calcItemMetrics, calcSoldProfitLoss } from '@/lib/calc'
import { formatDailyCost, formatDate, formatMoney } from '@/lib/utils'
import { useI18n } from '@/i18n'
import { Card } from '@/components/ui/Card'
import { Empty } from '@/components/ui/Empty'
import { ItemImage } from '@/components/ItemImage'

export function Sold() {
  const items =
    useLiveQuery(
      () => db.items.where('status').equals('sold').reverse().sortBy('updatedAt'),
      [],
    ) ?? []
  const { t, locale, currency } = useI18n()

  const totalPL = calcSoldProfitLoss(items)
  const totalPurchase = items.reduce((s, i) => s + i.purchasePrice, 0)
  const totalSell = items.reduce((s, i) => s + (i.sellPrice ?? 0), 0)

  if (items.length === 0) {
    return (
      <Empty
        title={t('sold.emptyTitle')}
        description={t('sold.emptyDesc')}
      />
    )
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold">{t('sold.title')}</h2>
        <p className="text-sm text-zinc-500">{t('sold.subtitle')}</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <Card>
          <p className="text-xs text-zinc-500">{t('sold.totalPurchase')}</p>
          <p className="mt-1 text-xl font-semibold tabular-nums">{formatMoney(totalPurchase, currency)}</p>
        </Card>
        <Card>
          <p className="text-xs text-zinc-500">{t('sold.totalSell')}</p>
          <p className="mt-1 text-xl font-semibold tabular-nums">{formatMoney(totalSell, currency)}</p>
        </Card>
        <Card>
          <p className="text-xs text-zinc-500">{t('sold.totalPL')}</p>
          <p
            className={`mt-1 text-xl font-semibold tabular-nums ${
              totalPL >= 0 ? 'text-emerald-600' : 'text-red-500'
            }`}
          >
            {formatMoney(totalPL, currency)}
          </p>
        </Card>
      </div>

      <div className="space-y-3">
        {items.map((item) => {
          const m = calcItemMetrics(item)
          return (
            <Link key={item.id} to={`/items/${item.id}`}>
              <Card className="mb-3 flex gap-3 transition hover:border-emerald-300 dark:hover:border-emerald-700">
                <ItemImage
                  imageId={item.imageIds[0]}
                  thumbKey={item.thumbKey}
                  name={item.name}
                  className="h-16 w-16 shrink-0 rounded-xl"
                  alt={item.name}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="truncate font-medium">{item.name}</h3>
                    <span
                      className={`shrink-0 text-sm font-semibold tabular-nums ${
                        (m.profitLoss ?? 0) >= 0 ? 'text-emerald-600' : 'text-red-500'
                      }`}
                    >
                      {formatMoney(m.profitLoss ?? 0, currency)}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-zinc-500">
                    {t('sold.itemPL', {
                      purchase: formatMoney(item.purchasePrice, currency),
                      sell: formatMoney(item.sellPrice ?? 0, currency),
                      days: m.daysHeld,
                    })}
                  </p>
                  <p className="mt-1 text-sm tabular-nums text-zinc-600 dark:text-zinc-300">
                    {t('sold.realDaily', { cost: formatDailyCost(m.dailyCost, currency) })}
                    {item.sellDate && (
                      <span className="text-zinc-400"> · {t('sold.soldOn', { date: formatDate(item.sellDate, locale) })}</span>
                    )}
                  </p>
                </div>
              </Card>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
