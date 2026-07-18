# TODO

## Phase A — 国际化基础工程

- [ ] 提取文案：`zh-CN.json` + `en-US.json`，共约 60 条
- [ ] 加 `useI18n()` hook 切换语言
- [ ] 设置页加"语言"选项（中文 / English）
- [ ] 货币增加 USD / EUR / GBP / JPY 切换
- [ ] 日期格式跟随语言（zh：2026-07-17 / en：Jul 17, 2026）

## Phase B — 海外验证

- [x] 部署到 GitHub Pages（含国际化）
- [x] 首次访问按浏览器语言默认 EN/中文，货币跟随 USD/CNY
- [x] Cloudflare Web Analytics 接入（需配置 `VITE_CF_BEACON_TOKEN`）
- [x] Reddit 软文草稿见 `REDDIT.md`
- [ ] 实际发帖（r/BuyItForLife, r/minimalism, r/Frugal）
- [ ] 在 Cloudflare 创建站点并填入 token 后重新部署

## Phase C — 有需求再做

- [ ] React Native 或 Tauri Mobile 打包 iOS
- [ ] App Store 上架，1-3 美元买断
