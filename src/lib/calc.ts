import type { Item, ItemMetrics } from '@/types'
import { parseIsoDate, todayIso } from './utils'

/** 计算持有天数（含首尾两天） */
export function calcDaysHeld(
  purchaseDate: string,
  endDate?: string | null,
  today: string = todayIso(),
): number {
  const start = parseIsoDate(purchaseDate)
  const end = parseIsoDate(endDate || today)
  const diff = Math.floor((end.getTime() - start.getTime()) / 86400000)
  return Math.max(1, diff + 1)
}

/** 计算单件物品派生指标 */
export function calcItemMetrics(item: Item, today: string = todayIso()): ItemMetrics {
  const endDate = item.status === 'sold' && item.sellDate ? item.sellDate : today
  const daysHeld = calcDaysHeld(item.purchaseDate, endDate, today)

  let dailyCost: number
  let profitLoss: number | null = null
  let profitLossRate: number | null = null

  if (item.status === 'sold' && item.sellPrice != null) {
    const netCost = item.purchasePrice - item.sellPrice
    dailyCost = netCost / daysHeld
    profitLoss = item.sellPrice - item.purchasePrice
    profitLossRate = item.purchasePrice > 0 ? profitLoss / item.purchasePrice : null
  } else {
    dailyCost = item.purchasePrice / daysHeld
  }

  const progress =
    item.expectedDays && item.expectedDays > 0
      ? daysHeld / item.expectedDays
      : null

  return {
    daysHeld,
    dailyCost,
    progress,
    profitLoss,
    profitLossRate,
  }
}

export function calcNetWorth(items: Item[]): number {
  return items
    .filter((i) => i.status === 'active')
    .reduce((sum, i) => sum + i.purchasePrice, 0)
}

export function calcTodayTotalDaily(items: Item[], today: string = todayIso()): number {
  return items
    .filter((i) => i.status === 'active')
    .reduce((sum, i) => sum + calcItemMetrics(i, today).dailyCost, 0)
}

export function calcTotalPurchase(items: Item[]): number {
  return items.reduce((sum, i) => sum + i.purchasePrice, 0)
}

export function calcSoldProfitLoss(items: Item[]): number {
  return items
    .filter((i) => i.status === 'sold' && i.sellPrice != null)
    .reduce((sum, i) => sum + ((i.sellPrice ?? 0) - i.purchasePrice), 0)
}

export function countByStatus(items: Item[]) {
  return {
    active: items.filter((i) => i.status === 'active').length,
    retired: items.filter((i) => i.status === 'retired').length,
    sold: items.filter((i) => i.status === 'sold').length,
  }
}
