import assert from "node:assert/strict";
import test from "node:test";
import { parseServerEnv } from "./env";

test("parseServerEnv accepts a PostgreSQL URL and applies the default LLM model", () => {
  const env = parseServerEnv({
    DATABASE_URL:
      "postgresql://postgres.project-ref:password@aws-0-us-east-1.pooler.supabase.com:6543/postgres?pgbouncer=true",
    DIRECT_URL:
      "postgresql://postgres.project-ref:password@aws-0-us-east-1.pooler.supabase.com:5432/postgres"
  });

  assert.equal(env.LLM_MODEL, "gpt-4.1-mini");
  assert.equal(env.LLM_BASE_URL, "https://api.openai.com/v1");
  assert.equal(
    env.DIRECT_URL,
    "postgresql://postgres.project-ref:password@aws-0-us-east-1.pooler.supabase.com:5432/postgres"
  );
});

test("parseServerEnv accepts provider-neutral LLM settings", () => {
  const env = parseServerEnv({
    DATABASE_URL:
      "postgresql://postgres.project-ref:password@aws-0-us-east-1.pooler.supabase.com:6543/postgres?pgbouncer=true",
    DIRECT_URL:
      "postgresql://postgres.project-ref:password@aws-0-us-east-1.pooler.supabase.com:5432/postgres",
    LLM_PROVIDER: "deepseek",
    LLM_API_KEY: "deepseek-key",
    LLM_BASE_URL: "https://api.deepseek.com",
    LLM_MODEL: "deepseek-chat"
  });

  assert.equal(env.LLM_PROVIDER, "deepseek");
  assert.equal(env.LLM_API_KEY, "deepseek-key");
  assert.equal(env.LLM_BASE_URL, "https://api.deepseek.com");
  assert.equal(env.LLM_MODEL, "deepseek-chat");
});

test("parseServerEnv keeps legacy OPENAI variables as fallbacks", () => {
  const env = parseServerEnv({
    DATABASE_URL:
      "postgresql://postgres.project-ref:password@aws-0-us-east-1.pooler.supabase.com:6543/postgres?pgbouncer=true",
    DIRECT_URL:
      "postgresql://postgres.project-ref:password@aws-0-us-east-1.pooler.supabase.com:5432/postgres",
    OPENAI_API_KEY: "legacy-key",
    OPENAI_BASE_URL: "https://legacy-compatible.example.com/v1"
  });

  assert.equal(env.LLM_API_KEY, "legacy-key");
  assert.equal(env.LLM_BASE_URL, "https://legacy-compatible.example.com/v1");
});

test("parseServerEnv rejects missing database configuration", () => {
  assert.throws(() => parseServerEnv({}));
});

test("parseServerEnv requires the direct Prisma migration URL", () => {
  assert.throws(() =>
    parseServerEnv({
      DATABASE_URL:
        "postgresql://postgres.project-ref:password@aws-0-us-east-1.pooler.supabase.com:6543/postgres?pgbouncer=true"
    })
  );
});

test("parseServerEnv rejects non-PostgreSQL database URLs", () => {
  assert.throws(() =>
    parseServerEnv({
      DATABASE_URL: "mysql://signaldesk:signaldesk@localhost:3306/signaldesk",
      DIRECT_URL: "postgresql://signaldesk:signaldesk@localhost:5432/signaldesk"
    })
  );
});
