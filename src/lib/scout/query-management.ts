export type ScoutQueryEnabledRecord = Readonly<{
  enabled: boolean;
}>;

export function getScoutQueryStatusLabel(enabled: boolean): "Enabled" | "Disabled" {
  return enabled ? "Enabled" : "Disabled";
}

export function getEnabledScoutQueries<T extends ScoutQueryEnabledRecord>(
  queries: readonly T[]
): T[] {
  return queries.filter((query) => query.enabled);
}
