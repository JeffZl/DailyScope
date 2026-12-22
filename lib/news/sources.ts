import type { NewsSource } from "./types";

/**
 * The curated source list. All feeds were last checked on 2026-12-22.
 * Before adding one, check that it is still being updated: Antara's politics feed and Tempo's
 * national feed were replaced because they respond normally but rarely get new articles.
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
    id: "cnn-indonesia-nasional",
    name: "CNN Indonesia",
    feedUrl: "https://www.cnnindonesia.com/nasional/rss",
    language: "id",
    defaultTopic: "indonesian-politics",
  },
  {
    id: "bbc-indonesia",
    name: "BBC News Indonesia",
    feedUrl: "https://feeds.bbci.co.uk/indonesia/rss.xml",
    language: "id",
    defaultTopic: "indonesian-politics",
  },
];
