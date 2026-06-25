import assert from "node:assert/strict";
import test from "node:test";

import {
  buildDigestExportedCardAuditEntries,
  buildMarkdownDigest,
  buildDigestExportSummary,
  getDigestCredibilityGroup,
  parseDigestExportFormData,
  type DigestCardInput
} from "./export";

const highConfidenceCard: DigestCardInput = {
  id: "card_high",
  title: "800G 光模块进入客户侧验证",
  whatChanged: "公司披露相关产品进入部分客户小批量验证阶段。",
  facts: "- 800G 产品进入客户侧验证",
  evidence: "- Key quote: 公司回复称 800G 产品进入部分客户小批量验证阶段。",
  sourceCredibility: 86,
  evidenceStrength: 82,
  analysis: "需要继续等待客户侧公告交叉验证。",
  unknowns: "客户名称和交付节奏仍未知。",
  nextSignals: "- 客户公告\n- 招投标结果",
  createdAt: new Date("2026-06-01T10:00:00+08:00")
};

test("getDigestCredibilityGroup maps cards into MVP digest groups", () => {
  assert.equal(
    getDigestCredibilityGroup({
      sourceCredibility: 90,
      evidenceStrength: 90
    }),
    "confirmed"
  );
  assert.equal(
    getDigestCredibilityGroup({
      sourceCredibility: 70,
      evidenceStrength: 72
    }),
    "high_confidence"
  );
  assert.equal(
    getDigestCredibilityGroup({
      sourceCredibility: 52,
      evidenceStrength: 45
    }),
    "early_signal"
  );
  assert.equal(
    getDigestCredibilityGroup({
      sourceCredibility: 25,
      evidenceStrength: 20
    }),
    "rumor_or_downgraded"
  );
});

test("buildMarkdownDigest groups selected cards by credibility", () => {
  const digest = buildMarkdownDigest({
    title: "AI 硬件产业链周报",
    dateFrom: new Date("2026-05-25T00:00:00+08:00"),
    dateTo: new Date("2026-06-01T23:59:59+08:00"),
    cards: [
      highConfidenceCard,
      {
        ...highConfidenceCard,
        id: "card_early",
        title: "机器人零部件岗位需求增加",
        sourceCredibility: 48,
        evidenceStrength: 45
      }
    ]
  });

  assert.match(digest, /^# AI 硬件产业链周报/u);
  assert.match(digest, /## Confirmed events/u);
  assert.match(digest, /800G 光模块进入客户侧验证/u);
  assert.match(digest, /## Early signals/u);
  assert.match(digest, /机器人零部件岗位需求增加/u);
  assert.match(digest, /No automatic publishing/u);
});

test("parseDigestExportFormData normalizes selected card ids and dates", () => {
  const formData = new FormData();
  formData.set("title", "AI 硬件产业链周报");
  formData.set("dateFrom", "2026-05-25");
  formData.set("dateTo", "2026-06-01");
  formData.append("cardIds", "card_1");
  formData.append("cardIds", "card_2");

  const parsed = parseDigestExportFormData(formData);

  assert.equal(parsed.title, "AI 硬件产业链周报");
  assert.equal(parsed.dateFrom.toISOString(), "2026-05-25T00:00:00.000Z");
  assert.equal(parsed.dateTo.toISOString(), "2026-06-01T23:59:59.999Z");
  assert.deepEqual(parsed.cardIds, ["card_1", "card_2"]);
});

test("parseDigestExportFormData rejects empty card selections", () => {
  const formData = new FormData();
  formData.set("title", "AI 硬件产业链周报");
  formData.set("dateFrom", "2026-05-25");
  formData.set("dateTo", "2026-06-01");

  assert.throws(() => parseDigestExportFormData(formData), /至少选择一张/u);
});

test("buildDigestExportedCardAuditEntries records exported card status changes", () => {
  const entries = buildDigestExportedCardAuditEntries({
    digestId: "digest_1",
    digestTitle: "AI 硬件产业链周报",
    cards: [
      {
        id: "card_1",
        title: "800G 光模块进入客户侧验证",
        status: "READY"
      }
    ]
  });

  assert.deepEqual(entries, [
    {
      entityType: "ResearchCard",
      entityId: "card_1",
      action: "research_card_exported",
      before: {
        status: "READY"
      },
      after: {
        status: "EXPORTED",
        digestId: "digest_1",
        digestTitle: "AI 硬件产业链周报",
        cardTitle: "800G 光模块进入客户侧验证"
      }
    }
  ]);
});

test("buildDigestExportSummary prepares saved digest metadata for manual copy", () => {
  const summary = buildDigestExportSummary({
    id: "digest_1",
    title: "AI 硬件产业链周报",
    body: "# AI 硬件产业链周报\n\nNo automatic publishing.",
    dateFrom: new Date("2026-05-25T00:00:00.000Z"),
    dateTo: new Date("2026-06-01T23:59:59.999Z"),
    createdAt: new Date("2026-06-02T10:30:00.000Z")
  });

  assert.deepEqual(summary, {
    id: "digest_1",
    title: "AI 硬件产业链周报",
    dateRangeLabel: "2026-05-25 - 2026-06-01",
    createdAtIso: "2026-06-02T10:30:00.000Z",
    characterCount: 38,
    lineCount: 3,
    body: "# AI 硬件产业链周报\n\nNo automatic publishing."
  });
});
