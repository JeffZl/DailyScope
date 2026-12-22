import { describe, expect, it } from "vitest";
import {
  type ArticleListItem,
  formatTime,
  getDayPeriod,
  groupByDay,
  parseTopic,
} from "./article-list";

function makeItem(id: number, publishedAt: string): ArticleListItem {
  return {
    id,
    url: `https://news.example.com/${id}`,
    title: `Article ${id}`,
    summary: "",
    publisher: "Example News",
    language: "en",
    publishedAt,
  };
}

describe("groupByDay", () => {
  it("groups by the Jakarta day, not the UTC day", () => {
    // 23:53 UTC on 5 December is 06:53 on 6 December in Jakarta.
    const afterMidnight = makeItem(1, "2026-12-05T23:53:57Z");
    const beforeMidnight = makeItem(2, "2026-12-05T16:59:00Z");

    expect(groupByDay([afterMidnight, beforeMidnight])).toEqual([
      { date: "2026-12-06", label: "Sunday 6 December", articles: [afterMidnight] },
      { date: "2026-12-05", label: "Saturday 5 December", articles: [beforeMidnight] },
    ]);
  });

  it("keeps the incoming order within a day", () => {
    const items = [makeItem(1, "2026-12-06T05:00:00Z"), makeItem(2, "2026-12-06T03:00:00Z")];
    expect(groupByDay(items)[0].articles.map((a) => a.id)).toEqual([1, 2]);
  });

  it("returns no days for no articles", () => {
    expect(groupByDay([])).toEqual([]);
  });
});

describe("formatTime", () => {
  it("shows Jakarta time, using 00 for midnight", () => {
    expect(formatTime("2026-12-05T23:53:57Z")).toBe("06:53");
    expect(formatTime("2026-12-05T17:05:00Z")).toBe("00:05");
  });
});

describe("getDayPeriod", () => {
  it.each([
    ["05:00", "morning"],
    ["11:00", "afternoon"],
    ["16:00", "evening"],
    ["19:00", "night"],
    ["04:59", "night"],
  ])("%s in Jakarta is %s", (time, period) => {
    expect(getDayPeriod(`2026-12-06T${time}:00+07:00`)).toBe(period);
  });
});

describe("parseTopic", () => {
  it("accepts a topic that a source covers", () => {
    expect(parseTopic("world")).toBe("world");
  });

  it.each([undefined, "", "nonsense", "finance", ["world", "technology"]])(
    "ignores %j",
    (value) => {
      expect(parseTopic(value)).toBeNull();
    },
  );
});
