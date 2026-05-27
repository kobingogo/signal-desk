# Product Definition

## Product name

SignalDesk

## One-line description

SignalDesk is an evidence-first vertical industry intelligence workflow tool.

## Product positioning

SignalDesk helps a solo founder or editor produce trustworthy vertical industry intelligence subscriptions.

It is not a generic AI summary app.

It is an internal editorial system that turns trusted sources into reviewed, traceable, publishable intelligence.

## Target user for MVP

The first target user is the founder/editor.

Secondary future users:

- industry researchers
- investors
- founders
- enterprise sales teams
- strategy analysts
- vertical media operators

## First vertical niche

MVP should support one vertical niche first.

Recommended first niche:

AI tools / AI model ecosystem / AI API routing / AI video and image generation tools.

Alternative future niches:

- AI hardware and compute supply chain
- robotics and embodied AI
- cross-border ecommerce
- semiconductor supply chain
- policy and tender intelligence
- local business growth intelligence

## Core workflow

```text
Trusted source
  ↓
Raw document
  ↓
Candidate event extraction
  ↓
Evidence linking
  ↓
Credibility and importance scoring
  ↓
Human editorial review
  ↓
Intelligence card generation
  ↓
Markdown digest export
```

## MVP features

### 1. Source management

The editor can create, edit, list, enable, and disable sources.

Fields:

- name
- url
- type
- credibility
- enabled

### 2. Document ingestion

The system can ingest documents from enabled sources.

MVP ingestion can support:

- RSS feeds
- manually added URLs
- simple HTML pages

Do not build a complex crawler in MVP.

### 3. Candidate event extraction

The system can use an LLM to extract candidate events from documents.

A candidate event should include:

- title
- summary
- event type
- entities
- occurred date
- facts
- unknowns
- evidence quotes

### 4. Credibility scoring

The system assigns a credibility score from 1 to 5.

This should be rule-based first.

LLM may help explain the score, but must not override source policy without evidence.

### 5. Importance scoring

The system assigns an importance score from 0 to 100.

The score should consider:

- business impact
- novelty
- source credibility
- relevance to the selected vertical
- whether the event affects companies, products, policies, funding, supply chain, customer demand, pricing, or competition

### 6. Editorial review queue

The editor can review candidate events.

Actions:

- approve
- reject
- mark as reviewing
- edit facts
- edit analysis
- edit unknowns
- edit next signals

### 7. Intelligence card generation

The system can generate a Markdown intelligence card from an approved event.

Cards must separate:

- facts
- evidence
- why it matters
- impacted entities
- unknowns
- next signals
- credibility label

### 8. Digest export

The system can export a daily or weekly Markdown digest.

Digest sections:

- core conclusions
- confirmed events
- high-confidence changes
- early signals
- rejected or downgraded rumors
- next watchlist

## Non-goals for MVP

Do not implement:

- public SaaS
- billing
- login
- multi-user roles
- large-scale scraping
- automatic publishing
- social media posting
- mobile app
- trading signals
- legal, medical, or financial advice workflows

## Success criteria for MVP

The MVP is successful if the editor can:

1. Add 10-30 sources.
2. Ingest documents from those sources.
3. Generate candidate events.
4. Review and approve useful events.
5. Generate 5-10 publishable intelligence cards.
6. Export a weekly Markdown digest.
7. Trace every card back to original evidence.

## Product principles

1. No evidence, no publication.
2. AI drafts, humans approve.
3. Facts and analysis must be separated.
4. Weak sources must be labeled as weak.
5. Uncertainty is a product feature, not a flaw.
6. Every important claim should be traceable.
7. Simple internal workflow beats premature SaaS complexity.
