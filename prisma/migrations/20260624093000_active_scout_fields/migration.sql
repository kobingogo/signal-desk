-- AlterTable
ALTER TABLE "ScoutProfile" ADD COLUMN "targetCompanies" TEXT[] DEFAULT ARRAY[]::TEXT[];
ALTER TABLE "ScoutProfile" ADD COLUMN "keywords" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- AlterTable
ALTER TABLE "RetrievedItem" ADD COLUMN "content" TEXT;
ALTER TABLE "RetrievedItem" ADD COLUMN "triageStatus" TEXT NOT NULL DEFAULT 'NEW';
ALTER TABLE "RetrievedItem" ADD COLUMN "triageNote" TEXT;
ALTER TABLE "RetrievedItem" ADD COLUMN "savedDocumentId" TEXT;

-- CreateIndex
CREATE INDEX "RetrievedItem_triageStatus_idx" ON "RetrievedItem"("triageStatus");
