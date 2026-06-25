import { normalizeDataOrigin } from "../data-origin";
import type { SignalInboxSortMode } from "./signal-inbox-sort";

export type SignalRowStatusFilter = "__ACTIVE__" | string;

export type FilterableSignalRow = Readonly<{
  id: string;
  dataOrigin: string;
  sector: string;
  status: string;
  priority: "P1" | "P2" | "P3";
  sourceCredibility: number;
  evidenceStrength: number;
  importanceScore: number;
  firstSeenAt: string;
}>;

export type SignalRowFilterInput = Readonly<{
  dataOrigin: string;
  sector: string;
  status: SignalRowStatusFilter;
  priority: string;
  sortMode: SignalInboxSortMode;
}>;

const priorityRank: Record<FilterableSignalRow["priority"], number> = {
  P1: 1,
  P2: 2,
  P3: 3
};

export function filterAndSortSignalRows<T extends FilterableSignalRow>(
  rows: readonly T[],
  input: SignalRowFilterInput
): T[] {
  const selectedOrigin = input.dataOrigin ? normalizeDataOrigin(input.dataOrigin) : "";

  return [...rows]
    .filter(
      (row) => !selectedOrigin || normalizeDataOrigin(row.dataOrigin) === selectedOrigin
    )
    .filter((row) => !input.sector || row.sector === input.sector)
    .filter((row) => {
      if (!input.status) return true;
      if (input.status === "__ACTIVE__") {
        return row.status !== "DISPROVEN" && row.status !== "ARCHIVED";
      }

      return row.status === input.status;
    })
    .filter((row) => !input.priority || row.priority === input.priority)
    .sort((a, b) => compareSignalRows(a, b, input.sortMode));
}

function compareSignalRows<T extends FilterableSignalRow>(
  a: T,
  b: T,
  sortMode: SignalInboxSortMode
): number {
  if (sortMode === "source") {
    return b.sourceCredibility - a.sourceCredibility;
  }
  if (sortMode === "importance") {
    return b.importanceScore - a.importanceScore;
  }
  if (sortMode === "strength") {
    return b.evidenceStrength - a.evidenceStrength;
  }
  if (sortMode === "freshness") {
    return new Date(b.firstSeenAt).getTime() - new Date(a.firstSeenAt).getTime();
  }

  return priorityRank[a.priority] - priorityRank[b.priority];
}
