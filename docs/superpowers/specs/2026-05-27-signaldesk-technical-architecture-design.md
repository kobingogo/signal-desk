# SignalDesk Technical Architecture Design

Date: 2026-05-27
Status: Draft for review

## 1. Purpose

This document defines the technical architecture for the first production-oriented version of SignalDesk.

The product direction is fixed:

SignalDesk helps self-directed A-share investors and small research teams convert scattered industrial-chain information into verifiable, trackable, and reviewable investment research leads.

The first version focuses on:

- AI hardware
- Semiconductors
- Robotics
- Commercial aerospace
- Closely related upstream and downstream suppliers

The system must remain evidence-first and must not provide trading recommendations, target prices, position sizing, broker execution, or personalized portfolio advice.

## 2. Current Baseline

The repository already contains a minimal Next.js application foundation:

- Next.js App Router
- TypeScript
- Tailwind CSS
- Prisma
- PostgreSQL
- Zod
- Basic environment validation
- Placeholder admin home page
- Empty Prisma schema prepared for business models

Existing product documents define:

- Evidence-first workflow
- A-share industrial-chain product scope
- Signal Inbox
- Active Signal Scout
- Verification Queue
- Sources
- Thesis Detail
- Research Card
- Digest export

The latest UI direction is accepted as the design baseline. Implementation should use that interaction model rather than inventing a separate UI structure.

## 3. External Technical Research

### Next.js App Router

Next.js App Router is a good fit for this internal tool because it supports server-rendered pages, server components, route handlers, and server-side mutation paths in the `app` directory.

Technical implications:

- Use server components for data-heavy pages.
- Use small client components for filters, selection, drawers, and editable forms.
- Use server actions for internal form mutations where practical.
- Use route handlers for script-triggered jobs, webhooks, or API-style boundaries.

References:

- Next.js App Router docs: https://nextjs.org/docs/app
- Next.js Route Handlers docs: https://nextjs.org/docs/14/app/building-your-application/routing/route-handlers
- Next.js `use server` directive docs: https://nextjs.org/docs/app/api-reference/directives/use-server

### Prisma And PostgreSQL

Prisma + PostgreSQL is appropriate for the MVP because the core product is relational:

- sources have documents
- scout runs retrieve items
- signals have claims and evidence
- verification tasks update signal state
- theses are impacted by claims and cards
- research cards and decision notes need audit history

Use Prisma Migrate for schema evolution and commit migrations to version control.

Use short transactions for compound writes such as:

- creating a scout run and retrieved items
- creating a signal with claims and evidence
- applying a verification result and updating signal status

References:

- Prisma Migrate getting started: https://www.prisma.io/docs/orm/prisma-migrate/getting-started
- Prisma transactions docs: https://www.prisma.io/docs/orm/prisma-client/queries/transactions

### Zod

Zod should validate all external inputs and every persisted LLM response.

Use it for:

- form/server action input
- route handler request bodies
- source adapter output
- extracted signal schema
- extracted claim schema
- verification task generation output
- research card generation output
- recommendation-boundary review output

Reference:

- Zod docs: https://zod.dev/

### A-share Public Source Landscape

The MVP should rely on legal public sources and user-submitted material.

Useful public source categories:

- statutory disclosures and announcements, including CNINFO
- exchange investor interaction platforms, including 深交所互动易 and 上证 e 互动
- government procurement and tender/bidding notices
- patent and IP public services
- listed company websites and investor relations pages
- selected industry media
- user-submitted excerpts and notes where the user has access rights

Important source notes:

- CNINFO is a central official disclosure entry for listed-company documents.
- 深交所互动易 and 上证 e 互动 are useful for early company-response signals, but answers should remain lower-confidence until corroborated.
- Government procurement, bidding, project filing, patent, and recruitment signals often provide useful industrial-chain evidence, but usually need mapping back to listed-company relevance.
- Community and broker-note excerpts should default to early-signal status and should not become facts without corroboration.

References:

- CNINFO: https://www.cninfo.com.cn/
- 深交所互动易: https://irm.cninfo.com.cn/
- 上证 e 互动: https://msns.sseinfo.com/
- 中国政府采购网: https://www.ccgp.gov.cn/
- 国家知识产权公共服务平台: https://ggfw.cnipa.gov.cn/

## 4. Recommended Architecture

Use a modular monolith.

Do not introduce a separate backend service, queue system, vector database, browser extension, or autonomous multi-agent runtime in the MVP.

```text
Next.js App Router
  -> Server-rendered app pages
  -> Server actions for admin mutations
  -> Route handlers for job/API boundaries
  -> Scripts for scout scans and extraction runs

Domain modules in src/lib
  -> sources
  -> ingestion
  -> scout
  -> extraction
  -> signals
  -> evidence
  -> verification
  -> theses
  -> research-cards
  -> decisions
  -> digest
  -> guardrails
  -> llm

PostgreSQL via Prisma
  -> durable source, document, signal, evidence, thesis, run, and audit records
```

### Why Modular Monolith

This product needs strong data consistency and quick iteration more than distributed infrastructure.

Benefits:

- Simpler local development.
- Easier transactions across signals, claims, evidence, and verification tasks.
- Easier auditability.
- Lower operational cost.
- Enough separation through domain modules.

Avoid:

- early job queue infrastructure
- broad crawler infrastructure
- vector search before there is enough validated text
- multi-tenant permissions
- real-time streaming UI
- market-data terminal features

## 5. Module Boundaries

### `src/lib/db`

Owns Prisma client creation and shared transaction helpers.

Rules:

- No domain logic inside the Prisma client module.
- Domain modules call repositories or query helpers, not raw Prisma everywhere.

### `src/lib/sources`

Owns source metadata and source credibility rules.

Responsibilities:

- source CRUD
- source type definitions
- source credibility scoring
- source health state
- source coverage tags

### `src/lib/ingestion`

Owns conversion from URLs, pasted text, and retrieved items into stored documents.

Responsibilities:

- normalize URL
- fetch public URL when allowed
- store raw content and snapshot metadata
- calculate content hash
- deduplicate by URL and content hash
- create document records

MVP supports:

- manual text
- manual URL
- simple public HTML fetch
- RSS-style feeds if source exposes them

MVP does not support:

- login-protected pages
- paid terminals
- private chat groups
- arbitrary crawler depth

### `src/lib/scout`

Owns Active Signal Scout.

Responsibilities:

- scout profile CRUD
- query template generation
- manual-run and scheduled-run execution
- source adapter orchestration
- retrieved-item persistence
- deduplication
- relevance screening
- candidate signal extraction handoff

MVP execution style:

- start with manual run from UI
- add local script `scripts/run-scout.ts`
- later support cron-style automation

### `src/lib/source-adapters`

Owns retrieval logic for each source type.

Initial adapter interface:

```ts
type SourceAdapter = {
  sourceType: SourceType;
  search(input: SourceSearchInput): Promise<RetrievedItemDraft[]>;
  fetch?(input: SourceFetchInput): Promise<DocumentDraft>;
};
```

Recommended first adapters:

1. `manualTextAdapter`
2. `manualUrlAdapter`
3. `genericPublicHtmlAdapter`
4. `configuredSearchPageAdapter`
5. `rssAdapter`

Specialized adapters for CNINFO, 互动易, e互动, procurement, patent, and recruitment should be added only after the generic ingestion path is working.

### `src/lib/extraction`

Owns LLM extraction.

Responsibilities:

- extract candidate signals from raw material
- extract atomic factual claims
- link evidence quotes
- classify signal type
- identify risks and unknowns
- generate verification tasks

All outputs must pass Zod validation before persistence.

### `src/lib/signals`

Owns signal lifecycle and Signal Inbox behavior.

Responsibilities:

- signal CRUD
- status transitions
- priority calculation
- source credibility and evidence strength display
- saved filters
- bulk archive/track actions
- signal detail drawer data

### `src/lib/evidence`

Owns claim-evidence relationships.

Rules:

- A factual claim cannot be marked as a fact without evidence.
- Evidence must store quote, source URL, document id, and relevance.
- Missing evidence must be represented as an evidence gap, not silently ignored.

### `src/lib/verification`

Owns verification tasks and results.

Responsibilities:

- generate playbook tasks
- task status transitions
- owner and due time fields
- result recording
- signal status update
- evidence-strength update
- audit log entry

Verification results:

- reinforces
- weakens
- disproves
- remains unknown

### `src/lib/theses`

Owns watchlist and thesis tracking.

Responsibilities:

- watchlist items
- thesis CRUD
- invalidation criteria
- thesis impact linking
- evidence support/weakening views
- review cadence

### `src/lib/research-cards`

Owns research card generation and review.

Responsibilities:

- generate editable card drafts
- separate facts, evidence, analysis, risks, unknowns, next signals, user notes
- run hallucination review
- run recommendation-boundary review
- export card to Markdown

### `src/lib/decisions`

Owns user-authored decision notes.

Rules:

- AI may structure notes but cannot select the decision.
- Notes should support "no action" as a first-class decision type.
- Notes must link back to evidence and thesis state at the time of writing.

### `src/lib/digest`

Owns weekly digest export.

Responsibilities:

- select reviewed cards
- group by sector, watchlist item, thesis impact, and risk severity
- render Markdown
- preserve source links and evidence references

### `src/lib/guardrails`

Owns safety checks.

Responsibilities:

- detect recommendation language
- block unsupported factual claims
- preserve unknowns
- enforce weak-source labeling
- create warnings for RunCard

## 6. Data Model Design

Use Prisma models with explicit enum-like string fields or Prisma enums.

Prefer Prisma enums for stable workflow states and source types. Prefer JSON only for flexible metadata, not primary workflow state.

### Core Models

```text
Source
Document
WatchlistItem
Thesis
ScoutProfile
ScoutQuery
ScoutRun
RetrievedItem
Signal
Claim
Evidence
EvidenceGap
VerificationTask
ThesisImpact
ResearchCard
DecisionNote
DigestExport
RunCard
AuditLog
```

### Important Relationships

```text
Source 1 -> many Document
Source 1 -> many RetrievedItem
ScoutProfile 1 -> many ScoutQuery
ScoutProfile 1 -> many ScoutRun
ScoutRun 1 -> many RetrievedItem
RetrievedItem 0/1 -> many Signal
Signal 1 -> many Claim
Claim 1 -> many Evidence
Signal 1 -> many EvidenceGap
Signal 1 -> many VerificationTask
Thesis many -> many WatchlistItem
Claim many -> many Thesis through ThesisImpact
Signal 1 -> many ResearchCard
ResearchCard 1 -> many DecisionNote
RunCard 1 -> many AuditLog
```

### Status Fields

Signal status:

- unreviewed
- early_signal
- needs_corroboration
- partially_corroborated
- official_response_found
- formally_confirmed
- weakened
- disproven
- archived

Verification task status:

- open
- in_progress
- completed
- blocked
- archived

Verification result:

- reinforces
- weakens
- disproves
- remains_unknown

Thesis status:

- exploring
- active
- under_review
- weakened
- strengthened
- invalidated
- archived

Research card status:

- draft
- review_failed
- ready
- exported
- archived

### Source Credibility vs Evidence Strength

These must remain separate.

Source credibility answers:

"How reliable is this source in general?"

Evidence strength answers:

"How strongly does the current evidence support this specific signal or claim?"

Recommended score ranges:

- 0-39 weak
- 40-59 moderate but needs corroboration
- 60-79 useful with partial support
- 80-100 strong

Credibility labels should not imply trading action.

## 7. Data Pipeline

### Manual Signal Path

```text
User submits text or URL
  -> Ingestion creates Document
  -> Extraction creates Signal + Claims + Evidence + EvidenceGaps
  -> Verification playbook creates VerificationTasks
  -> Signal appears in Signal Inbox
```

### Active Scout Path

```text
ScoutProfile
  -> ScoutQuery
  -> ScoutRun
  -> SourceAdapter search
  -> RetrievedItem
  -> relevance screening
  -> Document when full content is fetched
  -> Signal extraction
  -> VerificationTasks
  -> Signal Inbox
```

### Verification Path

```text
VerificationTask updated
  -> Evidence attached or gap remains
  -> Signal evidence strength recalculated
  -> Signal status updated
  -> ThesisImpact updated if user approves
  -> AuditLog written
```

### Research Card Path

```text
Reviewed Signal
  -> ResearchCard draft
  -> Guardrail review
  -> User edits and confirms
  -> Digest export
```

## 8. Source Adapter Strategy

### MVP Source Policy

The system should only retrieve from:

- public web pages
- user-submitted URLs
- user-submitted text
- public RSS or feed-like pages
- public official databases where access is allowed

The system should not retrieve from:

- private groups
- paid research terminals
- broker research systems
- pages requiring user credentials
- sources whose terms prohibit automated access

### Adapter Rollout

Phase 1 adapters:

- manual text
- manual URL
- generic public HTML
- RSS/feed
- configured search page

Phase 2 adapters:

- CNINFO announcement search
- 深交所互动易 search/snapshot
- 上证 e 互动 search/snapshot
- China Government Procurement search
- patent public service search
- company IR page watcher

Phase 3 adapters:

- recruitment keyword monitor
- industry media monitor
- local government project page watcher
- tender/bidding page watcher

## 9. LLM Design

Use an OpenAI-compatible LLM abstraction.

### LLM Client

`src/lib/llm/client.ts` should hide provider differences.

Inputs:

- model
- messages
- schema name
- temperature
- max tokens
- run metadata

Outputs:

- raw text
- parsed JSON if applicable
- model metadata
- usage metadata if available

### Prompt Files

Keep prompts separate and versioned:

```text
src/prompts/
  generate-scout-queries.ts
  screen-retrieved-items.ts
  extract-signals.ts
  extract-claims.ts
  generate-verification-tasks.ts
  map-thesis-impact.ts
  generate-research-card.ts
  review-boundary.ts
  review-hallucination.ts
```

Each prompt should export:

- prompt id
- prompt version
- system message
- input builder
- output schema

### RunCard

Every AI-assisted run should create a RunCard.

RunCard stores:

- run type
- prompt id and version
- model and provider
- input document/retrieved item/signal ids
- output schema version
- validation result
- warnings
- error message
- created artifacts

## 10. Scoring And Prioritization

### Source Credibility

Initial score should be rule-based.

Suggested default scores:

- official exchange disclosure: 85-95
- company announcement: 80-95
- government project/procurement/patent source: 75-90
- exchange investor Q&A: 40-65
- recruitment source: 45-65
- industry media: 35-70
- community/social: 10-40
- manual note: depends on user-provided source type, default 20-50

### Evidence Strength

Evidence strength is claim-specific or signal-specific.

Inputs:

- number of independent evidence records
- source credibility of evidence
- quote relevance
- whether official confirmation exists
- whether contradictory evidence exists
- whether key evidence gaps remain
- time continuity

### Priority

Signal priority should be deterministic first.

Inputs:

- freshness
- user watchlist match
- linked active thesis
- evidence gap clarity
- evidence strength
- source credibility
- sector importance
- duplication status

Priority:

- P1: urgent review
- P2: track in queue
- P3: low priority or archive candidate

## 11. Frontend Architecture

Use the accepted Open Design second version as the UI reference.

Recommended page order for implementation:

1. Signal Inbox
2. Verification Queue
3. Sources
4. Active Scout
5. Thesis Detail
6. Research Card
7. Dashboard

Reason:

Signal Inbox, Verification Queue, and Sources are the operational core. Dashboard becomes meaningful only after data exists.

### App Routes

```text
src/app/
  page.tsx
  signals/page.tsx
  verification/page.tsx
  sources/page.tsx
  scout/page.tsx
  watchlist/page.tsx
  theses/[id]/page.tsx
  research-cards/[id]/page.tsx
  digest/page.tsx
```

### Component Structure

```text
src/components/
  app-shell/
  ui/
  signals/
  verification/
  sources/
  scout/
  theses/
  research-cards/
```

Use server components for page data loading.

Use client components for:

- table filters
- bulk selection
- drawers
- editable forms
- Run Scout button
- Markdown copy actions

### UI Implementation Notes

- Keep cards compact with 8px or smaller radius.
- Use dense tables for operational pages.
- Keep Signal Inbox as the main workbench.
- Avoid landing-page composition.
- Avoid trading terms such as buy, sell, hold, target price, or position recommendation.
- Add "Demo data" label if using real company names in seeded examples.

## 12. Server Actions And Route Handlers

Use server actions for internal UI mutations:

- create/update source
- create manual signal
- update signal status
- create verification task
- record verification result
- create thesis
- generate research card from reviewed signal

Use route handlers for:

- job run endpoints if needed
- script-triggered scout runs
- future webhooks
- JSON export endpoints

Use scripts for CLI/manual operations:

```text
scripts/
  seed.ts
  run-scout.ts
  ingest-document.ts
  extract-signals.ts
  generate-digest.ts
```

## 13. Error Handling

### Source And Ingestion Errors

Store errors instead of dropping them.

Each failed retrieval should record:

- source id
- attempted URL/query
- error message
- HTTP status if available
- retriable boolean
- next retry time

### LLM Errors

If LLM output fails validation:

- store RunCard as failed
- keep raw output for debugging if safe
- do not persist invalid domain records
- show validation warning in admin UI

### Verification Errors

If a task cannot be completed:

- mark as blocked
- store blocker reason
- preserve evidence gaps
- do not upgrade signal state

## 14. Testing Strategy

### Unit Tests

Add tests for pure functions:

- source credibility scoring
- evidence strength scoring
- priority calculation
- status transitions
- recommendation-language detector
- URL normalization and content hash
- Zod schema validation

### Integration Tests

Add tests for:

- creating signal from manual text
- creating signal from URL document
- generating verification tasks
- recording verification result
- creating research card

### UI Smoke Tests

After Playwright is added later:

- Signal Inbox renders
- row click opens drawer
- filters work
- Verification Queue result update works
- Research Card Markdown export works

Do not block early MVP on full browser automation, but keep component boundaries testable.

## 15. Security And Compliance Controls

### Secrets

Use environment variables only.

No API keys, cookies, paid-source credentials, or internal tokens should be hardcoded.

### Source Access

The product must not bypass source access controls.

For protected documents, user may paste content manually if they have rights to use it, but the system should mark the source type and provenance clearly.

### Recommendation Boundary

Guardrail checks should flag:

- buy
- sell
- hold
- target price
- position size
- allocation
- leverage
- short
- execution instruction

Flagged content should require editing before the card can be marked ready.

### Auditability

Important state changes should create AuditLog rows:

- signal status changes
- verification result changes
- evidence strength changes
- thesis impact changes
- research card status changes
- decision note creation

## 16. Phased Implementation

### Phase 1: Domain Foundation

Goal:

Create durable data model, enums, seed data, and UI shell aligned with the accepted design.

Includes:

- Prisma schema
- Source, WatchlistItem, Thesis, Signal, Claim, Evidence, VerificationTask
- seed script with demo data
- app shell and navigation
- Signal Inbox static/dynamic hybrid page

### Phase 2: Manual Signal Workflow

Goal:

Let users submit a URL or text and process it into a Signal with claims, evidence gaps, and verification tasks.

Includes:

- manual signal form
- ingestion service
- LLM extraction service with Zod schemas
- verification task generation
- Signal Inbox drawer
- RunCard records

### Phase 3: Verification Queue

Goal:

Make verification the main evidence-quality loop.

Includes:

- task queue
- result recording
- evidence attachment
- evidence strength recalculation
- status transitions
- audit log

### Phase 4: Sources

Goal:

Manage public source registry and source credibility.

Includes:

- source CRUD
- source health
- source credibility rules
- public HTML/RSS/manual adapters

### Phase 5: Active Signal Scout

Goal:

Find public candidate signals from selected sources and profiles.

Includes:

- scout profiles
- query templates
- manual Run Scout
- ScoutRun and RetrievedItem records
- dedupe and relevance screening
- candidate signal extraction

### Phase 6: Thesis And Research Cards

Goal:

Connect verified signals to investment research assumptions and produce editable cards.

Includes:

- thesis detail page
- thesis impact mapping
- research card generation
- hallucination and boundary review
- decision notes

### Phase 7: Digest And Dashboard

Goal:

Export useful weekly digests and make the Dashboard data-driven.

Includes:

- Markdown digest export
- dashboard metrics
- radar backed by real counts and scores
- timeline of signal status transitions

## 17. Implementation Risks

### Source Reliability

Public sources may change markup, block automation, or lack stable APIs.

Mitigation:

- store adapter errors
- keep manual submission path first-class
- add source health monitoring
- avoid building broad crawler assumptions

### LLM Hallucination

Extraction may over-claim or infer unsupported relationships.

Mitigation:

- atomic claim schema
- evidence quote requirement
- hallucination review
- human review before status upgrade

### Product Scope Creep

It is easy to drift toward terminal, trading, or portfolio features.

Mitigation:

- keep no broker connection
- no target price
- no position sizing
- no buy/sell/hold output
- prioritize Signal Inbox and Verification Queue

### Data Model Overgrowth

The model is broad for an MVP.

Mitigation:

- implement in phases
- use nullable fields and simple enums where appropriate
- avoid graph database until industrial-chain graph complexity is proven

## 18. Recommended First Implementation Slice

The first implementation slice should be:

1. Prisma schema for core entities.
2. Seed data matching the accepted UI prototype.
3. App shell with accepted dark console design.
4. Signal Inbox page backed by database data.
5. Signal detail drawer with claims, evidence gaps, and verification tasks.
6. Sources page backed by database data.
7. Verification Queue page backed by database data.

Do not implement LLM extraction or Active Scout in the first code slice.

Reason:

The first slice should prove that the product objects, UI, and workflow are coherent before adding probabilistic AI behavior.

## 19. Approval Gate

After this document is reviewed and approved, create a separate implementation plan.

The implementation plan should break Phase 1 into small tasks with:

- files to create or edit
- database migration steps
- tests to add
- verification commands
- manual UI checks

