import { z } from "zod";

import {
  calculateEvidenceStrength,
  calculateSignalPriority
} from "../domain/scoring";

const signalTypeSchema = z.enum([
  "CUSTOMER_WIN",
  "TECH_PROGRESS",
  "CAPACITY_EXPANSION",
  "ORDER_TENDER",
  "PRICE_DEMAND_CHANGE",
  "POLICY_PROJECT",
  "PRODUCTION_RAMP",
  "MANAGEMENT_ORG_CHANGE",
  "OTHER"
]);

const sourceTypeSchema = z.enum([
  "DISCLOSURE",
  "EXCHANGE_QA",
  "GOVERNMENT",
  "PROCUREMENT",
  "PATENT",
  "RECRUITMENT",
  "MEDIA",
  "COMMUNITY",
  "MANUAL",
  "RSS",
  "OTHER"
]);

const evidenceQuoteSchema = z.object({
  quote: z.string().trim().min(4),
  relevanceScore: z.number().int().min(0).max(100).default(75)
});

const extractedEventSchema = z.object({
  title: z.string().trim().min(4).max(160),
  summary: z.string().trim().min(8).max(800),
  signalType: signalTypeSchema,
  sector: z.string().trim().min(1).max(80),
  industrialChainNode: z.string().trim().min(1).max(120),
  relatedCompanies: z.array(z.string().trim().min(1).max(80)).default([]),
  occurredAt: z.string().datetime().optional().nullable(),
  facts: z.array(z.string().trim().min(4).max(500)).min(1),
  unknowns: z.array(z.string().trim().min(4).max(500)).default([]),
  whyItMatters: z.string().trim().max(800).optional(),
  risks: z.string().trim().max(800).optional(),
  evidenceGaps: z.array(z.string().trim().min(4).max(240)).default([]),
  evidenceQuotes: z.array(evidenceQuoteSchema).min(1)
});

export const eventExtractionResponseSchema = z.object({
  events: z.array(extractedEventSchema).default([])
});

export type ExtractedEvent = z.infer<typeof extractedEventSchema>;
export type EventExtractionResponse = z.infer<typeof eventExtractionResponseSchema>;
export type SupportedSourceType = z.infer<typeof sourceTypeSchema>;

export type ExtractionDocumentContext = Readonly<{
  id: string;
  title: string;
  content: string;
  publishedAt: Date | null;
  url?: string | null;
  source?: {
    name: string;
    url: string;
    type: string;
    credibilityScore: number;
  } | null;
}>;

export type SignalEvidenceDraft = Readonly<{
  quote: string;
  sourceUrl: string | null;
  relevanceScore: number;
  sourceCredibility: number;
  evidenceType: "document_quote";
}>;

export type SignalClaimDraft = Readonly<{
  statement: string;
  claimType: "fact";
  confidence: number;
  evidence: SignalEvidenceDraft[];
}>;

export type SignalDraft = Readonly<{
  title: string;
  rawContent: string;
  sourceType: SupportedSourceType;
  sector: string;
  relatedCompanies: string[];
  industrialChainNode: string;
  signalType: ExtractedEvent["signalType"];
  firstSeenAt: Date;
  status: "UNREVIEWED" | "EARLY_SIGNAL" | "NEEDS_CORROBORATION";
  priority: "P1" | "P2" | "P3";
  sourceCredibility: number;
  evidenceStrength: number;
  verificationProgress: number;
  summary: string;
  whyItMatters: string | null;
  risks: string | null;
  unknowns: string | null;
  claims: SignalClaimDraft[];
  evidenceGaps: string[];
}>;

export type SignalExtractionAuditLog = Readonly<{
  entityType: "Signal";
  entityId: string;
  action: "candidate_signal_extracted";
  before: {
    signalId: null;
  };
  after: {
    documentId: string;
    title: string;
    status: SignalDraft["status"];
    priority: SignalDraft["priority"];
    sourceType: SignalDraft["sourceType"];
    sourceCredibility: number;
    evidenceStrength: number;
    claimCount: number;
    evidenceCount: number;
    evidenceGapCount: number;
    evidenceQuotes: string[];
  };
}>;

export function parseEventExtractionResponse(rawContent: string): EventExtractionResponse {
  let parsed: unknown;

  try {
    parsed = JSON.parse(rawContent);
  } catch {
    throw new Error("LLM event extraction response is not valid JSON");
  }

  return eventExtractionResponseSchema.parse(parsed);
}

export function buildSignalDraftsFromExtraction(
  document: ExtractionDocumentContext,
  extraction: EventExtractionResponse
): SignalDraft[] {
  return extraction.events.flatMap((event) => {
    const evidence = selectDocumentBackedEvidence(document, event.evidenceQuotes);

    if (evidence.length === 0) {
      return [];
    }

    const sourceCredibility = clampScore(document.source?.credibilityScore ?? 20);
    const evidenceStrength = calculateEvidenceStrength({
      evidenceCount: evidence.length,
      averageSourceCredibility: sourceCredibility,
      hasOfficialConfirmation: isOfficialSource(document.source?.type),
      contradictionCount: 0,
      unresolvedGapCount: event.evidenceGaps.length,
      continuityScore: 35
    });
    const priority = calculateSignalPriority({
      freshnessScore: calculateFreshnessScore(document.publishedAt),
      watchlistMatched: event.relatedCompanies.length > 0,
      activeThesisLinked: false,
      evidenceGapCount: event.evidenceGaps.length,
      evidenceStrength,
      sourceCredibility,
      duplicate: false
    });

    return [
      {
        title: event.title,
        rawContent: buildRawContent(event),
        sourceType: normalizeSourceType(document.source?.type),
        sector: event.sector,
        relatedCompanies: event.relatedCompanies,
        industrialChainNode: event.industrialChainNode,
        signalType: event.signalType,
        firstSeenAt: parseOccurredAt(event.occurredAt) ?? document.publishedAt ?? new Date(),
        status: chooseInitialStatus(sourceCredibility, evidenceStrength),
        priority,
        sourceCredibility,
        evidenceStrength,
        verificationProgress: evidenceStrength >= 65 ? 45 : 20,
        summary: event.summary,
        whyItMatters: event.whyItMatters ?? null,
        risks: event.risks ?? null,
        unknowns: event.unknowns.length > 0 ? event.unknowns.join("\n") : null,
        claims: event.facts.map((fact) => ({
          statement: fact,
          claimType: "fact",
          confidence: Math.min(sourceCredibility, evidenceStrength),
          evidence
        })),
        evidenceGaps: event.evidenceGaps
      }
    ];
  });
}

export function buildSignalExtractionAuditLog({
  documentId,
  signalId,
  draft
}: Readonly<{
  documentId: string;
  signalId: string;
  draft: SignalDraft;
}>): SignalExtractionAuditLog {
  const evidenceQuotes = uniqueEvidenceQuotes(draft);

  return {
    entityType: "Signal",
    entityId: signalId,
    action: "candidate_signal_extracted",
    before: {
      signalId: null
    },
    after: {
      documentId,
      title: draft.title,
      status: draft.status,
      priority: draft.priority,
      sourceType: draft.sourceType,
      sourceCredibility: draft.sourceCredibility,
      evidenceStrength: draft.evidenceStrength,
      claimCount: draft.claims.length,
      evidenceCount: evidenceQuotes.length,
      evidenceGapCount: draft.evidenceGaps.length,
      evidenceQuotes
    }
  };
}

function uniqueEvidenceQuotes(draft: SignalDraft): string[] {
  const quotes = new Map<string, string>();

  for (const claim of draft.claims) {
    for (const evidence of claim.evidence) {
      const key = normalizeText(evidence.quote);
      if (!quotes.has(key)) {
        quotes.set(key, evidence.quote);
      }
    }
  }

  return Array.from(quotes.values());
}

function selectDocumentBackedEvidence(
  document: ExtractionDocumentContext,
  quotes: ExtractedEvent["evidenceQuotes"]
): SignalEvidenceDraft[] {
  const seenQuotes = new Set<string>();

  return quotes.flatMap((quote) => {
    const normalizedQuote = normalizeText(quote.quote);

    if (seenQuotes.has(normalizedQuote)) {
      return [];
    }

    if (!normalizeText(document.content).includes(normalizedQuote)) {
      return [];
    }

    seenQuotes.add(normalizedQuote);

    return [
      {
        quote: quote.quote,
        sourceUrl: document.url ?? document.source?.url ?? null,
        relevanceScore: quote.relevanceScore,
        sourceCredibility: clampScore(document.source?.credibilityScore ?? 20),
        evidenceType: "document_quote" as const
      }
    ];
  });
}

function normalizeText(value: string): string {
  return value.replace(/\s+/gu, " ").trim();
}

function normalizeSourceType(value: string | undefined): SupportedSourceType {
  const parsed = sourceTypeSchema.safeParse(value);
  return parsed.success ? parsed.data : "OTHER";
}

function isOfficialSource(value: string | undefined): boolean {
  return value === "DISCLOSURE" || value === "GOVERNMENT" || value === "PROCUREMENT";
}

function chooseInitialStatus(
  sourceCredibility: number,
  evidenceStrength: number
): SignalDraft["status"] {
  if (sourceCredibility < 35) return "EARLY_SIGNAL";
  if (evidenceStrength < 55) return "NEEDS_CORROBORATION";
  return "UNREVIEWED";
}

function parseOccurredAt(value: string | null | undefined): Date | null {
  if (!value) return null;

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function calculateFreshnessScore(publishedAt: Date | null): number {
  if (!publishedAt) return 45;

  const ageMs = Date.now() - publishedAt.getTime();
  const ageDays = Math.max(0, ageMs / 86_400_000);

  if (ageDays <= 2) return 100;
  if (ageDays <= 7) return 80;
  if (ageDays <= 30) return 55;
  return 30;
}

function clampScore(score: number): number {
  return Math.max(0, Math.min(100, Math.round(score)));
}

function buildRawContent(event: ExtractedEvent): string {
  return [
    event.summary,
    "",
    "Facts:",
    ...event.facts.map((fact) => `- ${fact}`),
    "",
    "Unknowns:",
    ...(event.unknowns.length > 0
      ? event.unknowns.map((unknown) => `- ${unknown}`)
      : ["- none stated"])
  ].join("\n");
}
