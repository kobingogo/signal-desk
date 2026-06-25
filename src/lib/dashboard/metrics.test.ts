import assert from "node:assert/strict";
import test from "node:test";

import {
  buildDashboardMetrics,
  buildDashboardWorkflowSummary
} from "./metrics";

test("buildDashboardMetrics maps workflow counts to evidence-first labels", () => {
  const metrics = buildDashboardMetrics({
    unreviewedSignals: 6,
    pendingVerificationTasks: 3,
    readyResearchCards: 2,
    reviewFailedCards: 1,
    storedDocuments: 20,
    enabledSources: 5,
    exportedDigests: 4
  });

  assert.equal(metrics[0]?.label, "待审候选信号");
  assert.equal(metrics[0]?.value, "6");
  assert.match(metrics[1]?.detail ?? "", /证据缺口/u);
  assert.match(metrics[2]?.detail ?? "", /手动导出/u);
});

test("buildDashboardWorkflowSummary summarizes source and document coverage", () => {
  assert.equal(
    buildDashboardWorkflowSummary({
      unreviewedSignals: 6,
      pendingVerificationTasks: 3,
      readyResearchCards: 2,
      reviewFailedCards: 1,
      storedDocuments: 20,
      enabledSources: 5,
      exportedDigests: 4
    }),
    "5 个启用来源 · 20 篇已入库文档 · 4 份已保存 Digest"
  );
});
