import { parseModelJson, postJson } from "./http";
import type { AiProvider, JsonRequest, JsonResponse } from "./types";

const URL = "https://generativelanguage.googleapis.com/v1beta/interactions";
const MODEL = "gemini-4-hydrogen";

/** The parts of Gemini's reply we use. Optional because we don't control what it sends. */
interface GeminiReply {
  status?: string;
  steps?: { type?: string; content?: { type?: string; text?: string }[] }[];
  usage?: { total_input_tokens?: number; total_output_tokens?: number; total_thought_tokens?: number };
}

export function createGeminiProvider(apiKey: string): AiProvider {
  return {
    name: "Gemini",
    model: MODEL,
    async generateJson(request: JsonRequest): Promise<JsonResponse> {
      const reply = (await postJson(
        "Gemini",
        URL,
        { "x-goog-api-key": apiKey, "Api-Revision": "2026-05-20" },
        {
          model: MODEL,
          system_instruction: request.instructions,
          input: request.input,
          response_format: { type: "text", mime_type: "application/json", schema: request.schema },
          generation_config: { thinking_level: "low", max_output_tokens: request.maxOutputTokens },
          // We never continue a conversation, so don't keep it for later retrieval.
          store: false,
        },
      )) as GeminiReply;

      if (reply.status !== "completed") {
        throw new Error(`Gemini: the reply was not completed (status: ${reply.status})`);
      }
      const text = reply.steps
        ?.filter((step) => step.type === "model_output")
        .flatMap((step) => step.content ?? [])
        .map((part) => part.text ?? "")
        .join("");

      return {
        data: parseModelJson("Gemini", text),
        usage: {
          inputTokens: reply.usage?.total_input_tokens ?? 0,
          // Gemini counts reasoning ("thought") tokens separately; Groq includes them.
          outputTokens: (reply.usage?.total_output_tokens ?? 0) + (reply.usage?.total_thought_tokens ?? 0),
        },
      };
    },
  };
}
