export const dataOrigins = ["REAL", "DEMO", "MANUAL", "EXPERIMENTAL"] as const;

export type DataOriginValue = (typeof dataOrigins)[number];

export const dataOriginLabels: Record<DataOriginValue, string> = {
  REAL: "真实来源",
  DEMO: "演示数据",
  MANUAL: "人工提交",
  EXPERIMENTAL: "实验来源"
};

export const dataOriginDescriptions: Record<DataOriginValue, string> = {
  REAL: "来自已配置的真实公开来源，可进入正式证据链。",
  DEMO: "用于本地演示和开发验证，不应混入正式研究输出。",
  MANUAL: "由编辑手动提交，需要保留原文 URL 或人工来源说明。",
  EXPERIMENTAL: "来自仍在验证中的新来源，只能作为早期线索。"
};

export function normalizeDataOrigin(input: unknown): DataOriginValue {
  if (typeof input !== "string") {
    return "DEMO";
  }

  const normalized = input.trim().toUpperCase();
  return dataOrigins.includes(normalized as DataOriginValue)
    ? (normalized as DataOriginValue)
    : "DEMO";
}

export type DocumentOriginInferenceInput = Readonly<{
  sourceOrigin: DataOriginValue | string | null | undefined;
  hasSource: boolean;
  submittedManually: boolean;
}>;

export function inferDocumentDataOrigin(
  input: DocumentOriginInferenceInput
): DataOriginValue {
  if (input.sourceOrigin) {
    return normalizeDataOrigin(input.sourceOrigin);
  }

  if (input.submittedManually || !input.hasSource) {
    return "MANUAL";
  }

  return "DEMO";
}

export type DataOriginRecord = Readonly<{
  dataOrigin: DataOriginValue | string;
}>;

export function filterByDataOrigin<T extends DataOriginRecord>(
  records: readonly T[],
  selectedOrigin: DataOriginValue | string | null | undefined
): T[] {
  if (!selectedOrigin) {
    return [...records];
  }

  const normalizedOrigin = normalizeDataOrigin(selectedOrigin);
  return records.filter(
    (record) => normalizeDataOrigin(record.dataOrigin) === normalizedOrigin
  );
}
