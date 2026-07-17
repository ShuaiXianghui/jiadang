import type { LucideIcon } from 'lucide-react'
import {
  Smartphone,
  Laptop,
  Headphones,
  Watch,
  Camera,
  Tablet,
  Gamepad2,
  Keyboard,
  Monitor,
  Mouse,
  Speaker,
  Shirt,
  Footprints,
  Glasses,
  Home,
  Sofa,
  Lamp,
  Refrigerator,
  WashingMachine,
  Coins,
  Gem,
  BookOpen,
  Bike,
  Car,
  Dumbbell,
  ShoppingBag,
  Package,
  Tv,
  Microwave,
  Coffee,
  Utensils,
  Bed,
  Key,
  Wallet,
  Music,
  Printer,
  Router,
  HardDrive,
  BatteryCharging,
  Cable,
} from 'lucide-react'

export interface ThumbnailPreset {
  key: string
  label: string
  icon: LucideIcon
  /** 渐变背景 tailwind 类 */
  bg: string
  iconClass: string
  /** 名称关键词匹配 */
  keywords: string[]
  group: string
}

export const THUMBNAIL_PRESETS: ThumbnailPreset[] = [
  // 数码
  {
    key: 'phone',
    label: '手机',
    icon: Smartphone,
    bg: 'from-sky-500 to-blue-600',
    iconClass: 'text-white',
    keywords: ['手机', 'iphone', 'phone', '华为', '小米', 'oppo', 'vivo', '荣耀', '三星', '红米', 'mate', 'nova'],
    group: '数码',
  },
  {
    key: 'laptop',
    label: '电脑',
    icon: Laptop,
    bg: 'from-slate-500 to-slate-700',
    iconClass: 'text-white',
    keywords: ['电脑', '笔记本', 'laptop', 'macbook', 'thinkpad', '联想', '华硕', '戴尔', '戴尔', 'dell', 'surface'],
    group: '数码',
  },
  {
    key: 'tablet',
    label: '平板',
    icon: Tablet,
    bg: 'from-indigo-500 to-violet-600',
    iconClass: 'text-white',
    keywords: ['平板', 'ipad', 'pad', 'tablet', 'matepad'],
    group: '数码',
  },
  {
    key: 'headphones',
    label: '耳机',
    icon: Headphones,
    bg: 'from-violet-500 to-purple-600',
    iconClass: 'text-white',
    keywords: ['耳机', 'airpods', 'buds', 'headphone', 'headset', '耳麦', '降噪'],
    group: '数码',
  },
  {
    key: 'watch',
    label: '手表',
    icon: Watch,
    bg: 'from-zinc-600 to-zinc-800',
    iconClass: 'text-white',
    keywords: ['手表', 'watch', 'iwatch', '手环', 'band'],
    group: '数码',
  },
  {
    key: 'camera',
    label: '相机',
    icon: Camera,
    bg: 'from-amber-500 to-orange-600',
    iconClass: 'text-white',
    keywords: ['相机', 'camera', '单反', '微单', '镜头', 'gopro', '索尼', '佳能', '尼康'],
    group: '数码',
  },
  {
    key: 'monitor',
    label: '显示器',
    icon: Monitor,
    bg: 'from-cyan-500 to-teal-600',
    iconClass: 'text-white',
    keywords: ['显示器', '屏幕', 'monitor', '显示屏'],
    group: '数码',
  },
  {
    key: 'keyboard',
    label: '键盘',
    icon: Keyboard,
    bg: 'from-zinc-500 to-zinc-700',
    iconClass: 'text-white',
    keywords: ['键盘', 'keyboard', '机械键盘'],
    group: '数码',
  },
  {
    key: 'mouse',
    label: '鼠标',
    icon: Mouse,
    bg: 'from-stone-500 to-stone-700',
    iconClass: 'text-white',
    keywords: ['鼠标', 'mouse'],
    group: '数码',
  },
  {
    key: 'speaker',
    label: '音箱',
    icon: Speaker,
    bg: 'from-rose-500 to-pink-600',
    iconClass: 'text-white',
    keywords: ['音箱', '音响', 'speaker', '蓝牙音箱'],
    group: '数码',
  },
  {
    key: 'tv',
    label: '电视',
    icon: Tv,
    bg: 'from-blue-600 to-indigo-700',
    iconClass: 'text-white',
    keywords: ['电视', 'tv', '投影仪', '投影'],
    group: '数码',
  },
  {
    key: 'gamepad',
    label: '游戏',
    icon: Gamepad2,
    bg: 'from-fuchsia-500 to-purple-700',
    iconClass: 'text-white',
    keywords: ['游戏', '手柄', 'switch', 'ps5', 'xbox', 'steam', 'deck', '主机'],
    group: '数码',
  },
  {
    key: 'storage',
    label: '存储',
    icon: HardDrive,
    bg: 'from-emerald-600 to-teal-700',
    iconClass: 'text-white',
    keywords: ['硬盘', 'u盘', 'ssd', '移动硬盘', '存储', 'nas'],
    group: '数码',
  },
  {
    key: 'router',
    label: '路由',
    icon: Router,
    bg: 'from-sky-600 to-cyan-700',
    iconClass: 'text-white',
    keywords: ['路由', 'wifi', '网关', '交换机'],
    group: '数码',
  },
  {
    key: 'charger',
    label: '充电',
    icon: BatteryCharging,
    bg: 'from-lime-500 to-green-600',
    iconClass: 'text-white',
    keywords: ['充电器', '充电宝', '电源', '充电头', '数据线'],
    group: '数码',
  },
  {
    key: 'cable',
    label: '线材',
    icon: Cable,
    bg: 'from-neutral-500 to-neutral-700',
    iconClass: 'text-white',
    keywords: ['线材', '线缆', '转接头', '拓展坞', '扩展坞'],
    group: '数码',
  },
  {
    key: 'printer',
    label: '打印',
    icon: Printer,
    bg: 'from-slate-600 to-gray-800',
    iconClass: 'text-white',
    keywords: ['打印', 'printer', '扫描仪'],
    group: '数码',
  },
  {
    key: 'music',
    label: '音乐',
    icon: Music,
    bg: 'from-pink-500 to-rose-600',
    iconClass: 'text-white',
    keywords: ['吉他', '钢琴', '乐器', '麦克风', '话筒'],
    group: '数码',
  },
  // 服饰
  {
    key: 'shirt',
    label: '服饰',
    icon: Shirt,
    bg: 'from-teal-500 to-emerald-600',
    iconClass: 'text-white',
    keywords: ['衣服', 'T恤', '衬衫', '外套', '裤子', '裙子', '羽绒服', '卫衣', '大衣', '夹克'],
    group: '服饰',
  },
  {
    key: 'shoes',
    label: '鞋靴',
    icon: Footprints,
    bg: 'from-orange-500 to-amber-600',
    iconClass: 'text-white',
    keywords: ['鞋', '靴', 'sneaker', '球鞋', '跑鞋', '拖鞋'],
    group: '服饰',
  },
  {
    key: 'bag',
    label: '箱包',
    icon: ShoppingBag,
    bg: 'from-yellow-600 to-amber-700',
    iconClass: 'text-white',
    keywords: ['包', '背包', '双肩', '手提包', '行李箱', '箱包', '钱包'],
    group: '服饰',
  },
  {
    key: 'glasses',
    label: '眼镜',
    icon: Glasses,
    bg: 'from-stone-500 to-neutral-700',
    iconClass: 'text-white',
    keywords: ['眼镜', '墨镜', '太阳镜'],
    group: '服饰',
  },
  {
    key: 'wallet',
    label: '钱包',
    icon: Wallet,
    bg: 'from-amber-700 to-yellow-800',
    iconClass: 'text-white',
    keywords: ['钱包', '卡包'],
    group: '服饰',
  },
  // 家居
  {
    key: 'home',
    label: '家居',
    icon: Home,
    bg: 'from-amber-400 to-orange-500',
    iconClass: 'text-white',
    keywords: ['家居', '家电', '收纳'],
    group: '家居',
  },
  {
    key: 'sofa',
    label: '家具',
    icon: Sofa,
    bg: 'from-stone-400 to-stone-600',
    iconClass: 'text-white',
    keywords: ['沙发', '桌', '椅', '柜子', '书架', '家具'],
    group: '家居',
  },
  {
    key: 'bed',
    label: '床品',
    icon: Bed,
    bg: 'from-sky-400 to-blue-500',
    iconClass: 'text-white',
    keywords: ['床', '床垫', '枕头', '被子', '四件套'],
    group: '家居',
  },
  {
    key: 'lamp',
    label: '灯具',
    icon: Lamp,
    bg: 'from-yellow-400 to-amber-500',
    iconClass: 'text-white',
    keywords: ['灯', '台灯', '灯具', '落地灯'],
    group: '家居',
  },
  {
    key: 'fridge',
    label: '冰箱',
    icon: Refrigerator,
    bg: 'from-cyan-400 to-sky-600',
    iconClass: 'text-white',
    keywords: ['冰箱', '冰柜'],
    group: '家居',
  },
  {
    key: 'washer',
    label: '洗衣',
    icon: WashingMachine,
    bg: 'from-blue-400 to-indigo-500',
    iconClass: 'text-white',
    keywords: ['洗衣机', '烘干机'],
    group: '家居',
  },
  {
    key: 'microwave',
    label: '厨电',
    icon: Microwave,
    bg: 'from-zinc-400 to-zinc-600',
    iconClass: 'text-white',
    keywords: ['微波炉', '烤箱', '电饭煲', '空气炸锅', '电磁炉'],
    group: '家居',
  },
  {
    key: 'coffee',
    label: '咖啡',
    icon: Coffee,
    bg: 'from-amber-600 to-yellow-800',
    iconClass: 'text-white',
    keywords: ['咖啡', '咖啡机', '磨豆'],
    group: '家居',
  },
  {
    key: 'utensils',
    label: '餐具',
    icon: Utensils,
    bg: 'from-rose-400 to-red-500',
    iconClass: 'text-white',
    keywords: ['锅', '碗', '餐具', '刀具', '杯'],
    group: '家居',
  },
  // 出行运动
  {
    key: 'bike',
    label: '骑行',
    icon: Bike,
    bg: 'from-green-500 to-emerald-600',
    iconClass: 'text-white',
    keywords: ['自行车', '单车', '电动车', '电瓶车', '滑板'],
    group: '出行',
  },
  {
    key: 'car',
    label: '汽车',
    icon: Car,
    bg: 'from-red-500 to-rose-600',
    iconClass: 'text-white',
    keywords: ['车', '汽车', '车载'],
    group: '出行',
  },
  {
    key: 'dumbbell',
    label: '运动',
    icon: Dumbbell,
    bg: 'from-orange-500 to-red-500',
    iconClass: 'text-white',
    keywords: ['健身', '哑铃', '跑步机', '瑜伽', '运动', '球拍'],
    group: '出行',
  },
  // 其他
  {
    key: 'book',
    label: '书籍',
    icon: BookOpen,
    bg: 'from-indigo-400 to-blue-600',
    iconClass: 'text-white',
    keywords: ['书', '图书', 'kindle', '电子书'],
    group: '其他',
  },
  {
    key: 'coins',
    label: '硬通货',
    icon: Coins,
    bg: 'from-yellow-500 to-amber-600',
    iconClass: 'text-white',
    keywords: ['黄金', '金条', '金币', '茅台', '外币', '银'],
    group: '其他',
  },
  {
    key: 'gem',
    label: '收藏',
    icon: Gem,
    bg: 'from-purple-500 to-fuchsia-600',
    iconClass: 'text-white',
    keywords: ['手办', '收藏', '潮玩', '卡牌', '球星卡', '奢侈', '奢品'],
    group: '其他',
  },
  {
    key: 'key',
    label: '钥匙',
    icon: Key,
    bg: 'from-zinc-500 to-zinc-700',
    iconClass: 'text-white',
    keywords: ['钥匙', '门锁', '门锁'],
    group: '其他',
  },
  {
    key: 'package',
    label: '通用',
    icon: Package,
    bg: 'from-emerald-500 to-teal-600',
    iconClass: 'text-white',
    keywords: [],
    group: '其他',
  },
]

const presetMap = new Map(THUMBNAIL_PRESETS.map((p) => [p.key, p]))

export function getThumbnailPreset(key?: string | null): ThumbnailPreset {
  if (key && presetMap.has(key)) return presetMap.get(key)!
  return presetMap.get('package')!
}

/** 根据名称自动匹配缩略图 key */
export function suggestThumbKey(name: string): string {
  const text = name.trim().toLowerCase()
  if (!text) return 'package'

  // 更长的关键词优先（避免「车」误匹配「耳机」等短词问题：按关键词长度降序）
  let best: { key: string; len: number } | null = null
  for (const preset of THUMBNAIL_PRESETS) {
    for (const kw of preset.keywords) {
      const k = kw.toLowerCase()
      if (text.includes(k)) {
        if (!best || k.length > best.len) {
          best = { key: preset.key, len: k.length }
        }
      }
    }
  }
  return best?.key ?? 'package'
}

/** 分类名到默认缩略图 */
export function thumbKeyFromCategory(categoryName?: string): string {
  if (!categoryName) return 'package'
  const map: Record<string, string> = {
    数码: 'phone',
    服饰: 'shirt',
    家居: 'home',
    出行: 'car',
    收藏: 'gem',
    其他: 'package',
  }
  return map[categoryName] ?? 'package'
}

export function groupThumbnails() {
  const groups = new Map<string, ThumbnailPreset[]>()
  for (const p of THUMBNAIL_PRESETS) {
    const list = groups.get(p.group) ?? []
    list.push(p)
    groups.set(p.group, list)
  }
  return groups
}
