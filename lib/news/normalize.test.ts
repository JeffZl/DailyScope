import { describe, expect, it } from "vitest";
import { canonicalizeUrl, normalizeItem, parsePublishedDate, stripHtml } from "./normalize";
import type { NewsSource, RawFeedItem } from "./types";

/** A fixed "current time" so date tests give the same result on every run. */
const NOW = new Date("2026-12-06T12:00:00Z");

const SOURCE: NewsSource = {
  id: "example-source",
  name: "Example News",
  feedUrl: "https://news.example.com/rss.xml",
  language: "en",
  defaultTopic: "world",
};

// ---------------------------------------------------------------------------
// YOUR FUNCTION #1
// ---------------------------------------------------------------------------
describe("parsePublishedDate", () => {
  it("parses an RSS date in GMT", () => {
    expect(parsePublishedDate("Sun, 06 Dec 2026 07:26:23 GMT", NOW)?.toISOString()).toBe(
      "2026-12-06T07:26:23.000Z",
    );
  });

  it("converts a +0700 (Jakarta) offset to UTC", () => {
    // 06:53 in Jakarta is 23:53 the previous day in UTC.
    expect(parsePublishedDate("Sun, 06 Dec 2026 06:53:57 +0700", NOW)?.toISOString()).toBe(
      "2026-12-05T23:53:57.000Z",
    );
  });

  it("accepts a single-digit day", () => {
    expect(parsePublishedDate("Sun, 6 Dec 2026 12:15:07 +0700", NOW)?.toISOString()).toBe(
      "2026-12-06T05:15:07.000Z",
    );
  });

  it("accepts ISO 8601", () => {
    expect(parsePublishedDate("2026-12-06T07:26:23Z", NOW)?.toISOString()).toBe(
      "2026-12-06T07:26:23.000Z",
    );
  });

  it("ignores surrounding whitespace", () => {
    expect(parsePublishedDate("  2026-12-06T07:26:23Z \n", NOW)?.toISOString()).toBe(
      "2026-12-06T07:26:23.000Z",
    );
  });

  it.each([undefined, "", "   ", "not a date", "32 Foo 2026"])("returns null for %j", (raw) => {
    expect(parsePublishedDate(raw, NOW)).toBeNull();
  });

  it("returns null for a date more than one day in the future", () => {
    expect(parsePublishedDate("2026-12-08T12:00:00Z", NOW)).toBeNull();
  });

  it("allows a date slightly in the future (clock differences between servers)", () => {
    expect(parsePublishedDate("2026-12-06T13:00:00Z", NOW)).not.toBeNull();
  });
});

// ---------------------------------------------------------------------------
// YOUR FUNCTION #2
// ---------------------------------------------------------------------------
describe("canonicalizeUrl", () => {
  it("keeps a clean https URL unchanged", () => {
    expect(canonicalizeUrl("https://news.example.com/articles/abc123")).toBe(
      "https://news.example.com/articles/abc123",
    );
  });

  it("removes BBC tracking parameters", () => {
    expect(
      canonicalizeUrl("https://news.example.com/articles/abc123?at_medium=RSS&at_campaign=rss"),
    ).toBe("https://news.example.com/articles/abc123");
  });

  it("removes utm_* parameters but keeps other parameters", () => {
    expect(
      canonicalizeUrl("https://example.com/story?id=42&utm_source=rss&utm_medium=feed&page=2"),
    ).toBe("https://example.com/story?id=42&page=2");
  });

  it("removes the #fragment", () => {
    expect(canonicalizeUrl("https://news.example.com/articles/abc123#0")).toBe(
      "https://news.example.com/articles/abc123",
    );
  });

  it("ignores surrounding whitespace", () => {
    expect(canonicalizeUrl("  https://example.com/a \n")).toBe("https://example.com/a");
  });

  it("accepts http", () => {
    expect(canonicalizeUrl("http://example.com/a")).toBe("http://example.com/a");
  });

  it.each([
    undefined,
    "",
    "not a url",
    "/relative/path",
    "javascript:alert(1)",
    "ftp://example.com/file",
    "mailto:someone@example.com",
  ])("returns null for %j", (raw) => {
    expect(canonicalizeUrl(raw)).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// Already implemented
// ---------------------------------------------------------------------------
describe("stripHtml", () => {
  it("removes tags and collapses whitespace", () => {
    expect(stripHtml('<img src="x.jpg" />Rapat&nbsp;paripurna digelar <b>hari ini</b>.')).toBe(
      "Rapat paripurna digelar hari ini .",
    );
  });

  it("decodes common entities", () => {
    expect(stripHtml("Tom &amp; Jerry &quot;say&quot; &#39;hi&#39; &lt;3 &#8212;")).toBe(
      `Tom & Jerry "say" 'hi' <3 —`,
    );
  });

  it("does not double-decode", () => {
    expect(stripHtml("&amp;lt;")).toBe("&lt;");
  });

  it("returns an empty string for undefined", () => {
    expect(stripHtml(undefined)).toBe("");
  });
});

describe("normalizeItem", () => {
  const validItem: RawFeedItem = {
    title: "Leaders meet",
    link: "https://news.example.com/articles/abc123?at_medium=RSS",
    pubDate: "Sun, 06 Dec 2026 07:26:23 GMT",
    description: "<p>Talks continue.</p>",
  };

  it("converts a valid item into an Article", () => {
    expect(normalizeItem(validItem, SOURCE, NOW)).toEqual({
      ok: true,
      article: {
        url: "https://news.example.com/articles/abc123",
        title: "Leaders meet",
        summary: "Talks continue.",
        publisher: "Example News",
        sourceId: "example-source",
        language: "en",
        topicHint: "world",
        publishedAt: "2026-12-06T07:26:23.000Z",
      },
    });
  });

  it("falls back to guid when link is missing", () => {
    const result = normalizeItem(
      { ...validItem, link: undefined, guid: "https://news.example.com/g/1" },
      SOURCE,
      NOW,
    );
    expect(result.ok && result.article.url).toBe("https://news.example.com/g/1");
  });

  it("rejects an item with no usable URL", () => {
    expect(normalizeItem({ ...validItem, link: "not a url" }, SOURCE, NOW)).toEqual({
      ok: false,
      reason: "missing or invalid URL",
    });
  });

  it("rejects an item with no title", () => {
    expect(normalizeItem({ ...validItem, title: "  " }, SOURCE, NOW)).toEqual({
      ok: false,
      reason: "missing title",
    });
  });

  it("rejects an item with an invalid date", () => {
    expect(normalizeItem({ ...validItem, pubDate: "yesterday-ish" }, SOURCE, NOW)).toEqual({
      ok: false,
      reason: "missing or invalid date",
    });
  });

  it("truncates very long summaries", () => {
    const result = normalizeItem({ ...validItem, description: "x".repeat(2000) }, SOURCE, NOW);
    expect(result.ok && result.article.summary.length).toBe(500);
  });
});
