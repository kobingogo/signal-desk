# MVP Roadmap

## Phase 0: Documentation and project setup

Goal:

Create the project constitution and initial codebase.

Deliverables:

- AGENTS.md
- product docs
- initial Next.js app
- Prisma setup
- PostgreSQL connection
- placeholder admin page

Acceptance:

- app runs locally
- build passes
- docs exist

## Phase 1: Source management

Goal:

Allow editor to manage trusted sources.

Features:

- list sources
- create source
- edit source
- enable/disable source
- assign credibility

Acceptance:

- editor can manage sources from admin UI
- input validation exists
- seed script adds sample sources

## Phase 2: Document ingestion

Goal:

Ingest raw documents.

Features:

- crawl enabled RSS sources
- manually add a URL
- fetch simple HTML content
- deduplicate by URL and content hash
- save raw document

Acceptance:

- script can ingest sample sources
- failed source does not crash entire run
- documents appear in admin UI

## Phase 3: Event extraction

Goal:

Extract candidate events from documents.

Features:

- LLM extraction prompt
- structured JSON response
- Zod validation
- evidence quote extraction
- event and evidence persistence

Acceptance:

- running extraction creates candidate events
- each event has evidence
- unsupported documents can return empty events

## Phase 4: Scoring

Goal:

Score credibility and importance.

Features:

- rule-based credibility score
- importance score
- explanation of scoring factors

Acceptance:

- tests cover credibility mapping
- events display score in review queue

## Phase 5: Editorial review

Goal:

Let human editor approve or reject events.

Features:

- review queue
- evidence display
- approve/reject/reviewing actions
- editable event fields

Acceptance:

- editor can approve and reject events
- rejected events are hidden by default
- approved events can be used for card generation

## Phase 6: Card generation

Goal:

Generate publishable intelligence cards.

Features:

- card generation prompt
- hallucination review prompt
- draft/ready/review_failed statuses

Acceptance:

- approved event can generate a card
- card contains required sections
- review result is stored

## Phase 7: Digest export

Goal:

Export Markdown digest.

Features:

- select date range
- group cards by credibility
- export Markdown

Acceptance:

- editor can generate weekly digest
- digest can be copied into newsletter, Feishu, or WeChat manually
