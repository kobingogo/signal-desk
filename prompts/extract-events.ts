import type { ExtractionDocumentContext } from "../src/lib/extraction/event-extraction";

const MAX_DOCUMENT_CHARS = 12_000;

export const EXTRACT_EVENTS_PROMPT_VERSION = "extract-events@2026-05-28";

export const extractEventsSystemPrompt = [
  "You are SignalDesk's evidence-first industry intelligence extraction assistant.",
  "Extract only factual candidate industrial-chain signals that are directly supported by the supplied document.",
  "Do not provide investment advice, stock recommendations, price targets, trading actions, or portfolio opinions.",
  "Do not invent customers, order values, technical progress, dates, companies, or causal conclusions.",
  "Every event must include at least one evidence quote copied exactly from the document text.",
  "If the document has no meaningful event, return {\"events\":[]}.",
  "Return JSON only."
].join("\n");

export function buildExtractEventsUserPrompt(
  document: ExtractionDocumentContext
): string {
  return [
    "Extract candidate A-share industrial-chain signals from this document.",
    "",
    "Allowed signalType values:",
    [
      "CUSTOMER_WIN",
      "TECH_PROGRESS",
      "CAPACITY_EXPANSION",
      "ORDER_TENDER",
      "PRICE_DEMAND_CHANGE",
      "POLICY_PROJECT",
      "PRODUCTION_RAMP",
      "MANAGEMENT_ORG_CHANGE",
      "OTHER"
    ].join(", "),
    "",
    "JSON schema:",
    JSON.stringify({
      events: [
        {
          title: "short factual title",
          summary: "what happened, without unsupported analysis",
          signalType: "TECH_PROGRESS",
          sector: "AI硬件/半导体/机器人/商业航天/其他",
          industrialChainNode: "supply-chain node",
          relatedCompanies: ["company names mentioned in the document"],
          occurredAt: "ISO datetime when directly supported, otherwise omit",
          facts: ["directly supported factual statements"],
          unknowns: ["important uncertainties or missing definitions"],
          whyItMatters: "optional clearly labeled analysis, no investment advice",
          risks: "optional uncertainty or contradiction notes",
          evidenceGaps: ["what needs cross-checking"],
          evidenceQuotes: [
            {
              quote: "exact substring copied from the document",
              relevanceScore: 0
            }
          ]
        }
      ]
    }),
    "",
    "Rules:",
    "- evidenceQuotes.quote must be an exact substring from DOCUMENT_TEXT.",
    "- Put unsupported assumptions in unknowns or omit them.",
    "- Claims about orders, customers, revenue, production capacity, or regulation require explicit source text.",
    "- Hiring, social media heat, or market chatter can only support early market signals.",
    "- Preserve original units and definitions when numbers appear.",
    "- Return {\"events\":[]} if no supported signal exists.",
    "",
    "DOCUMENT_METADATA:",
    JSON.stringify({
      id: document.id,
      title: document.title,
      sourceName: document.source?.name ?? "Unknown source",
      sourceUrl: document.source?.url ?? document.url ?? null,
      sourceType: document.source?.type ?? "OTHER",
      sourceCredibility: document.source?.credibilityScore ?? 0,
      publishedAt: document.publishedAt?.toISOString() ?? null
    }),
    "",
    "DOCUMENT_TEXT:",
    truncateDocument(document.content)
  ].join("\n");
}

function truncateDocument(content: string): string {
  if (content.length <= MAX_DOCUMENT_CHARS) {
    return content;
  }

  return `${content.slice(0, MAX_DOCUMENT_CHARS)}\n[TRUNCATED]`;
}
