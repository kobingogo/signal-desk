# SignalDesk Investor Research Companion Product Spec

Date: 2026-05-26
Status: Draft for review

## 1. Product Definition

SignalDesk is an evidence-first investment research companion for self-directed investors and small investment teams.

It helps users track trusted sources, extract factual claims, attach evidence, maintain investment theses, monitor risk signals, write decision notes, and generate research digests.

SignalDesk does not provide personalized investment advice, trade recommendations, target prices, portfolio allocation, broker execution, or automated trading.

### One-line Positioning

SignalDesk helps serious individual investors and small teams make more disciplined investment decisions by connecting market events to evidence, theses, risks, and reviewable decision records.

### Core Promise

SignalDesk does not tell users what to buy or sell.

It helps users answer:

- What changed?
- What evidence supports it?
- Which thesis does it affect?
- What could disconfirm my view?
- What risks or unknowns remain?
- What did I believe before, and why did I change my mind?

## 2. Product Principles

1. Evidence before interpretation.
2. Claims must be traceable to sources.
3. Facts, analysis, unknowns, risks, and user judgment must stay separate.
4. AI drafts and organizes; humans decide.
5. The product should reduce impulsive decisions, not accelerate trading.
6. Weak sources and early signals must be labeled as such.
7. Decision records should be reviewable after outcomes are known.
8. Compliance boundaries should be product behavior, not only disclaimers.

## 3. Target Users

### Primary ICP

Serious self-directed investors and micro investment teams who already do manual research.

Typical traits:

- Track 10-100 public companies, themes, or industries.
- Read filings, earnings call transcripts, company announcements, expert commentary, and industry news.
- Use spreadsheets, Notion, PDFs, newsletters, or chat tools today.
- Want more discipline around evidence, thesis tracking, and decision review.
- Do not need a high-frequency trading terminal.

### Secondary Users

- Independent research writers.
- Small fund or family office analysts.
- Investment club members.
- Thematic investors focused on a specific industry.
- Founder-investors tracking competitors and public comps.

### Non-target Users

- Users looking for "what should I buy today?"
- Day traders and high-frequency traders.
- Users expecting guaranteed alpha or price predictions.
- Users who need broker execution or portfolio management.
- Public media readers who only want passive news consumption.

## 4. Product Boundary

SignalDesk may provide:

- Evidence-backed summaries.
- Source credibility labels.
- Thesis impact analysis.
- Risk and unknowns identification.
- Contradiction detection.
- Research digests.
- User-authored decision notes.
- Watchlist-based monitoring.

SignalDesk must not provide:

- Buy, sell, or hold recommendations.
- Target prices.
- Position sizing.
- Portfolio allocation.
- Personalized suitability advice.
- Automated trading.
- Broker integration in MVP.
- Claims without evidence.

### Regulatory Design Note

The product should avoid communications that look like retail securities recommendations. The product should frame outputs as research organization, evidence review, and user-owned decision support. This matters because US rules such as SEC Regulation Best Interest and FINRA suitability guidance focus heavily on recommendations to retail customers and customer-specific investment profiles.

Useful references:

- SEC Regulation Best Interest FAQ: https://www.sec.gov/rules-regulations/staff-guidance/trading-markets-frequently-asked-questions/faq-regulation-best
- FINRA Regulation Best Interest: https://www.finra.org/rules-guidance/key-topics/regulation-best-interest
- FINRA Suitability: https://www.finra.org/rules-guidance/key-topics/suitability

## 5. MVP Scope

The MVP should validate one core workflow:

Watchlist -> Sources -> Documents -> Claims -> Evidence -> Thesis Impact -> Research Card -> Decision Note -> Weekly Digest

### MVP Features

1. Watchlist management
   - Add companies, tickers, industries, and themes.
   - Store user-defined reasons for watching.

2. Trusted source management
   - Add source name, URL, type, credibility level, and enabled status.
   - Start with manual URLs, RSS, filings, company pages, and selected media sources.

3. Document ingestion
   - Ingest RSS items, manually added URLs, and copied text.
   - Store original content, source URL, fetched time, and content hash.

4. Claim extraction
   - Use an LLM to extract factual claims from documents.
   - Validate LLM output with Zod.
   - Link each claim to evidence quotes.

5. Thesis tracking
   - Users create investment theses for watchlist items.
   - A thesis states a user-owned assumption, not an AI recommendation.
   - Example: "Company X can expand margins if inference costs keep falling."

6. Thesis impact mapping
   - For each claim or event, classify impact on related theses:
     - supports
     - weakens
     - mixed
     - unrelated
     - needs more evidence

7. Risk and unknowns review
   - Identify missing evidence, contradictory signals, and unresolved questions.
   - Keep risk fields separate from factual claims.

8. Research card generation
   - Generate an editable card with:
     - what changed
     - evidence
     - credibility
     - thesis impact
     - risks
     - unknowns
     - next signals
     - user note area

9. Decision note
   - User records their own decision or non-decision.
   - The system may help draft structure but must not decide.
   - Notes should capture rationale, evidence considered, risks accepted, and review date.

10. Weekly digest export
   - Export a Markdown digest for a user or small team.
   - Group by watchlist item, thesis impact, and risk severity.

### Explicit MVP Non-goals

- No broker connection.
- No live trading.
- No portfolio import.
- No position sizing.
- No personalized trade recommendation.
- No target price generation.
- No public social feed.
- No complex team permissions.
- No large-scale crawler.
- No real-time market terminal.

## 6. Core Data Objects

### WatchlistItem

Represents a company, ticker, sector, industry, theme, product, technology, or regulatory topic the user wants to monitor.

Important fields:

- name
- type
- ticker optional
- description
- status
- user rationale

### Source

Represents a trusted or monitored information source.

Important fields:

- name
- url
- source type
- credibility score
- enabled
- coverage tags

### Document

Represents an ingested source artifact.

Important fields:

- source id
- url
- title
- content
- published time
- fetched time
- content hash
- ingestion status

### Claim

Represents one factual statement extracted from a document.

Rules:

- Every claim must link to at least one evidence record.
- Claims should be atomic enough to review.
- Claims must not contain unsupported analysis.

Important fields:

- statement
- claim type
- entities
- occurred at
- confidence
- status

### Evidence

Represents source-backed proof for a claim.

Important fields:

- document id
- quote
- source URL
- relevance score
- source credibility
- evidence type

### Thesis

Represents a user-owned investment research assumption.

Rules:

- A thesis belongs to the user or team.
- AI may help draft or refine it.
- AI must not convert it into buy or sell advice.

Important fields:

- title
- thesis statement
- linked watchlist items
- status
- confidence label
- invalidation conditions
- review cadence

Recommended statuses:

- exploring
- active
- under review
- weakened
- strengthened
- invalidated
- archived

### ThesisImpact

Links a claim or research card to a thesis.

Important fields:

- thesis id
- claim id or card id
- impact type
- explanation
- evidence coverage

Impact types:

- supports
- weakens
- mixed
- unrelated
- needs more evidence

### ResearchCard

Represents an editable evidence-backed research artifact.

Required sections:

- what changed
- facts
- evidence
- credibility
- thesis impact
- analysis
- risks
- unknowns
- next signals
- user notes

### DecisionNote

Represents a user-authored decision record.

It may contain:

- decision type, including no action
- rationale
- evidence considered
- risks accepted
- thesis changes
- review date

It must not be automatically generated as a trade instruction.

### RunCard

Represents an audit record for AI-assisted processing.

Important fields:

- run type
- input document ids
- prompt version
- model and provider
- output schema version
- validation result
- warnings
- evidence coverage
- generated artifacts

## 7. User Workflows

### Workflow A: Create A Watchlist And Thesis

1. User adds a company, ticker, industry, or theme.
2. User writes why they care.
3. AI suggests a cleaner thesis structure.
4. User approves or edits the thesis.
5. User defines invalidation conditions and next review date.

### Workflow B: Process New Information

1. System ingests documents from trusted sources.
2. AI extracts factual claims.
3. System links claims to evidence quotes.
4. System maps claims to watchlist items and theses.
5. User reviews high-impact cards.
6. User marks impact as support, weaken, mixed, unrelated, or needs more evidence.

### Workflow C: Write A Decision Note

1. User opens a thesis or research card.
2. User reviews evidence, risks, unknowns, and next signals.
3. User writes a decision note.
4. AI may help format the note but cannot choose the decision.
5. The note is saved for future review.

### Workflow D: Weekly Review

1. System groups research cards by watchlist item and thesis.
2. System highlights strengthened, weakened, and unresolved theses.
3. System lists open risks and next signals.
4. User exports Markdown digest.
5. User archives, updates, or schedules thesis reviews.

## 8. AI Behavior

### Allowed AI Tasks

- Extract claims from source documents.
- Summarize source-backed facts.
- Classify claim types.
- Suggest linked watchlist items.
- Suggest thesis impact labels.
- Identify risks and unknowns.
- Draft research cards.
- Draft digest sections.
- Review for unsupported claims.
- Explain source credibility.

### Disallowed AI Tasks

- Recommend buying, selling, holding, shorting, or levering a security.
- Recommend position sizing or allocation.
- Generate target prices as a recommendation.
- Claim certainty without evidence.
- Upgrade credibility without evidence.
- Hide uncertainty.
- Present user-specific portfolio guidance.

### Prompting Rules

Prompts should be kept in separate files or constants.

Every LLM response used for persistence must be validated with Zod.

Every AI-generated research card must pass a hallucination and recommendation-boundary review before it can be marked ready.

## 9. Product Safety And Boundary Controls

### Required Guardrails

1. Recommendation language filter
   - Flag outputs containing buy, sell, hold, target price, position size, allocation, or execution instructions.

2. Evidence coverage check
   - Block claims without evidence from appearing as facts.

3. Weak source labeling
   - Social or rumor sources default to early signal or low credibility.

4. Uncertainty preservation
   - Unknowns cannot be silently removed during generation.

5. Human confirmation
   - User must approve thesis updates and decision notes.

6. Audit trail
   - Store model, prompt version, input ids, validation results, and warnings for AI-generated artifacts.

### Suggested Boundary Copy

Use product copy like:

- "Research aid"
- "Evidence review"
- "Thesis impact"
- "Risks to monitor"
- "Decision note"

Avoid product copy like:

- "AI stock picker"
- "Buy signal"
- "Sell signal"
- "Target price"
- "Recommended position"
- "Guaranteed alpha"

## 10. Architecture

The existing stack remains appropriate:

- Next.js App Router
- TypeScript
- Tailwind CSS
- Prisma
- PostgreSQL
- Zod
- OpenAI-compatible LLM abstraction

### Suggested Modules

```text
src/
  app/
    admin/
    watchlist/
    theses/
    research-cards/
    decisions/
    digest/
  lib/
    db/
    llm/
    sources/
    ingestion/
    extraction/
    evidence/
    theses/
    research-cards/
    decisions/
    guardrails/
    digest/
  prompts/
    extract-claims.ts
    map-thesis-impact.ts
    generate-research-card.ts
    review-boundary.ts
```

### Data Flow

```text
Source
  -> Document
  -> Claim
  -> Evidence
  -> ThesisImpact
  -> ResearchCard
  -> DecisionNote
  -> WeeklyDigest
```

### Implementation Style

Start with simple scripts and server actions.

Do not introduce queues, vector search, real-time streaming, or multi-agent orchestration until the MVP workflow is validated.

## 11. MVP Screen Map

### Dashboard

Shows:

- high-impact updates
- weakened theses
- strengthened theses
- unresolved risks
- upcoming review dates

### Watchlist

Shows:

- watched companies and themes
- latest claims
- linked theses
- open risks

### Thesis Detail

Shows:

- thesis statement
- invalidation conditions
- supporting evidence
- weakening evidence
- mixed or unresolved evidence
- decision notes
- review timeline

### Research Queue

Shows:

- newly extracted claims
- evidence quotes
- suggested thesis impact
- source credibility
- action buttons for review

### Research Card

Shows:

- what changed
- evidence
- thesis impact
- risks
- unknowns
- next signals
- user note editor

### Digest Export

Shows:

- selected cards
- grouped summary
- Markdown preview
- export action

## 12. Success Criteria

MVP is successful if a user or small team can:

1. Add 10-30 watchlist items.
2. Add 20-80 trusted sources.
3. Ingest documents from selected sources.
4. Extract evidence-backed claims.
5. Maintain at least 5 active theses.
6. Link new claims to thesis impact.
7. Generate research cards without unsupported facts.
8. Write decision notes that remain user-owned.
9. Export a useful weekly digest.
10. Review past decisions and see what evidence changed.

## 13. Open Product Questions

These should be answered before broad consumer launch, but do not block MVP:

1. Should the product support individual users first or team workspaces first?
2. Should portfolio import remain permanently out of scope, or become read-only context later?
3. Which first vertical should be used for seed sources?
4. Should price and valuation data be included as raw context only?
5. How much of a decision note can AI draft before it feels like advice?

## 14. Recommended First Build Slice

Build the smallest useful vertical slice:

1. WatchlistItem CRUD.
2. Thesis CRUD.
3. Source and Document ingestion using manual URL or copied text.
4. Claim and Evidence extraction with Zod validation.
5. Manual review queue for claims.
6. ThesisImpact classification.
7. ResearchCard generation.
8. DecisionNote editor.
9. Markdown weekly digest export.

This slice proves the core product loop without touching brokerage, portfolio, real-time data, or recommendations.

