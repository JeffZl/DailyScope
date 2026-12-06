import type { NewsSource } from "./types";

/**
 * The curated source list. Feed URLs were checked manually on 2026-12-06.
 * Note: Tempo's /politik feed returned 403 Forbidden, so we use /nasional instead.
 */
export const NEWS_SOURCES: readonly NewsSource[] = [
  {
    id: "bbc-world",
    name: "BBC News",
    feedUrl: "https://feeds.bbci.co.uk/news/world/rss.xml",
    language: "en",
    defaultTopic: "world",
  },
  {
    id: "ars-technica",
    name: "Ars Technica",
    feedUrl: "https://feeds.arstechnica.com/arstechnica/index",
    language: "en",
    defaultTopic: "technology",
  },
  {
    id: "antara-politik",
    name: "Antara News",
    feedUrl: "https://www.antaranews.com/rss/politik.xml",
    language: "id",
    defaultTopic: "indonesian-politics",
  },
  {
    id: "tempo-nasional",
    name: "Tempo",
    feedUrl: "https://rss.tempo.co/nasional",
    language: "id",
    defaultTopic: "indonesian-politics",
  },
];
