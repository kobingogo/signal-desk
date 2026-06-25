import { PrismaClient, type Source } from "@prisma/client";

import {
  createContentHash,
  extractHtmlDocument,
  looksLikeRss,
  parseRssDocuments,
  type ExtractedDocument
} from "../src/lib/ingestion/document-extraction";

const prisma = new PrismaClient();

type IngestionCounters = {
  sources: number;
  fetched: number;
  saved: number;
  skipped: number;
  failed: number;
};

const counters: IngestionCounters = {
  sources: 0,
  fetched: 0,
  saved: 0,
  skipped: 0,
  failed: 0
};

async function main(): Promise<void> {
  const sources = await prisma.source.findMany({
    where: {
      enabled: true,
      syncStatus: {
        not: "DISABLED"
      }
    },
    orderBy: [{ credibilityScore: "desc" }]
  });

  counters.sources = sources.length;

  for (const source of sources) {
    await crawlSource(source);
  }

  console.log(
    [
      `sources=${counters.sources}`,
      `fetched=${counters.fetched}`,
      `saved=${counters.saved}`,
      `skipped=${counters.skipped}`,
      `failed=${counters.failed}`
    ].join(" ")
  );
}

async function crawlSource(source: Source): Promise<void> {
  try {
    const response = await fetch(source.url, {
      headers: {
        "User-Agent": "SignalDesk/0.1 evidence-first ingestion"
      },
      signal: AbortSignal.timeout(15_000)
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status} ${response.statusText}`);
    }

    const contentType = response.headers.get("content-type") ?? "";
    const body = await response.text();
    const documents = extractDocuments(body, contentType, source.url);

    counters.fetched += documents.length;

    for (const document of documents) {
      await saveDocument(source, document);
    }

    await prisma.source.update({
      where: { id: source.id },
      data: {
        lastSyncedAt: new Date(),
        syncStatus: "ACTIVE"
      }
    });
  } catch (error) {
    counters.failed += 1;
    await prisma.source.update({
      where: { id: source.id },
      data: {
        syncStatus: "FAILED"
      }
    });
    console.warn(
      `failed source=${source.name} url=${source.url} reason=${formatError(error)}`
    );
  }
}

function extractDocuments(
  body: string,
  contentType: string,
  sourceUrl: string
): ExtractedDocument[] {
  if (looksLikeRss(contentType, body)) {
    return parseRssDocuments(body, sourceUrl);
  }

  return [extractHtmlDocument(body, sourceUrl)];
}

async function saveDocument(
  source: Source,
  document: ExtractedDocument
): Promise<void> {
  const contentHash = createContentHash(document.content);
  const existing = await prisma.document.findFirst({
    where: {
      OR: [
        {
          contentHash
        },
        {
          url: document.url
        }
      ]
    }
  });

  if (existing) {
    counters.skipped += 1;
    return;
  }

  await prisma.document.create({
    data: {
      sourceId: source.id,
      dataOrigin: source.dataOrigin,
      url: document.url,
      title: document.title,
      content: document.content,
      contentHash,
      publishedAt: document.publishedAt
    }
  });

  counters.saved += 1;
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
