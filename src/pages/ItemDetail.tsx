import { useState } from 'react'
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
import { calcItemMetrics } from '@/lib/calc'
import { deleteImages } from '@/lib/image'
import { formatDailyCost, formatMoney, todayIso } from '@/lib/utils'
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

  const [showSell, setShowSell] = useState(false)
  const [sellPrice, setSellPrice] = useState('')
  const [sellDate, setSellDate] = useState(todayIso())
  const [busy, setBusy] = useState(false)

  if (item === undefined) {
    return <p className="text-sm text-zinc-500">加载中…</p>
  }
  if (!item) {
    return (
      <div className="space-y-3">
        <p className="text-red-500">物品不存在</p>
        <Link to="/items">
          <Button variant="secondary">返回列表</Button>
        </Link>
      </div>
    )
  }

  const metrics = calcItemMetrics(item)
  const targetDaily =
    item.expectedDays > 0 ? item.purchasePrice / item.expectedDays : null

  async function handleRetire() {
    if (!confirm('确认标记为已退役？')) return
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

  async function handleSell(e: React.FormEvent) {
    e.preventDefault()
    const price = Number(sellPrice)
    if (!Number.isFinite(price) || price < 0) {
      alert('卖出价无效')
      return
    }
    if (!sellDate || sellDate < item!.purchaseDate) {
      alert('卖出日期不能早于购买日期')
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
    if (!confirm('确认删除该物品？此操作不可恢复。')) return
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
            返回
          </Button>
        </Link>
        <div className="flex gap-2">
          <Link to={`/items/${item.id}/edit`}>
            <Button variant="secondary" size="sm">
              <Pencil className="h-4 w-4" />
              编辑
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
                {category?.name ?? '未分类'} · 购于 {item.purchaseDate}
              </p>
            </div>
            <StatusBadge status={item.status} />
          </div>
          {item.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {item.tags.map((t) => (
                <Badge key={t}>{t}</Badge>
              ))}
            </div>
          )}
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-3">
        <Card>
          <p className="text-xs text-zinc-500">购入价</p>
          <p className="mt-1 text-xl font-semibold tabular-nums">
            {formatMoney(item.purchasePrice)}
          </p>
        </Card>
        <Card>
          <p className="text-xs text-zinc-500">持有天数</p>
          <p className="mt-1 text-xl font-semibold tabular-nums">{metrics.daysHeld} 天</p>
        </Card>
        <Card className="col-span-2">
          <p className="text-xs text-zinc-500">
            {item.status === 'sold' ? '真实日均成本（含卖出）' : '真实日均成本'}
          </p>
          <p className="mt-1 text-3xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
            {formatDailyCost(metrics.dailyCost)}
            <span className="text-sm font-normal text-zinc-400"> / 天</span>
          </p>
          {targetDaily != null && item.status !== 'sold' && (
            <p className="mt-1 text-xs text-zinc-400">
              目标日耗 {formatDailyCost(targetDaily)}/天
              {metrics.dailyCost <= targetDaily ? ' · 已达标' : ' · 尚未达标'}
            </p>
          )}
        </Card>
      </div>

      {metrics.progress != null && item.status !== 'sold' && (
        <Card>
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="text-zinc-500">服役进度</span>
            <span className="tabular-nums">
              {(metrics.progress * 100).toFixed(0)}%
              <span className="text-zinc-400"> / 预计 {item.expectedDays} 天</span>
            </span>
          </div>
          <ProgressBar value={metrics.progress} />
          {metrics.progress < 1 && targetDaily != null && (
            <p className="mt-2 text-xs text-zinc-400">
              再持有 {Math.ceil(item.expectedDays - metrics.daysHeld)} 天可达到目标日耗
            </p>
          )}
        </Card>
      )}

      {item.status === 'sold' && item.sellPrice != null && (
        <Card>
          <h3 className="mb-3 font-medium">卖出复盘</h3>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-zinc-500">卖出价</p>
              <p className="font-semibold tabular-nums">{formatMoney(item.sellPrice)}</p>
            </div>
            <div>
              <p className="text-zinc-500">卖出日</p>
              <p className="font-semibold">{item.sellDate}</p>
            </div>
            <div>
              <p className="text-zinc-500">盈亏</p>
              <p
                className={`font-semibold tabular-nums ${
                  (metrics.profitLoss ?? 0) >= 0
                    ? 'text-emerald-600'
                    : 'text-red-500'
                }`}
              >
                {formatMoney(metrics.profitLoss ?? 0)}
              </p>
            </div>
            <div>
              <p className="text-zinc-500">盈亏率</p>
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
          <p className="text-xs text-zinc-500">备注</p>
          <p className="mt-1 whitespace-pre-wrap text-sm">{item.note}</p>
        </Card>
      )}

      <div className="flex flex-wrap gap-2">
        {item.status === 'active' && (
          <>
            <Button variant="secondary" onClick={handleRetire} disabled={busy}>
              <Archive className="h-4 w-4" />
              退役
            </Button>
            <Button onClick={() => setShowSell(true)} disabled={busy}>
              <Banknote className="h-4 w-4" />
              卖出
            </Button>
          </>
        )}
        {item.status === 'retired' && (
          <>
            <Button variant="secondary" onClick={handleReactivate} disabled={busy}>
              <RotateCcw className="h-4 w-4" />
              恢复服役
            </Button>
            <Button onClick={() => setShowSell(true)} disabled={busy}>
              <Banknote className="h-4 w-4" />
              卖出
            </Button>
          </>
        )}
        {item.status === 'sold' && (
          <Button variant="secondary" onClick={handleReactivate} disabled={busy}>
            <RotateCcw className="h-4 w-4" />
            撤销卖出
          </Button>
        )}
      </div>

      {showSell && (
        <Card>
          <h3 className="mb-3 font-medium">记录卖出</h3>
          <form onSubmit={handleSell} className="space-y-3">
            <Input
              id="sellPrice"
              label="卖出价 (¥)"
              type="number"
              min={0}
              step="0.01"
              value={sellPrice}
              onChange={(e) => setSellPrice(e.target.value)}
              required
            />
            <Input
              id="sellDate"
              label="卖出日期"
              type="date"
              value={sellDate}
              min={item.purchaseDate}
              max={todayIso()}
              onChange={(e) => setSellDate(e.target.value)}
              required
            />
            <div className="flex gap-2">
              <Button type="submit" disabled={busy}>
                确认卖出
              </Button>
              <Button type="button" variant="ghost" onClick={() => setShowSell(false)}>
                取消
              </Button>
            </div>
          </form>
        </Card>
      )}
    </div>
  )
}
