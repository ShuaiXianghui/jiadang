# AGENTS.md

## Commands
- `npm install` — install dependencies
- `npm run dev` — Vite dev server
- `npm run build` — `tsc -b` then `vite build` (includes PWA assets)
- `npm run lint` — oxlint (not ESLint); config in `.oxlintrc.json`
- `npm test` — vitest run (`src/**/*.test.ts`)
- `npm run preview` — preview production build

## Stack
React 19 + TypeScript + Vite 8 + Tailwind CSS 4 + Dexie (IndexedDB) + vite-plugin-pwa. No backend.

## Conventions

### TypeScript
- `verbatimModuleSyntax: true` → type-only imports need `import type`
- `erasableSyntaxOnly: true` → no enums, `namespace`, or parameter properties
- Path alias `@/` → `./src/*` (vite + tsconfig.app)
- `tsc -b` project refs; new sources must sit under `src/`

### Styling
- Tailwind 4 via `@tailwindcss/vite` — no PostCSS
- Dark mode: `.dark` on `<html>` (Zustand `src/stores/theme.ts`, Dexie settings)
- `cn()` from `@/lib/utils`; brand `emerald-600`; money uses `tabular-nums`
- UI primitives only in `src/components/ui/`

### Routing / deploy / PWA
- `HashRouter` required: `base: '/jiadang/'` (GitHub Pages and `shuaibox.com/jiadang/`)
- Push `main` → `.github/workflows/deploy.yml` (GitHub Pages) and `deploy-vps.yml` (rsync to `shuaibox.com`)
- VPS deploy needs GitHub secret `DEPLOY_SSH_KEY`; host `47.237.163.78`, path `/var/www/jiadang/`
- Portal homepage is `portal/index.html` → `/var/www/portal/`
- Optional `VITE_CF_BEACON_TOKEN` → `src/lib/analytics.ts`
- PWA via `vite-plugin-pwa` (manifest + workbox); icons in `public/pwa-*.png`

### i18n + currency
- Custom i18n: `useI18n()` from `@/i18n` → `{ t, locale, currency, setLocale, setCurrency }`
- Flat keys in `src/i18n/locales/zh-CN.json` **and** `en-US.json` — keep in sync
- `t('key', { name })` → `{name}` interpolation
- `formatMoney` / `formatDailyCost` / `formatDate` take currency/locale from `useI18n()`

### Data layer
- Dexie DB `jiadang`: `categories`, `items`, `images`, `settings`
- `useLiveQuery` for live reads; IDs via `generateId()`
- Images: Blobs + object URL cache (`src/lib/image.ts`); compress webp on save
- `thumbKey` preset icons when no `imageIds` (`src/lib/thumbnails.ts`)
- Backup: ZIP with `data.json` + `images/*` (falls back to JSON if no images); import accepts `.zip`/`.json`
- `cleanupOrphanImages()` runs after seed on app boot
- `AppSettings.schemaVersion` tracks local migrations (`SCHEMA_VERSION` in `db.ts`)

### Categories (easy to break)
- Six default **names are Chinese strings in DB**: `数码` `服饰` `家居` `出行` `收藏` `其他`
- Suggest/merge/thumbnail groups key off these names — keep stable
- UI display via `categoryLabel(name, t)` → `category.${name}` i18n keys; custom names shown as-is
- Defaults cannot be deleted in Categories UI

### Forms
- Item form: `react-hook-form` + zod schema in `src/lib/itemSchema.ts`

## Layout
- `src/lib/` — db, calc, export, image, utils, analytics, categories, thumbnails, itemSchema
- `src/i18n/` — provider + locale JSON
- `src/stores/` — theme only
- `src/pages/` — one route each (`App.tsx`)
- `src/components/` — shared + `ui/`

## Gotchas
- `ensureSeedData()` every launch: dedupe, ensure six defaults, merge legacy categories
- `calcDaysHeld` inclusive (`diff + 1`, min 1); sold daily = `(purchase - sell) / daysHeld`
- `calcNetWorth` = sum of **active purchase prices** (labeled 在役成本 / Active Cost, not market value)
- App waits on seed + theme (+ orphan cleanup) before routes
- Export version 2; old JSON v1 still imports (images cleared if absent)
