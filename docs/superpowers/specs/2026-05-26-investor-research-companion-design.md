# SignalDesk Investor Research Companion Product Spec

Date: 2026-05-26
Status: Draft for review

## 1. Product Definition

SignalDesk is an evidence-first investment research companion for self-directed investors and small investment teams focused on A-share industrial chains.

It helps users turn scattered industrial-chain signals into verifiable, trackable, and reviewable investment research leads.

For the first version, SignalDesk should focus on A-share companies and a small number of mainstream sectors where industrial-chain information matters:

- AI hardware
- Semiconductors
- Robotics
- Commercial aerospace
- Closely related upstream and downstream suppliers

SignalDesk does not provide personalized investment advice, trade recommendations, target prices, portfolio allocation, broker execution, or automated trading.

### One-line Positioning

SignalDesk helps serious individual investors and small teams convert fragmented A-share industrial-chain information into evidence-backed research leads, thesis impact records, and reviewable decision notes.

### Core Promise

SignalDesk does not tell users what to buy or sell.

It helps users answer:

- What changed?
- What evidence supports it?
- Which thesis does it affect?
- What could disconfirm my view?
- What risks or unknowns remain?
- What did I believe before, and why did I change my mind?
- Has this early signal been confirmed, weakened, or disproven over time?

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

Serious self-directed A-share investors and micro investment teams who already do manual industrial research.

Typical traits:

- Track 20-200 A-share companies, themes, or industrial-chain nodes.
- Read filings, exchange disclosures, investor relations records, research summaries, government project announcements, recruitment changes, patents, tender documents, and industry news.
- Use spreadsheets, Notion, PDFs, WeChat collections, broker notes, screenshots, newsletters, and chat tools today.
- Want more discipline around signal validation, evidence tracking, thesis impact, and decision review.
- Do not need a high-frequency trading terminal.

### Secondary Users

- Independent research writers.
- Small fund or family office analysts.
- Investment club members.
- Thematic investors focused on a specific industry.
- Founder-investors tracking competitors and public comps.

### First Version Market Focus

The first version should not try to cover all A-share sectors.

Recommended initial sector set:

1. AI hardware and computing infrastructure.
2. Semiconductors and semiconductor equipment/materials.
3. Robotics and embodied intelligence.
4. Commercial aerospace and satellite chain.

These sectors are suitable because they have frequent industrial-chain signals, visible policy/project information, active listed-company disclosures, and high demand for cross-source verification.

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

Watchlist/Scout Profile -> Active Signal Scout -> Signal Inbox -> Sources -> Documents -> Claims -> Evidence -> Verification -> Thesis Impact -> Research Card -> Decision Note -> Weekly Digest

### MVP Features

1. Signal inbox
   - Users can submit scattered industrial-chain material, including URLs, copied text, broker-note excerpts, meeting notes, screenshots converted by OCR later, and manual observations.
   - The system extracts candidate signals and marks source type, related companies, sector, industrial-chain node, and verification status.
   - MVP should support text and URL first. Image OCR can be added later.

2. Active signal scout
   - Users choose industries, companies, industrial-chain nodes, and theses to monitor.
   - The system runs scheduled scans against selected public sources and curated query templates.
   - AI extracts candidate signals from retrieved items and sends them to Signal Inbox for review.
   - MVP should use a small, explicit source list and query templates instead of broad web crawling.

3. Watchlist management
   - Add companies, tickers, industries, and themes.
   - Store user-defined reasons for watching.
   - Tag watchlist items by A-share sector and industrial-chain role.

4. Trusted source management
   - Add source name, URL, type, credibility level, and enabled status.
   - Start with manual URLs, RSS, filings, exchange disclosures, investor relations pages, company pages, government project pages, tender pages, and selected media sources.

5. Document ingestion
   - Ingest RSS items, manually added URLs, and copied text.
   - Store original content, source URL, fetched time, and content hash.

6. Claim extraction
   - Use an LLM to extract factual claims from documents.
   - Validate LLM output with Zod.
   - Link each claim to evidence quotes.

7. Verification playbooks
   - Generate a verification checklist based on signal type.
   - Example signal types:
     - customer win or supply-chain entry
     - technical progress
     - capacity expansion
     - order or tender signal
     - price change
     - production ramp
     - policy/project support
     - management or organization change

8. Thesis tracking
   - Users create investment theses for watchlist items.
   - A thesis states a user-owned assumption, not an AI recommendation.
   - Example: "Company X can expand margins if inference costs keep falling."

9. Thesis impact mapping
   - For each claim or event, classify impact on related theses:
     - supports
     - weakens
     - mixed
     - unrelated
     - needs more evidence

10. Risk and unknowns review
   - Identify missing evidence, contradictory signals, and unresolved questions.
   - Keep risk fields separate from factual claims.

11. Research card generation
   - Generate an editable card with:
     - what changed
     - evidence
     - credibility
     - thesis impact
     - risks
     - unknowns
     - next signals
     - user note area

12. Decision note
   - User records their own decision or non-decision.
   - The system may help draft structure but must not decide.
   - Notes should capture rationale, evidence considered, risks accepted, and review date.

13. Weekly digest export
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
- No paid data-vendor integration required for MVP.
- No attempt to access non-public or restricted information.
- No unrestricted web crawling.
- No automated ingestion from private groups, paid research terminals, or access-controlled sources unless the user has explicit rights and submits the content manually.

## 6. Core Data Objects

### Signal

Represents a raw industrial-chain lead before it becomes a verified research claim.

Examples:

- "A company may have entered a major customer's supply chain."
- "A production line may be ramping faster than expected."
- "A local government project may imply capacity expansion."
- "A technical route may be shifting from one supplier category to another."

Important fields:

- title
- raw content
- source type
- sector
- related companies
- industrial-chain node
- signal type
- first seen at
- verification status
- credibility score

Recommended verification statuses:

- unreviewed
- early signal
- needs corroboration
- partially corroborated
- company or official response found
- formally confirmed
- weakened
- disproven
- archived

### SignalScoutProfile

Represents a user's active monitoring configuration.

It tells the system what to look for during scheduled scans.

Important fields:

- name
- sectors
- watchlist item ids
- industrial-chain nodes
- linked thesis ids
- source type filters
- enabled
- scan cadence
- last run at

Example profiles:

- "AI hardware supply-chain changes"
- "Semiconductor equipment order and capacity signals"
- "Robotics component customer validation"
- "Commercial aerospace policy and project signals"

### ScoutQuery

Represents a concrete query generated from a scout profile.

Important fields:

- scout profile id
- query text
- source type
- target company or sector
- signal type
- enabled

Example query patterns:

- company name + "中标"
- company name + "供应商"
- company name + "扩产"
- company name + "环评"
- product name + "认证"
- industrial-chain node + "项目公示"
- sector keyword + "政府采购"

### ScoutRun

Represents one scheduled scan.

Important fields:

- scout profile id
- started at
- finished at
- status
- query count
- retrieved item count
- candidate signal count
- error summary

### RetrievedItem

Represents a source item found by Active Signal Scout before extraction.

Important fields:

- scout run id
- source id optional
- url
- title
- snippet
- published at optional
- retrieved at
- content hash
- relevance score
- deduplication key

### WatchlistItem

Represents a company, ticker, sector, industry, theme, product, technology, or regulatory topic the user wants to monitor.

Important fields:

- name
- type
- ticker optional
- description
- status
- user rationale
- sector tags
- industrial-chain role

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

### VerificationTask

Represents a concrete next step required to validate or disprove a signal.

Important fields:

- signal id
- task type
- description
- suggested source types
- status
- result summary
- linked evidence ids

Example task types:

- check exchange disclosure
- check investor relations response
- check tender or procurement record
- check government project filing
- check patent or certification record
- check recruitment change
- check financial statement confirmation
- check independent media or industry source

### IndustrialChainNode

Represents a reusable industry map node.

Important fields:

- sector
- node name
- node type
- upstream nodes
- downstream nodes
- related watchlist items

MVP can start with simple tags instead of a full graph database.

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

### Workflow -1: Configure Active Signal Scout

1. User selects sectors, companies, industrial-chain nodes, and theses to monitor.
2. System suggests query templates based on the selected scope.
3. User enables source types, such as exchange disclosure, investor relations, government project pages, tenders, patents, recruitment, company sites, and selected industry media.
4. System runs scheduled scans.
5. Retrieved items are deduplicated and screened for relevance.
6. AI extracts candidate signals and sends them to Signal Inbox.
7. User reviews, tracks, archives, or links signals to theses.

### Workflow 0: Submit And Triage An Industrial Signal

1. User submits a URL, text excerpt, copied note, or manual observation.
2. AI extracts candidate signals and separates facts from assumptions.
3. System tags related A-share companies, sector, industrial-chain node, signal type, and source type.
4. System assigns an initial credibility label.
5. System generates verification tasks.
6. User decides whether to track, archive, or link the signal to an existing thesis.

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

## 8. A-share Industrial Verification Playbooks

The product should treat industrial-chain information as a lead until enough public evidence supports it.

### Customer Win Or Supply-chain Entry

Typical claim:

"Company A may have entered Customer B's supply chain."

Suggested verification sources:

- company disclosure
- investor relations response
- customer supplier list or ecosystem page
- tender or procurement record
- certification or qualification document
- management discussion in annual/interim report
- revenue concentration or new customer disclosure
- independent industry media

### Technical Progress

Typical claim:

"Company A has made progress on a key technology or product line."

Suggested verification sources:

- patent or software copyright records
- product certification
- standards participation
- official product release
- conference presentation
- recruitment for relevant technical roles
- customer validation wording in disclosure
- expert or industry-source corroboration

### Capacity Expansion

Typical claim:

"Company A is expanding capacity in a specific product line."

Suggested verification sources:

- local government project filing
- environmental impact assessment
- energy assessment
- land transaction or construction bidding
- equipment procurement
- hiring expansion
- company announcement
- capex and construction-in-progress changes in filings

### Order Or Tender Signal

Typical claim:

"Company A may benefit from a new project or order."

Suggested verification sources:

- bid announcement
- winning bid disclosure
- procurement platform record
- customer project filing
- company contract announcement
- accounts receivable, inventory, or backlog commentary
- supplier or partner confirmation

### Price Or Demand Change

Typical claim:

"A product price, utilization rate, or demand level is changing."

Suggested verification sources:

- industry price database or public quote
- channel checks
- distributor or ecommerce data
- inventory commentary
- peer company disclosure
- gross margin changes
- upstream material price changes
- independent industry media

### Policy Or Project Support

Typical claim:

"A policy, subsidy, or local project may support a sector or company."

Suggested verification sources:

- ministry or local government notice
- project list
- subsidy announcement
- government procurement plan
- industrial park announcement
- listed-company disclosure
- policy implementation timeline

Each playbook should output:

- verification tasks
- suggested evidence sources
- likely false-positive risks
- thesis impact fields
- next signals to monitor

## 9. AI Behavior

### Allowed AI Tasks

- Generate scout query templates from watchlists, sectors, industrial-chain nodes, and theses.
- Screen retrieved source items for relevance.
- Extract candidate industrial-chain signals from retrieved items.
- Detect duplicate or near-duplicate signals.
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

- Search or attempt to access non-public, restricted, private, or access-controlled sources.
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

## 10. Product Safety And Boundary Controls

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

## 11. Architecture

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
    signals/
    scout/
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
    signals/
    scout/
    verification/
    industrial-chain/
    theses/
    research-cards/
    decisions/
    guardrails/
    digest/
  prompts/
    generate-scout-queries.ts
    screen-retrieved-items.ts
    extract-signals.ts
    extract-claims.ts
    generate-verification-tasks.ts
    map-thesis-impact.ts
    generate-research-card.ts
    review-boundary.ts
```

### Data Flow

```text
WatchlistItem + Thesis + ScoutProfile
  -> ScoutQuery
  -> ScoutRun
  -> RetrievedItem
  -> Signal
  -> Source
  -> Document
  -> Claim
  -> Evidence
  -> VerificationTask
  -> ThesisImpact
  -> ResearchCard
  -> DecisionNote
  -> WeeklyDigest
```

### Implementation Style

Start with simple scripts and server actions.

Use a simple scheduled script or cron-style automation for Active Signal Scout before introducing a full job queue.

Do not introduce vector search, real-time streaming, broad crawling, or multi-agent orchestration until the MVP workflow is validated.

## 12. MVP Screen Map

### Dashboard

Shows:

- scout runs and newly detected signals
- new industrial-chain signals
- high-impact updates
- weakened theses
- strengthened theses
- unresolved risks
- upcoming review dates

### Active Signal Scout

Shows:

- scout profiles
- monitored sectors, companies, and industrial-chain nodes
- enabled source types
- query templates
- scan cadence
- latest run status
- retrieved items and candidate signals

### Signal Inbox

Shows:

- submitted raw signals
- actively scouted signals
- source type and initial credibility
- related companies and sectors
- verification status
- generated verification tasks
- action buttons for track, link, archive, or promote to research card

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
- verification status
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

## 13. Success Criteria

MVP is successful if a user or small team can:

1. Add 10-30 watchlist items.
2. Add 20-80 trusted sources.
3. Configure at least 2 active scout profiles.
4. Run scheduled or manual scout scans against curated public sources.
5. Submit 20-50 raw industrial-chain signals through Signal Inbox.
6. Detect candidate signals from scout runs and route them to Signal Inbox.
7. Ingest documents from selected sources.
8. Extract evidence-backed claims.
9. Generate verification tasks for at least 5 signal types.
10. Maintain at least 5 active theses.
11. Link new claims to thesis impact.
12. Generate research cards without unsupported facts.
13. Write decision notes that remain user-owned.
14. Export a useful weekly digest.
15. Review past signals and see whether they were confirmed, weakened, or disproven.

## 14. Open Product Questions

These should be answered before broad consumer launch, but do not block MVP:

1. Should the product support individual users first or team workspaces first?
2. Should portfolio import remain permanently out of scope, or become read-only context later?
3. Which first A-share sector should be used for seed sources: AI hardware, semiconductors, robotics, or commercial aerospace?
4. Should price and valuation data be included as raw context only?
5. How much of a decision note can AI draft before it feels like advice?
6. Which semi-public sources are acceptable for ingestion, and which should remain manual user notes only?
7. Which public source adapters should ship first for Active Signal Scout?
8. What scan cadence is useful without creating alert fatigue?

## 15. Recommended First Build Slice

Build the smallest useful vertical slice:

1. Signal Inbox for text and URL submissions.
2. WatchlistItem CRUD with A-share sector tags.
3. Thesis CRUD.
4. Active Signal Scout with manual-run scans against a curated source list.
5. ScoutProfile, ScoutQuery, ScoutRun, and RetrievedItem persistence.
6. Source and Document ingestion using manual URL or copied text.
7. Claim and Evidence extraction with Zod validation.
8. VerificationTask generation for customer, technology, capacity, order, price, and policy signals.
9. Manual review queue for signals and claims.
10. ThesisImpact classification.
11. ResearchCard generation.
12. DecisionNote editor.
13. Markdown weekly digest export.

This slice proves the core product loop without touching brokerage, portfolio, real-time data, or recommendations.
