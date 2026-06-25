"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { inferDocumentDataOrigin } from "@/lib/data-origin";
import { prisma } from "@/lib/db";
import {
  createContentHash,
  extractHtmlDocument,
  looksLikeRss,
  parseRssDocuments,
  type ExtractedDocument
} from "@/lib/ingestion/document-extraction";
import { cacheTags } from "@/lib/page-data";
import {
  buildScoutQueries,
  parseScoutProfileFormInput,
  scoutProfileFormDataToInput,
  type ScoutProfileFormInput
} from "@/lib/scout/profile";

import type { ScoutActionState } from "./scout-action-state";

function validationErrorState(error: z.ZodError<ScoutProfileFormInput>): ScoutActionState {
  return {
    status: "error",
    message: "请检查 Active Scout 表单。",
    fieldErrors: error.flatten().fieldErrors
  };
}

function unknownErrorState(message = "Active Scout 操作失败，请稍后重试。"): ScoutActionState {
  return {
    status: "error",
    message
  };
}

export async function createScoutProfileAction(
  _previousState: ScoutActionState,
  formData: FormData
): Promise<ScoutActionState> {
  let input: ScoutProfileFormInput;

  try {
    input = parseScoutProfileFormInput(scoutProfileFormDataToInput(formData));
  } catch (error) {
    if (error instanceof z.ZodError) {
      return validationErrorState(error);
    }

    return unknownErrorState();
  }

  const queryPlans = buildScoutQueries(input);

  try {
    await prisma.scoutProfile.create({
      data: {
        name: input.name,
        sectors: input.sectors,
        targetCompanies: input.targetCompanies,
        industrialChainNodes: input.industrialChainNodes,
        keywords: input.keywords,
        sourceTypeFilters: input.sourceTypeFilters,
        scanCadence: input.scanCadence,
        enabled: input.enabled,
        queries: {
          create: queryPlans.map((query) => ({
            queryText: query.queryText,
            sourceType: query.sourceType,
            target: query.target,
            enabled: true
          }))
        }
      }
    });
  } catch {
    return unknownErrorState("保存 Scout Profile 失败，请稍后重试。");
  }

  revalidatePath("/scout");
  revalidateTag(cacheTags.scout);
  redirect("/scout");
}

export async function runScoutProfileAction(profileId: string): Promise<void> {
  const profile = await prisma.scoutProfile.findUnique({
    where: {
      id: profileId
    },
    include: {
      queries: {
        where: {
          enabled: true
        }
      }
    }
  });

  if (!profile) {
    redirect("/scout?run=missing_profile");
  }

  const run = await prisma.scoutRun.create({
    data: {
      scoutProfileId: profile.id,
      status: "running",
      queryCount: profile.queries.length
    }
  });

  let retrievedItemCount = 0;
  const warnings: string[] = [];

  for (const query of profile.queries) {
    const sources = await prisma.source.findMany({
      where: {
        enabled: true,
        syncStatus: {
          not: "DISABLED"
        },
        type: query.sourceType
      },
      take: 5,
      orderBy: [{ credibilityScore: "desc" }]
    });

    for (const source of sources) {
      try {
        const documents = await fetchSourceDocuments(source.url);
        for (const document of documents) {
          if (!matchesQuery(document, query.queryText)) {
            continue;
          }

          const created = await createRetrievedItem({
            scoutRunId: run.id,
            sourceId: source.id,
            dataOrigin: source.dataOrigin,
            document,
            queryText: query.queryText,
            relevanceScore: calculateRelevanceScore(document, query.queryText)
          });

          if (created) {
            retrievedItemCount += 1;
          }
        }
      } catch (error) {
        warnings.push(`${source.name}: ${formatError(error)}`);
      }
    }
  }

  await prisma.scoutRun.update({
    where: {
      id: run.id
    },
    data: {
      finishedAt: new Date(),
      status: warnings.length > 0 ? "partial" : "completed",
      retrievedItemCount,
      errorSummary: warnings.length > 0 ? warnings.join("\n") : null
    }
  });

  await prisma.scoutProfile.update({
    where: {
      id: profile.id
    },
    data: {
      lastRunAt: new Date()
    }
  });

  revalidatePath("/scout");
  revalidateTag(cacheTags.scout);
  redirect(`/scout?run=${retrievedItemCount > 0 ? "completed" : "empty"}`);
}

export async function setScoutQueryEnabledAction(
  queryId: string,
  enabled: boolean
): Promise<void> {
  await prisma.scoutQuery.update({
    where: {
      id: queryId
    },
    data: {
      enabled
    }
  });

  revalidatePath("/scout");
  revalidateTag(cacheTags.scout);
}

export async function dismissRetrievedItemAction(itemId: string): Promise<void> {
  await prisma.retrievedItem.update({
    where: {
      id: itemId
    },
    data: {
      triageStatus: "DISMISSED"
    }
  });

  revalidatePath("/scout");
  revalidateTag(cacheTags.scout);
}

export async function saveRetrievedItemAsDocumentAction(itemId: string): Promise<void> {
  const item = await prisma.retrievedItem.findUnique({
    where: {
      id: itemId
    }
  });

  if (!item || !item.content || item.content.trim().length < 20) {
    redirect("/scout?triage=missing_content");
  }

  const duplicate = await prisma.document.findFirst({
    where: {
      OR: [{ contentHash: item.contentHash }, item.url ? { url: item.url } : undefined].filter(
        (condition): condition is { contentHash: string } | { url: string } =>
          condition !== undefined
      )
    },
    select: {
      id: true
    }
  });

  if (duplicate) {
    await prisma.retrievedItem.update({
      where: {
        id: item.id
      },
      data: {
        triageStatus: "DUPLICATE",
        savedDocumentId: duplicate.id
      }
    });

    revalidatePath("/scout");
    revalidateTag(cacheTags.scout);
    redirect(`/documents/${duplicate.id}`);
  }

  const dataOrigin = inferDocumentDataOrigin({
    sourceOrigin: item.dataOrigin,
    hasSource: item.sourceId !== null,
    submittedManually: false
  });

  const document = await prisma.document.create({
    data: {
      sourceId: item.sourceId,
      dataOrigin,
      url: item.url,
      title: item.title,
      content: item.content,
      contentHash: item.contentHash,
      publishedAt: item.publishedAt,
      ingestionStatus: "stored",
      ingestionError: null
    },
    select: {
      id: true
    }
  });

  await prisma.retrievedItem.update({
    where: {
      id: item.id
    },
    data: {
      triageStatus: "SAVED",
      savedDocumentId: document.id
    }
  });

  revalidatePath("/scout");
  revalidatePath("/documents");
  revalidateTag(cacheTags.scout);
  revalidateTag(cacheTags.documents);
  redirect(`/documents/${document.id}`);
}

async function fetchSourceDocuments(url: string): Promise<ExtractedDocument[]> {
  const response = await fetch(url, {
    headers: {
      "User-Agent": "SignalDesk/0.1 active-scout"
    },
    signal: AbortSignal.timeout(15_000)
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status} ${response.statusText}`);
  }

  const contentType = response.headers.get("content-type") ?? "";
  const body = await response.text();

  return looksLikeRss(contentType, body)
    ? parseRssDocuments(body, url)
    : [extractHtmlDocument(body, url)];
}

async function createRetrievedItem(input: {
  scoutRunId: string;
  sourceId: string;
  dataOrigin: "REAL" | "DEMO" | "MANUAL" | "EXPERIMENTAL";
  document: ExtractedDocument;
  queryText: string;
  relevanceScore: number;
}): Promise<boolean> {
  const contentHash = createContentHash(input.document.content);
  const deduplicationKey = `${input.sourceId}:${input.document.url}:${contentHash}`;

  try {
    await prisma.retrievedItem.create({
      data: {
        scoutRunId: input.scoutRunId,
        sourceId: input.sourceId,
        dataOrigin: input.dataOrigin,
        url: input.document.url,
        title: input.document.title,
        snippet: buildSnippet(input.document.content, input.queryText),
        content: input.document.content,
        publishedAt: input.document.publishedAt ?? null,
        contentHash,
        relevanceScore: input.relevanceScore,
        deduplicationKey,
        triageStatus: "NEW"
      }
    });

    return true;
  } catch {
    return false;
  }
}

function matchesQuery(document: ExtractedDocument, queryText: string): boolean {
  const haystack = `${document.title} ${document.content}`.toLowerCase();
  const terms = queryText.toLowerCase().split(/\s+/u).filter(Boolean);
  return terms.some((term) => haystack.includes(term));
}

function calculateRelevanceScore(
  document: ExtractedDocument,
  queryText: string
): number {
  const haystack = `${document.title} ${document.content}`.toLowerCase();
  const terms = queryText.toLowerCase().split(/\s+/u).filter(Boolean);
  const matches = terms.filter((term) => haystack.includes(term)).length;
  return Math.min(100, Math.round((matches / Math.max(terms.length, 1)) * 100));
}

function buildSnippet(content: string, queryText: string): string {
  const normalized = content.replace(/\s+/gu, " ").trim();
  const terms = queryText.split(/\s+/u).filter(Boolean);
  const firstHit = terms
    .map((term) => normalized.indexOf(term))
    .filter((index) => index >= 0)
    .sort((a, b) => a - b)[0];
  const start = Math.max((firstHit ?? 0) - 80, 0);

  return normalized.slice(start, start + 240);
}

function formatError(error: unknown): string {
  return error instanceof Error ? error.message : "unknown error";
}
