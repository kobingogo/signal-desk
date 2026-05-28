-- CreateEnum
CREATE TYPE "SourceType" AS ENUM ('DISCLOSURE', 'EXCHANGE_QA', 'GOVERNMENT', 'PROCUREMENT', 'PATENT', 'RECRUITMENT', 'MEDIA', 'COMMUNITY', 'MANUAL', 'RSS', 'OTHER');

-- CreateEnum
CREATE TYPE "SourceSyncStatus" AS ENUM ('ACTIVE', 'SYNCING', 'DELAYED', 'FAILED', 'DISABLED');

-- CreateEnum
CREATE TYPE "WatchlistItemType" AS ENUM ('COMPANY', 'SECTOR', 'INDUSTRIAL_CHAIN_NODE', 'THEME', 'POLICY_TOPIC');

-- CreateEnum
CREATE TYPE "SignalType" AS ENUM ('CUSTOMER_WIN', 'TECH_PROGRESS', 'CAPACITY_EXPANSION', 'ORDER_TENDER', 'PRICE_DEMAND_CHANGE', 'POLICY_PROJECT', 'PRODUCTION_RAMP', 'MANAGEMENT_ORG_CHANGE', 'OTHER');

-- CreateEnum
CREATE TYPE "SignalStatus" AS ENUM ('UNREVIEWED', 'EARLY_SIGNAL', 'NEEDS_CORROBORATION', 'PARTIALLY_CORROBORATED', 'OFFICIAL_RESPONSE_FOUND', 'FORMALLY_CONFIRMED', 'WEAKENED', 'DISPROVEN', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "SignalPriority" AS ENUM ('P1', 'P2', 'P3');

-- CreateEnum
CREATE TYPE "VerificationTaskStatus" AS ENUM ('OPEN', 'IN_PROGRESS', 'COMPLETED', 'BLOCKED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "VerificationResult" AS ENUM ('REINFORCES', 'WEAKENS', 'DISPROVES', 'REMAINS_UNKNOWN');

-- CreateEnum
CREATE TYPE "ThesisStatus" AS ENUM ('EXPLORING', 'ACTIVE', 'UNDER_REVIEW', 'WEAKENED', 'STRENGTHENED', 'INVALIDATED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "ThesisImpactType" AS ENUM ('SUPPORTS', 'WEAKENS', 'MIXED', 'UNRELATED', 'NEEDS_MORE_EVIDENCE');

-- CreateEnum
CREATE TYPE "ResearchCardStatus" AS ENUM ('DRAFT', 'REVIEW_FAILED', 'READY', 'EXPORTED', 'ARCHIVED');

-- CreateTable
CREATE TABLE "Source" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "type" "SourceType" NOT NULL,
    "credibilityScore" INTEGER NOT NULL,
    "syncStatus" "SourceSyncStatus" NOT NULL DEFAULT 'ACTIVE',
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "coverageSectors" TEXT[],
    "coverageTags" TEXT[],
    "primaryUse" TEXT,
    "lastSyncedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Source_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Document" (
    "id" TEXT NOT NULL,
    "sourceId" TEXT,
    "url" TEXT,
    "title" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "contentHash" TEXT NOT NULL,
    "publishedAt" TIMESTAMP(3),
    "fetchedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ingestionStatus" TEXT NOT NULL DEFAULT 'stored',
    "ingestionError" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Document_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WatchlistItem" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" "WatchlistItemType" NOT NULL,
    "ticker" TEXT,
    "description" TEXT,
    "status" TEXT NOT NULL DEFAULT 'active',
    "userRationale" TEXT,
    "sectorTags" TEXT[],
    "industrialChainRole" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WatchlistItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Thesis" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "statement" TEXT NOT NULL,
    "status" "ThesisStatus" NOT NULL DEFAULT 'ACTIVE',
    "confidenceLabel" TEXT,
    "invalidationConditions" TEXT,
    "reviewCadence" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Thesis_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ThesisWatchlistItem" (
    "thesisId" TEXT NOT NULL,
    "watchlistItemId" TEXT NOT NULL,

    CONSTRAINT "ThesisWatchlistItem_pkey" PRIMARY KEY ("thesisId","watchlistItemId")
);

-- CreateTable
CREATE TABLE "ScoutProfile" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "sectors" TEXT[],
    "industrialChainNodes" TEXT[],
    "sourceTypeFilters" "SourceType"[],
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "scanCadence" TEXT NOT NULL,
    "lastRunAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ScoutProfile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ScoutQuery" (
    "id" TEXT NOT NULL,
    "scoutProfileId" TEXT NOT NULL,
    "queryText" TEXT NOT NULL,
    "sourceType" "SourceType" NOT NULL,
    "target" TEXT,
    "signalType" "SignalType",
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ScoutQuery_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ScoutRun" (
    "id" TEXT NOT NULL,
    "scoutProfileId" TEXT NOT NULL,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "finishedAt" TIMESTAMP(3),
    "status" TEXT NOT NULL DEFAULT 'running',
    "queryCount" INTEGER NOT NULL DEFAULT 0,
    "retrievedItemCount" INTEGER NOT NULL DEFAULT 0,
    "candidateSignalCount" INTEGER NOT NULL DEFAULT 0,
    "errorSummary" TEXT,

    CONSTRAINT "ScoutRun_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RetrievedItem" (
    "id" TEXT NOT NULL,
    "scoutRunId" TEXT,
    "sourceId" TEXT,
    "url" TEXT,
    "title" TEXT NOT NULL,
    "snippet" TEXT,
    "publishedAt" TIMESTAMP(3),
    "retrievedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "contentHash" TEXT NOT NULL,
    "relevanceScore" INTEGER NOT NULL DEFAULT 0,
    "deduplicationKey" TEXT NOT NULL,

    CONSTRAINT "RetrievedItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Signal" (
    "id" TEXT NOT NULL,
    "retrievedItemId" TEXT,
    "title" TEXT NOT NULL,
    "rawContent" TEXT NOT NULL,
    "sourceType" "SourceType" NOT NULL,
    "sector" TEXT NOT NULL,
    "relatedCompanies" TEXT[],
    "industrialChainNode" TEXT NOT NULL,
    "signalType" "SignalType" NOT NULL,
    "firstSeenAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "status" "SignalStatus" NOT NULL DEFAULT 'UNREVIEWED',
    "priority" "SignalPriority" NOT NULL DEFAULT 'P3',
    "sourceCredibility" INTEGER NOT NULL DEFAULT 0,
    "evidenceStrength" INTEGER NOT NULL DEFAULT 0,
    "verificationProgress" INTEGER NOT NULL DEFAULT 0,
    "summary" TEXT,
    "whyItMatters" TEXT,
    "risks" TEXT,
    "unknowns" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Signal_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Claim" (
    "id" TEXT NOT NULL,
    "signalId" TEXT NOT NULL,
    "documentId" TEXT,
    "statement" TEXT NOT NULL,
    "claimType" TEXT NOT NULL,
    "confidence" INTEGER NOT NULL DEFAULT 0,
    "status" TEXT NOT NULL DEFAULT 'draft',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Claim_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Evidence" (
    "id" TEXT NOT NULL,
    "claimId" TEXT NOT NULL,
    "documentId" TEXT NOT NULL,
    "quote" TEXT NOT NULL,
    "sourceUrl" TEXT,
    "relevanceScore" INTEGER NOT NULL DEFAULT 0,
    "sourceCredibility" INTEGER NOT NULL DEFAULT 0,
    "evidenceType" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Evidence_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EvidenceGap" (
    "id" TEXT NOT NULL,
    "signalId" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "description" TEXT,
    "severity" TEXT NOT NULL DEFAULT 'medium',
    "resolved" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EvidenceGap_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VerificationTask" (
    "id" TEXT NOT NULL,
    "signalId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "gapType" TEXT NOT NULL,
    "suggestedSources" TEXT[],
    "owner" TEXT,
    "dueAt" TIMESTAMP(3),
    "status" "VerificationTaskStatus" NOT NULL DEFAULT 'OPEN',
    "result" "VerificationResult",
    "resultSummary" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VerificationTask_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ThesisImpact" (
    "id" TEXT NOT NULL,
    "thesisId" TEXT NOT NULL,
    "signalId" TEXT,
    "claimId" TEXT,
    "impactType" "ThesisImpactType" NOT NULL,
    "explanation" TEXT NOT NULL,
    "evidenceCoverage" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ThesisImpact_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ResearchCard" (
    "id" TEXT NOT NULL,
    "signalId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "status" "ResearchCardStatus" NOT NULL DEFAULT 'DRAFT',
    "whatChanged" TEXT NOT NULL,
    "facts" TEXT NOT NULL,
    "evidence" TEXT NOT NULL,
    "sourceCredibility" INTEGER NOT NULL,
    "evidenceStrength" INTEGER NOT NULL,
    "thesisImpact" TEXT NOT NULL,
    "analysis" TEXT NOT NULL,
    "risks" TEXT NOT NULL,
    "unknowns" TEXT NOT NULL,
    "nextSignals" TEXT NOT NULL,
    "userNotes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ResearchCard_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DecisionNote" (
    "id" TEXT NOT NULL,
    "researchCardId" TEXT,
    "decisionType" TEXT NOT NULL,
    "rationale" TEXT NOT NULL,
    "evidenceUsed" TEXT NOT NULL,
    "risksAccepted" TEXT,
    "thesisChanges" TEXT,
    "reviewDate" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DecisionNote_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DigestExport" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "dateFrom" TIMESTAMP(3) NOT NULL,
    "dateTo" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DigestExport_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RunCard" (
    "id" TEXT NOT NULL,
    "runType" TEXT NOT NULL,
    "promptId" TEXT,
    "promptVersion" TEXT,
    "modelProvider" TEXT,
    "modelName" TEXT,
    "inputIds" TEXT[],
    "outputSchemaVersion" TEXT,
    "validationResult" TEXT NOT NULL,
    "warnings" TEXT[],
    "errorMessage" TEXT,
    "createdArtifacts" TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RunCard_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuditLog" (
    "id" TEXT NOT NULL,
    "runCardId" TEXT,
    "entityType" TEXT NOT NULL,
    "entityId" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "before" JSONB,
    "after" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Source_type_idx" ON "Source"("type");

-- CreateIndex
CREATE INDEX "Source_syncStatus_idx" ON "Source"("syncStatus");

-- CreateIndex
CREATE INDEX "Document_sourceId_idx" ON "Document"("sourceId");

-- CreateIndex
CREATE UNIQUE INDEX "Document_contentHash_key" ON "Document"("contentHash");

-- CreateIndex
CREATE INDEX "RetrievedItem_sourceId_idx" ON "RetrievedItem"("sourceId");

-- CreateIndex
CREATE INDEX "RetrievedItem_scoutRunId_idx" ON "RetrievedItem"("scoutRunId");

-- CreateIndex
CREATE UNIQUE INDEX "RetrievedItem_deduplicationKey_key" ON "RetrievedItem"("deduplicationKey");

-- CreateIndex
CREATE INDEX "Signal_sector_idx" ON "Signal"("sector");

-- CreateIndex
CREATE INDEX "Signal_status_idx" ON "Signal"("status");

-- CreateIndex
CREATE INDEX "Signal_priority_idx" ON "Signal"("priority");

-- AddForeignKey
ALTER TABLE "Document" ADD CONSTRAINT "Document_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "Source"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ThesisWatchlistItem" ADD CONSTRAINT "ThesisWatchlistItem_thesisId_fkey" FOREIGN KEY ("thesisId") REFERENCES "Thesis"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ThesisWatchlistItem" ADD CONSTRAINT "ThesisWatchlistItem_watchlistItemId_fkey" FOREIGN KEY ("watchlistItemId") REFERENCES "WatchlistItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ScoutQuery" ADD CONSTRAINT "ScoutQuery_scoutProfileId_fkey" FOREIGN KEY ("scoutProfileId") REFERENCES "ScoutProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ScoutRun" ADD CONSTRAINT "ScoutRun_scoutProfileId_fkey" FOREIGN KEY ("scoutProfileId") REFERENCES "ScoutProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RetrievedItem" ADD CONSTRAINT "RetrievedItem_scoutRunId_fkey" FOREIGN KEY ("scoutRunId") REFERENCES "ScoutRun"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RetrievedItem" ADD CONSTRAINT "RetrievedItem_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "Source"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Signal" ADD CONSTRAINT "Signal_retrievedItemId_fkey" FOREIGN KEY ("retrievedItemId") REFERENCES "RetrievedItem"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Claim" ADD CONSTRAINT "Claim_signalId_fkey" FOREIGN KEY ("signalId") REFERENCES "Signal"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Claim" ADD CONSTRAINT "Claim_documentId_fkey" FOREIGN KEY ("documentId") REFERENCES "Document"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Evidence" ADD CONSTRAINT "Evidence_claimId_fkey" FOREIGN KEY ("claimId") REFERENCES "Claim"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Evidence" ADD CONSTRAINT "Evidence_documentId_fkey" FOREIGN KEY ("documentId") REFERENCES "Document"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EvidenceGap" ADD CONSTRAINT "EvidenceGap_signalId_fkey" FOREIGN KEY ("signalId") REFERENCES "Signal"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VerificationTask" ADD CONSTRAINT "VerificationTask_signalId_fkey" FOREIGN KEY ("signalId") REFERENCES "Signal"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ThesisImpact" ADD CONSTRAINT "ThesisImpact_thesisId_fkey" FOREIGN KEY ("thesisId") REFERENCES "Thesis"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ThesisImpact" ADD CONSTRAINT "ThesisImpact_signalId_fkey" FOREIGN KEY ("signalId") REFERENCES "Signal"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ThesisImpact" ADD CONSTRAINT "ThesisImpact_claimId_fkey" FOREIGN KEY ("claimId") REFERENCES "Claim"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ResearchCard" ADD CONSTRAINT "ResearchCard_signalId_fkey" FOREIGN KEY ("signalId") REFERENCES "Signal"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DecisionNote" ADD CONSTRAINT "DecisionNote_researchCardId_fkey" FOREIGN KEY ("researchCardId") REFERENCES "ResearchCard"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_runCardId_fkey" FOREIGN KEY ("runCardId") REFERENCES "RunCard"("id") ON DELETE SET NULL ON UPDATE CASCADE;
