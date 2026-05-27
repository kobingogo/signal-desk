# Acceptance Checklist

Use this checklist before considering the MVP usable.

## Source management

- [ ] Can create source
- [ ] Can edit source
- [ ] Can enable/disable source
- [ ] Source has credibility score
- [ ] Source type is validated

## Document ingestion

- [ ] Can ingest RSS source
- [ ] Can ingest manual URL
- [ ] Documents are deduplicated
- [ ] Failed source does not crash ingestion
- [ ] Documents are visible in admin UI

## Event extraction

- [ ] Extraction returns structured JSON
- [ ] JSON is validated with Zod
- [ ] Empty result is allowed
- [ ] Every event has evidence
- [ ] Unsupported claims are not accepted

## Scoring

- [ ] Credibility score follows source policy
- [ ] Importance score exists
- [ ] Scoring explanation exists
- [ ] Tests cover scoring helpers

## Editorial review

- [ ] Candidate events are listed
- [ ] Evidence is visible
- [ ] Editor can approve event
- [ ] Editor can reject event
- [ ] Editor can edit event fields

## Intelligence cards

- [ ] Approved event can generate card
- [ ] Card includes facts
- [ ] Card includes evidence
- [ ] Card includes analysis
- [ ] Card includes unknowns
- [ ] Card includes next signals
- [ ] Card includes credibility label

## Hallucination review

- [ ] Draft card can be reviewed
- [ ] Unsupported claims are flagged
- [ ] Overstated title is flagged
- [ ] Missing uncertainty is flagged
- [ ] Review result is stored

## Digest export

- [ ] Can select ready cards
- [ ] Can export Markdown digest
- [ ] Digest groups cards by confidence
- [ ] Digest can be copied manually

## MVP done

- [ ] npm run build passes
- [ ] basic tests pass
- [ ] no secrets are hardcoded
- [ ] README explains setup
- [ ] every published card can be traced to evidence
