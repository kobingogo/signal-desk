import assert from "node:assert/strict";
import test from "node:test";

import { buildVerificationTaskPlans } from "./task-generation";

const signal = {
  id: "signal_1",
  title: "机器人关节模组进入小批量验证",
  sector: "机器人",
  industrialChainNode: "核心零部件",
  sourceType: "DISCLOSURE",
  sourceCredibility: 92,
  evidenceStrength: 58,
  firstSeenAt: new Date("2026-05-20T00:00:00.000Z")
} as const;

test("buildVerificationTaskPlans creates tasks for unresolved evidence gaps", () => {
  const plans = buildVerificationTaskPlans({
    signal,
    evidenceGaps: [
      {
        id: "gap_1",
        label: "客户验证结果尚未披露",
        description: "需要确认客户验证是否进入下一阶段。",
        severity: "high",
        resolved: false
      },
      {
        id: "gap_2",
        label: "量产时间节点不明确",
        description: null,
        severity: "medium",
        resolved: false
      }
    ],
    existingTasks: []
  });

  assert.deepEqual(plans, [
    {
      signalId: "signal_1",
      evidenceGapId: "gap_1",
      title: "核验：客户验证结果尚未披露",
      description:
        "针对《机器人关节模组进入小批量验证》补齐证据缺口：需要确认客户验证是否进入下一阶段。",
      gapType: "客户验证结果尚未披露",
      suggestedSources: ["公司公告/投资者关系", "交易所互动平台", "政府/招投标/项目公示"],
      owner: null,
      status: "OPEN"
    },
    {
      signalId: "signal_1",
      evidenceGapId: "gap_2",
      title: "核验：量产时间节点不明确",
      description:
        "针对《机器人关节模组进入小批量验证》补齐证据缺口：量产时间节点不明确。",
      gapType: "量产时间节点不明确",
      suggestedSources: ["公司公告/投资者关系", "交易所互动平台", "政府/招投标/项目公示"],
      owner: null,
      status: "OPEN"
    }
  ]);
});

test("buildVerificationTaskPlans skips resolved gaps and duplicate existing tasks", () => {
  const plans = buildVerificationTaskPlans({
    signal,
    evidenceGaps: [
      {
        id: "gap_1",
        label: "客户验证结果尚未披露",
        description: "需要确认客户验证是否进入下一阶段。",
        severity: "high",
        resolved: false
      },
      {
        id: "gap_2",
        label: "量产时间节点不明确",
        description: null,
        severity: "medium",
        resolved: true
      }
    ],
    existingTasks: [
      {
        id: "task_1",
        gapType: "客户验证结果尚未披露",
        status: "OPEN"
      }
    ]
  });

  assert.deepEqual(plans, []);
});
