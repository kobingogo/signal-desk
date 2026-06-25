import assert from "node:assert/strict";
import test from "node:test";

import {
  reviewResearchCardForHallucination,
  type HallucinationReviewCardInput
} from "./hallucination-review";

const evidenceBackedCard: HallucinationReviewCardInput = {
  title: "800G 光模块小批量验证进入客户侧",
  facts: "- 800G 高速光模块相关产品进入部分客户小批量验证阶段",
  evidence:
    "- Source type: EXCHANGE_QA\n  - Evidence type: source_quote\n  - Key quote: 公司回复称 800G 高速光模块相关产品已进入部分客户小批量验证阶段。",
  analysis: "若客户侧公告交叉验证，将强化 AI 算力供应链景气传导假设。",
  risks: "互动平台措辞仍可能偏泛化。",
  unknowns: "客户名称、订单规模和交付节奏仍未披露。",
  nextSignals: "- 跟踪客户公告和供应商名单",
  sourceCredibility: 46,
  evidenceStrength: 72,
  evidenceQuotes: ["公司回复称 800G 高速光模块相关产品已进入部分客户小批量验证阶段。"]
};

test("reviewResearchCardForHallucination passes evidence-backed cards with uncertainty", () => {
  const result = reviewResearchCardForHallucination(evidenceBackedCard);

  assert.equal(result.passed, true);
  assert.deepEqual(result.issues, []);
});

test("reviewResearchCardForHallucination fails cards without evidence quotes", () => {
  const result = reviewResearchCardForHallucination({
    ...evidenceBackedCard,
    evidence: "暂无证据。",
    evidenceQuotes: []
  });

  assert.equal(result.passed, false);
  assert.equal(result.issues.some((issue) => issue.check === "missing_evidence"), true);
});

test("reviewResearchCardForHallucination fails facts with numbers not present in evidence", () => {
  const result = reviewResearchCardForHallucination({
    ...evidenceBackedCard,
    facts: "- 高速光模块相关产品进入部分客户小批量验证阶段\n- 订单金额达到 10 亿元"
  });

  assert.equal(result.passed, false);
  assert.equal(result.issues.some((issue) => issue.check === "unclear_numbers"), true);
});

test("reviewResearchCardForHallucination fails investment recommendation language", () => {
  const result = reviewResearchCardForHallucination({
    ...evidenceBackedCard,
    analysis: "这是明确利好，建议买入并持有。"
  });

  assert.equal(result.passed, false);
  assert.equal(result.issues.some((issue) => issue.check === "over_claiming"), true);
});

test("reviewResearchCardForHallucination fails low-evidence cards without uncertainty", () => {
  const result = reviewResearchCardForHallucination({
    ...evidenceBackedCard,
    unknowns: "暂无已记录未知项。",
    sourceCredibility: 30,
    evidenceStrength: 40
  });

  assert.equal(result.passed, false);
  assert.equal(result.issues.some((issue) => issue.check === "missing_uncertainty"), true);
});
