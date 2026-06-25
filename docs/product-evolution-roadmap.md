# SignalDesk Product Evolution Roadmap

## 1. Purpose

This document defines how SignalDesk should evolve after the initial MVP.

SignalDesk is an evidence-first A-share industrial-chain intelligence workspace for individual investors and small research teams. Its job is not to recommend trades. Its job is to turn scattered industrial-chain information into verifiable, trackable, reviewable research leads.

The long-term product promise is:

> Help investors discover industry signals earlier, verify them more rigorously, and preserve the reasoning trail for future review.

## 2. Product Boundary

SignalDesk should remain an intelligence workflow tool, not an autonomous investment adviser.

### SignalDesk should do

- Collect trusted public and semi-public industry information.
- Store original documents and source metadata.
- Extract candidate signals with linked evidence.
- Score source credibility and signal importance.
- Highlight uncertainty and evidence gaps.
- Support human review, correction, and approval.
- Generate research cards and Markdown digests.
- Preserve audit logs for every important workflow step.
- Help users review whether a past signal was strengthened, weakened, disproven, or still unknown.

### SignalDesk must not do

- Recommend buy, sell, or position sizing decisions.
- Publish automatically without human approval.
- Treat weak-source rumors as confirmed facts.
- Generate claims without source evidence.
- Upgrade credibility without independent evidence.
- Hide uncertainty to make content look more decisive.
- Become a large crawler platform before the core workflow is proven.

## 3. Current Product Value

The current product already has the skeleton of a useful research workflow:

```text
Source
  -> Document
  -> Candidate Signal
  -> Evidence
  -> Editorial Review
  -> Verification Task
  -> Research Card
  -> Hallucination Review
  -> Markdown Digest
```

### Current value already delivered

1. Source and document management
   - Sources can be managed with credibility metadata.
   - Documents can be stored and used as evidence material.

2. Candidate signal extraction
   - Documents can be processed into candidate signals.
   - Extracted signals are expected to link back to evidence quotes.

3. Editorial review queue
   - Signals can be reviewed, approved, rejected, or edited.
   - Human judgment remains the gate between AI draft and research output.

4. Verification tasks
   - Evidence gaps can be turned into verification tasks.
   - Verification results can strengthen, weaken, disprove, or leave a signal unknown.

5. Research cards
   - Approved signals can become research cards.
   - Cards separate facts, evidence, analysis, risks, unknowns, and next signals.

6. Hallucination review and revision
   - Research cards must pass a review before becoming ready.
   - Failed cards can be manually revised and reviewed again.

7. Digest export
   - Ready cards can be exported as Markdown.
   - Digest export remains manual-copy only, preserving human approval.

## 4. Strategic Product Direction

SignalDesk should evolve along five tracks:

1. Real data foundation
2. Active Scout
3. Research quality engine
4. Individual investor experience
5. Review, memory, and subscription value

Each track should be developed incrementally. Every phase must preserve evidence traceability and avoid trading advice.

## 5. Phase 1: Real Data Foundation

### Goal

Replace demo-oriented data with real, traceable A-share industrial-chain information.

### Target industries for the first real-data version

- AI hardware supply chain
- Semiconductor equipment and materials
- Robotics and embodied AI
- Commercial aerospace

### Data source categories

| Source category | Examples | Default credibility | Usage |
| --- | --- | --- | --- |
| Official company sources | official website, official account, investor relations, announcements | 5 | Confirmed facts |
| Regulatory and exchange sources | exchange announcements, interactive investor Q&A, filings | 5 | Confirmed facts |
| Government and public project sources | policy notices, project approvals, tender notices, subsidies | 5 | Policy and project signals |
| Patent and standards sources | patent databases, standards releases, certification notices | 3-4 | Technology progress signals |
| Hiring and procurement signals | hiring pages, procurement pages, bid documents | 2-3 | Early operational signals |
| Reputable industry media | vertical media, analyst newsletters, research outlets | 3-4 | Secondary signals and context |
| Community and social sources | forums, reposts, screenshots, rumors | 1-2 | Lead pool only, not formal intelligence |

### Core features

- Add a source verification field: `REAL`, `DEMO`, `MANUAL`, `EXPERIMENTAL`.
- Show source freshness and last sync state.
- Add source health status: active, delayed, failed, disabled.
- Distinguish official evidence from secondary evidence.
- Add a UI filter to hide demo data.
- Add a source policy note on source detail pages.

### Acceptance criteria

- A user can see whether a document or signal came from demo data or a real source.
- Every real signal has a source URL and document record.
- Weak sources can enter the lead pool, but cannot become formal ready cards without review.
- The Dashboard reflects real workflow counts, not hardcoded numbers.
- README explains how to seed demo data and how to remove or hide it.

### Suggested implementation order

1. Add data-origin fields to the Prisma schema.
2. Add source/document/signal origin labels in UI.
3. Add filters for real/demo/manual data.
4. Update seed script to mark demo data clearly.
5. Add tests for origin labeling and filtering helpers.

## 6. Phase 2: Active Scout

### Goal

Let the system proactively search and ingest signals based on the user's selected sectors, companies, and industrial-chain nodes.

### Product concept

Active Scout is a controlled assistant. It can search, fetch, and draft candidate signals, but it cannot publish or approve anything.

```text
Scout Profile
  -> Scout Query
  -> Retrieved Item
  -> Document
  -> Candidate Signal
  -> Human Review
```

### Core features

- Scout profile management
  - sector
  - companies
  - industrial-chain nodes
  - keywords
  - source type filters
  - scan cadence

- Scout query generation
  - Generate search queries from selected sectors and companies.
  - Store generated queries before running them.
  - Allow users to edit or disable noisy queries.

- Controlled retrieval
  - Run a manual scout once from the UI.
  - MVP may use scripts or simple server actions.
  - Avoid building a large crawler infrastructure.

- Retrieved item triage
  - Show retrieved title, URL, source, snippet, and relevance score.
  - Allow user to save as document, dismiss, or mark as duplicate.

- Extraction handoff
  - Saved retrieved items become documents.
  - Documents can be extracted into candidate signals.

### Acceptance criteria

- A user can create a Scout Profile for "AI hardware + semiconductor + robotics".
- A user can run the scout manually from the UI.
- Retrieved items are stored before extraction.
- Duplicate URLs or content hashes are not repeatedly inserted.
- Scout output never bypasses Signal Inbox review.

### Suggested implementation order

1. Build Scout Profile list/detail UI.
2. Add query generation helpers with tests.
3. Add manual run action using existing source and ingestion modules.
4. Add Retrieved Items page or panel.
5. Add "Save as Document" and "Dismiss" actions.
6. Add extraction entry point from saved documents.

## 7. Phase 3: Research Quality Engine

### Goal

Move from "AI extracts signals" to "the system helps judge research quality".

### Core features

- Signal deduplication
  - Merge similar signals from multiple documents.
  - Preserve every supporting evidence document.

- Corroboration tracking
  - Show whether a signal has one source or multiple independent sources.
  - Upgrade credibility only through explicit evidence rules.

- Evidence strength explanation
  - Explain why evidence is strong or weak.
  - Separate source credibility from evidence relevance.

- Timeline view
  - Show how a company, sector, or industrial-chain node evolves over time.
  - Link signals, research cards, and verification results.

- Contradiction detection
  - Flag when new evidence weakens a prior signal.
  - Create verification tasks for contradictions.

- Research card quality checklist
  - Missing evidence quote
  - Unsupported number
  - Vague customer/order claim
  - Overstated title
  - Missing uncertainty
  - Investment recommendation language

### Acceptance criteria

- A signal can show all corroborating documents.
- Credibility score changes are visible in AuditLog.
- A user can see why a signal is still weak despite being interesting.
- Research cards cannot become READY if they contain unsupported claims.
- Contradictory evidence creates a visible review prompt.

### Suggested implementation order

1. Add signal similarity and duplicate detection helpers.
2. Add corroboration groups in the signal detail drawer.
3. Add credibility-change audit records.
4. Add timeline components by company and industrial-chain node.
5. Expand hallucination review rules and tests.

## 8. Phase 4: Individual Investor Experience

### Goal

Make SignalDesk usable for serious individual investors who do not want a professional research-terminal interface.

### Design principle

The product should reduce cognitive load without reducing rigor.

### Core UX shifts

- Replace some internal workflow language with investor-friendly labels.
  - Candidate Signal -> Research Lead
  - Evidence Gap -> What still needs checking
  - Verification Task -> Follow-up check
  - Research Card -> Signal Brief

- Add a simplified daily workspace.
  - Today's new leads
  - High-priority follow-ups
  - Ready briefs
  - Signals that were weakened or disproven

- Add "why this matters" templates.
  - Demand signal
  - Capacity signal
  - Customer/order signal
  - Technology progress signal
  - Policy/project signal
  - Price/supply signal

- Add uncertainty-first copy.
  - "What is confirmed"
  - "What is inferred"
  - "What remains unknown"
  - "What to watch next"

- Add watchlist-centered flows.
  - Companies
  - Sectors
  - Industrial-chain nodes
  - Policy topics

### Acceptance criteria

- A non-professional user can understand why a lead is important in under one minute.
- The UI does not present a signal as a trading recommendation.
- Every simplified card still links back to source, document, and evidence quote.
- Users can follow a company or industry node and see related signals.

### Suggested implementation order

1. Add watchlist management UI.
2. Add simplified "Today" page.
3. Add investor-friendly labels while preserving internal data names.
4. Add signal-type explanation templates.
5. Add watchlist filters across Signals, Research Cards, and Digest.

## 9. Phase 5: Review, Memory, and Subscription Value

### Goal

Turn SignalDesk from a one-time signal tool into a long-term research memory system.

### Core features

- Signal lifecycle tracking
  - early signal
  - corroborated
  - confirmed
  - weakened
  - disproven
  - archived

- Outcome review
  - What later happened?
  - Was the original signal useful?
  - Which source found it first?
  - Which assumptions were wrong?

- Source reliability analytics
  - number of useful signals
  - number of disproven signals
  - average time from early signal to confirmation
  - common weak-source patterns

- Personal research memory
  - saved thesis
  - signal-to-thesis impact
  - historical digest archive
  - monthly review report

- Subscription-oriented outputs
  - daily brief
  - weekly digest
  - sector watchlist report
  - company timeline report

### Acceptance criteria

- A user can review past signals and see whether they strengthened or weakened.
- A user can identify which sources are useful and which are noisy.
- Digest exports become a historical archive, not just copied text.
- Monthly review highlights mistakes and missed confirmations.

### Suggested implementation order

1. Add lifecycle review fields to Signal or related review records.
2. Add outcome review forms.
3. Add source reliability summary helpers.
4. Add thesis impact dashboard.
5. Add monthly review export.

## 10. MVP Completion Definition

The MVP should be considered complete only when the following end-to-end flow works with real data:

1. Add or enable real sources.
2. Ingest real documents.
3. Extract candidate signals from those documents.
4. Link every signal to evidence.
5. Review and edit signals.
6. Generate verification tasks for evidence gaps.
7. Record verification results.
8. Generate research cards from approved signals.
9. Run hallucination review.
10. Manually revise failed cards.
11. Export a Markdown digest from READY cards.
12. Confirm that the digest can be traced back to source documents and evidence quotes.

## 11. Near-Term Development Backlog

### Highest priority

1. Mark demo vs real data throughout the product.
2. Build the Scout Profile UI.
3. Add manual Active Scout run.
4. Add retrieved item triage.
5. Improve signal deduplication and corroboration.

### Medium priority

1. Build watchlist management.
2. Add company and industrial-chain timeline views.
3. Add contradiction detection.
4. Add source reliability analytics.
5. Add monthly review export.

### Later priority

1. Add semantic search with pgvector if keyword search becomes insufficient.
2. Add scheduled background jobs after manual scout proves useful.
3. Add multi-user roles only if internal team usage requires it.
4. Add public subscription delivery only after manual digest quality is stable.

## 12. Non-Negotiable Quality Rules

Every future feature must pass these checks:

- Does it preserve source traceability?
- Does it keep facts, evidence, analysis, risks, unknowns, and next signals separate?
- Does it avoid investment advice?
- Does it make weak evidence visible instead of hiding it?
- Does it leave a review or audit trail for important status changes?
- Does it help a human make a better research decision rather than pretending to decide for them?

If a proposed feature violates any of these rules, it should be redesigned before implementation.
