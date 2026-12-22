import "server-only"; // Build fails if this file is ever imported by browser code.
import { cacheLife } from "next/cache";
import { createSupabaseAdminClient } from "../db/supabase-admin";
import type { ArticleListItem } from "./article-list";
import type { Topic } from "./types";

const PAGE_SIZE = 60;

/**
 * The newest stored articles, optionally for one topic.
 *
 * Cached because articles only change when fetch-news runs (about twice a day),
 * so there is no need to query the database on every page view.
 */
export async function getLatestArticles(topic: Topic | null): Promise<ArticleListItem[]> {
  "use cache";
  cacheLife("hours");

  let query = createSupabaseAdminClient()
    .from("articles")
    .select("id, url, title, summary, publisher, language, published_at")
    .order("published_at", { ascending: false })
    .limit(PAGE_SIZE);
  if (topic) query = query.eq("topic_hint", topic);

  const { data, error } = await query;
  if (error) {
    throw new Error(`Loading articles failed: ${error.message} (code ${error.code})`);
  }

  return data.map((row) => ({
    id: row.id,
    url: row.url,
    title: row.title,
    summary: row.summary,
    publisher: row.publisher,
    language: row.language,
    publishedAt: row.published_at,
  }));
}
