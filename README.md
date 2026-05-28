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
  queries, usually port `6543`, with `pgbouncer=true`.
- `DIRECT_URL`: direct/session URL for Prisma Migrate and administrative Prisma
  commands, usually port `5432`.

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

## Document ingestion MVP

Run one ingestion pass over enabled sources:

```bash
npm run crawl:once
```

The script supports simple RSS feeds and simple HTML pages. It stores the
original cleaned document text, links it back to the source, deduplicates by
URL and content hash, and logs fetched, saved, skipped, and failed counts.
One failed source is marked as failed but does not stop the whole run.

## Documentation

Read these files before implementation:

- `AGENTS.md`
- `docs/product.md`
- `docs/architecture.md`
- `docs/data-model.md`
- `docs/source-policy.md`
- `docs/intel-card-template.md`
- `docs/mvp-roadmap.md`
- `docs/codex-tasks.md`
