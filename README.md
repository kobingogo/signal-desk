# SignalDesk

SignalDesk is an internal tool for producing vertical industry intelligence subscriptions.

It helps an editor collect trusted sources, ingest documents, extract candidate events, review evidence, generate intelligence cards, and export Markdown digests.

## MVP goal

The MVP is an internal workflow tool, not a public SaaS.

The first usable version should support:

1. Manage sources
2. Ingest documents
3. Extract candidate events
4. Score credibility and importance
5. Review events manually
6. Generate intelligence cards
7. Export Markdown digest

## Product philosophy

SignalDesk is evidence-first.

Every published intelligence card should answer:

- What happened?
- What evidence supports it?
- Why does it matter?
- What is still uncertain?
- What should we watch next?
- How credible is this?

## Recommended stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- Prisma
- Supabase PostgreSQL
- Zod
- OpenAI-compatible LLM abstraction

## Local setup

Create a Supabase project, then copy the example environment file and fill in
the database connection strings from the Supabase dashboard:

```bash
cp .env.example .env
npm install
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
npm run dev
```

Use two database URLs:

- `DATABASE_URL`: Supavisor transaction pooler URL for Prisma Client runtime
  queries, usually port `6543`, with `pgbouncer=true`. Use a small runtime
  pool such as `connection_limit=5`; `connection_limit=1` can time out in
  Next.js dev when multiple page/action requests overlap.
- `DIRECT_URL`: direct/session URL for Prisma Migrate and administrative Prisma
  commands, usually port `5432`. This can stay at `connection_limit=1`.

Do not put Supabase service role keys, database passwords, or other real
secrets in `.env.example` or committed files. Keep them only in local `.env`
files or deployment secrets.

For Supabase, `npm run prisma:migrate` uses `prisma migrate deploy` to apply
existing migration files. `prisma migrate dev` is kept as
`npm run prisma:migrate:dev` for local development databases where Prisma can
create/use a shadow database.

## LLM provider setup

SignalDesk uses an OpenAI-compatible chat completions abstraction. It is not
locked to OpenAI. Configure the provider in `.env`:

```bash
LLM_PROVIDER="deepseek"
LLM_API_KEY="your-provider-api-key"
LLM_BASE_URL="https://api.deepseek.com"
LLM_MODEL="deepseek-chat"
```

For OpenAI-compatible providers, `LLM_BASE_URL` should be the API root, not the
full `/chat/completions` URL. The app appends `/chat/completions` internally.

Legacy `OPENAI_API_KEY` and `OPENAI_BASE_URL` are still accepted as fallbacks,
but new configuration should use `LLM_API_KEY` and `LLM_BASE_URL`.

Useful verification commands:

```bash
npm test
npm run lint
npm run build
```

## Seed demo data

After configuring `DATABASE_URL` and `DIRECT_URL`, run:

```bash
npm run prisma:migrate
npm run prisma:seed
```

The seed creates demo A-share industrial-chain sources, signals, verification
tasks, theses, and one research card for the Phase 1 UI.

Seeded records are marked as `DEMO` data. Newly created sources default to
`REAL`, while documents without a linked source are marked as `MANUAL`. Use the
data-origin filters in `/sources`, `/documents`, and `/signals` to keep demo
data separate from real research material.

## Real source presets

Open `/sources` and click `Install Real Sources` to import the first real-source
preset pack for the A-share focus sectors: AI hardware, semiconductor,
robotics, and commercial aerospace.

The preset pack uses public official or semi-official entry points such as
exchange disclosures, investor Q&A, government policy sites, procurement
platforms, and patent/publication sources. Imports are deduplicated by URL and
created as `REAL` sources with `ACTIVE` sync status.

This does not mean downstream documents or signals are automatically verified.
Retrieved content must still be saved as `Document`, extracted into candidate
signals, reviewed by an editor, and kept traceable to original evidence.

## Document ingestion MVP

Run one ingestion pass over enabled sources:

```bash
npm run crawl:once
```

The script supports simple RSS feeds and simple HTML pages. It stores the
original cleaned document text, links it back to the source, deduplicates by
URL and content hash, and logs fetched, saved, skipped, and failed counts.
One failed source is marked as failed but does not stop the whole run.

## Candidate signal extraction

After documents are stored, run one LLM extraction pass:

```bash
npm run extract:events
```

The script reads documents that have not yet produced claims, calls the
configured OpenAI-compatible model, validates the JSON response with Zod, and
creates candidate `Signal`, `Claim`, `Evidence`, and `EvidenceGap` records.
Every created signal must retain at least one evidence quote that appears in
the original document text. Invalid model JSON or unsupported extracted claims
mark only that document as failed or `no_event`; the rest of the run continues.

You can limit a run while testing:

```bash
npm run extract:events -- --limit=3
```

You can also add a document manually from the admin UI:

```text
/documents/new
```

Submit a public article URL to let the app fetch a simple HTML page, or paste
the original announcement, article excerpt, research note excerpt, or
industrial-chain message into the manual form. The app stores the result as a
normal `Document`, deduplicates by URL and content hash, and keeps it available
for the same `npm run extract:events` workflow. If a page blocks fetching or
does not expose enough readable text, use the manual paste fallback.

For a single manually added document, open its detail page and click
`Extract Candidate Signals`. The page action uses the same extraction service as
the CLI script, validates model JSON with Zod, and only creates signals when at
least one evidence quote can be traced back to the original document text.

## Active Scout

Open `/scout` to create a Scout Profile for selected sectors, companies,
industrial-chain nodes, keywords, and source types. Creating a profile also
creates editable `ScoutQuery` records.

Generated queries are visible under each profile. Disable noisy queries before
running the profile; only enabled queries are used by `Run Scout`.

Click `Run Scout` to run a controlled manual retrieval pass over enabled
sources that match the query source types. The run stores matching pages or RSS
items as `RetrievedItem` records first. Retrieved items do not become candidate
signals automatically.

Triage retrieved items from `/scout`:

- `Save Document` stores the retrieved content as a normal `Document`.
- `Dismiss` marks the item as noise while keeping it available for source
  quality review.
- Duplicate content is marked as `DUPLICATE` and links to the existing
  document.

After saving a retrieved item as a document, use the existing document
extraction flow to create candidate signals. This keeps the workflow evidence
first:

```text
Scout Profile -> Scout Query -> Retrieved Item -> Document -> Signal Inbox
```

## Verification task generation

Open `/signals`, select a candidate signal, and use `Generate Tasks` in the
drawer to turn unresolved evidence gaps into `VerificationTask` records. The
action skips resolved gaps and duplicate active tasks, keeps the tasks linked to
the original signal, and writes `AuditLog` entries for both the signal-level
generation event and each created task. Results are recorded from
`/verification`.

## Markdown digest export

Open `/digest` to select `READY` research cards and generate a Markdown digest.
The digest is saved for manual copy only; the app does not auto-publish to any
external channel. After export, selected cards are marked `EXPORTED`, and
`AuditLog` entries link each exported card back to the saved `DigestExport`.
Saved exports can be reopened from `/digest/[digestId]` to copy the Markdown
again after a page refresh.

## Documentation

Read these files before implementation:

- `AGENTS.md`
- `docs/product.md`
- `docs/architecture.md`
- `docs/data-model.md`
- `docs/source-policy.md`
- `docs/intel-card-template.md`
- `docs/ai-investing-tools-research.md`
- `docs/mvp-roadmap.md`
- `docs/codex-tasks.md`
