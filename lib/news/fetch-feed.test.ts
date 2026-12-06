import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseFeedXml } from "./fetch-feed";

/** Read a fixture file that lives next to this test. */
function fixture(name: string): string {
  return readFileSync(new URL(`./__fixtures__/${name}`, import.meta.url), "utf-8");
}

describe("parseFeedXml", () => {
  it("reads every item, unwrapping CDATA and decoding XML entities", () => {
    const items = parseFeedXml(fixture("rss-standard.xml"));

    expect(items).toHaveLength(2);
    expect(items[0]).toEqual({
      title: "Leaders meet to discuss climate & trade",
      description: "Talks continue for a second day.",
      // &amp; in the XML becomes a plain & here.
      link: "https://news.example.com/articles/abc123?at_medium=RSS&at_campaign=rss",
      guid: "https://news.example.com/articles/abc123#0",
      pubDate: "Sun, 06 Dec 2026 07:26:23 GMT",
    });
  });

  it("trims whitespace around CDATA values", () => {
    const items = parseFeedXml(fixture("rss-standard.xml"));
    expect(items[1].description).toBe('"A short quote from the article."');
  });

  it("returns an array even when the feed has a single item", () => {
    const items = parseFeedXml(fixture("rss-single-item.xml"));

    expect(items).toHaveLength(1);
    expect(items[0].title).toBe("DPR membahas rancangan undang-undang baru");
    expect(items[0].guid).toBeUndefined(); // this feed has no <guid>
  });

  it("returns an empty array for a channel with no items", () => {
    const xml = `<rss version="2.0"><channel><title>Empty</title></channel></rss>`;
    expect(parseFeedXml(xml)).toEqual([]);
  });

  it("throws for XML that is not an RSS feed", () => {
    expect(() => parseFeedXml("<html><body>Not a feed</body></html>")).toThrow(/Not an RSS 2.0 feed/);
  });
});
