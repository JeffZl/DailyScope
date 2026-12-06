import type { NewsSource, NormalizeResult, RawFeedItem } from "./types";

/** Summaries longer than this are cut. Feeds sometimes put the whole article in <description>. */
const MAX_SUMMARY_LENGTH = 500;

/** Articles dated further in the future than this are treated as bad data. */
export const MAX_FUTURE_SKEW_MS = 24 * 60 * 60 * 1000; // 1 day

/** Query parameters that only track where a click came from. BBC adds at_medium/at_campaign. */
export const TRACKING_PARAMS: readonly string[] = ["at_medium", "at_campaign", "fbclid", "gclid"];

/**
 * Parse a feed's date string into a Date.
 *
 * YOUR TASK — make the tests in normalize.test.ts pass. Requirements:
 * - Accept RSS dates like "Sun, 06 Dec 2026 07:26:23 GMT" or "Sun, 6 Dec 2026 12:15:07 +0700",
 *   and ISO 8601 dates like "2026-12-06T07:26:23Z".
 * - Ignore surrounding whitespace.
 * - Return null for undefined, empty, or unparseable input.
 * - Return null if the date is more than MAX_FUTURE_SKEW_MS after `now`.
 *
 * Why `now` is a parameter instead of calling `new Date()` inside: it keeps this function pure,
 * so tests can pass a fixed time and get the same result every run.
 *
 * Hint: `new Date(string)` parses both formats; an invalid date has `getTime()` equal to NaN.
 */

export function parsePublishedDate(raw: string | undefined, now: Date): Date | null {
  // throw new Error(`parsePublishedDate is not implemented yet (raw=${raw}, now=${now.toISOString()})`);
  if (raw === undefined) return null;

  const trimmed = raw.trim();
  if (trimmed === "") return null;

  const date = new Date(trimmed);
  if (Number.isNaN(date.getTime())) return null;

  if (date.getTime() > now.getTime() + MAX_FUTURE_SKEW_MS) return null;

  return date;
}

/**
 * Validate a URL and convert it to a canonical form, so the same article always has the same URL.
 *
 * YOUR TASK — make the tests in normalize.test.ts pass. Requirements:
 * - Ignore surrounding whitespace.
 * - Return null for undefined, empty, relative, or malformed URLs.
 * - Only allow http: and https: (reject javascript:, ftp:, mailto:, ...).
 * - Remove the #fragment.
 * - Remove tracking query parameters: any starting with "utm_", plus those in TRACKING_PARAMS.
 *   Keep all other query parameters.
 *
 * Hint: the built-in `URL` class throws on malformed input, and has `.protocol`, `.hash`
 * and `.searchParams`. Be careful when deleting keys while looping over searchParams.
 */
export function canonicalizeUrl(raw: string | undefined): string | null {
  if (raw === "" || raw == undefined) return null;

  const trimmed = raw.trim();
  if (trimmed === "") return null;

  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return null;
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    return null
  }

  url.hash = "";

  const keys = [...url.searchParams.keys()];

  for (const key of keys) {
    if (key.startsWith("utm_") || TRACKING_PARAMS.includes(key)) url.searchParams.delete(key);
  }

  return url.toString();
}

/**
 * Convert HTML to plain text: remove tags, decode common entities, collapse whitespace.
 *
 * This produces text for display. It is NOT a security sanitizer — never insert the result
 * into the page as raw HTML. (React escapes text by default, which is what makes it safe.)
 */
export function stripHtml(html: string | undefined): string {
  if (!html) return "";
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCodePoint(Number(code)))
    .replace(/&amp;/g, "&") // last, so "&amp;lt;" becomes "&lt;" rather than "<"
    .replace(/\s+/g, " ")
    .trim();
}

/** Validate and clean one raw feed item. Returns the article, or why it was rejected. */
export function normalizeItem(
  item: RawFeedItem,
  source: NewsSource,
  now: Date,
): NormalizeResult {
  // Some feeds put the article URL only in <guid>, so fall back to it.
  const url = canonicalizeUrl(item.link) ?? canonicalizeUrl(item.guid);
  if (url === null) return { ok: false, reason: "missing or invalid URL" };

  const title = stripHtml(item.title);
  if (title === "") return { ok: false, reason: "missing title" };

  const publishedAt = parsePublishedDate(item.pubDate, now);
  if (publishedAt === null) return { ok: false, reason: "missing or invalid date" };

  let summary = stripHtml(item.description);
  if (summary.length > MAX_SUMMARY_LENGTH) {
    summary = summary.slice(0, MAX_SUMMARY_LENGTH - 1).trimEnd() + "…";
  }

  return {
    ok: true,
    article: {
      url,
      title,
      summary,
      publisher: source.name,
      sourceId: source.id,
      language: source.language,
      topicHint: source.defaultTopic,
      publishedAt: publishedAt.toISOString(),
    },
  };
}
