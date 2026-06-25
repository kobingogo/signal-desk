export type ResearchCardEvidenceTraceInput = Readonly<{
  signal: {
    title: string;
    status: string;
    sourceType: string;
    claims: ReadonlyArray<{
      statement: string;
      evidence: ReadonlyArray<{
        quote: string;
        sourceUrl: string | null;
        sourceCredibility: number;
        evidenceType: string;
        document: {
          id: string;
          title: string;
          url: string | null;
          source: {
            name: string;
            url: string;
            credibilityScore: number;
          } | null;
        };
      }>;
    }>;
  };
}>;

export type ResearchCardEvidenceTraceItem = Readonly<{
  claim: string;
  quote: string;
  evidenceType: string;
  sourceType: string;
  sourceName: string;
  sourceUrl: string | null;
  sourceCredibility: number;
  sourceDefaultCredibility: number | null;
  documentId: string;
  documentTitle: string;
  documentUrl: string | null;
  editorStatus: string;
}>;

export function buildResearchCardEvidenceTrace(
  input: ResearchCardEvidenceTraceInput
): ResearchCardEvidenceTraceItem[] {
  return input.signal.claims.flatMap((claim) =>
    claim.evidence.map((evidence) => {
      const sourceUrl = evidence.document.source?.url ?? evidence.sourceUrl;
      const documentUrl = evidence.document.url ?? evidence.sourceUrl;

      return {
        claim: claim.statement,
        quote: evidence.quote,
        evidenceType: evidence.evidenceType,
        sourceType: input.signal.sourceType,
        sourceName: evidence.document.source?.name ?? "未关联 Source",
        sourceUrl,
        sourceCredibility: evidence.sourceCredibility,
        sourceDefaultCredibility: evidence.document.source?.credibilityScore ?? null,
        documentId: evidence.document.id,
        documentTitle: evidence.document.title,
        documentUrl,
        editorStatus: input.signal.status
      };
    })
  );
}
