import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import {
  ArrowLeft,
  Pencil,
  Trash2,
  Archive,
  Banknote,
  RotateCcw,
} from 'lucide-react'
import { db } from '@/lib/db'
import { calcDaysHeld, calcItemMetrics } from '@/lib/calc'
import { categoryLabel } from '@/lib/categories'
import { deleteImages } from '@/lib/image'
import { formatDailyCost, formatDate, formatMoney, todayIso } from '@/lib/utils'
import { useI18n } from '@/i18n'
import { ItemImage } from '@/components/ItemImage'
import { ProgressBar } from '@/components/ProgressBar'
import { StatusBadge, Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'

export function ItemDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const item = useLiveQuery(() => (id ? db.items.get(id) : undefined), [id])
  const category = useLiveQuery(
    () => (item?.categoryId ? db.categories.get(item.categoryId) : undefined),
    [item?.categoryId],
  )
  const { t, locale, currency } = useI18n()

  const [showSell, setShowSell] = useState(false)
  const [sellPrice, setSellPrice] = useState('')
  const [sellDate, setSellDate] = useState(todayIso())
  const [busy, setBusy] = useState(false)

  const sellPreview = useMemo(() => {
    if (!item) return null
    const price = Number(sellPrice)
    if (!Number.isFinite(price) || price < 0 || !sellDate) return null
    const days = calcDaysHeld(item.purchaseDate, sellDate)
    const pl = price - item.purchasePrice
    const daily = (item.purchasePrice - price) / days
    return { pl, daily }
  }, [item, sellPrice, sellDate])

  if (item === undefined) {
    return <p className="text-sm text-zinc-500">{t('detail.loading')}</p>
  }
  if (!item) {
    return (
      <div className="space-y-3">
        <p className="text-red-500">{t('detail.notFound')}</p>
        <Link to="/items">
          <Button variant="secondary">{t('detail.backToList')}</Button>
        </Link>
      </div>
    )
  }

  const metrics = calcItemMetrics(item)
  const targetDaily =
    item.expectedDays > 0 ? item.purchasePrice / item.expectedDays : null

  async function handleRetire() {
    if (!confirm(t('detail.confirmRetire'))) return
    setBusy(true)
    await db.items.update(item!.id, {
      status: 'retired',
      updatedAt: Date.now(),
    })
    setBusy(false)
  }

  async function handleReactivate() {
    setBusy(true)
    await db.items.update(item!.id, {
      status: 'active',
      sellPrice: undefined,
      sellDate: undefined,
      updatedAt: Date.now(),
    })
    setBusy(false)
  }

  function openSell() {
    setSellPrice('')
    setSellDate(todayIso())
    setShowSell(true)
  }

  async function handleSell(e: React.FormEvent) {
    e.preventDefault()
    const price = Number(sellPrice)
    if (!Number.isFinite(price) || price < 0) {
      alert(t('detail.invalidSellPrice'))
      return
    }
    if (!sellDate || sellDate < item!.purchaseDate) {
      alert(t('detail.sellDateBeforePurchase'))
      return
    }
    setBusy(true)
    await db.items.update(item!.id, {
      status: 'sold',
      sellPrice: price,
      sellDate,
      updatedAt: Date.now(),
    })
    setBusy(false)
    setShowSell(false)
  }

  async function handleDelete() {
    if (!confirm(t('detail.confirmDelete'))) return
    setBusy(true)
    await deleteImages(item!.imageIds)
    await db.items.delete(item!.id)
    setBusy(false)
    navigate('/items')
  }

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <div className="flex items-center justify-between">
        <Link to="/items">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4" />
            {t('detail.back')}
          </Button>
        </Link>
        <div className="flex gap-2">
          <Link to={`/items/${item.id}/edit`}>
            <Button variant="secondary" size="sm">
              <Pencil className="h-4 w-4" />
              {t('detail.edit')}
            </Button>
          </Link>
          <Button variant="ghost" size="sm" onClick={handleDelete} disabled={busy}>
            <Trash2 className="h-4 w-4 text-red-500" />
          </Button>
        </div>
      </div>

      <Card className="overflow-hidden p-0">
        {item.imageIds[0] ? (
          <ItemImage
            imageId={item.imageIds[0]}
            alt={item.name}
            className="h-56 w-full"
          />
        ) : (
          <ItemImage
            thumbKey={item.thumbKey}
            name={item.name}
            alt={item.name}
            className="h-40 w-full"
            iconSize="xl"
          />
        )}
        <div className="space-y-3 p-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-xl font-semibold">{item.name}</h2>
              <p className="text-sm text-zinc-500">
                {categoryLabel(category?.name, t)} · {t('detail.purchasedOn')}{' '}
                {formatDate(item.purchaseDate, locale)}
              </p>
            </div>
            <StatusBadge status={item.status} />
          </div>
          {item.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {item.tags.map((tag) => (
                <Badge key={tag}>{tag}</Badge>
              ))}
            </div>
          )}
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-3">
        <Card>
          <p className="text-xs text-zinc-500">{t('detail.purchasePrice')}</p>
          <p className="mt-1 text-xl font-semibold tabular-nums">
            {formatMoney(item.purchasePrice, currency)}
          </p>
        </Card>
        <Card>
          <p className="text-xs text-zinc-500">{t('detail.daysHeld')}</p>
          <p className="mt-1 text-xl font-semibold tabular-nums">
            {t('detail.daysHeldValue', { days: metrics.daysHeld })}
          </p>
        </Card>
        <Card className="col-span-2">
          <p className="text-xs text-zinc-500">
            {item.status === 'sold' ? t('detail.realDailyCostSold') : t('detail.realDailyCost')}
          </p>
          <p className="mt-1 text-3xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
            {formatDailyCost(metrics.dailyCost, currency)}
            <span className="text-sm font-normal text-zinc-400">{t('detail.perDaySuffix')}</span>
          </p>
          {targetDaily != null && item.status !== 'sold' && (
            <p className="mt-1 text-xs text-zinc-400">
              {t('detail.targetDaily', { cost: formatDailyCost(targetDaily, currency) })}
              {metrics.dailyCost <= targetDaily ? t('detail.achieved') : t('detail.notAchieved')}
            </p>
          )}
        </Card>
      </div>

      {metrics.progress != null && item.status !== 'sold' && (
        <Card>
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="text-zinc-500">{t('detail.progress')}</span>
            <span className="tabular-nums">
              {(metrics.progress * 100).toFixed(0)}%
              <span className="text-zinc-400">
                {t('detail.progressExpected', { days: item.expectedDays })}
              </span>
            </span>
          </div>
          <ProgressBar value={metrics.progress} />
          {metrics.progress < 1 && targetDaily != null && (
            <p className="mt-2 text-xs text-zinc-400">
              {t('detail.moreDaysHint', {
                days: Math.ceil(item.expectedDays - metrics.daysHeld),
              })}
            </p>
          )}
        </Card>
      )}

      {item.status === 'sold' && item.sellPrice != null && (
        <Card>
          <h3 className="mb-3 font-medium">{t('detail.sellReview')}</h3>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-zinc-500">{t('detail.sellPrice')}</p>
              <p className="font-semibold tabular-nums">{formatMoney(item.sellPrice, currency)}</p>
            </div>
            <div>
              <p className="text-zinc-500">{t('detail.sellDate')}</p>
              <p className="font-semibold">
                {item.sellDate ? formatDate(item.sellDate, locale) : ''}
              </p>
            </div>
            <div>
              <p className="text-zinc-500">{t('detail.profitLoss')}</p>
              <p
                className={`font-semibold tabular-nums ${
                  (metrics.profitLoss ?? 0) >= 0 ? 'text-emerald-600' : 'text-red-500'
                }`}
              >
                {formatMoney(metrics.profitLoss ?? 0, currency)}
              </p>
            </div>
            <div>
              <p className="text-zinc-500">{t('detail.profitLossRate')}</p>
              <p className="font-semibold tabular-nums">
                {metrics.profitLossRate != null
                  ? `${(metrics.profitLossRate * 100).toFixed(1)}%`
                  : '-'}
              </p>
            </div>
          </div>
        </Card>
      )}

      {item.note && (
        <Card>
          <p className="text-xs text-zinc-500">{t('detail.note')}</p>
          <p className="mt-1 whitespace-pre-wrap text-sm">{item.note}</p>
        </Card>
      )}

      <div className="flex flex-wrap gap-2">
        {item.status === 'active' && (
          <>
            <Button variant="secondary" onClick={handleRetire} disabled={busy}>
              <Archive className="h-4 w-4" />
              {t('detail.retire')}
            </Button>
            <Button onClick={openSell} disabled={busy}>
              <Banknote className="h-4 w-4" />
              {t('detail.sell')}
            </Button>
          </>
        )}
        {item.status === 'retired' && (
          <>
            <Button variant="secondary" onClick={handleReactivate} disabled={busy}>
              <RotateCcw className="h-4 w-4" />
              {t('detail.reactivate')}
            </Button>
            <Button onClick={openSell} disabled={busy}>
              <Banknote className="h-4 w-4" />
              {t('detail.sell')}
            </Button>
          </>
        )}
        {item.status === 'sold' && (
          <Button variant="secondary" onClick={handleReactivate} disabled={busy}>
            <RotateCcw className="h-4 w-4" />
            {t('detail.undoSell')}
          </Button>
        )}
      </div>

      {showSell && (
        <Card>
          <h3 className="mb-3 font-medium">{t('detail.sellRecord')}</h3>
          <form onSubmit={handleSell} className="space-y-3">
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={() => setSellPrice('0')}
              >
                {t('detail.sellQuick0')}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={() =>
                  setSellPrice(String(Math.round((item.purchasePrice / 2) * 100) / 100))
                }
              >
                {t('detail.sellQuickHalf')}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={() => setSellDate(todayIso())}
              >
                {t('detail.sellToday')}
              </Button>
            </div>
            <Input
              id="sellPrice"
              label={t('detail.sellPriceLabel')}
              type="number"
              min={0}
              step="0.01"
              value={sellPrice}
              onChange={(e) => setSellPrice(e.target.value)}
              required
            />
            <Input
              id="sellDate"
              label={t('detail.sellDateLabel')}
              type="date"
              value={sellDate}
              min={item.purchaseDate}
              max={todayIso()}
              onChange={(e) => setSellDate(e.target.value)}
              required
            />
            {sellPreview && (
              <p className="text-xs text-zinc-500">
                {t('detail.sellPreview', {
                  pl: formatMoney(sellPreview.pl, currency),
                  daily: formatDailyCost(sellPreview.daily, currency),
                })}
              </p>
            )}
            <div className="flex gap-2">
              <Button type="submit" disabled={busy}>
                {t('detail.confirmSell')}
              </Button>
              <Button type="button" variant="ghost" onClick={() => setShowSell(false)}>
                {t('detail.cancel')}
              </Button>
            </div>
          </form>
        </Card>
      )}
    </div>
  )
}
