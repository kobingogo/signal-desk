import { z } from "zod";

export type DigestCredibilityGroup =
  | "confirmed"
  | "high_confidence"
  | "early_signal"
  | "rumor_or_downgraded";

export type DigestCardInput = Readonly<{
  id: string;
  title: string;
  whatChanged: string;
  facts: string;
  evidence: string;
  sourceCredibility: number;
  evidenceStrength: number;
  analysis: string;
  unknowns: string;
  nextSignals: string;
  createdAt: Date;
}>;

export type DigestExportInput = Readonly<{
  title: string;
  dateFrom: Date;
  dateTo: Date;
  cards: DigestCardInput[];
}>;

export type DigestExportFormInput = Readonly<{
  title: string;
  dateFrom: Date;
  dateTo: Date;
  cardIds: string[];
}>;

export type SavedDigestExportInput = Readonly<{
  id: string;
  title: string;
  body: string;
  dateFrom: Date;
  dateTo: Date;
  createdAt: Date;
}>;

export type SavedDigestExportSummary = Readonly<{
  id: string;
  title: string;
  dateRangeLabel: string;
  createdAtIso: string;
  characterCount: number;
  lineCount: number;
  body: string;
}>;

export type DigestExportedCardAuditInput = Readonly<{
  digestId: string;
  digestTitle: string;
  cards: ReadonlyArray<{
    id: string;
    title: string;
    status: string;
  }>;
}>;

export type DigestExportedCardAuditEntry = Readonly<{
  entityType: "ResearchCard";
  entityId: string;
  action: "research_card_exported";
  before: {
    status: string;
  };
  after: {
    status: "EXPORTED";
    digestId: string;
    digestTitle: string;
    cardTitle: string;
  };
}>;

export const digestGroupLabels: Record<DigestCredibilityGroup, string> = {
  confirmed: "Confirmed events",
  high_confidence: "High-confidence changes",
  early_signal: "Early signals",
  rumor_or_downgraded: "Rumors or downgraded information"
};

const digestGroupOrder: DigestCredibilityGroup[] = [
  "confirmed",
  "high_confidence",
  "early_signal",
  "rumor_or_downgraded"
];

const digestExportFormSchema = z
  .object({
    title: z.string().trim().min(2, "标题至少需要 2 个字符。").max(120),
    dateFrom: z.coerce.date(),
    dateTo: z.coerce.date(),
    cardIds: z.array(z.string().trim().min(1)).min(1, "至少选择一张 READY 研究卡。")
  })
  .refine((value) => value.dateFrom <= value.dateTo, {
    message: "开始日期不能晚于结束日期。",
    path: ["dateTo"]
  });

export function getDigestCredibilityGroup(
  card: Pick<DigestCardInput, "sourceCredibility" | "evidenceStrength">
): DigestCredibilityGroup {
  if (card.sourceCredibility >= 80 && card.evidenceStrength >= 80) {
    return "confirmed";
  }

  if (card.sourceCredibility >= 60 && card.evidenceStrength >= 65) {
    return "high_confidence";
  }

  if (card.sourceCredibility >= 40 || card.evidenceStrength >= 40) {
    return "early_signal";
  }

  return "rumor_or_downgraded";
}

export function buildMarkdownDigest(input: DigestExportInput): string {
  const cardsByGroup = new Map<DigestCredibilityGroup, DigestCardInput[]>();
  for (const card of input.cards) {
    const group = getDigestCredibilityGroup(card);
    cardsByGroup.set(group, [...(cardsByGroup.get(group) ?? []), card]);
  }

  const sections = digestGroupOrder.map((group) =>
    buildDigestGroupSection(group, cardsByGroup.get(group) ?? [])
  );

  return [
    `# ${input.title}`,
    "",
    `Date range: ${formatDate(input.dateFrom)} - ${formatDate(input.dateTo)}`,
    "",
    "No automatic publishing. Copy manually only after editorial review.",
    "",
    ...sections,
    "",
    "## Editorial notes",
    "- This digest only includes READY research cards.",
    "- Facts, analysis, unknowns and next signals are separated to preserve auditability."
  ].join("\n");
}

export function parseDigestExportFormData(formData: FormData): DigestExportFormInput {
  const parsed = digestExportFormSchema.parse({
    title: formData.get("title"),
    dateFrom: formData.get("dateFrom"),
    dateTo: normalizeDateToEndOfDay(formData.get("dateTo")),
    cardIds: formData.getAll("cardIds")
  });

  return {
    title: parsed.title,
    dateFrom: startOfDay(parsed.dateFrom),
    dateTo: endOfDay(parsed.dateTo),
    cardIds: Array.from(new Set(parsed.cardIds))
  };
}

export function buildDigestExportedCardAuditEntries(
  input: DigestExportedCardAuditInput
): DigestExportedCardAuditEntry[] {
  return input.cards.map((card) => ({
    entityType: "ResearchCard",
    entityId: card.id,
    action: "research_card_exported",
    before: {
      status: card.status
    },
    after: {
      status: "EXPORTED",
      digestId: input.digestId,
      digestTitle: input.digestTitle,
      cardTitle: card.title
    }
  }));
}

export function buildDigestExportSummary(
  input: SavedDigestExportInput
): SavedDigestExportSummary {
  return {
    id: input.id,
    title: input.title,
    dateRangeLabel: `${formatDate(input.dateFrom)} - ${formatDate(input.dateTo)}`,
    createdAtIso: input.createdAt.toISOString(),
    characterCount: input.body.length,
    lineCount: input.body.split("\n").length,
    body: input.body
  };
}

function buildDigestGroupSection(
  group: DigestCredibilityGroup,
  cards: DigestCardInput[]
): string {
  const cardBlocks =
    cards.length > 0
      ? cards.map((card) => buildDigestCardBlock(card)).join("\n\n")
      : "- No selected cards in this group.";

  return [`## ${digestGroupLabels[group]}`, "", cardBlocks].join("\n");
}

function buildDigestCardBlock(card: DigestCardInput): string {
  return [
    `### ${card.title}`,
    "",
    `- What changed: ${card.whatChanged}`,
    `- Source credibility: ${card.sourceCredibility}`,
    `- Evidence strength: ${card.evidenceStrength}`,
    "",
    "Facts:",
    card.facts,
    "",
    "Evidence:",
    card.evidence,
    "",
    "Analysis:",
    card.analysis,
    "",
    "Unknowns:",
    card.unknowns,
    "",
    "Next signals:",
    card.nextSignals
  ].join("\n");
}

function formatDate(value: Date): string {
  return value.toISOString().slice(0, 10);
}

function startOfDay(value: Date): Date {
  const date = new Date(value);
  date.setUTCHours(0, 0, 0, 0);
  return date;
}

function endOfDay(value: Date): Date {
  const date = new Date(value);
  date.setUTCHours(23, 59, 59, 999);
  return date;
}

function normalizeDateToEndOfDay(value: FormDataEntryValue | null): FormDataEntryValue | null {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/u.test(value)) {
    return value;
  }

  return `${value}T23:59:59.999Z`;
}
