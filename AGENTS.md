# AGENTS.md

## Commands
- `npm install` — install dependencies
- `npm run dev` — start dev server
- `npm run build` — typecheck (`tsc -b` + project references) then `vite build`
- `npm run lint` — oxlint (not ESLint)
- `npm run preview` — preview production build locally

## Conventions

### TypeScript
- `verbatimModuleSyntax: true` → all type-only imports must use `import type`
- `erasableSyntaxOnly: true` → no enums, no `namespace`, no parameter properties
- Path alias `@/` maps to `./src/*`

### Styling
- Tailwind CSS 4 via `@tailwindcss/vite` plugin — no PostCSS config needed
- Dark mode via `.dark` class on `<html>` (Zustand store in `src/stores/theme.ts`)
- `cn()` from `@/lib/utils` for merging Tailwind classes
- Primary brand: `emerald-600`; money amounts use `tabular-nums`
- All reusable UI primitives live in `src/components/ui/` (Button, Card, Input, Select, Textarea, Badge, Empty)

### Routing
- Uses `HashRouter` (not BrowserRouter) because `vite.config.ts` sets `base: '/jiadang/'` for GitHub Pages deployment

### Data layer
- All persistence via Dexie (IndexedDB), no backend API
- Live queries via `useLiveQuery` from `dexie-react-hooks`
- IDs generated with `crypto.randomUUID()` (`@/lib/utils` `generateId`)
- Images stored as Blobs in IndexedDB; URLs created via `URL.createObjectURL()` with an in-memory cache

### Formatting
- Currency is hardcoded to CNY (`¥`) with `zh-CN` locale in `formatMoney` — currency switching is planned but not yet implemented

## Architecture
- `src/lib/` — business logic (db, calc, export, image, utils)
- `src/stores/` — Zustand stores (currently only theme)
- `src/components/` — shared components + `ui/` primitives
- `src/pages/` — one component per route

## Gotchas
- `ensureSeedData()` merges old subcategories into 6 main categories on every launch; the dedup logic is complex
- JSON export/import strips `imageIds` — Blob images cannot travel with JSON export
- `build` runs `tsc -b` which uses project references (`tsconfig.json` → `tsconfig.app.json` + `tsconfig.node.json`); any new file must be within `include` scopes or tsc will fail
