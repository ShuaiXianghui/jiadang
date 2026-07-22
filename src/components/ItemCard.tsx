import { memo } from 'react'
import { Link } from 'react-router-dom'
import type { Category, Item } from '@/types'
import { calcItemMetrics } from '@/lib/calc'
import { categoryLabel } from '@/lib/categories'
import { formatDailyCost, formatMoney } from '@/lib/utils'
import { useI18n } from '@/i18n'
import { ItemImage } from './ItemImage'
import { StatusBadge } from './ui/Badge'

export const ItemCard = memo(function ItemCard({
  item,
  category,
}: {
  item: Item
  category?: Category
}) {
  const metrics = calcItemMetrics(item)
  const { t, currency } = useI18n()

  return (
    <Link
      to={`/items/${item.id}`}
      className="group flex gap-3 rounded-2xl border border-zinc-200/80 bg-white p-3 shadow-sm transition hover:border-emerald-300 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-emerald-700"
    >
      <ItemImage
        imageId={item.imageIds[0]}
        thumbKey={item.thumbKey}
        name={item.name}
        alt={item.name}
        className="h-20 w-20 shrink-0 rounded-xl"
      />
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="truncate font-medium text-zinc-900 group-hover:text-emerald-700 dark:text-zinc-50 dark:group-hover:text-emerald-400">
            {item.name}
          </h3>
          <StatusBadge status={item.status} />
        </div>
        <p className="mt-0.5 text-xs text-zinc-500">
          {categoryLabel(category?.name, t)} · {t('item.daysHeld', { count: metrics.daysHeld })}
        </p>
        <div className="mt-2 flex items-end justify-between">
          <div>
            <p className="text-xs text-zinc-400">{t('item.dailyCost')}</p>
            <p className="text-lg font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
              {formatDailyCost(metrics.dailyCost, currency)}
              <span className="text-xs font-normal text-zinc-400">{t('item.perDay')}</span>
            </p>
          </div>
          <p className="text-sm tabular-nums text-zinc-500">{formatMoney(item.purchasePrice, currency)}</p>
        </div>
      </div>
    </Link>
  )
})
