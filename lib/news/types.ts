/** Languages DailyScope collects news in. */
export type Language = "en" | "id";

/** The topics of interest from PROJECT_SPEC.md §2.1. */
export type Topic =
  | "ai-ml"
  | "technology"
  | "business"
  | "finance"
  | "world"
  | "science"
  | "indonesian-politics";

/** A curated news source we collect from. */
export interface NewsSource {
  /** Stable machine-readable id, e.g. "bbc-world". Never change it once articles are stored. */
  id: string;
  /** Human-readable publisher name shown in the UI. */
  name: string;
  feedUrl: string;
  language: Language;
  /** Topic most of this feed's articles belong to. AI classification refines this later. */
  defaultTopic: Topic;
}

/**
 * One <item> from an RSS feed, exactly as the feed gave it.
 * Every field is optional because real feeds omit fields (e.g. Tempo has no <guid>).
 * Nothing here is validated yet — that is normalizeItem's job.
 */
export interface RawFeedItem {
  title?: string;
  link?: string;
  guid?: string;
  pubDate?: string;
  description?: string;
}

/** A validated, cleaned article. Every source is converted into this one shape. */
export interface Article {
  /** Canonical URL (tracking parameters and #fragment removed). Used to detect duplicates. */
  url: string;
  title: string;
  /** Plain-text summary from the feed (HTML removed). May be empty. */
  summary: string;
  /** Publisher name, copied from the source. */
  publisher: string;
  sourceId: string;
  language: Language;
  topicHint: Topic;
  /** Publication time as an ISO 8601 string in UTC, e.g. "2026-12-06T07:26:23.000Z". */
  publishedAt: string;
}

/**
 * The result of normalizing one raw item: either a valid article or the reason it was rejected.
 * This is a "discriminated union" — checking `result.ok` tells TypeScript which shape you have.
 */
export type NormalizeResult =
  | { ok: true; article: Article }
  | { ok: false; reason: string };
