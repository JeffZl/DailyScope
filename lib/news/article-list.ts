import { NEWS_SOURCES } from "./sources";
import type { Language, NewsSource, Topic } from "./types";

/** DailyScope shows every time in Jakarta time, wherever the server runs. */
const TIME_ZONE = "Asia/Jakarta";

/** The fields of a stored article that the article list needs. */
export interface ArticleListItem {
  id: number;
  url: string;
  title: string;
  summary: string;
  publisher: string;
  language: Language;
  /** ISO 8601 timestamp. */
  publishedAt: string;
}

export interface ArticleDay {
  /** Jakarta calendar date, e.g. "2026-12-06". */
  date: string;
  /** Human-readable date, e.g. "Sunday 6 December". */
  label: string;
  articles: ArticleListItem[];
}

export type DayPeriod = "morning" | "afternoon" | "evening" | "night";

export const TOPIC_LABELS: Record<Topic, string> = {
  "ai-ml": "AI",
  technology: "Technology",
  business: "Business",
  finance: "Finance",
  world: "World",
  science: "Science",
  // The Indonesian feeds cover all national news, so "politics" would be misleading for now.
  "indonesian-politics": "Indonesia",
};

/** Topics that at least one current source covers, so the filter never offers an empty topic. */
export const AVAILABLE_TOPICS: readonly Topic[] = [
  ...new Set(NEWS_SOURCES.map((source) => source.defaultTopic)),
];

/** Read the ?topic= value from the URL. Anything unknown means "no filter". */
export function parseTopic(value: string | string[] | undefined): Topic | null {
  return AVAILABLE_TOPICS.find((topic) => topic === value) ?? null;
}

/** The sources to show for a topic, or every source when there is no filter. */
export function sourcesForTopic(topic: Topic | null): NewsSource[] {
  return NEWS_SOURCES.filter((source) => topic === null || source.defaultTopic === topic);
}

/** Merge several lists of articles into one, newest first. */
export function mergeNewestFirst(lists: readonly ArticleListItem[][]): ArticleListItem[] {
  return lists.flat().sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
}

// "en-CA" formats dates as YYYY-MM-DD.
const dateKeyFormat = new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE });
const weekdayFormat = new Intl.DateTimeFormat("en-GB", { timeZone: TIME_ZONE, weekday: "long" });
const dayFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: TIME_ZONE,
  day: "numeric",
  month: "long",
});
const timeFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: TIME_ZONE,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/** Jakarta clock time, e.g. "06:53". */
export function formatTime(publishedAt: string): string {
  return timeFormat.format(new Date(publishedAt));
}

/** Which part of the Jakarta day an article was published in. */
export function getDayPeriod(publishedAt: string): DayPeriod {
  const hour = Number(formatTime(publishedAt).slice(0, 2));
  if (hour >= 5 && hour < 11) return "morning";
  if (hour >= 11 && hour < 16) return "afternoon";
  if (hour >= 16 && hour < 19) return "evening";
  return "night";
}

/** Group articles by Jakarta calendar day, keeping the order they came in. */
export function groupByDay(articles: readonly ArticleListItem[]): ArticleDay[] {
  const days = new Map<string, ArticleDay>();
  for (const article of articles) {
    const published = new Date(article.publishedAt);
    const date = dateKeyFormat.format(published);
    let day = days.get(date);
    if (!day) {
      day = {
        date,
        label: `${weekdayFormat.format(published)} ${dayFormat.format(published)}`,
        articles: [],
      };
      days.set(date, day);
    }
    day.articles.push(article);
  }
  return [...days.values()];
}
