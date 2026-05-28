import assert from "node:assert/strict";
import test from "node:test";

import {
  buildChatCompletionsUrl,
  createChatCompletionPayload,
  parseChatCompletionResponse
} from "./client";

test("buildChatCompletionsUrl appends the compatible endpoint", () => {
  assert.equal(
    buildChatCompletionsUrl("https://api.deepseek.com"),
    "https://api.deepseek.com/chat/completions"
  );
  assert.equal(
    buildChatCompletionsUrl("https://openrouter.ai/api/v1/"),
    "https://openrouter.ai/api/v1/chat/completions"
  );
});

test("createChatCompletionPayload builds provider-neutral request body", () => {
  assert.deepEqual(
    createChatCompletionPayload({
      model: "deepseek-chat",
      messages: [{ role: "user", content: "提取事实" }],
      temperature: 0,
      responseFormat: "json_object"
    }),
    {
      model: "deepseek-chat",
      messages: [{ role: "user", content: "提取事实" }],
      temperature: 0,
      response_format: { type: "json_object" }
    }
  );
});

test("parseChatCompletionResponse returns assistant text", () => {
  const content = parseChatCompletionResponse({
    id: "chatcmpl-test",
    object: "chat.completion",
    created: 1779897600,
    model: "deepseek-chat",
    choices: [
      {
        index: 0,
        message: {
          role: "assistant",
          content: "{\"events\":[]}"
        },
        finish_reason: "stop"
      }
    ]
  });

  assert.equal(content, "{\"events\":[]}");
});

test("parseChatCompletionResponse rejects malformed responses", () => {
  assert.throws(() => parseChatCompletionResponse({ choices: [] }));
});
