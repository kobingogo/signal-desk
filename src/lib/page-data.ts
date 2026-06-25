import { unstable_cache } from "next/cache";

import { prisma } from "./db";
import type { DashboardWorkflowStats } from "./dashboard/metrics";

export const cacheTags = {
  digest: "digest",
  documents: "documents",
  researchCards: "research-cards",
  scout: "scout",
  signals: "signals",
  sources: "sources",
  verification: "verification"
} as const;

export const getDashboardPageData = unstable_cache(
  async (): Promise<DashboardWorkflowStats> => {
    const [
      unreviewedSignals,
      pendingVerificationTasks,
      readyResearchCards,
      reviewFailedCards,
      storedDocuments,
      enabledSources,
      exportedDigests
    ] = await Promise.all([
      prisma.signal.count({
        where: {
          status: "UNREVIEWED"
        }
      }),
      prisma.verificationTask.count({
        where: {
          status: {
            in: ["OPEN", "IN_PROGRESS", "BLOCKED"]
          }
        }
      }),
      prisma.researchCard.count({
        where: {
          status: "READY"
        }
      }),
      prisma.researchCard.count({
        where: {
          status: "REVIEW_FAILED"
        }
      }),
      prisma.document.count(),
      prisma.source.count({
        where: {
          enabled: true
        }
      }),
      prisma.digestExport.count()
    ]);

    return {
      unreviewedSignals,
      pendingVerificationTasks,
      readyResearchCards,
      reviewFailedCards,
      storedDocuments,
      enabledSources,
      exportedDigests
    };
  },
  ["dashboard-page-data"],
  {
    revalidate: 30,
    tags: [
      cacheTags.digest,
      cacheTags.documents,
      cacheTags.researchCards,
      cacheTags.scout,
      cacheTags.signals,
      cacheTags.sources,
      cacheTags.verification
    ]
  }
);

export const getScoutPageData = unstable_cache(
  async () => {
    return Promise.all([
      prisma.scoutProfile.findMany({
        include: {
          queries: {
            orderBy: [{ createdAt: "asc" }]
          },
          runs: {
            orderBy: [{ startedAt: "desc" }],
            take: 3
          }
        },
        orderBy: [{ createdAt: "desc" }]
      }),
      prisma.retrievedItem.findMany({
        include: {
          source: true,
          scoutRun: {
            include: {
              scoutProfile: true
            }
          }
        },
        orderBy: [{ retrievedAt: "desc" }],
        take: 50
      })
    ]);
  },
  ["scout-page-data"],
  {
    revalidate: 30,
    tags: [cacheTags.scout, cacheTags.sources, cacheTags.documents]
  }
);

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
        },
        researchCards: {
          select: {
            id: true,
            title: true,
            status: true,
            createdAt: true
          },
          orderBy: [{ createdAt: "desc" }],
          take: 3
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

export const getResearchCardsPageData = unstable_cache(
  async () => {
    return prisma.researchCard.findMany({
      include: {
        signal: true
      },
      orderBy: [{ createdAt: "desc" }],
      take: 100
    });
  },
  ["research-cards-page-data"],
  {
    revalidate: 60,
    tags: [cacheTags.researchCards, cacheTags.signals]
  }
);

export const getResearchCardPageData = unstable_cache(
  async (cardId: string) => {
    return prisma.researchCard.findUnique({
      where: {
        id: cardId
      },
      include: {
        signal: {
          include: {
            claims: {
              include: {
                evidence: {
                  include: {
                    document: {
                      include: {
                        source: true
                      }
                    }
                  }
                }
              }
            }
          }
        },
        decisionNotes: {
          orderBy: [{ createdAt: "desc" }]
        }
      }
    });
  },
  ["research-card-page-data"],
  {
    revalidate: 60,
    tags: [cacheTags.researchCards, cacheTags.signals]
  }
);

export const getDigestPageData = unstable_cache(
  async () => {
    return Promise.all([
      prisma.researchCard.findMany({
        where: {
          status: "READY"
        },
        orderBy: [{ createdAt: "desc" }],
        take: 100
      }),
      prisma.digestExport.findMany({
        orderBy: [{ createdAt: "desc" }],
        take: 10
      })
    ]);
  },
  ["digest-page-data"],
  {
    revalidate: 60,
    tags: [cacheTags.digest, cacheTags.researchCards]
  }
);

export const getDigestExportPageData = unstable_cache(
  async (digestId: string) => {
    return prisma.digestExport.findUnique({
      where: {
        id: digestId
      }
    });
  },
  ["digest-export-page-data"],
  {
    revalidate: 60,
    tags: [cacheTags.digest]
  }
);
