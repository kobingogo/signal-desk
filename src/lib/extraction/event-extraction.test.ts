import assert from "node:assert/strict";
import test from "node:test";

import {
  buildSignalExtractionAuditLog,
  buildSignalDraftsFromExtraction,
  parseEventExtractionResponse
} from "./event-extraction";

const documentContext = {
  id: "doc_1",
  title: "机器人公司发布新一代关节模组",
  content:
    "某机器人公司发布新一代关节模组，称其峰值扭矩提升 30%，已进入小批量验证阶段。公司表示，后续将继续推进客户验证。",
  publishedAt: new Date("2026-05-20T00:00:00.000Z"),
  source: {
    name: "公司官网",
    url: "https://example.com/news",
    type: "DISCLOSURE",
    credibilityScore: 92
  }
} as const;

test("parseEventExtractionResponse accepts valid event extraction JSON", () => {
  const parsed = parseEventExtractionResponse(
    JSON.stringify({
      events: [
        {
          title: "机器人公司关节模组进入小批量验证",
          summary: "公司披露新一代关节模组已进入小批量验证阶段。",
          signalType: "TECH_PROGRESS",
          sector: "机器人",
          industrialChainNode: "核心零部件",
          relatedCompanies: ["某机器人公司"],
          occurredAt: "2026-05-20T00:00:00.000Z",
          facts: ["峰值扭矩提升 30%", "已进入小批量验证阶段"],
          unknowns: ["客户验证结果尚未披露"],
          evidenceQuotes: [
            {
              quote: "已进入小批量验证阶段",
              relevanceScore: 88
            }
          ]
        }
      ]
    })
  );

  assert.equal(parsed.events.length, 1);
  assert.equal(parsed.events[0].signalType, "TECH_PROGRESS");
});

test("parseEventExtractionResponse rejects malformed JSON safely", () => {
  assert.throws(() => parseEventExtractionResponse("{not json"));
});

test("buildSignalDraftsFromExtraction keeps only evidence quotes found in the source document", () => {
  const parsed = parseEventExtractionResponse(
    JSON.stringify({
      events: [
        {
          title: "机器人公司关节模组进入小批量验证",
          summary: "公司披露新一代关节模组已进入小批量验证阶段。",
          signalType: "TECH_PROGRESS",
          sector: "机器人",
          industrialChainNode: "核心零部件",
          relatedCompanies: ["某机器人公司"],
          facts: ["已进入小批量验证阶段"],
          unknowns: [],
          evidenceQuotes: [
            {
              quote: "已进入小批量验证阶段",
              relevanceScore: 88
            },
            {
              quote: "该公司已获得十亿元订单",
              relevanceScore: 92
            }
          ]
        }
      ]
    })
  );

  const drafts = buildSignalDraftsFromExtraction(documentContext, parsed);

  assert.equal(drafts.length, 1);
  assert.equal(drafts[0].claims.length, 1);
  assert.equal(drafts[0].claims[0].evidence.length, 1);
  assert.equal(drafts[0].claims[0].evidence[0].quote, "已进入小批量验证阶段");
});

test("buildSignalDraftsFromExtraction drops extracted events without document-backed evidence", () => {
  const parsed = parseEventExtractionResponse(
    JSON.stringify({
      events: [
        {
          title: "机器人公司获得大客户订单",
          summary: "模型声称公司获得订单，但原文没有支持。",
          signalType: "CUSTOMER_WIN",
          sector: "机器人",
          industrialChainNode: "整机",
          relatedCompanies: ["某机器人公司"],
          facts: ["获得大客户订单"],
          unknowns: ["原文未披露客户名称"],
          evidenceQuotes: [
            {
              quote: "获得大客户订单",
              relevanceScore: 80
            }
          ]
        }
      ]
    })
  );

  const drafts = buildSignalDraftsFromExtraction(documentContext, parsed);

  assert.deepEqual(drafts, []);
});

test("buildSignalExtractionAuditLog summarizes the document-backed signal draft", () => {
  const parsed = parseEventExtractionResponse(
    JSON.stringify({
      events: [
        {
          title: "机器人公司关节模组进入小批量验证",
          summary: "公司披露新一代关节模组已进入小批量验证阶段。",
          signalType: "TECH_PROGRESS",
          sector: "机器人",
          industrialChainNode: "核心零部件",
          relatedCompanies: ["某机器人公司"],
          facts: ["已进入小批量验证阶段"],
          unknowns: ["客户验证结果尚未披露"],
          evidenceGaps: ["客户验证结果尚未披露"],
          evidenceQuotes: [
            {
              quote: "已进入小批量验证阶段",
              relevanceScore: 88
            }
          ]
        }
      ]
    })
  );

  const [draft] = buildSignalDraftsFromExtraction(documentContext, parsed);

  assert.deepEqual(
    buildSignalExtractionAuditLog({
      documentId: "doc_1",
      signalId: "signal_1",
      draft
    }),
    {
      entityType: "Signal",
      entityId: "signal_1",
      action: "candidate_signal_extracted",
      before: {
        signalId: null
      },
      after: {
        documentId: "doc_1",
        title: "机器人公司关节模组进入小批量验证",
        status: "UNREVIEWED",
        priority: draft.priority,
        sourceType: "DISCLOSURE",
        sourceCredibility: 92,
        evidenceStrength: draft.evidenceStrength,
        claimCount: 1,
        evidenceCount: 1,
        evidenceGapCount: 1,
        evidenceQuotes: ["已进入小批量验证阶段"]
      }
    }
  );
});
