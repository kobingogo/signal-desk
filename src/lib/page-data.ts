import { unstable_cache } from "next/cache";

import { prisma } from "./db";

export const cacheTags = {
  documents: "documents",
  signals: "signals",
  sources: "sources",
  verification: "verification"
} as const;

export const getDocumentsPageData = unstable_cache(
  async (selectedSourceId: string) => {
    return Promise.all([
      prisma.source.findMany({
        orderBy: [{ credibilityScore: "desc" }]
      }),
      prisma.document.findMany({
        where: selectedSourceId ? { sourceId: selectedSourceId } : undefined,
        include: {
          source: true
        },
        orderBy: [{ fetchedAt: "desc" }],
        take: 100
      })
    ]);
  },
  ["documents-page-data"],
  {
    revalidate: 60,
    tags: [cacheTags.documents, cacheTags.sources]
  }
);

export const getSourcesPageData = unstable_cache(
  async () => {
    return prisma.source.findMany({
      orderBy: [{ credibilityScore: "desc" }]
    });
  },
  ["sources-page-data"],
  {
    revalidate: 60,
    tags: [cacheTags.sources]
  }
);

export const getSignalsPageData = unstable_cache(
  async () => {
    const signals = await prisma.signal.findMany({
      include: {
        claims: {
          include: {
            evidence: true
          }
        },
        evidenceGaps: true,
        verificationTasks: true,
        thesisImpacts: {
          include: {
            thesis: true
          }
        }
      },
      orderBy: [{ firstSeenAt: "desc" }]
    });

    const auditLogs = await prisma.auditLog.findMany({
      where: {
        entityType: "Signal",
        entityId: {
          in: signals.map((signal) => signal.id)
        }
      },
      orderBy: [{ createdAt: "desc" }],
      take: 120
    });

    const auditLogsBySignalId = new Map<string, typeof auditLogs>();
    for (const auditLog of auditLogs) {
      const existing = auditLogsBySignalId.get(auditLog.entityId) ?? [];
      if (existing.length < 6) {
        existing.push(auditLog);
        auditLogsBySignalId.set(auditLog.entityId, existing);
      }
    }

    return signals.map((signal) => ({
      ...signal,
      auditLogs: auditLogsBySignalId.get(signal.id) ?? []
    }));
  },
  ["signals-page-data"],
  {
    revalidate: 30,
    tags: [cacheTags.signals, cacheTags.verification]
  }
);

export const getVerificationPageData = unstable_cache(
  async () => {
    return prisma.verificationTask.findMany({
      include: {
        signal: true
      },
      orderBy: [{ dueAt: "asc" }]
    });
  },
  ["verification-page-data"],
  {
    revalidate: 60,
    tags: [cacheTags.verification, cacheTags.signals]
  }
);
