/**
 * Give the same real articles to each AI provider and write a blind side-by-side report.
 *
 * Run with:   npm run compare-ai               (needs .env.local with Supabase and AI keys)
 * Preview:    npm run compare-ai -- --dry-run  (show the prompt, call no AI)
 */
import { mkdir, writeFile } from "node:fs/promises";
import { createGeminiProvider } from "../lib/ai/gemini";
import { createGroqProvider } from "../lib/ai/groq";
import type { AiProvider } from "../lib/ai/types";
import {
  type BriefingArticle,
  type BriefingResult,
  buildRequest,
  type Story,
  writeStories,
} from "../lib/briefing/write-stories";
import { createSupabaseAdminClient } from "../lib/db/supabase-admin";
import { requireEnv } from "../lib/env";
import { NEWS_SOURCES } from "../lib/news/sources";

// Groq's free plan allows 8,000 tokens per minute, counting the input plus maxOutputTokens.
// These sizes keep one request under that, so both providers can get exactly the same job.
const ARTICLES_PER_SOURCE = 6;
const STORY_COUNT = 4;
const MAX_OUTPUT_TOKENS = 4000;

const REPORT_DIR = "reports";
const REPORT_PATH = `${REPORT_DIR}/ai-comparison.md`;

interface Attempt {
  provider: AiProvider;
  result: BriefingResult;
  seconds: number;
}

async function loadArticles(): Promise<BriefingArticle[]> {
  const supabase = createSupabaseAdminClient();
  const lists = await Promise.all(
    NEWS_SOURCES.map(async (source) => {
      const { data, error } = await supabase
        .from("articles")
        .select("title, summary, publisher, published_at, url")
        .eq("source_id", source.id)
        .order("published_at", { ascending: false })
        .limit(ARTICLES_PER_SOURCE);
      if (error) throw new Error(`Loading ${source.id} failed: ${error.message}`);
      return data.map((row) => ({
        title: row.title,
        summary: row.summary ?? "",
        publisher: row.publisher,
        publishedAt: row.published_at,
        url: row.url,
      }));
    }),
  );
  return lists.flat();
}

async function attempt(provider: AiProvider, articles: BriefingArticle[]): Promise<Attempt> {
  const start = performance.now();
  const result = await writeStories(provider, articles, STORY_COUNT, MAX_OUTPUT_TOKENS);
  return { provider, result, seconds: (performance.now() - start) / 1000 };
}

function renderStory(story: Story, index: number): string {
  const sources = story.sources.map(
    (s) => `> **${s.publisher}:** [${s.title}](${s.url})\n>\n> ${s.summary || "(no summary)"}`,
  );
  return `### ${index + 1}. ${story.headline}

**What happened?** ${story.whatHappened}

**Why does it matter?** *(AI analysis)* ${story.whyItMatters}

**What might happen next?** *(AI analysis)* ${story.whatMightHappenNext}

**Why might you care?** *(AI analysis)* ${story.whyYouMightCare}

What the AI was given:

${sources.join("\n>\n")}
`;
}

function renderReport(attempts: Attempt[], articleCount: number): string {
  const label = (i: number) => `Writer ${String.fromCharCode(65 + i)}`;
  const writers = attempts.map(
    ({ result }, i) => `## ${label(i)}\n\n${result.stories.map(renderStory).join("\n")}`,
  );
  const answers = attempts.map(
    ({ provider, result, seconds }, i) =>
      `- ${label(i)}: ${provider.name} (${provider.model}), ${seconds.toFixed(1)}s, ` +
      `${result.usage.inputTokens} tokens in, ${result.usage.outputTokens} out`,
  );
  return `# AI comparison

Created ${new Date().toISOString()} from the same ${articleCount} articles. The order of the writers is random.

For each writer, ask:

1. **Accuracy:** is everything in "What happened?" really in the source text below it?
2. **Indonesian:** did it understand the Indonesian articles correctly?
3. **Selection:** did it pick the stories you would want to know about?
4. **Usefulness:** does the analysis tell you something, or is it filler?

${writers.join("\n")}
<details>
<summary>Show who wrote what (decide first!)</summary>

${answers.join("\n")}

</details>
`;
}

async function main(): Promise<void> {
  const articles = await loadArticles();
  if (articles.length === 0) throw new Error("No stored articles. Run npm run fetch-news first.");

  if (process.argv.includes("--dry-run")) {
    const { instructions, input } = buildRequest(articles, STORY_COUNT, MAX_OUTPUT_TOKENS);
    console.log(`${instructions}\n\n${input}`);
    console.log(`\nDry run: ${articles.length} articles, ${instructions.length + input.length} characters. No AI called.`);
    return;
  }

  // Read both keys first, so a missing one fails before any free quota is used.
  const providers = [
    createGeminiProvider(requireEnv("GEMINI_API_KEY")),
    createGroqProvider(requireEnv("GROQ_API_KEY")),
  ];
  if (Math.random() < 0.5) providers.reverse();

  // allSettled, not all: if one provider fails, we still want the other one's stories.
  const outcomes = await Promise.allSettled(providers.map((provider) => attempt(provider, articles)));
  for (const outcome of outcomes) {
    if (outcome.status === "rejected") {
      console.error(outcome.reason);
      process.exitCode = 1;
    }
  }

  const attempts = outcomes.flatMap((o) => (o.status === "fulfilled" ? [o.value] : []));
  if (attempts.length === 0) return;
  await mkdir(REPORT_DIR, { recursive: true });
  await writeFile(REPORT_PATH, renderReport(attempts, articles.length), "utf8");
  console.log(`Wrote ${REPORT_PATH} with ${attempts.length} of ${providers.length} writers.`);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
