# Phase 1 Domain Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the first working SignalDesk product slice: durable domain data, seed data, and database-backed Signal Inbox, Verification Queue, and Sources pages using the accepted dark console UI.

**Architecture:** Implement a modular monolith on the existing Next.js App Router foundation. Phase 1 uses Prisma/PostgreSQL for durable records, deterministic TypeScript helpers for scoring/status display, server components for page data, and small client components for table filtering and detail drawers. No LLM extraction, Active Scout retrieval, external crawling, broker integration, or investment recommendations are included in this slice.

**Tech Stack:** Next.js App Router, TypeScript, Tailwind CSS, Prisma, PostgreSQL, Zod, Node test runner.

---

## File Structure

Create or modify these files:

- Modify `prisma/schema.prisma`: add Phase 1 enums and models.
- Create `prisma/seed.ts`: seed demo records aligned with the accepted UI prototype.
- Modify `package.json`: add `prisma:seed` script and `tsx` dev dependency.
- Create `src/lib/db.ts`: shared Prisma client.
- Create `src/lib/domain/status.ts`: status labels and badge tone mapping.
- Create `src/lib/domain/scoring.ts`: source credibility, evidence strength, and priority helpers.
- Create `src/lib/domain/status.test.ts`: tests for status mapping.
- Create `src/lib/domain/scoring.test.ts`: tests for scoring helpers.
- Create `src/lib/navigation.ts`: app navigation items and counts shape.
- Create `src/components/app-shell/app-shell.tsx`: shared shell with sidebar/top-level layout.
- Create `src/components/ui/badge.tsx`: compact semantic badge.
- Create `src/components/ui/progress-pipe.tsx`: verification progress dots.
- Create `src/components/ui/score-pair.tsx`: source credibility/evidence strength display.
- Create `src/app/signals/page.tsx`: database-backed Signal Inbox page.
- Create `src/app/signals/signal-workbench.tsx`: client-side filtering, sorting, bulk selection, and drawer.
- Create `src/app/verification/page.tsx`: database-backed Verification Queue page.
- Create `src/app/sources/page.tsx`: database-backed Sources page.
- Modify `src/app/page.tsx`: redirect or link to the new Signal Inbox workbench.
- Modify `src/app/globals.css`: replace placeholder styling with accepted dark console tokens and layout utilities.
- Modify `README.md`: document seed and first-slice verification commands.

## Task 1: Prisma Phase 1 Schema

**Files:**
- Modify: `prisma/schema.prisma`

- [ ] **Step 1: Replace placeholder schema with Phase 1 enums and models**

Use this complete schema:

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum SourceType {
  DISCLOSURE
  EXCHANGE_QA
  GOVERNMENT
  PROCUREMENT
  PATENT
  RECRUITMENT
  MEDIA
  COMMUNITY
  MANUAL
  RSS
  OTHER
}

enum SourceSyncStatus {
  ACTIVE
  SYNCING
  DELAYED
  FAILED
  DISABLED
}

enum WatchlistItemType {
  COMPANY
  SECTOR
  INDUSTRIAL_CHAIN_NODE
  THEME
  POLICY_TOPIC
}

enum SignalType {
  CUSTOMER_WIN
  TECH_PROGRESS
  CAPACITY_EXPANSION
  ORDER_TENDER
  PRICE_DEMAND_CHANGE
  POLICY_PROJECT
  PRODUCTION_RAMP
  MANAGEMENT_ORG_CHANGE
  OTHER
}

enum SignalStatus {
  UNREVIEWED
  EARLY_SIGNAL
  NEEDS_CORROBORATION
  PARTIALLY_CORROBORATED
  OFFICIAL_RESPONSE_FOUND
  FORMALLY_CONFIRMED
  WEAKENED
  DISPROVEN
  ARCHIVED
}

enum SignalPriority {
  P1
  P2
  P3
}

enum VerificationTaskStatus {
  OPEN
  IN_PROGRESS
  COMPLETED
  BLOCKED
  ARCHIVED
}

enum VerificationResult {
  REINFORCES
  WEAKENS
  DISPROVES
  REMAINS_UNKNOWN
}

enum ThesisStatus {
  EXPLORING
  ACTIVE
  UNDER_REVIEW
  WEAKENED
  STRENGTHENED
  INVALIDATED
  ARCHIVED
}

enum ThesisImpactType {
  SUPPORTS
  WEAKENS
  MIXED
  UNRELATED
  NEEDS_MORE_EVIDENCE
}

enum ResearchCardStatus {
  DRAFT
  REVIEW_FAILED
  READY
  EXPORTED
  ARCHIVED
}

model Source {
  id               String           @id @default(cuid())
  name             String
  url              String
  type             SourceType
  credibilityScore Int
  syncStatus       SourceSyncStatus @default(ACTIVE)
  enabled          Boolean          @default(true)
  coverageSectors  String[]
  coverageTags     String[]
  primaryUse       String?
  lastSyncedAt     DateTime?
  createdAt        DateTime         @default(now())
  updatedAt        DateTime         @updatedAt

  documents      Document[]
  retrievedItems RetrievedItem[]

  @@index([type])
  @@index([syncStatus])
}

model Document {
  id              String   @id @default(cuid())
  sourceId        String?
  source          Source?  @relation(fields: [sourceId], references: [id])
  url             String?
  title           String
  content         String
  contentHash     String
  publishedAt     DateTime?
  fetchedAt       DateTime @default(now())
  ingestionStatus String   @default("stored")
  ingestionError  String?
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  claims   Claim[]
  evidence Evidence[]

  @@unique([contentHash])
  @@index([sourceId])
}

model WatchlistItem {
  id                  String            @id @default(cuid())
  name                String
  type                WatchlistItemType
  ticker              String?
  description         String?
  status              String            @default("active")
  userRationale       String?
  sectorTags          String[]
  industrialChainRole String?
  createdAt           DateTime          @default(now())
  updatedAt           DateTime          @updatedAt

  theses ThesisWatchlistItem[]
}

model Thesis {
  id                     String       @id @default(cuid())
  title                  String
  statement              String
  status                 ThesisStatus @default(ACTIVE)
  confidenceLabel        String?
  invalidationConditions String?
  reviewCadence          String?
  createdAt              DateTime     @default(now())
  updatedAt              DateTime     @updatedAt

  watchlistItems ThesisWatchlistItem[]
  impacts        ThesisImpact[]
}

model ThesisWatchlistItem {
  thesisId        String
  thesis          Thesis        @relation(fields: [thesisId], references: [id], onDelete: Cascade)
  watchlistItemId String
  watchlistItem   WatchlistItem @relation(fields: [watchlistItemId], references: [id], onDelete: Cascade)

  @@id([thesisId, watchlistItemId])
}

model ScoutProfile {
  id                   String    @id @default(cuid())
  name                 String
  sectors              String[]
  industrialChainNodes String[]
  sourceTypeFilters    SourceType[]
  enabled              Boolean   @default(true)
  scanCadence          String
  lastRunAt            DateTime?
  createdAt            DateTime  @default(now())
  updatedAt            DateTime  @updatedAt

  queries ScoutQuery[]
  runs    ScoutRun[]
}

model ScoutQuery {
  id             String      @id @default(cuid())
  scoutProfileId String
  scoutProfile   ScoutProfile @relation(fields: [scoutProfileId], references: [id], onDelete: Cascade)
  queryText      String
  sourceType     SourceType
  target         String?
  signalType     SignalType?
  enabled        Boolean     @default(true)
  createdAt      DateTime    @default(now())
  updatedAt      DateTime    @updatedAt
}

model ScoutRun {
  id                   String       @id @default(cuid())
  scoutProfileId        String
  scoutProfile          ScoutProfile @relation(fields: [scoutProfileId], references: [id], onDelete: Cascade)
  startedAt             DateTime     @default(now())
  finishedAt            DateTime?
  status                String       @default("running")
  queryCount            Int          @default(0)
  retrievedItemCount    Int          @default(0)
  candidateSignalCount  Int          @default(0)
  errorSummary          String?

  retrievedItems RetrievedItem[]
}

model RetrievedItem {
  id               String    @id @default(cuid())
  scoutRunId        String?
  scoutRun          ScoutRun? @relation(fields: [scoutRunId], references: [id])
  sourceId          String?
  source            Source?   @relation(fields: [sourceId], references: [id])
  url               String?
  title             String
  snippet           String?
  publishedAt       DateTime?
  retrievedAt       DateTime  @default(now())
  contentHash       String
  relevanceScore    Int       @default(0)
  deduplicationKey  String

  signals Signal[]

  @@index([sourceId])
  @@index([scoutRunId])
  @@unique([deduplicationKey])
}

model Signal {
  id                    String         @id @default(cuid())
  retrievedItemId        String?
  retrievedItem          RetrievedItem? @relation(fields: [retrievedItemId], references: [id])
  title                 String
  rawContent            String
  sourceType            SourceType
  sector                String
  relatedCompanies      String[]
  industrialChainNode   String
  signalType            SignalType
  firstSeenAt           DateTime       @default(now())
  status                SignalStatus   @default(UNREVIEWED)
  priority              SignalPriority @default(P3)
  sourceCredibility     Int            @default(0)
  evidenceStrength      Int            @default(0)
  verificationProgress  Int            @default(0)
  summary               String?
  whyItMatters          String?
  risks                 String?
  unknowns              String?
  createdAt             DateTime       @default(now())
  updatedAt             DateTime       @updatedAt

  claims            Claim[]
  evidenceGaps      EvidenceGap[]
  verificationTasks VerificationTask[]
  thesisImpacts     ThesisImpact[]
  researchCards     ResearchCard[]

  @@index([sector])
  @@index([status])
  @@index([priority])
}

model Claim {
  id         String   @id @default(cuid())
  signalId   String
  signal     Signal   @relation(fields: [signalId], references: [id], onDelete: Cascade)
  documentId String?
  document   Document? @relation(fields: [documentId], references: [id])
  statement  String
  claimType  String
  confidence Int      @default(0)
  status     String   @default("draft")
  createdAt  DateTime @default(now())
  updatedAt  DateTime @updatedAt

  evidence      Evidence[]
  thesisImpacts ThesisImpact[]
}

model Evidence {
  id                 String   @id @default(cuid())
  claimId             String
  claim               Claim    @relation(fields: [claimId], references: [id], onDelete: Cascade)
  documentId          String
  document            Document @relation(fields: [documentId], references: [id])
  quote               String
  sourceUrl           String?
  relevanceScore      Int      @default(0)
  sourceCredibility   Int      @default(0)
  evidenceType        String
  createdAt           DateTime @default(now())
}

model EvidenceGap {
  id          String   @id @default(cuid())
  signalId    String
  signal      Signal   @relation(fields: [signalId], references: [id], onDelete: Cascade)
  label       String
  description String?
  severity    String   @default("medium")
  resolved    Boolean  @default(false)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

model VerificationTask {
  id              String                 @id @default(cuid())
  signalId         String
  signal           Signal                 @relation(fields: [signalId], references: [id], onDelete: Cascade)
  title            String
  description      String
  gapType          String
  suggestedSources String[]
  owner            String?
  dueAt            DateTime?
  status           VerificationTaskStatus @default(OPEN)
  result           VerificationResult?
  resultSummary    String?
  createdAt        DateTime               @default(now())
  updatedAt        DateTime               @updatedAt
}

model ThesisImpact {
  id                 String           @id @default(cuid())
  thesisId            String
  thesis              Thesis           @relation(fields: [thesisId], references: [id], onDelete: Cascade)
  signalId            String?
  signal              Signal?          @relation(fields: [signalId], references: [id], onDelete: Cascade)
  claimId             String?
  claim               Claim?           @relation(fields: [claimId], references: [id])
  impactType          ThesisImpactType
  explanation         String
  evidenceCoverage    Int              @default(0)
  createdAt           DateTime         @default(now())
  updatedAt           DateTime         @updatedAt
}

model ResearchCard {
  id                String             @id @default(cuid())
  signalId           String
  signal             Signal             @relation(fields: [signalId], references: [id], onDelete: Cascade)
  title              String
  status             ResearchCardStatus @default(DRAFT)
  whatChanged        String
  facts              String
  evidence           String
  sourceCredibility  Int
  evidenceStrength   Int
  thesisImpact       String
  analysis           String
  risks              String
  unknowns           String
  nextSignals        String
  userNotes          String?
  createdAt          DateTime           @default(now())
  updatedAt          DateTime           @updatedAt

  decisionNotes DecisionNote[]
}

model DecisionNote {
  id             String       @id @default(cuid())
  researchCardId String?
  researchCard   ResearchCard? @relation(fields: [researchCardId], references: [id])
  decisionType   String
  rationale      String
  evidenceUsed   String
  risksAccepted  String?
  thesisChanges  String?
  reviewDate     DateTime?
  createdAt      DateTime     @default(now())
  updatedAt      DateTime     @updatedAt
}

model DigestExport {
  id        String   @id @default(cuid())
  title     String
  body      String
  dateFrom  DateTime
  dateTo    DateTime
  createdAt DateTime @default(now())
}

model RunCard {
  id                  String   @id @default(cuid())
  runType             String
  promptId            String?
  promptVersion       String?
  modelProvider       String?
  modelName           String?
  inputIds            String[]
  outputSchemaVersion String?
  validationResult    String
  warnings            String[]
  errorMessage        String?
  createdArtifacts    String[]
  createdAt           DateTime @default(now())

  auditLogs AuditLog[]
}

model AuditLog {
  id         String   @id @default(cuid())
  runCardId  String?
  runCard    RunCard? @relation(fields: [runCardId], references: [id])
  entityType String
  entityId   String
  action     String
  before     Json?
  after      Json?
  createdAt  DateTime @default(now())
}
```

- [ ] **Step 2: Generate Prisma client**

Run: `npm run prisma:generate`

Expected: Prisma Client generated without schema errors.

- [ ] **Step 3: Commit**

Run:

```bash
git add prisma/schema.prisma
git commit -m "feat: add phase 1 domain schema"
```

## Task 2: Domain Helper Tests And Implementations

**Files:**
- Create: `src/lib/domain/status.ts`
- Create: `src/lib/domain/status.test.ts`
- Create: `src/lib/domain/scoring.ts`
- Create: `src/lib/domain/scoring.test.ts`

- [ ] **Step 1: Create failing status tests**

Create `src/lib/domain/status.test.ts`:

```ts
import assert from "node:assert/strict";
import test from "node:test";

import {
  getSignalStatusMeta,
  getVerificationResultMeta
} from "./status";

test("maps signal statuses to Chinese labels and tones", () => {
  assert.deepEqual(getSignalStatusMeta("EARLY_SIGNAL"), {
    label: "早期信号",
    tone: "warn",
    progress: 2
  });
  assert.deepEqual(getSignalStatusMeta("FORMALLY_CONFIRMED"), {
    label: "正式确认",
    tone: "ok",
    progress: 5
  });
});

test("maps verification results to review language", () => {
  assert.deepEqual(getVerificationResultMeta("WEAKENS"), {
    label: "削弱",
    tone: "danger"
  });
});
```

- [ ] **Step 2: Create status implementation**

Create `src/lib/domain/status.ts`:

```ts
export type BadgeTone = "new" | "ok" | "warn" | "danger" | "archive";

export type SignalStatusCode =
  | "UNREVIEWED"
  | "EARLY_SIGNAL"
  | "NEEDS_CORROBORATION"
  | "PARTIALLY_CORROBORATED"
  | "OFFICIAL_RESPONSE_FOUND"
  | "FORMALLY_CONFIRMED"
  | "WEAKENED"
  | "DISPROVEN"
  | "ARCHIVED";

export type VerificationResultCode =
  | "REINFORCES"
  | "WEAKENS"
  | "DISPROVES"
  | "REMAINS_UNKNOWN";

export type SignalStatusMeta = {
  label: string;
  tone: BadgeTone;
  progress: number;
};

export type VerificationResultMeta = {
  label: string;
  tone: BadgeTone;
};

const signalStatusMetaByCode: Record<SignalStatusCode, SignalStatusMeta> = {
  UNREVIEWED: { label: "未审阅", tone: "archive", progress: 1 },
  EARLY_SIGNAL: { label: "早期信号", tone: "warn", progress: 2 },
  NEEDS_CORROBORATION: { label: "待交叉验证", tone: "new", progress: 3 },
  PARTIALLY_CORROBORATED: { label: "部分验证", tone: "new", progress: 4 },
  OFFICIAL_RESPONSE_FOUND: { label: "官方回应", tone: "ok", progress: 4 },
  FORMALLY_CONFIRMED: { label: "正式确认", tone: "ok", progress: 5 },
  WEAKENED: { label: "削弱", tone: "danger", progress: 4 },
  DISPROVEN: { label: "证伪", tone: "danger", progress: 5 },
  ARCHIVED: { label: "归档", tone: "archive", progress: 0 }
};

const verificationResultMetaByCode: Record<
  VerificationResultCode,
  VerificationResultMeta
> = {
  REINFORCES: { label: "补强", tone: "ok" },
  WEAKENS: { label: "削弱", tone: "danger" },
  DISPROVES: { label: "证伪", tone: "danger" },
  REMAINS_UNKNOWN: { label: "保持未知", tone: "warn" }
};

export function getSignalStatusMeta(
  status: SignalStatusCode
): SignalStatusMeta {
  return signalStatusMetaByCode[status];
}

export function getVerificationResultMeta(
  result: VerificationResultCode
): VerificationResultMeta {
  return verificationResultMetaByCode[result];
}
```

- [ ] **Step 3: Create failing scoring tests**

Create `src/lib/domain/scoring.test.ts`:

```ts
import assert from "node:assert/strict";
import test from "node:test";

import {
  calculateEvidenceStrength,
  calculateSignalPriority,
  getScoreBand
} from "./scoring";

test("maps scores to bands", () => {
  assert.equal(getScoreBand(31), "weak");
  assert.equal(getScoreBand(58), "moderate");
  assert.equal(getScoreBand(72), "useful");
  assert.equal(getScoreBand(86), "strong");
});

test("calculates evidence strength from corroboration inputs", () => {
  assert.equal(
    calculateEvidenceStrength({
      evidenceCount: 2,
      averageSourceCredibility: 70,
      hasOfficialConfirmation: false,
      contradictionCount: 0,
      unresolvedGapCount: 2,
      continuityScore: 60
    }),
    53
  );
});

test("prioritizes fresh thesis-linked weak evidence as P1", () => {
  assert.equal(
    calculateSignalPriority({
      freshnessScore: 90,
      watchlistMatched: true,
      activeThesisLinked: true,
      evidenceGapCount: 3,
      evidenceStrength: 31,
      sourceCredibility: 46,
      duplicate: false
    }),
    "P1"
  );
});
```

- [ ] **Step 4: Create scoring implementation**

Create `src/lib/domain/scoring.ts`:

```ts
export type ScoreBand = "weak" | "moderate" | "useful" | "strong";
export type SignalPriorityCode = "P1" | "P2" | "P3";

export type EvidenceStrengthInput = {
  evidenceCount: number;
  averageSourceCredibility: number;
  hasOfficialConfirmation: boolean;
  contradictionCount: number;
  unresolvedGapCount: number;
  continuityScore: number;
};

export type SignalPriorityInput = {
  freshnessScore: number;
  watchlistMatched: boolean;
  activeThesisLinked: boolean;
  evidenceGapCount: number;
  evidenceStrength: number;
  sourceCredibility: number;
  duplicate: boolean;
};

function clampScore(score: number): number {
  return Math.max(0, Math.min(100, Math.round(score)));
}

export function getScoreBand(score: number): ScoreBand {
  if (score < 40) return "weak";
  if (score < 60) return "moderate";
  if (score < 80) return "useful";
  return "strong";
}

export function calculateEvidenceStrength(
  input: EvidenceStrengthInput
): number {
  const evidenceContribution = Math.min(input.evidenceCount, 4) * 12;
  const sourceContribution = input.averageSourceCredibility * 0.35;
  const officialContribution = input.hasOfficialConfirmation ? 18 : 0;
  const continuityContribution = input.continuityScore * 0.15;
  const contradictionPenalty = input.contradictionCount * 15;
  const gapPenalty = input.unresolvedGapCount * 9;

  return clampScore(
    evidenceContribution +
      sourceContribution +
      officialContribution +
      continuityContribution -
      contradictionPenalty -
      gapPenalty
  );
}

export function calculateSignalPriority(
  input: SignalPriorityInput
): SignalPriorityCode {
  if (input.duplicate) return "P3";

  const urgencyScore =
    input.freshnessScore * 0.3 +
    (input.watchlistMatched ? 20 : 0) +
    (input.activeThesisLinked ? 20 : 0) +
    Math.min(input.evidenceGapCount, 4) * 8 +
    (input.evidenceStrength < 45 ? 12 : 0) +
    (input.sourceCredibility >= 75 ? 8 : 0);

  if (urgencyScore >= 70) return "P1";
  if (urgencyScore >= 45) return "P2";
  return "P3";
}
```

- [ ] **Step 5: Run tests**

Run: `npm test`

Expected: all tests pass.

- [ ] **Step 6: Commit**

Run:

```bash
git add src/lib/domain/status.ts src/lib/domain/status.test.ts src/lib/domain/scoring.ts src/lib/domain/scoring.test.ts
git commit -m "feat: add domain status and scoring helpers"
```

## Task 3: Prisma Client And Seed Data

**Files:**
- Create: `src/lib/db.ts`
- Create: `prisma/seed.ts`
- Modify: `package.json`
- Modify: `README.md`

- [ ] **Step 1: Add Prisma client helper**

Create `src/lib/db.ts`:

```ts
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log:
      process.env.NODE_ENV === "development"
        ? ["query", "error", "warn"]
        : ["error"]
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
```

- [ ] **Step 2: Add seed script dependency and script**

Modify `package.json`:

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "prisma generate && next build",
    "lint": "next lint",
    "prisma:generate": "prisma generate",
    "prisma:migrate": "prisma migrate dev",
    "prisma:seed": "tsx prisma/seed.ts",
    "test": "tsc -p tsconfig.test.json && node --test .tmp-test/**/*.test.js"
  },
  "devDependencies": {
    "tsx": "^4.19.2"
  }
}
```

Keep all existing dependencies and devDependencies; only add the missing script and `tsx`.

- [ ] **Step 3: Create seed data**

Create `prisma/seed.ts` with deterministic demo records for:

- 6 sources
- 4 watchlist items
- 3 theses
- 5 signals
- claims, evidence gaps, verification tasks, and thesis impacts matching the accepted prototype

Use `upsert` keyed by stable names/titles so the seed is repeatable.

- [ ] **Step 4: Install dependency and generate client**

Run: `npm install`

Run: `npm run prisma:generate`

Expected: install and Prisma generation succeed.

- [ ] **Step 5: Update README**

Add:

```md
### Seed Demo Data

After configuring `DATABASE_URL`, run:

```bash
npm run prisma:migrate
npm run prisma:seed
```

The seed creates demo A-share industrial-chain sources, signals, verification tasks, and theses for the Phase 1 UI.
```

- [ ] **Step 6: Commit**

Run:

```bash
git add package.json package-lock.json prisma/seed.ts src/lib/db.ts README.md
git commit -m "feat: add prisma seed foundation"
```

## Task 4: App Shell And Dark Console Styling

**Files:**
- Create: `src/lib/navigation.ts`
- Create: `src/components/app-shell/app-shell.tsx`
- Create: `src/components/ui/badge.tsx`
- Create: `src/components/ui/progress-pipe.tsx`
- Create: `src/components/ui/score-pair.tsx`
- Modify: `src/app/globals.css`
- Modify: `src/app/page.tsx`

- [ ] **Step 1: Create navigation config**

Create `src/lib/navigation.ts`:

```ts
export type NavigationItem = {
  href: string;
  label: string;
  icon: string;
  count?: number;
};

export const navigationItems: NavigationItem[] = [
  { href: "/", label: "Dashboard", icon: "⌁", count: 34 },
  { href: "/scout", label: "Active Scout", icon: "⌕", count: 4 },
  { href: "/signals", label: "Signal Inbox", icon: "▤", count: 128 },
  { href: "/watchlist", label: "Watchlist", icon: "◇", count: 19 },
  { href: "/theses/demo", label: "Thesis", icon: "◎", count: 12 },
  { href: "/verification", label: "Verification", icon: "☑", count: 27 },
  { href: "/research-cards/demo", label: "Research Cards", icon: "▱", count: 46 },
  { href: "/digest", label: "Digest", icon: "≋", count: 8 },
  { href: "/sources", label: "Sources", icon: "⌘", count: 62 }
];
```

- [ ] **Step 2: Create UI primitives**

Create:

- `src/components/ui/badge.tsx`
- `src/components/ui/progress-pipe.tsx`
- `src/components/ui/score-pair.tsx`

Each component accepts typed props and renders Tailwind classes compatible with the dark console style.

- [ ] **Step 3: Create app shell**

Create `src/components/app-shell/app-shell.tsx` with:

- fixed left sidebar
- SignalDesk brand
- navigation list
- source pulse footer
- main content region

- [ ] **Step 4: Replace global CSS**

Modify `src/app/globals.css` to define:

- dark background
- surface colors
- border colors
- table base styles
- badge tones
- progress dots
- dense controls
- responsive sidebar behavior

- [ ] **Step 5: Update home page**

Modify `src/app/page.tsx` so Dashboard uses `AppShell` and links to `/signals`.

- [ ] **Step 6: Run lint and tests**

Run:

```bash
npm run lint
npm test
```

Expected: both pass.

- [ ] **Step 7: Commit**

Run:

```bash
git add src/lib/navigation.ts src/components src/app/globals.css src/app/page.tsx
git commit -m "feat: add dark console app shell"
```

## Task 5: Database-Backed Signal Inbox

**Files:**
- Create: `src/app/signals/page.tsx`
- Create: `src/app/signals/signal-workbench.tsx`

- [ ] **Step 1: Create server page**

Create `src/app/signals/page.tsx` that:

- loads signals with claims, evidence gaps, verification tasks, and thesis impacts
- orders by priority and firstSeenAt
- renders `SignalWorkbench`

- [ ] **Step 2: Create client workbench**

Create `src/app/signals/signal-workbench.tsx` with:

- filters for sector, status, priority
- sorting by priority, freshness, source credibility, evidence strength
- bulk selection count
- row click detail drawer
- source credibility/evidence strength display
- verification progress pipe

- [ ] **Step 3: Run lint and build**

Run:

```bash
npm run lint
npm run build
```

Expected: both pass.

- [ ] **Step 4: Commit**

Run:

```bash
git add src/app/signals
git commit -m "feat: add signal inbox workbench"
```

## Task 6: Verification Queue Page

**Files:**
- Create: `src/app/verification/page.tsx`

- [ ] **Step 1: Create verification queue page**

Create `src/app/verification/page.tsx` that:

- loads verification tasks with related signal
- shows metrics for total tasks, evidence gaps, completed results, average handling estimate
- renders dense table
- renders evidence gap board
- renders static result entry panel for Phase 1

- [ ] **Step 2: Run lint and build**

Run:

```bash
npm run lint
npm run build
```

Expected: both pass.

- [ ] **Step 3: Commit**

Run:

```bash
git add src/app/verification/page.tsx
git commit -m "feat: add verification queue page"
```

## Task 7: Sources Page

**Files:**
- Create: `src/app/sources/page.tsx`

- [ ] **Step 1: Create sources page**

Create `src/app/sources/page.tsx` that:

- loads sources from Prisma
- shows source count, high credibility source count, sync issue count, sector count
- renders source registry table
- renders source credibility rules
- renders source health cards by sector

- [ ] **Step 2: Run lint and build**

Run:

```bash
npm run lint
npm run build
```

Expected: both pass.

- [ ] **Step 3: Commit**

Run:

```bash
git add src/app/sources/page.tsx
git commit -m "feat: add sources registry page"
```

## Task 8: Final Verification

**Files:**
- Modify only if a verification issue is found.

- [ ] **Step 1: Generate Prisma client**

Run: `npm run prisma:generate`

Expected: succeeds.

- [ ] **Step 2: Run tests**

Run: `npm test`

Expected: all tests pass.

- [ ] **Step 3: Run lint**

Run: `npm run lint`

Expected: lint passes.

- [ ] **Step 4: Run build**

Run: `npm run build`

Expected: build passes.

- [ ] **Step 5: Run dev server**

Run: `npm run dev`

Expected: app starts and `/signals`, `/verification`, and `/sources` render.

- [ ] **Step 6: Commit any verification fixes**

Run:

```bash
git add prisma/schema.prisma package.json package-lock.json prisma/seed.ts src README.md
git commit -m "fix: complete phase 1 verification"
```

## Self-Review

Spec coverage:

- Phase 1 Prisma data model: Task 1.
- Seed demo data: Task 3.
- Signal Inbox: Task 5.
- Verification Queue: Task 6.
- Sources: Task 7.
- Accepted dark console UI baseline: Task 4.
- Tests for pure functions: Task 2.
- README setup updates: Task 3.
- Final build/lint/test/dev verification: Task 8.

Known intentional gaps:

- No LLM extraction in Phase 1.
- No Active Signal Scout execution in Phase 1.
- No external source adapter beyond seed/manual architecture in Phase 1.
- No broker, portfolio, trading, target price, or recommendation feature.
