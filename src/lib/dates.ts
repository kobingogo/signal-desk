export type SerializableDate = Date | string | null | undefined;

export function toDate(value: SerializableDate): Date | null {
  if (!value) return null;

  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function toIsoString(value: SerializableDate): string {
  return toDate(value)?.toISOString() ?? "";
}

export function formatOptionalDateTime(
  value: SerializableDate,
  fallback = "未知",
  options?: Intl.DateTimeFormatOptions
): string {
  const date = toDate(value);
  return date ? date.toLocaleString("zh-CN", options) : fallback;
}

export function formatOptionalShortDate(
  value: SerializableDate,
  fallback = "未知"
): string {
  const date = toDate(value);
  return date ? date.toLocaleDateString("zh-CN") : fallback;
}
