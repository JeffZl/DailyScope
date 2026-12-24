/** A JSON Schema object describing the answer we want back. */
export type JsonSchema = Record<string, unknown>;

export interface JsonRequest {
  /** The rules: what the model should do and how. */
  instructions: string;
  /** The material to work on. */
  input: string;
  /** Short name for the schema, e.g. "briefing". */
  schemaName: string;
  schema: JsonSchema;
  /** Upper limit on tokens written, including any the model spends on reasoning. */
  maxOutputTokens: number;
}

export interface JsonResponse {
  /** Parsed JSON. Still untrusted: the caller must check it has the expected shape. */
  data: unknown;
  usage: { inputTokens: number; outputTokens: number };
}

/**
 * What DailyScope needs from any AI service. The rest of the app only knows this interface,
 * so switching provider means writing one new adapter, not changing the briefing code.
 */
export interface AiProvider {
  name: string;
  model: string;
  generateJson(request: JsonRequest): Promise<JsonResponse>;
}
