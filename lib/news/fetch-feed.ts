import { XMLParser } from "fast-xml-parser";
import type { NewsSource, RawFeedItem } from "./types";

const DEFAULT_TIMEOUT_MS = 15_000;

/** Identify ourselves honestly to publishers. Some servers reject requests with no User-Agent. */
const USER_AGENT = "DailyScope/0.1 (personal news reader)";

const parser = new XMLParser({
  // We only need element text, not attributes like isPermaLink="false".
  ignoreAttributes: true,
  // Keep every value as a string. Otherwise a title like "2026" would become the number 2026.
  parseTagValue: false,
  trimValues: true,
});

/**
 * Turn RSS 2.0 XML into raw items. Pure: no network, so it is easy to test with fixture files.
 * Throws if the XML is not an RSS 2.0 feed.
 */
export function parseFeedXml(xml: string): RawFeedItem[] {
  const doc: unknown = parser.parse(xml);
  const channel = getPath(doc, ["rss", "channel"]);
  if (channel === undefined) {
    throw new Error("Not an RSS 2.0 feed: missing <rss><channel>");
  }

  // A feed with exactly one <item> parses as an object, not an array — normalize to an array.
  return toArray(getPath(channel, ["item"])).map((item) => ({
    title: textOf(getPath(item, ["title"])),
    link: textOf(getPath(item, ["link"])),
    guid: textOf(getPath(item, ["guid"])),
    pubDate: textOf(getPath(item, ["pubDate"])),
    description: textOf(getPath(item, ["description"])),
  }));
}

/** Download a source's feed and parse it. Network errors, timeouts and non-2xx responses throw. */
export async function fetchFeed(
  source: NewsSource,
  timeoutMs: number = DEFAULT_TIMEOUT_MS,
): Promise<RawFeedItem[]> {
  const response = await fetch(source.feedUrl, {
    headers: { "User-Agent": USER_AGENT },
    // Without a timeout, one slow server could hang the whole collection run.
    signal: AbortSignal.timeout(timeoutMs),
  });

  if (!response.ok) {
    throw new Error(`${source.id}: HTTP ${response.status} ${response.statusText}`);
  }

  return parseFeedXml(await response.text());
}

// --- helpers for safely reading the untyped object the XML parser returns ---

function getPath(value: unknown, path: string[]): unknown {
  let current = value;
  for (const key of path) {
    if (typeof current !== "object" || current === null) return undefined;
    current = (current as Record<string, unknown>)[key];
  }
  return current;
}

function toArray(value: unknown): unknown[] {
  if (value === undefined || value === null) return [];
  return Array.isArray(value) ? value : [value];
}

function textOf(value: unknown): string | undefined {
  if (typeof value === "string") return value;
  if (typeof value === "number") return String(value);
  // Elements that contain both text and child elements put their text under "#text".
  const text = getPath(value, ["#text"]);
  return typeof text === "string" ? text : undefined;
}
