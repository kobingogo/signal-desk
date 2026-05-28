import { z } from "zod";

export type ChatMessage = Readonly<{
  role: "system" | "user" | "assistant";
  content: string;
}>;

export type ResponseFormat = "text" | "json_object";

export type ChatCompletionOptions = Readonly<{
  model: string;
  messages: ChatMessage[];
  temperature?: number;
  responseFormat?: ResponseFormat;
}>;

export type LlmClientConfig = Readonly<{
  apiKey: string;
  baseUrl: string;
  model: string;
  provider?: string;
}>;

export type ChatCompletionRequestPayload = Readonly<{
  model: string;
  messages: ChatMessage[];
  temperature?: number;
  response_format?: {
    type: ResponseFormat;
  };
}>;

const chatCompletionResponseSchema = z.object({
  choices: z
    .array(
      z.object({
        message: z.object({
          content: z.string()
        })
      })
    )
    .min(1)
});

export function buildChatCompletionsUrl(baseUrl: string): string {
  return `${baseUrl.replace(/\/+$/u, "")}/chat/completions`;
}

export function createChatCompletionPayload(
  options: ChatCompletionOptions
): ChatCompletionRequestPayload {
  return {
    model: options.model,
    messages: options.messages,
    temperature: options.temperature,
    response_format:
      options.responseFormat === undefined
        ? undefined
        : {
            type: options.responseFormat
          }
  };
}

export function parseChatCompletionResponse(responseBody: unknown): string {
  const parsed = chatCompletionResponseSchema.parse(responseBody);
  return parsed.choices[0].message.content;
}

export async function createChatCompletion(
  config: LlmClientConfig,
  options: Omit<ChatCompletionOptions, "model"> & { model?: string }
): Promise<string> {
  const response = await fetch(buildChatCompletionsUrl(config.baseUrl), {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(
      createChatCompletionPayload({
        ...options,
        model: options.model ?? config.model
      })
    )
  });

  if (!response.ok) {
    throw new Error(`LLM request failed: ${response.status} ${response.statusText}`);
  }

  return parseChatCompletionResponse(await response.json());
}
