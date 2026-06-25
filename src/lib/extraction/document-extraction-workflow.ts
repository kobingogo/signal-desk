import type { Document, PrismaClient, Source } from "@prisma/client";

import {
  EXTRACT_EVENTS_PROMPT_VERSION,
  buildExtractEventsUserPrompt,
  extractEventsSystemPrompt
} from "../../../prompts/extract-events";
import { parseServerEnv, type ServerEnv } from "../env";
import {
  buildSignalExtractionAuditLog,
  buildSignalDraftsFromExtraction,
  parseEventExtractionResponse,
  type ExtractionDocumentContext,
  type SignalDraft
} from "./event-extraction";
import { createChatCompletion } from "../llm/client";

export type DocumentExtractionReadinessInput = Readonly<{
  claimCount: number;
  contentLength: number;
  ingestionStatus: string;
  hasLlmApiKey: boolean;
}>;

export type DocumentExtractionReadinessReason =
  | "ready"
  | "already_extracted"
  | "missing_llm_api_key"
  | "content_too_short"
  | "terminal_status";

export type DocumentExtractionReadiness = Readonly<{
  canExtract: boolean;
  reason: DocumentExtractionReadinessReason;
}>;

export type DocumentExtractionResult = Readonly<{
  documentId: string;
  createdSignalIds: string[];
  noEvent: boolean;
  failed: boolean;
  skipped: boolean;
  warnings: string[];
}>;

type DocumentWithSource = Document & {
  source: Source | null;
  _count?: {
    claims: number;
  };
};

type ExtractionPrismaClient = Pick<
  PrismaClient,
  "auditLog" | "document" | "signal" | "runCard"
>;

const terminalStatuses = new Set(["extracted", "no_event", "extraction_failed"]);

export function getDocumentExtractionReadiness(
  input: DocumentExtractionReadinessInput
): DocumentExtractionReadiness {
  if (!input.hasLlmApiKey) {
    return {
      canExtract: false,
      reason: "missing_llm_api_key"
    };
  }

  if (input.claimCount > 0) {
    return {
      canExtract: false,
      reason: "already_extracted"
    };
  }

  if (input.contentLength < 80) {
    return {
      canExtract: false,
      reason: "content_too_short"
    };
  }

  if (terminalStatuses.has(input.ingestionStatus)) {
    return {
      canExtract: false,
      reason: "terminal_status"
    };
  }

  return {
    canExtract: true,
    reason: "ready"
  };
}

export function getReadinessMessage(
  reason: DocumentExtractionReadinessReason
): string {
  const messages: Record<DocumentExtractionReadinessReason, string> = {
    ready: "可以抽取候选信号。",
    already_extracted: "该文档已经有关联 claims，无需重复抽取。",
    missing_llm_api_key: "缺少 LLM_API_KEY，无法调用模型抽取。",
    content_too_short: "正文过短，无法作为可靠证据材料抽取。",
    terminal_status: "该文档已处于抽取终态，如需重跑请先重置状态。"
  };

  return messages[reason];
}

export async function extractPendingDocuments(
  prisma: ExtractionPrismaClient,
  env: ServerEnv,
  limit: number
): Promise<{
  documents: number;
  createdSignals: number;
  noEvent: number;
  failed: number;
  skipped: number;
  warnings: string[];
  createdSignalIds: string[];
}> {
  const documents = await prisma.document.findMany({
    where: {
      claims: {
        none: {}
      },
      ingestionStatus: {
        notIn: Array.from(terminalStatuses)
      }
    },
    include: {
      source: true,
      _count: {
        select: {
          claims: true
        }
      }
    },
    orderBy: [{ publishedAt: "desc" }, { fetchedAt: "desc" }],
    take: limit
  });

  const results = [];

  for (const document of documents) {
    results.push(await extractDocumentByRecord(prisma, env, document));
  }

  await createExtractionRunCard(
    prisma,
    env,
    documents.map((document) => document.id),
    results.flatMap((result) => result.createdSignalIds),
    results.flatMap((result) => result.warnings),
    results.some((result) => result.failed)
  );

  return summarizeResults(documents.length, results);
}

export async function extractDocumentById(
  prisma: ExtractionPrismaClient,
  env: ServerEnv,
  documentId: string
): Promise<DocumentExtractionResult> {
  const document = await prisma.document.findUnique({
    where: {
      id: documentId
    },
    include: {
      source: true,
      _count: {
        select: {
          claims: true
        }
      }
    }
  });

  if (!document) {
    return {
      documentId,
      createdSignalIds: [],
      noEvent: false,
      failed: true,
      skipped: false,
      warnings: [`document=${documentId} not found`]
    };
  }

  const result = await extractDocumentByRecord(prisma, env, document);

  await createExtractionRunCard(
    prisma,
    env,
    [document.id],
    result.createdSignalIds,
    result.warnings,
    result.failed
  );

  return result;
}

export function parseExtractionLimit(argv: string[]): number {
  const limitArg = argv.find((arg) => arg.startsWith("--limit="));

  if (!limitArg) {
    return 10;
  }

  const value = Number.parseInt(limitArg.replace("--limit=", ""), 10);
  return Number.isFinite(value) && value > 0 ? Math.min(value, 50) : 10;
}

export function parseExtractionEnv(input: NodeJS.ProcessEnv): ServerEnv {
  const env = parseServerEnv(input);

  if (!env.LLM_API_KEY) {
    throw new Error("LLM_API_KEY is required to run event extraction");
  }

  return env;
}

async function extractDocumentByRecord(
  prisma: ExtractionPrismaClient,
  env: ServerEnv,
  document: DocumentWithSource
): Promise<DocumentExtractionResult> {
  const readiness = getDocumentExtractionReadiness({
    claimCount: document._count?.claims ?? 0,
    contentLength: document.content.trim().length,
    ingestionStatus: document.ingestionStatus,
    hasLlmApiKey: Boolean(env.LLM_API_KEY)
  });

  if (!readiness.canExtract) {
    if (readiness.reason === "content_too_short") {
      await markDocument(
        prisma,
        document.id,
        "no_event",
        getReadinessMessage(readiness.reason)
      );
    }

    return {
      documentId: document.id,
      createdSignalIds: [],
      noEvent: readiness.reason === "content_too_short",
      failed: false,
      skipped: readiness.reason !== "content_too_short",
      warnings: [`document=${document.id} skipped: ${readiness.reason}`]
    };
  }

  const context = toExtractionDocumentContext(document);

  try {
    const rawResponse = await createChatCompletion(
      {
        apiKey: env.LLM_API_KEY ?? "",
        baseUrl: env.LLM_BASE_URL,
        model: env.LLM_MODEL,
        provider: env.LLM_PROVIDER
      },
      {
        messages: [
          {
            role: "system",
            content: extractEventsSystemPrompt
          },
          {
            role: "user",
            content: buildExtractEventsUserPrompt(context)
          }
        ],
        temperature: 0,
        responseFormat: "json_object"
      }
    );

    const extraction = parseEventExtractionResponse(rawResponse);
    const drafts = buildSignalDraftsFromExtraction(context, extraction);

    if (drafts.length === 0) {
      await markDocument(prisma, document.id, "no_event", null);
      return {
        documentId: document.id,
        createdSignalIds: [],
        noEvent: true,
        failed: false,
        skipped: false,
        warnings: []
      };
    }

    const createdSignalIds = [];

    for (const draft of drafts) {
      const created = await createSignalFromDraft(
        prisma,
        document.id,
        document.dataOrigin,
        draft
      );
      createdSignalIds.push(created.id);
    }

    await markDocument(prisma, document.id, "extracted", null);

    return {
      documentId: document.id,
      createdSignalIds,
      noEvent: false,
      failed: false,
      skipped: false,
      warnings: []
    };
  } catch (error) {
    const message = formatError(error);
    await markDocument(prisma, document.id, "extraction_failed", message);

    return {
      documentId: document.id,
      createdSignalIds: [],
      noEvent: false,
      failed: true,
      skipped: false,
      warnings: [`document=${document.id} failed: ${message}`]
    };
  }
}

async function createSignalFromDraft(
  prisma: ExtractionPrismaClient,
  documentId: string,
  dataOrigin: DocumentWithSource["dataOrigin"],
  draft: SignalDraft
): Promise<{ id: string }> {
  const createdSignal = await prisma.signal.create({
    select: {
      id: true
    },
    data: {
      dataOrigin,
      title: draft.title,
      rawContent: draft.rawContent,
      sourceType: draft.sourceType,
      sector: draft.sector,
      relatedCompanies: draft.relatedCompanies,
      industrialChainNode: draft.industrialChainNode,
      signalType: draft.signalType,
      firstSeenAt: draft.firstSeenAt,
      status: draft.status,
      priority: draft.priority,
      sourceCredibility: draft.sourceCredibility,
      evidenceStrength: draft.evidenceStrength,
      verificationProgress: draft.verificationProgress,
      summary: draft.summary,
      whyItMatters: draft.whyItMatters,
      risks: draft.risks,
      unknowns: draft.unknowns,
      claims: {
        create: draft.claims.map((claim) => ({
          documentId,
          statement: claim.statement,
          claimType: claim.claimType,
          confidence: claim.confidence,
          status: "draft",
          evidence: {
            create: claim.evidence.map((evidence) => ({
              documentId,
              quote: evidence.quote,
              sourceUrl: evidence.sourceUrl,
              relevanceScore: evidence.relevanceScore,
              sourceCredibility: evidence.sourceCredibility,
              evidenceType: evidence.evidenceType
            }))
          }
        }))
      },
      evidenceGaps: {
        create: draft.evidenceGaps.map((gap) => ({
          label: gap,
          description: "LLM extraction marked this as requiring editor verification.",
          severity: "medium"
        }))
      }
    }
  });

  await prisma.auditLog.create({
    data: buildSignalExtractionAuditLog({
      documentId,
      signalId: createdSignal.id,
      draft
    })
  });

  return createdSignal;
}

async function markDocument(
  prisma: ExtractionPrismaClient,
  documentId: string,
  ingestionStatus: string,
  ingestionError: string | null
): Promise<void> {
  await prisma.document.update({
    where: {
      id: documentId
    },
    data: {
      ingestionStatus,
      ingestionError
    }
  });
}

async function createExtractionRunCard(
  prisma: ExtractionPrismaClient,
  env: ServerEnv,
  inputIds: string[],
  createdArtifacts: string[],
  warnings: string[],
  hasFailure: boolean
): Promise<void> {
  await prisma.runCard.create({
    data: {
      runType: "event_extraction",
      promptId: "extract-events",
      promptVersion: EXTRACT_EVENTS_PROMPT_VERSION,
      modelProvider: env.LLM_PROVIDER,
      modelName: env.LLM_MODEL,
      inputIds,
      outputSchemaVersion: "event-extraction-response@1",
      validationResult: hasFailure ? "completed_with_errors" : "passed",
      warnings,
      createdArtifacts
    }
  });
}

function summarizeResults(
  documentCount: number,
  results: DocumentExtractionResult[]
): {
  documents: number;
  createdSignals: number;
  noEvent: number;
  failed: number;
  skipped: number;
  warnings: string[];
  createdSignalIds: string[];
} {
  return {
    documents: documentCount,
    createdSignals: results.reduce(
      (sum, result) => sum + result.createdSignalIds.length,
      0
    ),
    noEvent: results.filter((result) => result.noEvent).length,
    failed: results.filter((result) => result.failed).length,
    skipped: results.filter((result) => result.skipped).length,
    warnings: results.flatMap((result) => result.warnings),
    createdSignalIds: results.flatMap((result) => result.createdSignalIds)
  };
}

function toExtractionDocumentContext(
  document: DocumentWithSource
): ExtractionDocumentContext {
  return {
    id: document.id,
    title: document.title,
    content: document.content,
    publishedAt: document.publishedAt,
    url: document.url,
    source: document.source
      ? {
          name: document.source.name,
          url: document.source.url,
          type: document.source.type,
          credibilityScore: document.source.credibilityScore
        }
      : null
  };
}

function formatError(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  return "unknown error";
}
