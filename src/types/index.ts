export type ItemStatus = 'active' | 'retired' | 'sold'

export interface Category {
  id: string
  name: string
  icon?: string
  sort: number
  createdAt: number
}

export interface Item {
  id: string
  name: string
  purchasePrice: number
  purchaseDate: string
  categoryId: string
  tags: string[]
  note?: string
  imageIds: string[]
  /** 内置默认缩略图 key，无自定义图片时使用 */
  thumbKey?: string
  expectedDays: number
  status: ItemStatus
  sellPrice?: number
  sellDate?: string
  createdAt: number
  updatedAt: number
}

export interface ItemImage {
  id: string
  blob: Blob
  mime: string
  width?: number
  height?: number
  createdAt: number
}

export interface AppSettings {
  id: string
  currency: 'CNY' | 'USD' | 'EUR' | 'GBP' | 'JPY'
  language: 'zh-CN' | 'en-US'
  theme: 'light' | 'dark' | 'system'
  defaultExpectedDays: number
  /** 本地数据迁移版本，见 db.ts SCHEMA_VERSION */
  schemaVersion?: number
}

export interface ItemMetrics {
  daysHeld: number
  dailyCost: number
  progress: number | null
  profitLoss: number | null
  profitLossRate: number | null
}

export type SortField = 'dailyCost' | 'purchasePrice' | 'purchaseDate' | 'daysHeld' | 'name'
export type SortOrder = 'asc' | 'desc'

export interface ItemFilter {
  status?: ItemStatus | 'all'
  categoryId?: string | 'all'
  keyword?: string
  sortField?: SortField
  sortOrder?: SortOrder
}

export interface ExportData {
  version: number
  exportedAt: string
  categories: Category[]
  items: Item[]
  settings: AppSettings
}
