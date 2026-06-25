-- CreateEnum
CREATE TYPE "DataOrigin" AS ENUM ('REAL', 'DEMO', 'MANUAL', 'EXPERIMENTAL');

-- AlterTable
ALTER TABLE "Source" ADD COLUMN "dataOrigin" "DataOrigin" NOT NULL DEFAULT 'DEMO';

-- AlterTable
ALTER TABLE "Document" ADD COLUMN "dataOrigin" "DataOrigin" NOT NULL DEFAULT 'DEMO';

-- AlterTable
ALTER TABLE "RetrievedItem" ADD COLUMN "dataOrigin" "DataOrigin" NOT NULL DEFAULT 'DEMO';

-- AlterTable
ALTER TABLE "Signal" ADD COLUMN "dataOrigin" "DataOrigin" NOT NULL DEFAULT 'DEMO';

-- CreateIndex
CREATE INDEX "Source_dataOrigin_idx" ON "Source"("dataOrigin");

-- CreateIndex
CREATE INDEX "Document_dataOrigin_idx" ON "Document"("dataOrigin");

-- CreateIndex
CREATE INDEX "RetrievedItem_dataOrigin_idx" ON "RetrievedItem"("dataOrigin");

-- CreateIndex
CREATE INDEX "Signal_dataOrigin_idx" ON "Signal"("dataOrigin");
