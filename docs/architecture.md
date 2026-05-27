# Architecture

## MVP architecture

Use a simple full-stack application.

Recommended:

```text
Next.js App Router
  ├─ Admin UI
  ├─ Server actions / API routes
  ├─ Prisma data access
  ├─ LLM extraction services
  └─ Scripts for ingestion and digest export

Supabase PostgreSQL
  ├─ sources
  ├─ documents
  ├─ events
  ├─ event_evidence
  ├─ intel_cards
  └─ digest_exports
```

## Main modules

### Source module

Responsible for:

- creating sources
- updating source metadata
- enabling/disabling sources
- storing source credibility

### Ingestion module

Responsible for:

- reading enabled sources
- fetching RSS or simple HTML pages
- extracting document text
- deduplicating by URL and content hash
- saving documents

MVP should not build a full crawler.

### Extraction module

Responsible for:

- taking a document
- asking the LLM to extract candidate events
- validating LLM JSON output with Zod
- linking evidence quotes to the source document
- saving events and event evidence

### Scoring module

Responsible for:

- assigning credibility score
- assigning importance score
- explaining scoring factors

Credibility should be rule-based first.

### Review module

Responsible for:

- listing candidate events
- allowing manual approval/rejection
- allowing edits
- preserving evidence

### Card generation module

Responsible for:

- generating intelligence card drafts
- running hallucination review
- saving draft cards

### Digest module

Responsible for:

- selecting approved/published cards
- grouping them by confidence
- exporting Markdown

## Data flow

```text
Source
  ↓ crawl-once
Document
  ↓ extract-events
Event + EventEvidence
  ↓ score
Review Queue
  ↓ approve
IntelCard draft
  ↓ hallucination review
Ready Card
  ↓ generate-digest
Markdown Digest
```

## Suggested directory structure

```text
signaldesk/
  app/
    admin/
      page.tsx
      sources/
      documents/
      events/
      review/
      cards/
      digest/
  components/
  lib/
    db.ts
    llm/
      client.ts
      schemas.ts
    sources/
    ingestion/
    extraction/
    scoring/
    review/
    cards/
    digest/
  prisma/
    schema.prisma
  prompts/
    extract-events.ts
    generate-card.ts
    review-card.ts
  scripts/
    crawl-once.ts
    extract-events.ts
    generate-digest.ts
  docs/
  AGENTS.md
  README.md
```

## LLM usage boundaries

LLM should be used for:

- extraction
- classification
- summarization
- drafting
- hallucination review

LLM should not be used for:

- final approval
- publishing
- credibility upgrades without evidence
- inventing missing fields
- deciding legal/financial advice

## MVP simplicity rules

Use scripts before introducing a queue.

Use admin pages before building public UX.

Use manual approval before automation.

Use Supabase PostgreSQL before adding specialized infrastructure.

## Supabase database configuration

SignalDesk uses Prisma against Supabase Postgres. Keep two connection strings:

- `DATABASE_URL`: runtime Prisma Client connection through Supavisor
  transaction pooling, usually port `6543`, with `pgbouncer=true`.
- `DIRECT_URL`: direct/session connection for Prisma Migrate and administrative
  Prisma commands, usually port `5432`.

Never commit real Supabase database passwords, anon keys, service role keys, or
pooler credentials. `.env.example` must contain placeholders only.

Use pgvector later only if semantic search becomes necessary.
