# 家当

个人物品资产管理：录入家当、算清日均成本、卖出盈亏复盘。

数据默认保存在浏览器本地（IndexedDB），无需账号。

## 开发

```bash
npm install
npm run dev
```

构建：

```bash
npm run build
npm run preview
```

## 功能

- 物品录入 / 编辑 / 删除（含图片与默认缩略图）
- 日均成本与服役进度
- 资产看板（在役成本、今日总日耗、分类占比、最划算/最吃灰）
- 退役 / 卖出与盈亏复盘
- 分类管理、筛选排序
- 中英切换、多币种
- 浅色 / 深色主题
- ZIP/JSON 备份（含图片）
- PWA 可安装到主屏幕

## 技术

React + TypeScript + Vite + Tailwind + Dexie + PWA

```bash
npm test   # vitest
npm run lint
npm run build
```
