import Dexie, { type EntityTable } from 'dexie'
import type { AppSettings, Category, Item, ItemImage } from '@/types'
import { generateId } from './utils'

/** 本地 schema / 数据迁移版本 */
export const SCHEMA_VERSION = 2

/** 六大类 */
export const DEFAULT_CATEGORIES: Omit<Category, 'id' | 'createdAt'>[] = [
  { name: '数码', icon: 'smartphone', sort: 0 },
  { name: '服饰', icon: 'shirt', sort: 1 },
  { name: '家居', icon: 'home', sort: 2 },
  { name: '出行', icon: 'car', sort: 3 },
  { name: '收藏', icon: 'gem', sort: 4 },
  { name: '其他', icon: 'package', sort: 5 },
]

/** 旧细分类 → 六大类 */
const CATEGORY_MERGE_MAP: Record<string, string> = {
  手机通讯: '数码',
  电脑办公: '数码',
  影音娱乐: '数码',
  摄影摄像: '数码',
  智能穿戴: '数码',
  游戏电玩: '数码',
  数码配件: '数码',
  服装: '服饰',
  鞋靴: '服饰',
  箱包配饰: '服饰',
  美妆个护: '服饰',
  钟表珠宝: '服饰',
  家具家装: '家居',
  家电: '家居',
  厨具餐具: '家居',
  床品收纳: '家居',
  灯具照明: '家居',
  出行交通: '出行',
  骑行滑板: '出行',
  运动健身: '出行',
  户外露营: '出行',
  旅行箱包: '出行',
  书籍文具: '其他',
  乐器: '收藏',
  潮玩手办: '收藏',
  收藏文玩: '收藏',
  硬通货: '收藏',
  酒水茶叶: '收藏',
  母婴宠物: '其他',
  工具五金: '其他',
  医疗健康: '其他',
  虚拟资产: '其他',
}

/** 首次访问：浏览器语言为中文 → 中文+CNY，否则英文+USD */
export function detectBrowserDefaults(): Pick<AppSettings, 'language' | 'currency'> {
  const langs = typeof navigator !== 'undefined'
    ? [navigator.language, ...(navigator.languages ?? [])]
    : []
  const isZh = langs.some((l) => l.toLowerCase().startsWith('zh'))
  return isZh
    ? { language: 'zh-CN', currency: 'CNY' }
    : { language: 'en-US', currency: 'USD' }
}

export const DEFAULT_SETTINGS: AppSettings = {
  id: 'main',
  currency: 'CNY',
  language: 'zh-CN',
  theme: 'system',
  defaultExpectedDays: 365,
  schemaVersion: SCHEMA_VERSION,
}

class JiadangDB extends Dexie {
  categories!: EntityTable<Category, 'id'>
  items!: EntityTable<Item, 'id'>
  images!: EntityTable<ItemImage, 'id'>
  settings!: EntityTable<AppSettings, 'id'>

  constructor() {
    super('jiadang')
    this.version(1).stores({
      categories: 'id, sort, name',
      items: 'id, status, categoryId, purchaseDate, updatedAt, name',
      images: 'id',
      settings: 'id',
    })
  }
}

export const db = new JiadangDB()

let seedPromise: Promise<void> | null = null

/** 初始化/迁移分类；同名只保留一条，避免重复 */
export function ensureSeedData(): Promise<void> {
  if (!seedPromise) {
    seedPromise = runSeedData().finally(() => {
      // 允许后续手动再调，但并发只跑一次
      seedPromise = null
    })
  }
  return seedPromise
}

async function runSeedData(): Promise<void> {
  const now = Date.now()

  await db.transaction('rw', db.categories, db.items, db.settings, async () => {
    const existing = await db.categories.toArray()

    // 1) 按名称分组，合并同名重复分类
    const byName = new Map<string, typeof existing>()
    for (const cat of existing) {
      const list = byName.get(cat.name) ?? []
      list.push(cat)
      byName.set(cat.name, list)
    }

    const nameToId = new Map<string, string>()

    for (const [name, list] of byName) {
      // 保留最早创建的一条
      list.sort((a, b) => a.createdAt - b.createdAt)
      const keep = list[0]
      nameToId.set(name, keep.id)
      for (let i = 1; i < list.length; i++) {
        const dup = list[i]
        await db.items.where('categoryId').equals(dup.id).modify({ categoryId: keep.id })
        await db.categories.delete(dup.id)
      }
    }

    // 2) 确保六大类存在
    for (const c of DEFAULT_CATEGORIES) {
      const id = nameToId.get(c.name)
      if (!id) {
        const newId = generateId()
        await db.categories.add({ ...c, id: newId, createdAt: now })
        nameToId.set(c.name, newId)
      } else {
        await db.categories.update(id, { sort: c.sort, icon: c.icon })
      }
    }

    // 3) 旧细分类合并到六大类后删除
    const keepNames = new Set(DEFAULT_CATEGORIES.map((c) => c.name))
    const all = await db.categories.toArray()
    for (const cat of all) {
      if (keepNames.has(cat.name)) continue

      const targetName = CATEGORY_MERGE_MAP[cat.name] ?? '其他'
      const targetId = nameToId.get(targetName)
      if (targetId) {
        await db.items.where('categoryId').equals(cat.id).modify({ categoryId: targetId })
      }
      await db.categories.delete(cat.id)
    }

    // 4) 再次去重六大类（防止并发插入）
    for (const c of DEFAULT_CATEGORIES) {
      const same = await db.categories.where('name').equals(c.name).toArray()
      if (same.length <= 1) continue
      same.sort((a, b) => a.createdAt - b.createdAt)
      const keep = same[0]
      for (let i = 1; i < same.length; i++) {
        await db.items.where('categoryId').equals(same[i].id).modify({ categoryId: keep.id })
        await db.categories.delete(same[i].id)
      }
    }

    const settings = await db.settings.get('main')
    if (!settings) {
      const browser = detectBrowserDefaults()
      await db.settings.put({
        ...DEFAULT_SETTINGS,
        language: browser.language,
        currency: browser.currency,
        schemaVersion: SCHEMA_VERSION,
      })
    } else {
      const patch: Partial<AppSettings> = {}
      if (!settings.language) {
        const browser = detectBrowserDefaults()
        patch.language = browser.language
        if (!settings.currency || settings.currency === 'CNY') {
          patch.currency = browser.currency
        }
      }
      if ((settings.schemaVersion ?? 0) < SCHEMA_VERSION) {
        patch.schemaVersion = SCHEMA_VERSION
      }
      if (Object.keys(patch).length > 0) {
        await db.settings.put({ ...settings, ...patch, id: 'main' })
      }
    }
  })
}

export async function getSettings(): Promise<AppSettings> {
  const s = await db.settings.get('main')
  return s ?? DEFAULT_SETTINGS
}

export async function updateSettings(partial: Partial<AppSettings>): Promise<void> {
  const current = await getSettings()
  await db.settings.put({ ...current, ...partial, id: 'main' })
}
