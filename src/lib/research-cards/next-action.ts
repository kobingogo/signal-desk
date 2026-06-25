export type ResearchCardNextAction = Readonly<{
  label: string;
  href: string | null;
  description: string;
}>;

export function getResearchCardNextAction(status: string): ResearchCardNextAction {
  if (status === "READY") {
    return {
      label: "加入 Digest",
      href: "/digest",
      description: "该研究卡已通过幻觉审查，可进入 Markdown Digest 手动导出流程。"
    };
  }

  if (status === "REVIEW_FAILED") {
    return {
      label: "重跑审查",
      href: null,
      description: "这张卡仍有未处理的证据一致性问题，修订后再重跑审查。"
    };
  }

  if (status === "EXPORTED") {
    return {
      label: "查看 Digest",
      href: "/digest",
      description: "这张卡已经导出，后续可在 Digest 记录中复查 Markdown。"
    };
  }

  return {
    label: "运行幻觉审查",
    href: null,
    description: "草稿必须先完成证据一致性和幻觉风险审查。"
  };
}
