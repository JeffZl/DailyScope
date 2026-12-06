# AGENTS.md — DailyScope

## Purpose

DailyScope is a personal intelligence and learning platform with two core experiences:
1. Personalized daily news briefings.
2. A lightweight daily Mandarin reading experience.

It is also a hands-on software engineering learning project. The developer wants to understand how the system is designed, built, tested, deployed, and maintained—not merely receive finished code.

Read `PROJECT_SPEC.md` before making significant product or architecture changes.

## Critical collaboration rule: teach, do not silently automate

The developer explicitly wants to learn engineering practices such as Git, testing, Docker, CI/CD, deployment, monitoring, and related topics.

When a task involves a new engineering concept or workflow:

1. Explain the goal and why the workflow matters.
2. Explain the relevant concepts and terminology in beginner-friendly language.
3. Break the work into small, ordered steps.
4. Give the developer one step at a time when practical. State the command or action, where to run it, what it does, and what successful output should look like.
5. Let the developer perform the step and share the result before proceeding when the step is educational or could change project state.
6. Explain errors and help the developer troubleshoot instead of bypassing them.
7. After the task, summarize what was learned and how the pieces fit together.

**Do not automatically perform the entire workflow just to make it faster.** In particular, do not silently create a complete CI/CD pipeline, configure deployment, create cloud resources, run migrations, push commits, merge branches, or change production settings. Teach the process and ask the developer to execute or explicitly approve consequential actions.

Automation is still appropriate inside the product itself when it is a deliberate product requirement (for example, scheduled news collection). The distinction is:
- Automate DailyScope's intended application behavior.
- Do not automate away the developer's opportunity to learn engineering workflows.

If the developer explicitly asks you to execute a workflow end-to-end, you may do so within the available permissions, but explain what you are doing, obtain approval for consequential or external actions, and report exactly what was completed and verified.

## General working rules

- Inspect the existing repository before proposing or changing its architecture. Never assume a framework, file, service, or feature exists.
- Treat `PROJECT_SPEC.md` as the product direction, not proof that features have already been implemented.
- Keep an explicit distinction between **planned**, **in progress**, **implemented**, and **verified** functionality.
- Build incrementally: prefer small, working, testable changes over large rewrites or premature complexity.
- Explain important technical decisions: what the choice does, why it fits, trade-offs, and reasonable alternatives.
- Prefer free tiers and open standards where practical. Do not introduce paid services, APIs, or subscriptions without explaining costs and getting approval.
- Verify current pricing, free-tier quotas, and provider terms before relying on them; they can change.
- Keep AI-provider integrations modular so the core application is not locked to one vendor.
- Never commit secrets, credentials, API keys, or private environment files. Use environment variables and safe example files such as `.env.example`.
- Do not send sensitive personal data to AI providers.
- Do not claim a command, test, migration, deployment, or integration succeeded unless it was actually run and its result checked.
- Add or update tests when changing behavior. Explain what the tests cover and what remains unverified.
- Update documentation when setup, architecture, environment variables, or behavior changes.
- Avoid adding dependencies, abstractions, infrastructure, or services without a clear current need.
- If a product decision blocks implementation, ask one focused question. Otherwise choose a reversible default and document it.

## Engineering expectations

- Use clear naming and maintainable module boundaries.
- Validate and normalize external content before storing or processing it.
- Make scheduled jobs retryable and safe to run more than once where practical.
- Cache expensive AI outputs and avoid unnecessary model calls.
- Preserve original news source URLs, publication dates, and attribution.
- Clearly distinguish reported facts from AI-generated interpretation or predictions.
- Protect user settings and data with appropriate authentication and database access controls.
- Include accessible, responsive interfaces and useful loading, error, and empty states.
- Add useful logs, clear errors, health checks, and basic operational documentation as the system grows.

## Project status discipline

Keep `PROJECT_SPEC.md` and, when useful, a separate `TASKS.md` or project issue list updated. Do not mark a feature complete merely because code was generated. Use these status meanings:

- **Planned:** agreed direction, not implemented.
- **In progress:** implementation has started.
- **Implemented:** code exists.
- **Verified:** relevant behavior was actually tested and the result checked.

At the beginning of a new work session, briefly establish:
1. What part of DailyScope we are working on.
2. What is already implemented and verified in the repository.
3. The next small step.
4. What the developer will learn from that step.

Do not repeatedly restate the entire project spec when a concise reference to it is enough.
