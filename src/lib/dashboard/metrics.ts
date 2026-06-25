export type DashboardWorkflowStats = Readonly<{
  unreviewedSignals: number;
  pendingVerificationTasks: number;
  readyResearchCards: number;
  reviewFailedCards: number;
  storedDocuments: number;
  enabledSources: number;
  exportedDigests: number;
}>;

export type DashboardMetric = Readonly<{
  label: string;
  value: string;
  detail: string;
}>;

export function buildDashboardMetrics(
  stats: DashboardWorkflowStats
): DashboardMetric[] {
  return [
    {
      label: "待审候选信号",
      value: String(stats.unreviewedSignals),
      detail: "需要编辑确认、降级为早期信号，或归档为噪音。"
    },
    {
      label: "待验证任务",
      value: String(stats.pendingVerificationTasks),
      detail: "来自证据缺口，完成后用于加强、削弱或证伪信号。"
    },
    {
      label: "可导出研究卡",
      value: String(stats.readyResearchCards),
      detail: "已通过幻觉审查，可进入 Digest 手动导出。"
    },
    {
      label: "需修订研究卡",
      value: String(stats.reviewFailedCards),
      detail: "未通过审查，需要人工修订后重新运行检查。"
    }
  ];
}

export function buildDashboardWorkflowSummary(
  stats: DashboardWorkflowStats
): string {
  return [
    `${stats.enabledSources} 个启用来源`,
    `${stats.storedDocuments} 篇已入库文档`,
    `${stats.exportedDigests} 份已保存 Digest`
  ].join(" · ");
}
