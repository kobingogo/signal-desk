import assert from "node:assert/strict";
import test from "node:test";
import { parseServerEnv } from "./env";

test("parseServerEnv accepts a PostgreSQL URL and applies the default LLM model", () => {
  const env = parseServerEnv({
    DATABASE_URL: "postgresql://signaldesk:signaldesk@localhost:5432/signaldesk"
  });

  assert.equal(env.LLM_MODEL, "gpt-4.1-mini");
});

test("parseServerEnv rejects missing database configuration", () => {
  assert.throws(() => parseServerEnv({}));
});
