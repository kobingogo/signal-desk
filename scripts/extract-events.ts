import { PrismaClient } from "@prisma/client";

import {
  extractPendingDocuments,
  parseExtractionEnv,
  parseExtractionLimit
} from "../src/lib/extraction/document-extraction-workflow";

const prisma = new PrismaClient();

async function main(): Promise<void> {
  const env = parseExtractionEnv(process.env);
  const result = await extractPendingDocuments(
    prisma,
    env,
    parseExtractionLimit(process.argv)
  );

  for (const warning of result.warnings) {
    console.warn(warning);
  }

  console.log(
    [
      `documents=${result.documents}`,
      `createdSignals=${result.createdSignals}`,
      `noEvent=${result.noEvent}`,
      `skipped=${result.skipped}`,
      `failed=${result.failed}`
    ].join(" ")
  );
}

function formatError(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  return "unknown error";
}

main()
  .catch((error: unknown) => {
    console.error(formatError(error));
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
