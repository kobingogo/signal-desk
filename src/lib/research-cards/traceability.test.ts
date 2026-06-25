import assert from "node:assert/strict";
import test from "node:test";

import { buildResearchCardEvidenceTrace } from "./traceability";

test("buildResearchCardEvidenceTrace links each quote to source and document metadata", () => {
  const trace = buildResearchCardEvidenceTrace({
    signal: {
      title: "800G 光模块小批量验证进入客户侧",
      status: "FORMALLY_CONFIRMED",
      sourceType: "EXCHANGE_QA",
      claims: [
        {
          statement: "800G 相关产品进入小批量验证",
          evidence: [
            {
              quote: "公司回复称高速光模块相关产品已进入部分客户小批量验证阶段。",
              sourceUrl: "https://example.com/qa",
              sourceCredibility: 46,
              evidenceType: "source_quote",
              document: {
                id: "doc_1",
                title: "投资者互动问答",
                url: "https://example.com/qa",
                source: {
                  name: "交易所互动平台",
                  url: "https://example.com",
                  credibilityScore: 4
                }
              }
            }
          ]
        }
      ]
    }
  });

  assert.deepEqual(trace, [
    {
      claim: "800G 相关产品进入小批量验证",
      quote: "公司回复称高速光模块相关产品已进入部分客户小批量验证阶段。",
      evidenceType: "source_quote",
      sourceType: "EXCHANGE_QA",
      sourceName: "交易所互动平台",
      sourceUrl: "https://example.com",
      sourceCredibility: 46,
      sourceDefaultCredibility: 4,
      documentId: "doc_1",
      documentTitle: "投资者互动问答",
      documentUrl: "https://example.com/qa",
      editorStatus: "FORMALLY_CONFIRMED"
    }
  ]);
});

test("buildResearchCardEvidenceTrace falls back to evidence URL when source is missing", () => {
  const trace = buildResearchCardEvidenceTrace({
    signal: {
      title: "机器人零部件岗位需求增加",
      status: "NEEDS_CORROBORATION",
      sourceType: "RECRUITMENT",
      claims: [
        {
          statement: "机器人岗位招聘增加",
          evidence: [
            {
              quote: "招聘页新增机器人控制算法岗位。",
              sourceUrl: "https://example.com/jobs",
              sourceCredibility: 30,
              evidenceType: "market_signal",
              document: {
                id: "doc_2",
                title: "招聘页面快照",
                url: null,
                source: null
              }
            }
          ]
        }
      ]
    }
  });

  assert.equal(trace[0]?.sourceName, "未关联 Source");
  assert.equal(trace[0]?.sourceUrl, "https://example.com/jobs");
  assert.equal(trace[0]?.documentUrl, "https://example.com/jobs");
  assert.equal(trace[0]?.sourceDefaultCredibility, null);
});
