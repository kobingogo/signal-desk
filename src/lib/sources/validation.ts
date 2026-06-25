import { z } from "zod";

import { dataOrigins } from "../data-origin";

export const sourceTypes = [
  "DISCLOSURE",
  "EXCHANGE_QA",
  "GOVERNMENT",
  "PROCUREMENT",
  "PATENT",
  "RECRUITMENT",
  "MEDIA",
  "COMMUNITY",
  "MANUAL",
  "RSS",
  "OTHER"
] as const;

export const sourceSyncStatuses = [
  "ACTIVE",
  "SYNCING",
  "DELAYED",
  "FAILED",
  "DISABLED"
] as const;

export type SourceTypeValue = (typeof sourceTypes)[number];
export type SourceSyncStatusValue = (typeof sourceSyncStatuses)[number];

export const sourceTypeLabels: Record<SourceTypeValue, string> = {
  DISCLOSURE: "公告",
  EXCHANGE_QA: "互动平台",
  GOVERNMENT: "政府公示",
  PROCUREMENT: "招投标",
  PATENT: "专利",
  RECRUITMENT: "招聘",
  MEDIA: "媒体",
  COMMUNITY: "社区",
  MANUAL: "手工提交",
  RSS: "RSS",
  OTHER: "其他"
};

export const sourceSyncStatusLabels: Record<SourceSyncStatusValue, string> = {
  ACTIVE: "已同步",
  SYNCING: "同步中",
  DELAYED: "延迟",
  FAILED: "失败",
  DISABLED: "停用"
};

type RawSourceFormInput = Readonly<{
  name?: unknown;
  url?: unknown;
  type?: unknown;
  dataOrigin?: unknown;
  credibilityScore?: unknown;
  syncStatus?: unknown;
  enabled?: unknown;
  coverageSectors?: unknown;
  coverageTags?: unknown;
  primaryUse?: unknown;
}>;

function normalizeOptionalText(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function normalizeList(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.flatMap((item) => normalizeList(item));
  }

  if (typeof value !== "string") return [];

  return value
    .split(/[\n,，/]+/u)
    .map((item) => item.trim())
    .filter((item, index, items) => item.length > 0 && items.indexOf(item) === index);
}

function normalizeCheckbox(value: unknown): boolean {
  return value === true || value === "true" || value === "on" || value === "1";
}

export const sourceFormSchema = z.object({
  name: z.preprocess(normalizeOptionalText, z.string().min(1, "请输入来源名称")),
  url: z.preprocess(normalizeOptionalText, z.string().url("请输入有效 URL")),
  type: z.enum(sourceTypes),
  dataOrigin: z.enum(dataOrigins).default("REAL"),
  credibilityScore: z.coerce
    .number()
    .int("来源可信度必须是整数")
    .min(1, "来源可信度不能低于 1")
    .max(100, "来源可信度不能高于 100"),
  syncStatus: z.enum(sourceSyncStatuses).default("ACTIVE"),
  enabled: z.preprocess(normalizeCheckbox, z.boolean()),
  coverageSectors: z
    .preprocess(normalizeList, z.array(z.string()).min(1, "至少填写一个覆盖板块")),
  coverageTags: z.preprocess(normalizeList, z.array(z.string())),
  primaryUse: z.preprocess(normalizeOptionalText, z.string().optional())
});

export type SourceFormInput = z.infer<typeof sourceFormSchema>;

export function parseSourceFormInput(input: RawSourceFormInput): SourceFormInput {
  return sourceFormSchema.parse(input);
}

export function sourceFormDataToInput(formData: FormData): RawSourceFormInput {
  return {
    name: formData.get("name"),
    url: formData.get("url"),
    type: formData.get("type"),
    dataOrigin: formData.get("dataOrigin"),
    credibilityScore: formData.get("credibilityScore"),
    syncStatus: formData.get("syncStatus"),
    enabled: formData.get("enabled"),
    coverageSectors: formData.get("coverageSectors"),
    coverageTags: formData.get("coverageTags"),
    primaryUse: formData.get("primaryUse")
  };
}
