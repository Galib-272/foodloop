# AGENTS.md — rules for AI coding agents working on FoodLoop

FoodLoop predicts surplus food and matches it to NGOs, shelters and community kitchens.
This file tells any AI agent (Claude, Codex, Cursor…) how to work in this repository.

## Workflow
1. **Plan first.** Explain the plan and wait for human approval before large changes.
2. Build in small steps; one logical change per commit (`feat:`, `fix:`, `docs:`, `chore:` …).
3. After each step run the checks below and look at the live preview before moving on.
4. Never push secrets. `.env.local`, `data/`, `.venv/` and n8n data are git-ignored.

## Checks (must pass before every commit)
| Command | What it proves |
|---|---|
| `npx tsc --noEmit` | the web app type-checks |
| `npm run test:parity` | TypeScript ML inference equals scikit-learn |
| `npm run test:rag` | TypeScript assistant search equals the Python reference |
| `npm run test:mcp` | the three MCP servers answer like the web app |
| `npm run test:ocr` | photo OCR (Tesseract) + AI extraction fill a donation correctly |
| `npm run build` | production build works |
| `npm run test:e2e` | 157 end-to-end checks (every journey and edge case) against a running build (`npm run db:init && npm start` first, fresh database) |

GitHub Actions runs all of these on every push (`.github/workflows/ci.yml`), runs the end-to-end checks a second
time against a libsql server (the driver path used with Turso in production), signs in to the live site after every
production deploy (`live-smoke.yml`) and checks the live site's `/api/health` every 30 minutes (`uptime.yml`).

## Database changes
Never edit the base schema for an existing table. Add a new entry to `lib/migrations.ts` (append only, new id,
statements safe to run twice). Migrations run automatically on local SQLite and on the live Turso database.

## Next.js 15 rules
- `getCurrentUser()`, `requireUser()` and `apiUser()` are async: always `await` them (they read the session cookie).
- Page `params`/`searchParams` are Promises: `export default async function Page(props: { searchParams: Promise<{ q?: string }> })`, then `const searchParams = await props.searchParams`. Route handlers wrapped in `handle()` receive params already resolved.
- A layout's `redirect()` does not stop its page from rendering, so checks a page depends on belong in `requireUser()` (it already sends donors/recipients without a profile to `/onboarding`).

## Project map
- `app/`, `components/`, `lib/` — Next.js 15 app (App Router, React 19), SQLite locally / Turso in production.
- `lib/ml/` — runs the exported models (`lib/model/*.json`) in TypeScript. Do not edit the JSON by hand.
- `ml/waste`, `ml/matching` — notebooks that train and export the two models. Retrain there, never in the app.
- `ml/warehouse` — DuckDB warehouse and Delta Lake layers (offline analytics).
- `rag/` — knowledge base, semantic chunking, sqlite-vec + FTS5, Kùzu knowledge graph, LangGraph agent, eval.
- `mcp/` — FoodLoop MCP servers (stdio, TypeScript SDK).
- `automation/n8n` — n8n alert workflow and runner.

## Data and AI rules
- **No data leakage:** split by date, fit preprocessing on training data only, use the test set once.
- Always report a **baseline** next to any model score. Never tune on the test set.
- Synthetic data must stay labelled `SYNTHETIC` (file names, columns, docs).
- The AI never creates or publishes a donation by itself; a person confirms.
- Safety rules (deadline, category, storage, capacity) run **before** any AI ranking.
- The assistant answers only from `rag/knowledge` and must cite sources or refuse.
- Personal data (phones, addresses) is never sent to an AI model or put in logs.

## Style
- TypeScript strict, Zod for every API input, `apiUser()` for auth, `audit()` for state changes.
- Plain, short UI text. Every AI output shows that it is an estimate.
- Python 3.9+ compatible; run Python through `node scripts/py.mjs` (uses `.venv`).
