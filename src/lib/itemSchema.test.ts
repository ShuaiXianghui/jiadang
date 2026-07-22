import { describe, expect, it } from 'vitest'
import { createItemSchema } from './itemSchema'

const schema = createItemSchema({
  nameRequired: 'name',
  invalidPrice: 'price',
  dateRequired: 'date',
  categoryRequired: 'cat',
  invalidDays: 'days',
})

describe('createItemSchema', () => {
  it('accepts valid values', () => {
    const r = schema.safeParse({
      name: 'Phone',
      purchasePrice: '99.5',
      purchaseDate: '2026-01-01',
      categoryId: 'c1',
      expectedDays: '365',
      tags: 'a,b',
      note: '',
    })
    expect(r.success).toBe(true)
  })

  it('rejects empty name and bad price', () => {
    const r = schema.safeParse({
      name: '  ',
      purchasePrice: '-1',
      purchaseDate: '2026-01-01',
      categoryId: 'c1',
      expectedDays: '0',
      tags: '',
      note: '',
    })
    expect(r.success).toBe(false)
  })
})
