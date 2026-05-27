# Source Policy

## Purpose

SignalDesk must produce trustworthy intelligence.

Source quality is the first defense against hallucination and low-quality output.

## Source levels

### S level: first-party authoritative sources

Examples:

- company official website
- official blog
- regulatory filing
- exchange announcement
- government website
- tender announcement
- financial report
- official press release
- official documentation

Default credibility: 5

### A level: high-quality secondary sources

Examples:

- reputable media
- respected vertical industry media
- known research firms
- high-quality databases
- professional analyst articles

Default credibility: 4

### B level: market signal sources

Examples:

- hiring pages
- GitHub activity
- product changelogs
- app ranking
- ecommerce data
- social media heat
- user reviews

Default credibility: 2

### C level: rumor or low-trust sources

Examples:

- unsourced screenshots
- anonymous leaks
- repost accounts
- clickbait content
- unverified social posts
- content with no clear origin

Default credibility: 1

## Credibility score

5 = official or regulatory confirmation  
4 = two or more independent high-quality sources  
3 = one credible source  
2 = market signal only  
1 = rumor or unclear source  

## Publication rules

1. S-level sources can enter candidate events.
2. A-level sources can enter candidate events, but major claims need cross-checking.
3. B-level sources can only support market signal events.
4. C-level sources can only enter the lead pool and should not become formal intelligence.
5. Claims about funding, revenue, orders, customers, regulation, or listed companies require human review.
6. Do not turn rumors into facts.
7. Do not infer orders from hiring alone.
8. Do not infer commercial success from social media heat alone.
9. Do not infer product quality from launch announcements alone.

## Evidence requirements

Every event must have:

- source name
- source URL
- source type
- source credibility
- document title
- publication date if available
- evidence quote if available

## Weak-source handling

If source quality is weak, label the event as:

- early signal
- market signal
- rumor
- unverified

Do not hide uncertainty.

## Data and number handling

When numbers appear, preserve the original unit and context.

Examples of required context:

- revenue period
- currency
- year-over-year or quarter-over-quarter
- shipment vs sell-through
- announced order vs delivered order
- registered users vs active users
- design capacity vs effective capacity

If the data definition is unclear, state that it is unclear.
