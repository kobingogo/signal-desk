import { z } from "zod";

const postgresUrlSchema = z
  .string()
  .url()
  .refine(
    (value) => value.startsWith("postgresql://") || value.startsWith("postgres://"),
    "Expected a PostgreSQL connection URL"
  );

export const serverEnvSchema = z.object({
  DATABASE_URL: postgresUrlSchema,
  DIRECT_URL: postgresUrlSchema,
  LLM_PROVIDER: z.string().min(1).default("openai-compatible"),
  LLM_API_KEY: z.string().optional(),
  LLM_BASE_URL: z.string().url().default("https://api.openai.com/v1"),
  LLM_MODEL: z.string().min(1).default("gpt-4.1-mini")
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

export function parseServerEnv(input: NodeJS.ProcessEnv): ServerEnv {
  return serverEnvSchema.parse({
    ...input,
    LLM_API_KEY: input.LLM_API_KEY || input.OPENAI_API_KEY,
    LLM_BASE_URL: input.LLM_BASE_URL || input.OPENAI_BASE_URL
  });
}
