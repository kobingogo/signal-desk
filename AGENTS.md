# AGENTS.md

## Project

SignalDesk is an internal tool for producing vertical industry intelligence subscriptions.

The product ingests trusted sources, stores original documents, extracts factual candidate events, scores credibility and importance, lets a human editor review them, and generates publishable intelligence cards and Markdown digests.

## Product intent

This is not a generic AI writing tool.

This is an evidence-first intelligence workflow:

Source → Document → Event → Evidence → Editorial Review → Intelligence Card → Digest Export

The core value is trustworthy, traceable, high-quality industry intelligence.

## MVP scope

Build an internal admin tool with:

1. Source management
2. Document ingestion
3. Candidate event extraction
4. Credibility and importance scoring
5. Editorial review queue
6. Intelligence card generation
7. Markdown digest export

## Out of scope for MVP

Do not implement:

- User registration or authentication
- Payments
- Multi-tenant billing
- Public marketing site
- Mobile app
- Complex permissions
- Fully automated publishing
- Social media auto-posting
- Investment advice
- Stock trading recommendations
- Large-scale crawler infrastructure
- Browser extension
- Native desktop app

## Core principle

Do not build a fully autonomous publishing system.

AI may help with:

- content extraction
- summarization
- classification
- credibility and importance scoring
- drafting intelligence cards
- reviewing for hallucination risk
- generating Markdown digests

AI must not:

- publish without human approval
- invent facts
- produce claims without evidence
- mix facts and analysis without labeling
- upgrade credibility without supporting evidence
- silently discard uncertainty
- make investment recommendations

## Tech stack

Use:

- Next.js App Router
- TypeScript
- Tailwind CSS
- Prisma
- PostgreSQL
- Zod
- OpenAI-compatible LLM abstraction

MVP may use simple scripts instead of a full job queue.

Prefer simple, readable code over clever abstractions.

## Data model principles

Every candidate event must have at least one linked evidence document.

Every intelligence card must be traceable to:

- original source
- source credibility
- source URL
- original document
- evidence quote
- generated event
- editor status

## Credibility rules

Credibility score:

5 = official or regulatory confirmation  
4 = two or more independent high-quality sources  
3 = one credible source  
2 = market signal only  
1 = rumor or unclear source  

Never upgrade credibility without evidence.

If there is only one weak source, classify it as an early signal or rumor.

## Content rules

Separate the following fields:

- facts
- evidence
- analysis
- unknowns
- next signals

Do not present assumptions as facts.

If source quality is weak, mark the event as an early signal or rumor.

If something is not directly supported by evidence, place it in `unknowns` or remove it.

## Hallucination prevention

LLM output must be treated as a draft.

Any LLM-generated structured data must be validated with Zod.

Any LLM-generated intelligence card must pass a hallucination review step before it can be marked ready.

The hallucination review should check:

- unsupported facts
- over-claiming
- missing uncertainty
- title exaggeration
- mismatch between source and conclusion
- missing evidence
- unclear data definition when numbers are used

## Coding rules

- Add types for all public functions.
- Add Zod validation for external inputs and LLM responses.
- Keep LLM prompts in separate files or constants.
- Add tests for pure functions.
- Do not hardcode API keys.
- Update README when changing setup or scripts.
- Do not expand scope without explicit instruction.
- Prefer small, composable modules.
- Keep UI minimal but usable.
- Favor explicit names over abbreviations.

## Development workflow

For each task:

1. Read this file first.
2. Read relevant docs in `/docs`.
3. Implement only the requested scope.
4. Add tests where appropriate.
5. Run build/lint/tests if available.
6. Explain what changed and how to verify it.

## Definition of done

A feature is done only if:

- it matches the requested scope
- it has basic validation
- it has reasonable error handling
- it does not break existing flows
- it can be verified with clear commands or UI steps
- it keeps the evidence-first product principle intact
