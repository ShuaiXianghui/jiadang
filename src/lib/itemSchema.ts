import { z } from 'zod'

export interface ItemFormValues {
  name: string
  purchasePrice: string
  purchaseDate: string
  categoryId: string
  expectedDays: string
  tags: string
  note: string
}

export function createItemSchema(messages: {
  nameRequired: string
  invalidPrice: string
  dateRequired: string
  categoryRequired: string
  invalidDays: string
}) {
  return z.object({
    name: z.string().trim().min(1, messages.nameRequired),
    purchasePrice: z.string().refine((v) => {
      const n = Number(v)
      return Number.isFinite(n) && n >= 0
    }, messages.invalidPrice),
    purchaseDate: z.string().min(1, messages.dateRequired),
    categoryId: z.string().min(1, messages.categoryRequired),
    expectedDays: z.string().refine((v) => {
      const n = Number(v)
      return Number.isFinite(n) && n >= 1
    }, messages.invalidDays),
    tags: z.string(),
    note: z.string(),
  })
}
