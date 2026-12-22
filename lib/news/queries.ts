import "server-only"; // Build fails if this file is ever imported by browser code.
import { cacheLife } from "next/cache";
import { createSupabaseAdminClient } from "../db/supabase-admin";
import { type ArticleListItem, mergeNewestFirst, sourcesForTopic } from "./article-list";
import type { Topic } from "./types";

const PAGE_SIZE = 60;

/**
 * The newest stored articles, optionally for one topic.
 *
 * Every source gets an equal share of the page. Otherwise a source that publishes 90 articles
 * a day would push out one that publishes 5.
 *
 * Cached because articles only change when fetch-news runs (about twice a day),
 * so there is no need to query the database on every page view.
 */
export async function getLatestArticles(topic: Topic | null): Promise<ArticleListItem[]> {
  "use cache";
  cacheLife("hours");

  const sources = sourcesForTopic(topic);
  const perSource = Math.floor(PAGE_SIZE / sources.length);
  const lists = await Promise.all(sources.map((source) => getLatestFromSource(source.id, perSource)));
  return mergeNewestFirst(lists);
}

async function getLatestFromSource(sourceId: string, limit: number): Promise<ArticleListItem[]> {
  const { data, error } = await createSupabaseAdminClient()
    .from("articles")
    .select("id, url, title, summary, publisher, language, published_at")
    .eq("source_id", sourceId)
    .order("published_at", { ascending: false })
    .limit(limit);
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
