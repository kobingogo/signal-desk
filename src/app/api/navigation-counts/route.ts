import { NextResponse } from "next/server";

import { prisma } from "@/lib/db";
import type { NavigationCounts } from "@/lib/navigation";

export const dynamic = "force-dynamic";

export async function GET(): Promise<NextResponse<NavigationCounts>> {
  const [
    unreviewedSignalCount,
    openRetrievedItemCount,
    activeSignalCount,
    documentCount,
    pendingVerificationCount,
    activeResearchCardCount,
    readyResearchCardCount,
    sourceCount
  ] = await Promise.all([
    prisma.signal.count({
      where: {
        status: "UNREVIEWED"
      }
    }),
    prisma.retrievedItem.count({
      where: {
        triageStatus: "NEW"
      }
    }),
    prisma.signal.count({
      where: {
        status: {
          not: "ARCHIVED"
        }
      }
    }),
    prisma.document.count(),
    prisma.verificationTask.count({
      where: {
        status: {
          in: ["OPEN", "IN_PROGRESS", "BLOCKED"]
        }
      }
    }),
    prisma.researchCard.count({
      where: {
        status: {
          in: ["DRAFT", "REVIEW_FAILED", "READY"]
        }
      }
    }),
    prisma.researchCard.count({
      where: {
        status: "READY"
      }
    }),
    prisma.source.count()
  ]);

  return NextResponse.json({
    dashboard:
      unreviewedSignalCount + pendingVerificationCount + activeResearchCardCount,
    scout: openRetrievedItemCount,
    signals: activeSignalCount,
    documents: documentCount,
    verification: pendingVerificationCount,
    researchCards: activeResearchCardCount,
    digest: readyResearchCardCount,
    sources: sourceCount
  });
}
