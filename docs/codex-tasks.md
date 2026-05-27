# Codex Task List

## General instruction template

Use this template for every Codex task:

```text
Read AGENTS.md and follow it strictly.

Task:
[Describe one specific task.]

Requirements:
- [Specific implementation requirement]
- [Specific implementation requirement]

Business rules:
- [Any product-specific rule]

Out of scope:
- [What not to implement]

Acceptance criteria:
- [How I can verify the task]
- npm run build passes
- tests pass if tests exist

After implementation:
- Explain what changed.
- List commands to verify.
- Mention limitations.
```

## Task 1: Initialize codebase

```text
Read AGENTS.md and follow it strictly.

Create the initial codebase for an internal vertical industry intelligence subscription tool.

Use:
- Next.js App Router
- TypeScript
- Tailwind CSS
- Prisma
- PostgreSQL
- Zod

Set up:
- .env.example
- README.md
- basic app layout
- npm scripts: dev, build, lint, prisma:generate, prisma:migrate
- placeholder admin home page

Do not implement business features yet.

Acceptance criteria:
- npm install succeeds
- npm run dev starts the app
- npm run build succeeds
- README explains local setup
- No secrets are hardcoded
```

## Task 2: Implement Prisma schema

```text
Read AGENTS.md and follow it strictly.

Implement the initial Prisma schema for the intelligence workflow.

Models:
- Source
- Document
- Event
- EventEvidence
- IntelCard
- DigestExport

Use docs/data-model.md as the source of truth.

Also:
- Add a seed script with 5 example sources.
- Add README instructions for migration and seed.
- Add pure helper for credibility label mapping.
- Add tests for credibility label mapping.

Acceptance criteria:
- npx prisma migrate dev works
- seed script inserts sample sources
- tests pass
```

## Task 3: Source management UI

```text
Read AGENTS.md and follow it strictly.

Build the Source management admin UI.

Features:
- list sources
- create source
- edit source
- enable/disable source

Fields:
- name
- url
- type
- credibility
- enabled

Requirements:
- validate input with Zod
- keep UI simple
- show empty state
- show error state

Out of scope:
- crawling
- document ingestion
- authentication

Acceptance criteria:
- I can create, edit, list, enable, and disable sources
- npm run build passes
```

## Task 4: Document ingestion MVP

```text
Read AGENTS.md and follow it strictly.

Implement minimal document ingestion.

Requirements:
- Add scripts/crawl-once.ts.
- Read enabled sources from the database.
- For MVP support RSS feeds and simple HTML pages.
- Extract title, URL, publishedAt, and clean text.
- Deduplicate by URL and content hash.
- Save new documents to Document table.
- Log fetched, skipped, saved, and failed counts.
- One failed source must not crash the whole run.

Out of scope:
- full crawler
- anti-bot handling
- authenticated sources
- large-scale scheduling

Acceptance criteria:
- npm run crawl:once ingests documents from sample sources
- duplicate URLs are skipped
- failed sources are logged
```

## Task 5: Document admin page

```text
Read AGENTS.md and follow it strictly.

Build the Documents admin page.

Features:
- list documents
- filter by source
- show title, source, publishedAt, fetchedAt, extractionStatus
- view document detail
- show clean text preview
- show source URL

Acceptance criteria:
- ingested documents are visible
- document detail page shows content and metadata
- npm run build passes
```

## Task 6: Event extraction

```text
Read AGENTS.md and follow it strictly.

Implement LLM-based event extraction from documents.

Requirements:
- Add an OpenAI-compatible LLM client abstraction.
- Add prompts/extract-events.ts.
- Add Zod schema for LLM output.
- Extract:
  - title
  - summary
  - eventType
  - entities
  - occurredAt
  - facts
  - unknowns
  - evidenceQuotes
- The prompt must forbid unsupported claims.
- If document has no meaningful event, return empty array.
- Add scripts/extract-events.ts to process pending documents.

Acceptance criteria:
- running the script creates candidate events
- every event has linked evidence
- invalid LLM JSON is handled safely
- npm run build passes
```

## Task 7: Scoring

```text
Read AGENTS.md and follow it strictly.

Implement credibility and importance scoring.

Credibility:
- Use source policy from docs/source-policy.md.
- Prefer rule-based scoring.
- Do not let LLM upgrade credibility beyond evidence.

Importance:
- Score 0-100.
- Consider industry impact, novelty, source credibility, and business relevance.
- LLM may propose importance with explanation.

Requirements:
- add pure scoring functions
- add tests
- display scores in event list

Acceptance criteria:
- tests pass
- candidate events have credibility and importance scores
```

## Task 8: Editorial review queue

```text
Read AGENTS.md and follow it strictly.

Build the editorial review queue.

Features:
- list candidate events ordered by importance score
- show title, summary, credibility, importance, evidence, unknowns
- approve event
- reject event
- mark reviewing
- edit facts, analysis, risks, unknowns, nextSignals

Out of scope:
- auto publishing
- user roles

Acceptance criteria:
- editor can approve and reject events
- approved events become available for card generation
- rejected events are hidden from default queue
```

## Task 9: Intelligence card generation

```text
Read AGENTS.md and follow it strictly.

Implement intelligence card generation from approved events.

Requirements:
- Add prompts/generate-card.ts.
- Generate Markdown with required sections from docs/intel-card-template.md.
- LLM must only use Event and Evidence fields.
- Save card as draft.
- Add card detail page with Markdown preview.

Acceptance criteria:
- approved event can generate draft card
- card contains facts, evidence, why it matters, unknowns, next signals, credibility
- npm run build passes
```

## Task 10: Hallucination review

```text
Read AGENTS.md and follow it strictly.

Implement hallucination review for draft intelligence cards.

Input:
- card draft
- linked event
- linked evidence documents

Output:
- pass/fail
- issues
- suggested edits

Check:
- unsupported facts
- over-claiming
- missing uncertainty
- title exaggeration
- mismatch between source and conclusion
- missing evidence
- unclear data definition when numbers are used

Do not auto-publish.

Acceptance criteria:
- review result is stored on IntelCard
- failed cards are marked review_failed
- passed cards can be marked ready
```

## Task 11: Digest export

```text
Read AGENTS.md and follow it strictly.

Implement Markdown digest export.

Features:
- select date range
- select ready cards
- group by credibility:
  - confirmed events
  - high-confidence changes
  - early signals
  - rumors or downgraded information
- generate Markdown digest
- save DigestExport record

Acceptance criteria:
- editor can generate a weekly Markdown digest
- digest can be copied manually
- no automatic publishing
```
