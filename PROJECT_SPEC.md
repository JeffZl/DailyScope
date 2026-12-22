# DailyScope — Product and Project Specification

**Document purpose:** Persistent project context for Codex and other coding assistants.  
**Status:** Product direction / initial specification. This document does not imply that the application has been implemented.

## 1. Product vision

DailyScope is a personal intelligence and learning platform that helps the user:
- Stay informed about important developments.
- Understand why those developments matter, not just read headlines.
- Build a small, consistent Mandarin reading habit.

DailyScope is also a portfolio and learning project. The developer wants to gain practical experience with full-stack development, AI integration, data pipelines, databases, testing, Git, Docker, CI/CD, deployment, cloud infrastructure, and monitoring.

The product should be useful, but the development process should also teach the developer how professional software is designed and operated.

## 2. Core product experiences

### 2.1 Daily Intelligence — personalized news briefings

Create morning and evening briefings from a curated set of reputable sources.

#### Topics of interest

1. AI and Machine Learning
2. Technology and Programming
3. Business and Entrepreneurship
4. Finance and Economy
5. World News and Current Events
6. Science and Research
7. Indonesian Politics

#### Content and editorial preferences

- Prioritize English-language sources because the user prefers English.
- Use Indonesian-language sources especially for Indonesian politics, local policies, regulations, and domestic developments.
- Prefer curated, reputable sources over indiscriminate collection.
- Include primary sources, official announcements, research publications, and reputable news organizations where appropriate.
- Preserve the original article URL, publisher, and publication date.
- Detect duplicate coverage of the same event and avoid showing repetitive stories.
- For Indonesian politics, use credible sources and represent meaningful differences in perspective.
- Distinguish reported facts, source analysis, and AI-generated interpretation. Do not present speculation as fact.

#### Story selection

Use a **hybrid approach**:
- AI ranks and selects stories based on importance and the user's interests.
- The user can customize topics and priorities.
- Major developments may override normal topic balance when warranted.

Do not hardcode a rigid number of stories. An initial medium-length briefing of roughly 10–15 minutes of reading was discussed as a starting point, but it should be configurable and adjusted based on actual use.

#### Desired story structure

Each selected story should make it easy to understand:

1. **What happened?** A concise, factual summary.
2. **Why does it matter?** Context and significance.
3. **What might happen next?** Plausible implications or developments to monitor, clearly labeled as analysis rather than fact.
4. **Why might I care?** Connections to the user's interests, such as technology, business, finance, or Indonesia.

Include source information and a link to the original reporting.

Possible future briefing extras:
- Key things worth remembering.
- Topics worth researching further.
- Developments to monitor.

These are useful ideas, not mandatory MVP requirements.

#### Frequency and delivery

- Desired frequency: twice daily.
- Initial proposed times: 07:00 and 19:00, Asia/Jakarta. Make times configurable rather than treating these as immutable.
- Main experience: responsive web application.
- Optional Telegram notifications may be considered later. Telegram is not a confirmed requirement.

### 2.2 Mandarin Daily Reading

This should remain deliberately lightweight. **Do not turn it into a Duolingo-style application.**

The user wants one short Mandarin text to read each day, with a configurable difficulty level.

#### Confirmed preferences

- Use Simplified Chinese (简体字).
- Let the user select their HSK level (HSK 1–6).
- Keep the experience focused on reading rather than gamification.

#### Proposed initial reading format

- One short passage per day, approximately 100–200 Chinese characters as an initial guideline.
- Simplified Chinese text.
- Pinyin.
- English translation.
- Approximately 5–8 useful vocabulary items, each with Chinese, pinyin, and meaning.
- One concise grammar explanation.
- A simple way to mark the reading as completed.
- A basic streak or reading history may be included, but should not grow into a points/XP/leaderboard system.

The passage should be short enough to read in roughly 3–5 minutes. The exact length can be adjusted after using it.

Topics may occasionally connect to technology, business, science, and everyday life.

#### Content quality

Prefer a controlled HSK-aware vocabulary and progression system over unconstrained daily AI generation. AI may assist with drafting or explanations, but generated Chinese must be checked for appropriate level, naturalness, and accuracy. Consider HSK curriculum/version differences when implementing the level selector; do not silently assume different HSK versions have identical vocabulary lists.

### 2.3 Supporting features

Potential supporting features, to prioritize after the core experiences work:

- User preferences for news topics and priorities.
- Configurable briefing schedule.
- Configurable HSK level.
- Reading and briefing history.
- Saved/bookmarked articles.
- Basic activity and reading progress.
- Optional Telegram notifications.

Do not implement all supporting features at once. Confirm their value and priority as the MVP develops.

## 3. Product platform and UX

- Build a responsive web application, not a native mobile app.
- Aim for use on Windows, Linux, Android, and iPhone.
- Consider Progressive Web App (PWA) capabilities such as installability where practical.
- Avoid platform-specific dependencies that would make switching phones difficult.
- Keep the dashboard clear and focused. The product should feel like a useful personal briefing and reading space, not an overly complicated social or gamified platform.

## 4. Initial technical direction

These are candidate technologies, not irrevocable decisions. Inspect the repository and verify current service capabilities and free-tier terms before implementation.

| Area | Initial direction | Notes |
|---|---|---|
| Frontend | Next.js + TypeScript | Responsive web application / possible PWA |
| Backend | Next.js Route Handlers + TypeScript scripts | Agreed for the MVP (see §11). Python/FastAPI may be added later if a concrete need appears |
| Database | Supabase PostgreSQL | Authentication and persistent application data as needed |
| News ingestion | RSS feeds and selected APIs | Curated source list; preserve attribution |
| AI | Provider-independent adapter layer | Evaluate free hosted providers and current terms |
| Scheduling | GitHub Actions initially, or another suitable scheduler | Scheduled product jobs; understand timing and quota limitations |
| Frontend hosting | Vercel candidate | Verify current plan restrictions |
| Notifications | Telegram Bot API, optional | Not required for the first version |
| Development environment | Git, GitHub | Learn the tools rather than treating them as magic. Docker is optional and only introduced if it provides practical value |

### Cost constraints

- Initial target is **$0/month** using free tiers where practical.
- Avoid paid APIs and services unless the developer explicitly approves them.
- Free tiers can change, have quotas, pause inactive resources, or impose usage restrictions. Verify current official documentation before depending on them.
- Make provider and hosting choices replaceable where practical.
- Do not assume a free host can run a persistent FastAPI process or Docker container indefinitely; verify the actual deployment model.

### AI-provider design

Avoid hard-coding the application to a single model provider. Use a small provider interface/adapter so that the application can switch providers.

Potential responsibilities:
- Classify and rank articles.
- Summarize selected articles.
- Generate context and implications with clear uncertainty labels.
- Assist with Mandarin passage drafting or explanations.

The exact provider(s) must be chosen after checking current free-tier availability, rate limits, privacy/data-use terms, and output quality. Do not send secrets or sensitive personal data to models.

Reduce AI cost and unnecessary calls by:
- Filtering and deduplicating before AI processing.
- Batching where appropriate.
- Caching outputs.
- Persisting processed results.
- Reprocessing only when needed.

## 5. Conceptual news pipeline

A possible pipeline is:

1. Collect articles from approved RSS feeds and APIs.
2. Normalize metadata and validate dates and URLs.
3. Deduplicate articles and group related coverage.
4. Filter by topic and basic quality rules.
5. Use AI to classify, rank, and select stories.
6. Generate summaries, context, and clearly labeled implications.
7. Store articles and briefing results in the database.
8. Present the briefing in the web application.
9. Optionally send a notification.

The pipeline should be observable, retryable, and safe to rerun where practical. The dashboard should read stored briefings rather than trigger expensive AI processing every time it opens.

## 6. Development and learning philosophy

This is a core requirement, not a nice-to-have.

The developer wants to learn engineering workflows **step by step**, especially:
- Git and GitHub.
- Branching, commits, pull requests, and resolving conflicts.
- Testing: unit, integration, API, and end-to-end testing.
- Docker and Docker Compose.
- CI and CI/CD with GitHub Actions.
- Deployment and environment configuration.
- Cloud hosting and infrastructure concepts.
- Database design, SQL, migrations, and access control.
- Security and secrets management.
- Logging, monitoring, observability, and performance.

### Required assistant behavior

When teaching a new workflow or tool:
1. Explain what it is and why it is useful.
2. Explain the concepts in accessible language.
3. Break the task into small steps.
4. Give one step at a time when practical.
5. Tell the developer exactly where to run a command and what it does.
6. Explain what a successful result should look like.
7. Wait for the developer's result before moving to the next educational or consequential step when appropriate.
8. Help debug errors and explain the cause.
9. End with a short recap of what was learned.

**Do not silently automate the learning process.** For example, do not generate and configure an entire CI/CD pipeline in one go without teaching the developer what each part does. Do not silently push code, merge pull requests, deploy to production, create paid resources, run destructive migrations, or change production settings.

It is fine to automate the intended behavior of the DailyScope application itself—for example, automatically collecting news twice daily. The restriction is about preserving the developer's opportunity to learn how engineering workflows work.

If the developer explicitly requests end-to-end execution, explain the plan first, obtain approval for consequential external actions, and report what was actually completed and verified.

## 7. Suggested milestones

The order may change after inspecting the repository. Keep milestones small and demonstrable.

1. **Discovery and foundation**
   - Inspect repository and machine environment.
   - Agree on architecture and MVP boundary.
   - Initialize project structure, Git workflow, and documentation.
2. **News collection**
   - Build a small curated source list.
   - Fetch and normalize RSS/API content.
   - Store articles and handle duplicates.
3. **News intelligence**
   - Add topic classification and ranking.
   - Add provider abstraction.
   - Generate and cache summaries with citations/source links.
4. **Mandarin reading**
   - Model HSK levels, passages, vocabulary, pinyin, translation, and grammar notes.
   - Build a simple daily reading experience.
5. **Web dashboard**
   - Build responsive briefing and reading interfaces.
   - Add loading, empty, and error states.
6. **Preferences and history**
   - Add user preferences, schedule settings, and reading history as appropriate.
7. **Quality and CI**
   - Learn and add automated tests, linting, type checking, and a CI workflow step by step.
8. **Deployment**
   - Learn environment variables, hosting, database deployment, and CD step by step.
9. **Operations**
   - Add logging, health checks, monitoring, backups, and performance improvements as needed.

## 8. MVP priorities

The first usable version should focus on:

1. Collecting articles from a small, curated set of reputable sources.
2. Producing a useful, source-linked news briefing.
3. Displaying the briefing in a responsive web interface.
4. Showing one short Simplified Chinese reading passage with configurable HSK level, pinyin, translation, vocabulary, and a grammar note.

Authentication, Telegram, advanced analytics, extensive personalization, complex recommendation algorithms, and elaborate gamification can wait unless implementation reveals a clear need.

## 9. Open decisions

Do not treat these as already settled:

- Exact news sources and APIs.
- Exact AI provider(s) and their current free-tier limits.
- Final hosting and backend deployment arrangement.
- Whether Telegram notifications are worth adding.
- Exact briefing length and final delivery times.
- Whether the first release needs authentication or can start as a single-user/private tool.
- HSK curriculum/version to use.
- Which supporting features belong in the first MVP.

Resolve decisions when they become relevant. Prefer a simple, reversible choice over premature architecture.

## 10. Definition of success

DailyScope is successful when it is a working, dependable personal tool that:
- Provides useful, contextualized, source-linked daily briefings.
- Provides a short, level-appropriate Simplified Chinese reading every day.
- Works well across desktop and mobile browsers.
- Can be operated within the agreed cost constraints.
- Has understandable, tested, maintainable code.
- Has been built through a process in which the developer understands the engineering practices used.

## 11. Decision log

Agreed decisions, newest last. Changing one requires discussion.

| Date | Decision | Reason |
|---|---|---|
| 2026-12-06 | Use TypeScript only for the MVP: Next.js Route Handlers for APIs, TypeScript scripts (run by a scheduler) for news ingestion. No separate FastAPI service for now. | One language and one deployment target; Vercel runs Next.js natively; avoids needing an always-on server. Python can be added later for a concrete need. |
| 2026-12-06 | Start as a single-user/private tool without authentication. | Authentication is not needed to validate the core experiences; revisit before any multi-user or public deployment. |
| 2026-12-06 | Docker is not part of the initial architecture. | No practical need yet; Vercel and managed services do not require containers. May be revisited as an optional learning topic. |
| 2026-12-06 | Keep the installed Next.js version (16.5.0); no upgrades without discussion. | Avoid unplanned breaking changes. |
| 2026-12-06 | First milestone: fetch and normalize articles from a few RSS feeds, with a unit test, delivered through a feature branch and pull request. | Smallest demonstrable step; no external accounts or costs. |
| 2026-12-06 | Supabase (Singapore region, Free plan) stores articles. Schema changes are SQL migration files in `supabase/migrations/`, applied manually in the SQL editor until CI/CD automates them with the Supabase CLI. | Keeps SQL visible while learning and avoids Docker; migration files keep the schema versioned in Git. |
| 2026-12-06 | Backend scripts use `@supabase/supabase-js` with the secret key from `.env.local`; RLS is enabled on every table with no public policies until the UI needs them. | Secure by default; the secret key never reaches the browser or Git. |
| 2026-12-09 | News fetching is scheduled with GitHub Actions at 06:17 and 18:17 WIB (cron in UTC), with a manual trigger. It uses its own Supabase secret key stored as a repository secret. | Free for public repositories; no extra service; one key per consumer so a leak can be rotated in isolation. Runs before the 07:00 / 19:00 briefings and keeps the Supabase Free project active. |
| 2026-12-22 | The web page reads articles in Server Components with the secret key (`lib/news/queries.ts`, marked `server-only`) and caches results with `cacheLife("hours")`. Times and days are shown in Jakarta time. | No public database access or extra key needed, and the secret stays on the server. Articles only change about twice a day, so new ones may take up to about an hour to appear. |
| 2026-12-22 | Indonesian sources are CNN Indonesia (Nasional) and BBC News Indonesia, replacing Antara (Politik) and Tempo (Nasional). The page gives each source an equal share, and the filter is labelled "Indonesia". | The old feeds had gone 7 and 2 days without a new article. CNN gives daily breadth and BBC gives depth. Both also carry non-political news until AI classification is added. |
