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
- PostgreSQL
- Zod
- OpenAI-compatible LLM abstraction

## Local setup

Copy the example environment file and set `DATABASE_URL` for a local
PostgreSQL database:

```bash
cp .env.example .env
npm install
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
npm run dev
```

Useful verification commands:

```bash
npm test
npm run lint
npm run build
```

## Seed demo data

After configuring `DATABASE_URL`, run:

```bash
npm run prisma:migrate
npm run prisma:seed
```

The seed creates demo A-share industrial-chain sources, signals, verification
tasks, theses, and one research card for the Phase 1 UI.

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
