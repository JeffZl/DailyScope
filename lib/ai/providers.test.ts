import { afterEach, describe, expect, it, vi } from "vitest";
import { createGeminiProvider } from "./gemini";
import { createGroqProvider } from "./groq";
import type { JsonRequest } from "./types";

const request: JsonRequest = {
  instructions: "Be brief.",
  input: "Some news",
  schemaName: "briefing",
  schema: { type: "object" },
  maxOutputTokens: 100,
};

/** Replace the network with a fixed reply, and return the fake so tests can inspect the request. */
function stubReply(body: unknown, status = 200) {
  const fake = vi.fn<typeof fetch>(async () => new Response(JSON.stringify(body), { status }));
  vi.stubGlobal("fetch", fake);
  return fake;
}

function sentBody(fake: ReturnType<typeof stubReply>) {
  return JSON.parse(String(fake.mock.calls[0]?.[1]?.body));
}

afterEach(() => vi.unstubAllGlobals());

describe("Gemini", () => {
  const completed = {
    status: "completed",
    steps: [
      { type: "thought", content: [{ type: "text", text: "hmm" }] },
      { type: "model_output", content: [{ type: "text", text: '{"ok":' }, { type: "text", text: "true}" }] },
    ],
    usage: { total_input_tokens: 10, total_output_tokens: 5, total_thought_tokens: 7 },
  };

  it("joins the output text, ignores thoughts, and counts them as output", async () => {
    stubReply(completed);
    const result = await createGeminiProvider("key").generateJson(request);
    expect(result).toEqual({ data: { ok: true }, usage: { inputTokens: 10, outputTokens: 12 } });
  });

  it("sends the schema and asks Google not to store the request", async () => {
    const fake = stubReply(completed);
    await createGeminiProvider("key").generateJson(request);
    expect(sentBody(fake)).toMatchObject({ store: false, response_format: { schema: request.schema } });
  });

  it("rejects a reply that was cut off", async () => {
    stubReply({ ...completed, status: "incomplete" });
    await expect(createGeminiProvider("key").generateJson(request)).rejects.toThrow("incomplete");
  });
});

describe("Groq", () => {
  const reply = (finish_reason: string, content: string) => ({
    choices: [{ finish_reason, message: { content } }],
    usage: { prompt_tokens: 10, completion_tokens: 5 },
  });

  it("returns the parsed answer and token use", async () => {
    stubReply(reply("stop", '{"ok":true}'));
    const result = await createGroqProvider("key").generateJson(request);
    expect(result).toEqual({ data: { ok: true }, usage: { inputTokens: 10, outputTokens: 5 } });
  });

  it("asks for strict schema output", async () => {
    const fake = stubReply(reply("stop", "{}"));
    await createGroqProvider("key").generateJson(request);
    expect(sentBody(fake).response_format.json_schema).toMatchObject({ strict: true, schema: request.schema });
  });

  it("rejects a reply that was cut off", async () => {
    stubReply(reply("length", '{"ok":'));
    await expect(createGroqProvider("key").generateJson(request)).rejects.toThrow("length");
  });

  it("rejects text that is not JSON", async () => {
    stubReply(reply("stop", "Sure! Here you go"));
    await expect(createGroqProvider("key").generateJson(request)).rejects.toThrow("not valid JSON");
  });

  it("reports the status and reason on failure, without leaking the key", async () => {
    stubReply({ error: { message: "Rate limit reached" } }, 429);
    const error = await createGroqProvider("very-secret").generateJson(request).catch((e: unknown) => e);
    expect(String(error)).toContain("429");
    expect(String(error)).toContain("Rate limit reached");
    expect(String(error)).not.toContain("very-secret");
  });
});
