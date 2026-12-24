import { parseModelJson, postJson } from "./http";
import type { AiProvider, JsonRequest, JsonResponse } from "./types";

const URL = "https://api.groq.com/openai/v1/chat/completions";
const MODEL = "openai/gpt-oss-120b";

/** The parts of Groq's reply we use. Optional because we don't control what it sends. */
interface GroqReply {
  choices?: { finish_reason?: string; message?: { content?: string } }[];
  usage?: { prompt_tokens?: number; completion_tokens?: number };
}

export function createGroqProvider(apiKey: string): AiProvider {
  return {
    name: "Groq",
    model: MODEL,
    async generateJson(request: JsonRequest): Promise<JsonResponse> {
      const reply = (await postJson(
        "Groq",
        URL,
        { Authorization: `Bearer ${apiKey}` },
        {
          model: MODEL,
          messages: [
            { role: "system", content: request.instructions },
            { role: "user", content: request.input },
          ],
          response_format: {
            type: "json_schema",
            json_schema: { name: request.schemaName, strict: true, schema: request.schema },
          },
          reasoning_effort: "low",
          max_completion_tokens: request.maxOutputTokens,
        },
      )) as GroqReply;

      const choice = reply.choices?.[0];
      if (choice?.finish_reason !== "stop") {
        throw new Error(`Groq: the reply was not completed (finish_reason: ${choice?.finish_reason})`);
      }
      return {
        data: parseModelJson("Groq", choice.message?.content),
        usage: {
          inputTokens: reply.usage?.prompt_tokens ?? 0,
          outputTokens: reply.usage?.completion_tokens ?? 0,
        },
      };
    },
  };
}
