# AI Investing Tools Research

Research date: 2026-06-24

## Why this exists

SignalDesk should learn from AI investing products without becoming an
autonomous stock-picking or trading tool.

The MVP direction remains:

```text
scattered industry signal -> evidence extraction -> human review -> traceable research card -> digest
```

No investment advice, no automatic publishing, no automatic trading.

## Product patterns observed

### 1. Evidence-first research terminals

Representative product:

- Fiscal.ai / FinChat: https://fiscal.ai/

Useful patterns:

- Aggregate high-quality financial data, company-specific KPIs, filings,
  transcripts, presentations, press releases, investor-day materials, and
  dashboards.
- Give users fast paths from question to confidence.
- Make source auditability a first-class feature.

SignalDesk implication:

- The strongest fit is not "AI tells me what to buy", but "AI helps me avoid
  missing important industry evidence".
- Each generated card should preserve original document, quote, source
  credibility, and review status.
- Watchlists and notifications matter, but only after evidence quality is solid.

### 2. AI score / ranking products

Representative product:

- Danelfin: https://danelfin.com/

Useful patterns:

- Convert many data points into an easy-to-scan score.
- Decompose score drivers into fundamental, technical, sentiment, and risk
  dimensions.
- Track score changes over time and alert users to upgrades/downgrades.

SignalDesk implication:

- SignalDesk can use scores for triage, not recommendations.
- Scores should explain "why this deserves review now" rather than "buy/sell".
- For A-share industrial-chain signals, useful score dimensions are:
  - source credibility
  - evidence strength
  - novelty
  - thesis/watchlist relevance
  - unresolved evidence gaps
  - contradiction risk

### 3. Strategy builders and automated execution tools

Representative product:

- Composer: https://www.composer.trade/

Useful patterns:

- Natural-language strategy creation.
- No-code editable strategy logic.
- Backtesting, benchmarks, fees, slippage, and historical allocation views.
- Automated rebalancing and brokerage execution.

SignalDesk implication:

- This is intentionally outside MVP scope.
- The useful lesson is editability and auditability, not execution.
- If SignalDesk later adds "strategy/thesis" workflows, they should stop at
  thesis tracking, evidence review, and scenario notes.

### 4. AI trading bots / pattern engines

Representative product:

- Tickeron: https://tickeron.com/

Useful patterns:

- Pattern search, trend prediction, confidence levels, alerts, and bot results.
- Packaging by user type: beginner, do-it-yourselfer, copy trader.

SignalDesk implication:

- Do not copy the "buy/sell signal" framing.
- Do copy alert ergonomics: "new evidence for watched company", "source
  upgraded/downgraded", "claim contradicted", "READY card waiting for digest".

### 5. Open-source financial AI infrastructure

Representative projects:

- FinGPT: https://github.com/AI4Finance-Foundation/FinGPT
- Qlib: https://github.com/microsoft/qlib
- FinRL: https://github.com/AI4Finance-Foundation/FinRL
- FinRL-X / FinRL-Trading: https://github.com/AI4Finance-Foundation/FinRL-Trading

Useful patterns:

- Separate data ingestion, modeling, evaluation, and execution layers.
- Preserve reproducibility and explicit evaluation protocols.
- Use domain-adapted models for financial text tasks such as sentiment,
  relation extraction, entity recognition, and forecasting experiments.
- Modern trading stacks emphasize modularity, typed configuration, risk
  controls, and deployment consistency.

SignalDesk implication:

- Keep the MVP modular:
  - Source
  - Document
  - Signal
  - Evidence
  - Review
  - Research Card
  - Digest
- Use deterministic rule-based scoring first.
- Treat LLM output as draft data that must be validated and reviewed.
- Avoid broker/execution integration.

## Design principles for SignalDesk

1. Evidence ledger before AI narrative.
2. Scores are queue prioritization, not investment advice.
3. Every generated claim must point to a quote or become an unknown.
4. Human approval is a product feature, not friction.
5. Weak signals should be visible but labeled as weak.
6. The product should help personal investors and small teams widen their
   information surface without pretending to remove uncertainty.

## MVP alignment

The current MVP should be judged by whether it can:

- ingest original documents from trusted or manually submitted sources
- extract candidate A-share industry-chain signals
- attach evidence quotes
- score and prioritize signals
- let a human editor approve, reject, and edit
- generate research cards with facts, evidence, analysis, unknowns, next signals,
  and credibility label
- run hallucination review before a card becomes READY
- export a Markdown digest from READY cards only

Anything beyond that, especially automated trading, portfolio construction,
broker execution, or direct buy/sell calls, should remain out of scope.
