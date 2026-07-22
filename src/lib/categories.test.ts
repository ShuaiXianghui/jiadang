import { describe, expect, it } from 'vitest'
import {
  categoryLabel,
  isDefaultCategoryName,
  suggestCategoryName,
} from './categories'

describe('suggestCategoryName', () => {
  it('matches chinese and english keywords', () => {
    expect(suggestCategoryName('iPhone 15')).toBe('数码')
    expect(suggestCategoryName('我的macbook')).toBe('数码')
    expect(suggestCategoryName('跑步机')).toBe('出行')
  })

  it('returns null for empty', () => {
    expect(suggestCategoryName('   ')).toBeNull()
  })
})

describe('categoryLabel', () => {
  const t = (key: string) => (key === 'category.数码' ? 'Digital' : key === 'item.uncategorized' ? 'Uncategorized' : key)

  it('translates default categories', () => {
    expect(categoryLabel('数码', t)).toBe('Digital')
  })

  it('keeps custom names', () => {
    expect(categoryLabel('My Stuff', t)).toBe('My Stuff')
  })

  it('handles missing', () => {
    expect(categoryLabel(undefined, t)).toBe('Uncategorized')
  })
})

describe('isDefaultCategoryName', () => {
  it('recognizes six defaults', () => {
    expect(isDefaultCategoryName('数码')).toBe(true)
    expect(isDefaultCategoryName('自定义')).toBe(false)
  })
})
