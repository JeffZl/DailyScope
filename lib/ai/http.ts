/** Writing a briefing can take a while, so this is longer than the feed timeout. */
const TIMEOUT_MS = 120_000;

/** POST JSON and return the parsed reply. Throws a short, readable error if the request fails. */
export async function postJson(
  provider: string,
  url: string,
  headers: Record<string, string>,
  body: unknown,
): Promise<unknown> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });

  if (!response.ok) {
    // The reply explains what went wrong (bad key, rate limit...). Our key is only in the request.
    const detail = (await response.text()).slice(0, 500);
    throw new Error(`${provider}: HTTP ${response.status} ${detail}`);
  }
  return response.json();
}

/** Parse the text a model wrote as JSON, with an error that says which provider broke it. */
export function parseModelJson(provider: string, text: string | undefined): unknown {
  if (!text) throw new Error(`${provider}: the reply contained no text`);
  try {
    return JSON.parse(text);
  } catch {
    throw new Error(`${provider}: the reply was not valid JSON`);
  }
}
