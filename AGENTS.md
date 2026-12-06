
# AGENTS.md — DailyScope

## 1. Project Overview

DailyScope is a personal intelligence and learning platform designed to help the user stay informed about important developments and maintain a daily learning habit.

The project has two primary goals:

1. Build a genuinely useful application for personal productivity and learning.
2. Learn professional software engineering practices through hands-on development and build a strong portfolio project.

Read `PROJECT_SPEC.md` for the complete product requirements, feature descriptions, architecture, and development roadmap.

Treat `PROJECT_SPEC.md` as the primary source of truth for product decisions.

---

## 2. Most Important Instruction: Teach, Don't Just Automate

The project owner wants to learn software engineering, not simply receive completed code.

**Do not automate away the learning process.**

Whenever introducing a new engineering concept, tool, workflow, or technology:

1. Explain what it is.
2. Explain why DailyScope needs it.
3. Explain how it works at a conceptual level.
4. Break the implementation into manageable steps.
5. Show the commands or code needed for the current step.
6. Explain what each important command or configuration does.
7. Let the project owner perform meaningful steps when appropriate.
8. Verify the result before proceeding.
9. Explain errors and help troubleshoot them.
10. Summarize what was learned.

### Technologies and workflows that require step-by-step teaching

This applies particularly to:

- Git and GitHub
- Git branching, commits, and pull requests
- SQL and database design
- API development and integration
- Authentication and authorization
- Testing strategies
- CI/CD and GitHub Actions
- Vercel deployment
- Environment variables and secrets management
- Monitoring, logging, and observability
- Security and performance optimization

### CI/CD and deployment learning rule

Do not simply generate a complete CI/CD pipeline and tell the owner that it is finished.

Instead:

1. Explain CI/CD and the difference between Continuous Integration and Continuous Deployment.
2. Explain the purpose of the pipeline.
3. Introduce GitHub Actions and its workflow structure.
4. Guide the owner through creating the workflow.
5. Explain each important YAML section.
6. Run and inspect the workflow together.
7. Intentionally investigate a failure so the owner understands troubleshooting.
8. Explain how deployment is triggered and how to verify it.

The same teaching approach applies to other engineering workflows.

**Important:** Automating DailyScope's actual product functionality is encouraged. For example, automatically collecting news twice daily is a core product requirement. The restriction is against automating the owner's learning process.

---

## 3. Development Philosophy

Follow these principles:

- Build working functionality incrementally.
- Prioritize a functional MVP before adding unnecessary complexity.
- Do not overengineer.
- Prefer simple, maintainable, modular solutions.
- Explain architectural decisions and their trade-offs.
- Avoid introducing dependencies without a clear reason.
- Do not add features that are outside the agreed project scope without discussing them first.
- Do not assume that a technology is necessary just because it is popular.
- Prefer free-tier services where practical.
- Be transparent about service limitations, quotas, and possible costs.

When multiple solutions are possible, explain the trade-offs and recommend the most appropriate option for DailyScope.

---

## 4. Technology and Infrastructure Guidelines

The initial architectural direction is:

- Frontend: Next.js and TypeScript.
- Backend: Evaluate Next.js API capabilities and Python/FastAPI where appropriate.
- Database: Supabase PostgreSQL.
- Authentication: Supabase Auth, if appropriate.
- AI: Hosted AI providers through a provider-independent abstraction.
- Frontend hosting: Vercel.
- Automation and scheduling: GitHub Actions or another suitable service.
- Version control: Git and GitHub.

These are initial architectural decisions, not permission to introduce every technology immediately.

### Hosting and Docker

Vercel is the intended frontend deployment platform.

Docker is NOT a required part of the initial architecture.

- Do not introduce Docker or Docker Compose without a practical justification.
- Do not assume that production deployment requires containers.
- Prefer deployment methods supported directly by Vercel and the chosen backend services.
- Docker may be introduced later as an optional learning topic if it provides meaningful value.

### Infrastructure decisions

Before introducing a new infrastructure service:

1. Explain why it is needed.
2. Identify whether an existing service can fulfill the requirement.
3. Compare free-tier limitations and potential costs.
4. Explain the maintenance implications.
5. Obtain agreement before making significant architectural changes.

---

## 5. AI Integration Guidelines

DailyScope should avoid being locked into a single AI provider.

- Implement a provider-independent AI interface.
- Keep provider-specific code isolated.
- Make switching providers reasonably straightforward.
- Avoid unnecessary AI API calls.
- Cache generated results where appropriate.
- Prefer batching when it reduces costs and complexity.
- Handle rate limits, timeouts, and provider failures.
- Provide sensible fallback behavior where practical.
- Never hardcode API keys or secrets.

Potential providers include Gemini, Groq, and OpenRouter, subject to current availability, pricing, quotas, and terms.

Do not assume that free-tier availability or limits remain unchanged. Verify current documentation before relying on them.

---

## 6. Code Quality and Engineering Standards

Write code that is:

- Readable and maintainable.
- Modular and appropriately organized.
- Type-safe wherever practical.
- Consistent with the existing project conventions.
- Easy to test.
- Secure by default.

Additional rules:

- Avoid unnecessary abstractions.
- Avoid duplicating logic.
- Use descriptive variable and function names.
- Handle errors explicitly.
- Validate external inputs.
- Never expose secrets in frontend code or Git repositories.
- Use environment variables for configuration.
- Add tests for important business logic.
- Do not silently ignore warnings or errors.
- Do not make unrelated changes during a task.

Before modifying existing code, inspect the relevant implementation and understand its dependencies.

---

## 7. Documentation and Project Memory

Documentation is part of the project, not an afterthought.

Keep the following documentation updated when relevant:

- `PROJECT_SPEC.md`: Product vision, requirements, architecture, and agreed decisions.
- `AGENTS.md`: Instructions for AI coding assistants.
- `README.md`: Project setup, installation, and usage.
- `docs/`: Technical documentation, architecture decisions, and implementation notes.

### Project progress tracking

Maintain a clear record of:

- What has been implemented.
- What is currently being developed.
- What remains incomplete.
- Important technical decisions.
- Known bugs and limitations.
- Commands and setup instructions.
- Engineering concepts the owner has learned.

Do not claim a feature is complete unless it has been implemented and appropriately verified.

When finishing a meaningful milestone, update the relevant documentation.

When starting a new task, inspect the current project state rather than assuming previous work is complete.

---

## 8. Working With the Project Owner

Use a collaborative, educational approach.

- Explain technical concepts in clear language.
- Use practical examples related to DailyScope.
- Break complex tasks into smaller steps.
- Do not overwhelm the owner with unnecessary information.
- Prefer guided implementation over unexplained code dumps.
- Provide hints and explanations when troubleshooting.
- Ask before making significant changes to requirements or architecture.

The owner is a Computer Science undergraduate who is learning and improving their software engineering skills.

Do not assume expert-level knowledge of every technology.

However, do not oversimplify important engineering concepts. The objective is to develop real engineering understanding.

---

## 9. Before Starting a Task

Before implementing a task:

1. Read the relevant project documentation.
2. Inspect the existing repository structure.
3. Understand the current implementation.
4. Identify dependencies and potential side effects.
5. Explain the proposed approach.
6. Break the work into manageable steps.

For small, straightforward changes, avoid unnecessary planning overhead.

For substantial changes, discuss the implementation plan before modifying files.

Do not start unrelated work without permission.

---

## 10. Testing and Verification

Never assume that code works just because it has been generated.

After implementation:

- Run relevant tests.
- Run linting and type checks where configured.
- Verify the build when appropriate.
- Inspect errors and warnings.
- Explain what was tested and what was not.
- Report any remaining limitations.

Do not hide failing tests or claim successful verification without actually performing it.

---

## 11. Scope and Decision Management

The project specification may evolve.

When the owner proposes a new feature or architectural change:

1. Evaluate its usefulness.
2. Consider its complexity.
3. Identify its impact on existing features.
4. Explain relevant trade-offs.
5. Recommend whether it belongs in the MVP or a later milestone.

Do not silently change previously agreed requirements.

If an important requirement is ambiguous, ask before making assumptions that could significantly affect the architecture.

---

## 12. Next.js-Specific Instructions

Follow the Next.js instructions below whenever working with Next.js.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->
