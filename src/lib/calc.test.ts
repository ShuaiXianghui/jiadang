import { describe, expect, it } from 'vitest'
import { calcDaysHeld, calcItemMetrics, calcNetWorth, calcSoldProfitLoss } from './calc'
import type { Item } from '@/types'

function baseItem(partial: Partial<Item> = {}): Item {
  return {
    id: '1',
    name: 'test',
    purchasePrice: 365,
    purchaseDate: '2026-01-01',
    categoryId: 'c1',
    tags: [],
    imageIds: [],
    expectedDays: 365,
    status: 'active',
    createdAt: 0,
    updatedAt: 0,
    ...partial,
  }
}

describe('calcDaysHeld', () => {
  it('is inclusive of both endpoints', () => {
    expect(calcDaysHeld('2026-01-01', '2026-01-01')).toBe(1)
    expect(calcDaysHeld('2026-01-01', '2026-01-02')).toBe(2)
    expect(calcDaysHeld('2026-01-01', '2026-01-10')).toBe(10)
  })

  it('never returns less than 1', () => {
    expect(calcDaysHeld('2026-01-10', '2026-01-01')).toBe(1)
  })
})

describe('calcItemMetrics', () => {
  it('active daily cost is purchase / daysHeld', () => {
    const m = calcItemMetrics(baseItem(), '2026-01-10')
    expect(m.daysHeld).toBe(10)
    expect(m.dailyCost).toBe(36.5)
    expect(m.progress).toBeCloseTo(10 / 365)
    expect(m.profitLoss).toBeNull()
  })

  it('sold daily cost uses net cost', () => {
    const m = calcItemMetrics(
      baseItem({
        status: 'sold',
        sellPrice: 165,
        sellDate: '2026-01-10',
      }),
      '2026-07-01',
    )
    expect(m.daysHeld).toBe(10)
    expect(m.dailyCost).toBe(20)
    expect(m.profitLoss).toBe(-200)
    expect(m.profitLossRate).toBeCloseTo(-200 / 365)
  })
})

describe('aggregates', () => {
  it('calcNetWorth only counts active purchase prices', () => {
    const items = [
      baseItem({ id: 'a', status: 'active', purchasePrice: 100 }),
      baseItem({ id: 'b', status: 'sold', purchasePrice: 50 }),
      baseItem({ id: 'c', status: 'retired', purchasePrice: 30 }),
    ]
    expect(calcNetWorth(items)).toBe(100)
  })

  it('calcSoldProfitLoss sums sold P/L', () => {
    const items = [
      baseItem({ id: 'a', status: 'sold', purchasePrice: 100, sellPrice: 80 }),
      baseItem({ id: 'b', status: 'sold', purchasePrice: 50, sellPrice: 70 }),
      baseItem({ id: 'c', status: 'active', purchasePrice: 10 }),
    ]
    expect(calcSoldProfitLoss(items)).toBe(0)
  })
})
