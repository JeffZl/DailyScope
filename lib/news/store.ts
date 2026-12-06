import type { SupabaseClient } from "@supabase/supabase-js";
import type { Article } from "./types";

/** One row of the `articles` table as we insert it (database columns use snake_case). */
export interface ArticleInsertRow {
  url: string;
  title: string;
  summary: string;
  publisher: string;
  source_id: string;
  language: string;
  topic_hint: string;
  published_at: string;
}

/** Convert an Article (TypeScript camelCase) into a database row (SQL snake_case). Pure. */
export function toArticleRow(article: Article): ArticleInsertRow {
  return {
    url: article.url,
    title: article.title,
    summary: article.summary,
    publisher: article.publisher,
    source_id: article.sourceId,
    language: article.language,
    topic_hint: article.topicHint,
    published_at: article.publishedAt,
  };
}

/** Keep the first article for each URL. Two sources occasionally link the same story. Pure. */
export function dedupeByUrl(articles: readonly Article[]): Article[] {
  const seen = new Set<string>();
  return articles.filter((article) => {
    if (seen.has(article.url)) return false;
    seen.add(article.url);
    return true;
  });
}

export interface SaveResult {
  /** Articles sent to the database (after removing duplicates within this batch). */
  attempted: number;
  /** Articles that were new and actually inserted. */
  inserted: number;
}

/**
 * Store articles, skipping any whose URL is already in the database.
 *
 * This uses an "upsert" with ignoreDuplicates, which becomes SQL:
 *   INSERT ... ON CONFLICT (url) DO NOTHING RETURNING id
 * RETURNING only gives back rows that were really inserted, so we can count new articles.
 * Because existing rows are left untouched, running the script twice is safe ("idempotent").
 */
export async function saveArticles(
  client: SupabaseClient,
  articles: readonly Article[],
): Promise<SaveResult> {
  const rows = dedupeByUrl(articles).map(toArticleRow);
  if (rows.length === 0) return { attempted: 0, inserted: 0 };

  const { data, error } = await client
    .from("articles")
    .upsert(rows, { onConflict: "url", ignoreDuplicates: true })
    .select("id");

  if (error) {
    throw new Error(`Saving articles failed: ${error.message} (code ${error.code})`);
  }

  return { attempted: rows.length, inserted: data.length };
}
