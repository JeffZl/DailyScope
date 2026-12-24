import { describe, expect, it } from "vitest";
import { type BriefingArticle, buildRequest, parseStories } from "./write-stories";

function makeArticle(n: number): BriefingArticle {
  return {
    title: `Title ${n}`,
    summary: `Summary ${n}`,
    publisher: "BBC News",
    publishedAt: "2026-12-24T01:00:00Z",
    url: `https://example.com/${n}`,
  };
}

const articles = [makeArticle(1), makeArticle(2)];

const validStory = {
  headline: "Headline",
  whatHappened: "Something.",
  whyItMatters: "It may matter.",
  whatMightHappenNext: "Watch this.",
  whyYouMightCare: "It affects you.",
  sourceIds: ["a2"],
};

describe("buildRequest", () => {
  it("numbers the articles and leaves the URLs out", () => {
    const { input } = buildRequest(articles, 3, 1000);
    expect(input).toContain("exactly 3 stories");
    expect(input).toContain("[a2] BBC News");
    expect(input).toContain("Title: Title 2");
    expect(input).not.toContain("https://");
  });
});

describe("parseStories", () => {
  it("replaces source ids with the real articles", () => {
    const [story] = parseStories({ stories: [validStory] }, articles);
    expect(story.headline).toBe("Headline");
    expect(story.sources).toEqual([articles[1]]);
  });

  it("lists a repeated source once", () => {
    const [story] = parseStories({ stories: [{ ...validStory, sourceIds: ["a1", "a1"] }] }, articles);
    expect(story.sources).toHaveLength(1);
  });

  it.each([
    ["no stories", { stories: [] }, "no stories"],
    ["the wrong shape", "hello", "no stories"],
    ["an empty field", { stories: [{ ...validStory, whyItMatters: " " }] }, "no whyItMatters"],
    ["no sources", { stories: [{ ...validStory, sourceIds: [] }] }, "cites no sources"],
    ["an invented source", { stories: [{ ...validStory, sourceIds: ["a9"] }] }, "unknown source: a9"],
  ])("rejects %s", (_name, data, message) => {
    expect(() => parseStories(data, articles)).toThrow(message);
  });
});
