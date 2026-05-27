# Data Model

## Entity overview

```text
Source
  has many Documents

Document
  belongs to Source
  has many EventEvidence

Event
  has many EventEvidence
  has many IntelCards

EventEvidence
  links Event and Document

IntelCard
  belongs to Event

DigestExport
  includes selected IntelCards
```

## Prisma schema draft

```prisma
model Source {
  id          String   @id @default(cuid())
  name        String
  url         String
  type        String
  credibility Int
  enabled     Boolean  @default(true)

  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  documents   Document[]
}

model Document {
  id           String   @id @default(cuid())
  sourceId     String
  source       Source   @relation(fields: [sourceId], references: [id])

  url          String   @unique
  title        String
  content      String
  author       String?
  publishedAt  DateTime?
  fetchedAt    DateTime @default(now())
  hash         String?

  extractionStatus String @default("pending")
  extractionError  String?

  events       EventEvidence[]
}

model Event {
  id              String   @id @default(cuid())
  title           String
  summary         String
  eventType       String
  industry        String?
  entities        Json?
  occurredAt      DateTime?

  importanceScore Int      @default(0)
  credibility     Int      @default(1)

  status          String   @default("candidate")
  // candidate, reviewing, approved, rejected, published

  facts           String?
  analysis        String?
  risks           String?
  unknowns        String?
  nextSignals     String?

  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  evidence        EventEvidence[]
  cards           IntelCard[]
}

model EventEvidence {
  id          String   @id @default(cuid())
  eventId     String
  event       Event    @relation(fields: [eventId], references: [id])

  documentId  String
  document    Document @relation(fields: [documentId], references: [id])

  quote       String?
  relevance   Int      @default(0)

  createdAt   DateTime @default(now())
}

model IntelCard {
  id          String   @id @default(cuid())
  eventId     String
  event       Event    @relation(fields: [eventId], references: [id])

  title       String
  body        String
  credibility Int
  status      String   @default("draft")
  // draft, review_failed, ready, published

  reviewResult Json?

  publishedAt DateTime?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

model DigestExport {
  id          String   @id @default(cuid())
  title       String
  body        String
  dateFrom    DateTime
  dateTo      DateTime
  createdAt   DateTime @default(now())
}
```

## Source fields

### type

Allowed MVP values:

- official
- media
- filing
- tender
- hiring
- social
- manual
- rss
- other

### credibility

1-5 according to source policy.

## Event status

- candidate: extracted but not reviewed
- reviewing: editor is reviewing
- approved: editor approved it for card generation
- rejected: editor rejected it
- published: included in a digest or published externally

## IntelCard status

- draft: generated but not reviewed
- review_failed: hallucination review found issues
- ready: ready for digest
- published: included in a digest

## Required relationships

- Event must have evidence.
- IntelCard must belong to an Event.
- EventEvidence must link to Document.
- Document must belong to Source.

## Future fields, not needed in MVP

- organizationId
- userId
- payment status
- subscriber preferences
- vector embeddings
- semantic search indexes
- external delivery logs
