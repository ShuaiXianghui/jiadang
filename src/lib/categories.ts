/** 名称关键词 → 推荐分类名（六大类，DB 存中文 canonical name） */
const CATEGORY_RULES: { category: string; keywords: string[] }[] = [
  {
    category: '数码',
    keywords: [
      '手机', 'iphone', '华为', '小米', 'oppo', 'vivo', '荣耀', '三星', '红米',
      '电脑', '笔记本', 'macbook', '平板', 'ipad', '显示器', '键盘', '鼠标', '打印机',
      '耳机', '音响', '音箱', '电视', '投影', '麦克风', 'airpods',
      '相机', '镜头', '单反', '微单', 'gopro',
      '手表', '手环', 'iwatch', 'watch',
      '游戏', '手柄', 'switch', 'ps5', 'xbox', 'steam',
      '充电器', '充电宝', '数据线', '硬盘', 'u盘', 'ssd', '路由', '拓展坞',
      'phone', 'laptop', 'tablet', 'camera', 'headphone', 'monitor', 'keyboard',
    ],
  },
  {
    category: '服饰',
    keywords: [
      '衣服', 'T恤', '衬衫', '外套', '裤子', '裙子', '羽绒服', '卫衣', '大衣', '夹克', '毛衣',
      '鞋', '靴', '球鞋', '跑鞋', '拖鞋',
      '包', '背包', '双肩', '手提包', '钱包', '腰带', '围巾', '帽子', '眼镜', '墨镜',
      '化妆', '护肤', '口红', '洗发水', '剃须刀',
      '项链', '手链', '戒指', '耳环', '珠宝',
      'shirt', 'shoes', 'jacket', 'bag', 'wallet',
    ],
  },
  {
    category: '家居',
    keywords: [
      '沙发', '桌', '椅', '柜子', '书架', '家具', '窗帘', '地毯',
      '冰箱', '洗衣机', '空调', '微波炉', '烤箱', '电饭煲', '吸尘器', '热水器',
      '锅', '碗', '餐具', '刀具', '杯', '水壶',
      '床', '床垫', '枕头', '被子', '四件套', '收纳',
      '灯', '台灯', '灯具', '落地灯',
      'sofa', 'fridge', 'lamp', 'bed', 'desk',
    ],
  },
  {
    category: '出行',
    keywords: [
      '汽车', '轿车', 'suv', '车', '摩托车', '电瓶车', '电动车', '车载', '行车记录仪',
      '自行车', '单车', '公路车', '山地车', '滑板', '平衡车',
      '健身', '哑铃', '跑步机', '瑜伽', '运动', '球拍', '篮球', '足球',
      '帐篷', '露营', '登山', '睡袋', '户外', '钓鱼',
      '行李箱', '拉杆箱', '旅行箱',
      'bike', 'car', 'gym', 'tent', 'luggage',
    ],
  },
  {
    category: '收藏',
    keywords: [
      '手办', '潮玩', '盲盒', '乐高', 'lego', '模型', '卡牌',
      '文玩', '收藏', '字画', '古董', '邮票',
      '黄金', '金条', '金币', '白银', '外币',
      '茅台', '酒', '白酒', '红酒', '茶叶', '普洱',
      '吉他', '钢琴', '小提琴', '乐器',
      'collectible', 'figure', 'gold', 'wine',
    ],
  },
  {
    category: '其他',
    keywords: [
      '书', '图书', 'kindle', '文具',
      '婴儿', '儿童', '宠物', '猫', '狗',
      '工具', '电钻', '扳手',
      '血压', '体温计', '按摩', '药箱',
      '会员', '软件', '域名', '订阅',
      'book', 'pet', 'tool', 'software',
    ],
  },
]

export const DEFAULT_CATEGORY_NAMES = ['数码', '服饰', '家居', '出行', '收藏', '其他'] as const

export type DefaultCategoryName = (typeof DEFAULT_CATEGORY_NAMES)[number]

export function isDefaultCategoryName(name: string): name is DefaultCategoryName {
  return (DEFAULT_CATEGORY_NAMES as readonly string[]).includes(name)
}

/** 根据物品名称推荐分类名 */
export function suggestCategoryName(name: string): string | null {
  const text = name.trim().toLowerCase()
  if (!text) return null

  let best: { category: string; len: number } | null = null
  for (const rule of CATEGORY_RULES) {
    for (const kw of rule.keywords) {
      const k = kw.toLowerCase()
      if (text.includes(k)) {
        if (!best || k.length > best.len) {
          best = { category: rule.category, len: k.length }
        }
      }
    }
  }
  return best?.category ?? null
}

/** 分类展示分组（六大类扁平展示） */
export const CATEGORY_GROUPS: { titleKey: string; names: string[] }[] = [
  {
    titleKey: 'category.全部分类',
    names: [...DEFAULT_CATEGORY_NAMES],
  },
]

/** 展示名：默认六大类走 i18n，自定义原样 */
export function categoryLabel(name: string | undefined, t: (key: string) => string): string {
  if (!name) return t('item.uncategorized')
  if (isDefaultCategoryName(name)) {
    return t(`category.${name}`)
  }
  return name
}
