/**
 * Fetch every source, normalize the items, and print a summary.
 * Nothing is stored yet — that comes with the database milestone.
 *
 * Run with: npm run fetch-news
 */
import { fetchFeed } from "../lib/news/fetch-feed";
import { normalizeItem } from "../lib/news/normalize";
import { NEWS_SOURCES } from "../lib/news/sources";
import type { Article, NewsSource } from "../lib/news/types";

interface SourceReport {
  source: NewsSource;
  articles: Article[];
  /** How many items were rejected, grouped by reason. */
  rejected: Record<string, number>;
  error?: string;
}

async function collectSource(source: NewsSource, now: Date): Promise<SourceReport> {
  const report: SourceReport = { source, articles: [], rejected: {} };
  try {
    const items = await fetchFeed(source);
    for (const item of items) {
      const result = normalizeItem(item, source, now);
      if (result.ok) {
        report.articles.push(result.article);
      } else {
        report.rejected[result.reason] = (report.rejected[result.reason] ?? 0) + 1;
      }
    }
  } catch (error) {
    // One broken source must not stop the others, so record the error and carry on.
    report.error = error instanceof Error ? error.message : String(error);
  }
  return report;
}

async function main(): Promise<void> {
  const now = new Date();
  // Fetch all sources at the same time instead of one after another.
  const reports = await Promise.all(NEWS_SOURCES.map((source) => collectSource(source, now)));

  for (const { source, articles, rejected, error } of reports) {
    console.log(`\n=== ${source.name} (${source.id})`);
    if (error) {
      console.log(`  FAILED: ${error}`);
      continue;
    }
    const rejectedCount = Object.values(rejected).reduce((sum, n) => sum + n, 0);
    console.log(`  ${articles.length} articles, ${rejectedCount} rejected`, rejected);
    for (const article of articles.slice(0, 3)) {
      console.log(`  - [${article.publishedAt}] ${article.title}`);
      console.log(`    ${article.url}`);
    }
  }

  const uniqueUrls = new Set(reports.flatMap((r) => r.articles.map((a) => a.url)));
  const failedSources = reports.filter((r) => r.error).length;
  console.log(
    `\nTotal: ${uniqueUrls.size} unique articles from ${reports.length - failedSources}/${reports.length} sources`,
  );

  // A non-zero exit code tells whoever ran this (you, or later a scheduler) that something failed.
  if (failedSources > 0) process.exitCode = 1;
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
