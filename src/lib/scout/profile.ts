import { z } from "zod";

import { sourceTypes, type SourceTypeValue } from "../sources/validation";

export type ScoutProfileFormRawInput = Readonly<{
  name: unknown;
  sectors: unknown;
  targetCompanies: unknown;
  industrialChainNodes: unknown;
  keywords: unknown;
  sourceTypeFilters: unknown;
  scanCadence: unknown;
  enabled: unknown;
}>;

export type ScoutProfileFormInput = Readonly<{
  name: string;
  sectors: string[];
  targetCompanies: string[];
  industrialChainNodes: string[];
  keywords: string[];
  sourceTypeFilters: SourceTypeValue[];
  scanCadence: string;
  enabled: boolean;
}>;

export type ScoutQueryPlanInput = Readonly<{
  sectors: string[];
  targetCompanies: string[];
  industrialChainNodes: string[];
  keywords: string[];
  sourceTypeFilters: SourceTypeValue[];
}>;

export type ScoutQueryPlan = Readonly<{
  queryText: string;
  sourceType: SourceTypeValue;
  target: string;
}>;

const defaultSourceTypeFilters: SourceTypeValue[] = [
  "DISCLOSURE",
  "EXCHANGE_QA",
  "GOVERNMENT",
  "PROCUREMENT",
  "PATENT",
  "MEDIA"
];

function normalizeText(value: unknown): string | undefined {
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

function normalizeSourceTypes(value: unknown): SourceTypeValue[] {
  const values = Array.isArray(value) ? value : value ? [value] : [];
  const normalized = values.filter((item): item is SourceTypeValue =>
    sourceTypes.includes(item as SourceTypeValue)
  );

  return normalized.length > 0 ? normalized : defaultSourceTypeFilters;
}

const scoutProfileFormSchema = z.object({
  name: z.preprocess(normalizeText, z.string().min(1, "请输入 Scout 名称。")),
  sectors: z
    .preprocess(normalizeList, z.array(z.string()).min(1, "至少填写一个关注板块。")),
  targetCompanies: z.preprocess(normalizeList, z.array(z.string())),
  industrialChainNodes: z.preprocess(
    normalizeList,
    z.array(z.string()).min(1, "至少填写一个产业链节点。")
  ),
  keywords: z
    .preprocess(normalizeList, z.array(z.string()).min(1, "至少填写一个关键词。")),
  sourceTypeFilters: z.preprocess(
    normalizeSourceTypes,
    z.array(z.enum(sourceTypes)).min(1)
  ),
  scanCadence: z.preprocess(
    normalizeText,
    z.string().min(1, "请输入扫描频率。").default("manual")
  ),
  enabled: z.preprocess(normalizeCheckbox, z.boolean())
});

export function parseScoutProfileFormInput(
  input: ScoutProfileFormRawInput
): ScoutProfileFormInput {
  return scoutProfileFormSchema.parse(input);
}

export function scoutProfileFormDataToInput(
  formData: FormData
): ScoutProfileFormRawInput {
  return {
    name: formData.get("name") ?? "",
    sectors: formData.get("sectors") ?? "",
    targetCompanies: formData.get("targetCompanies") ?? "",
    industrialChainNodes: formData.get("industrialChainNodes") ?? "",
    keywords: formData.get("keywords") ?? "",
    sourceTypeFilters: formData.getAll("sourceTypeFilters"),
    scanCadence: formData.get("scanCadence") ?? "manual",
    enabled: formData.get("enabled")
  };
}

export function buildScoutQueries(input: ScoutQueryPlanInput): ScoutQueryPlan[] {
  const targets = [...input.sectors, ...input.targetCompanies];
  const seen = new Set<string>();
  const queries: ScoutQueryPlan[] = [];

  for (const sourceType of input.sourceTypeFilters) {
    for (const target of targets) {
      for (const node of input.industrialChainNodes) {
        for (const keyword of input.keywords) {
          const queryText = [target, node, keyword].join(" ");
          const dedupeKey = `${sourceType}:${queryText}`;

          if (seen.has(dedupeKey)) {
            continue;
          }

          seen.add(dedupeKey);
          queries.push({
            queryText,
            sourceType,
            target: `${target} / ${node}`
          });
        }
      }
    }
  }

  return queries;
}
