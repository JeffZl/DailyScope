import { describe, expect, it } from "vitest";
import { dedupeByUrl, toArticleRow } from "./store";
import type { Article } from "./types";

function makeArticle(overrides: Partial<Article> = {}): Article {
  return {
    url: "https://news.example.com/a",
    title: "Leaders meet",
    summary: "",
    publisher: "Example News",
    sourceId: "example-source",
    language: "en",
    topicHint: "world",
    publishedAt: "2026-12-06T07:26:23.000Z",
    ...overrides,
  };
}

describe("toArticleRow", () => {
  it("maps camelCase fields to the snake_case columns of the articles table", () => {
    expect(toArticleRow(makeArticle())).toEqual({
      url: "https://news.example.com/a",
      title: "Leaders meet",
      summary: "",
      publisher: "Example News",
      source_id: "example-source",
      language: "en",
      topic_hint: "world",
      published_at: "2026-12-06T07:26:23.000Z",
    });
  });
});

describe("dedupeByUrl", () => {
  it("keeps the first article for each URL and preserves order", () => {
    const a = makeArticle({ url: "https://x.com/1", publisher: "First" });
    const b = makeArticle({ url: "https://x.com/2" });
    const aAgain = makeArticle({ url: "https://x.com/1", publisher: "Second" });

    expect(dedupeByUrl([a, b, aAgain])).toEqual([a, b]);
  });

  it("returns an empty array for no articles", () => {
    expect(dedupeByUrl([])).toEqual([]);
  });
});
