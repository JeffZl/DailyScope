# DailyScope

A personal intelligence and learning platform:

- **Daily Intelligence** — twice-daily, source-linked news briefings that explain what happened, why it matters, and what to watch next.
- **Mandarin Daily Reading** — one short Simplified Chinese passage per day at a chosen HSK level, with pinyin, translation, vocabulary, and a grammar note.

DailyScope is also a learning project for professional software engineering practices. See [`PROJECT_SPEC.md`](PROJECT_SPEC.md) for the full product specification and [`AGENTS.md`](AGENTS.md) for AI-assistant guidelines.

## Status

Early development.

| Area | Status |
|---|---|
| Next.js frontend scaffold | Done |
| News collection (RSS fetch + normalize, 4 sources) | Done |
| Database (Supabase): `articles` table, saving from `fetch-news` | Done |
| Scheduled fetching (GitHub Actions, 06:17 and 18:17 WIB) | Done |
| Articles page (newest first, by day, topic filter) | Done |
| AI summaries | In progress: provider adapters and comparison script built, provider not chosen yet |
| Mandarin reading | Not started |
| Unit tests | Done (Vitest) |
| CI checks on pull requests (lint, type check, tests) | Done |
| Deployment | Not started |

## Tech stack

- Next.js 16 (App Router) + React 19 + TypeScript
- Tailwind CSS 4
- Planned: Supabase PostgreSQL, GitHub Actions for scheduled jobs, Vercel hosting

## Getting started

Requirements: Node.js 22+ and npm.

```bash
npm install     # install dependencies from package-lock.json
npm run dev     # start the dev server at http://localhost:3000
npm run lint    # run ESLint
npm run build   # production build

npm test              # run unit tests once (Vitest)
npm run test:watch    # re-run tests on every save
npm run typecheck     # generate Next.js route types, then TypeScript type check (Vitest does not type-check)
npm run fetch-news    # fetch all sources and save new articles to Supabase
npm run fetch-news -- --dry-run   # fetch and print only, no database
npm run compare-ai    # give the same articles to Gemini and Groq, write reports/ai-comparison.md
npm run compare-ai -- --dry-run   # print the prompt only, no AI
```

### Environment variables

Copy the template and fill in values. The comments in it say where to find each one:

```bash
cp .env.example .env.local
```

`.env.local` is git-ignored. Never commit real keys, and never prefix secret variables with `NEXT_PUBLIC_` (those are sent to the browser).

### Database migrations

SQL migrations live in `supabase/migrations/`, named `<timestamp>_<description>.sql`. For now they are applied manually in the Supabase SQL editor, in file-name order. Any change to the `Topic` or `Language` types in `lib/news/types.ts` needs a new migration updating the matching `check` constraints.

## Project structure

```
app/                  Next.js pages and layouts (the home page lists stored articles)
lib/ai/               AI provider interface and adapters (Gemini, Groq)
lib/briefing/         Briefing prompt and checking of AI answers
lib/db/               Database clients (server-side only)
lib/news/             News collection: sources, feed fetching, normalization, storage (+ tests)
lib/news/__fixtures__ Synthetic RSS files used by tests
scripts/              Command-line scripts run with tsx
supabase/migrations/  SQL migrations for the database schema
.github/workflows/    GitHub Actions workflows
```

## Automation (GitHub Actions)

| Workflow | Trigger | What it does |
|---|---|---|
| `ci.yml` | Every pull request to `main`, and every push to `main` | Runs `npm run lint`, `npm run typecheck` and `npm test`. Needs no secrets. Required to pass before merging. |
| `fetch-news.yml` | Daily at 11:17 and 23:17 UTC (06:17 / 18:17 WIB), or manually via **Actions → Fetch news → Run workflow** | Runs `npm run fetch-news` and saves new articles to Supabase |

The fetch workflow needs two repository secrets (**Settings → Secrets and variables → Actions**): `SUPABASE_URL` and `SUPABASE_SECRET_KEY` (a dedicated `github-actions` secret key, separate from the local one).

Known limitations:
- GitHub may delay scheduled runs, especially near the top of the hour.
- In public repositories, scheduled workflows are disabled after 60 days without repository activity. Re-enable from the Actions tab.
- A feed can stop getting new articles without any error, as Antara's politics feed and Tempo's national feed did. Nothing alerts us to this yet.
- The page only shows current sources. Articles from removed sources stay in the database.
- RSS feeds only show their latest items, so articles published and pushed out of a feed between two runs are missed.

## Development workflow

- `main` holds reviewed, working code.
- New work happens on a branch (`feat/...`, `fix/...`, `chore/...`, `docs/...`) and is merged through a pull request.
- Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/), e.g. `feat: add RSS normalizer`.
