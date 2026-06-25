import assert from "node:assert/strict";
import test from "node:test";

import {
  buildResearchCardDraftFromSignal,
  buildResearchCardMarkdown,
  getResearchCardGenerationReadiness,
  type ResearchCardSignalInput
} from "./generation";

const approvedSignal: ResearchCardSignalInput = {
  id: "signal_1",
  title: "800G 光模块小批量验证进入客户侧",
  summary: "公司披露高速光模块产品已进入部分客户小批量验证阶段。",
  rawContent: "公司回复称高速光模块相关产品已进入部分客户小批量验证阶段。",
  sourceType: "EXCHANGE_QA",
  sector: "AI 硬件",
  relatedCompanies: ["中际旭创", "300308"],
  industrialChainNode: "光模块",
  status: "FORMALLY_CONFIRMED",
  sourceCredibility: 46,
  evidenceStrength: 72,
  whyItMatters: "若被客户侧公告交叉验证，将强化 AI 算力供应链景气传导假设。",
  risks: "互动平台措辞仍可能偏泛化。",
  unknowns: "客户名称、订单规模和交付节奏仍未披露。",
  claims: [
    {
      statement: "800G 相关产品进入小批量验证",
      evidence: [
        {
          quote: "公司回复称高速光模块相关产品已进入部分客户小批量验证阶段。",
          sourceUrl: "https://example.com/qa",
          sourceCredibility: 46,
          evidenceType: "source_quote"
        }
      ]
    }
  ],
  evidenceGaps: [{ label: "客户侧公告" }],
  verificationTasks: [{ title: "跟踪客户公告和供应商名单" }],
  thesisImpacts: [{ thesis: { title: "AI 服务器上游光模块需求扩散" } }]
};

test("getResearchCardGenerationReadiness allows confirmed signals with evidence", () => {
  assert.deepEqual(getResearchCardGenerationReadiness(approvedSignal), {
    ready: true
  });
});

test("getResearchCardGenerationReadiness blocks unconfirmed signals", () => {
  assert.deepEqual(
    getResearchCardGenerationReadiness({
      ...approvedSignal,
      status: "EARLY_SIGNAL"
    }),
    {
      ready: false,
      reason: "只有正式确认的 Signal 可以生成研究卡片。"
    }
  );
});

test("getResearchCardGenerationReadiness blocks signals without evidence", () => {
  assert.deepEqual(
    getResearchCardGenerationReadiness({
      ...approvedSignal,
      claims: [{ statement: "缺少证据", evidence: [] }]
    }),
    {
      ready: false,
      reason: "生成研究卡片前至少需要一条证据引用。"
    }
  );
});

test("buildResearchCardDraftFromSignal separates facts, evidence, analysis and unknowns", () => {
  const draft = buildResearchCardDraftFromSignal(approvedSignal);

  assert.equal(draft.title, approvedSignal.title);
  assert.match(draft.facts, /800G 相关产品进入小批量验证/u);
  assert.match(draft.evidence, /Key quote/u);
  assert.equal(draft.analysis, approvedSignal.whyItMatters);
  assert.equal(draft.unknowns, approvedSignal.unknowns);
  assert.match(draft.nextSignals, /跟踪客户公告/u);
});

test("buildResearchCardMarkdown includes required sections", () => {
  const markdown = buildResearchCardMarkdown(
    buildResearchCardDraftFromSignal(approvedSignal)
  );

  assert.match(markdown, /^# 800G 光模块小批量验证进入客户侧/u);
  assert.match(markdown, /## Facts/u);
  assert.match(markdown, /## Evidence/u);
  assert.match(markdown, /## Why it matters/u);
  assert.match(markdown, /## Unknowns/u);
  assert.match(markdown, /## Next signals to watch/u);
  assert.match(markdown, /## Credibility/u);
  assert.match(markdown, /Credibility label: Early signal/u);
});
