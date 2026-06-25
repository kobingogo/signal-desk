import assert from "node:assert/strict";
import test from "node:test";

import { filterAndSortSignalRows, type FilterableSignalRow } from "./signal-row-filter";

const rows: FilterableSignalRow[] = [
  {
    id: "signal_real_p2",
    dataOrigin: "REAL",
    sector: "AI 硬件",
    status: "UNREVIEWED",
    priority: "P2",
    sourceCredibility: 80,
    evidenceStrength: 60,
    importanceScore: 70,
    firstSeenAt: "2026-06-02T00:00:00.000Z"
  },
  {
    id: "signal_demo_p1",
    dataOrigin: "DEMO",
    sector: "机器人",
    status: "ARCHIVED",
    priority: "P1",
    sourceCredibility: 30,
    evidenceStrength: 20,
    importanceScore: 90,
    firstSeenAt: "2026-06-03T00:00:00.000Z"
  },
  {
    id: "signal_manual_p3",
    dataOrigin: "MANUAL",
    sector: "AI 硬件",
    status: "NEEDS_CORROBORATION",
    priority: "P3",
    sourceCredibility: 45,
    evidenceStrength: 30,
    importanceScore: 50,
    firstSeenAt: "2026-06-01T00:00:00.000Z"
  }
];

test("filterAndSortSignalRows filters by data origin and keeps active status default", () => {
  assert.deepEqual(
    filterAndSortSignalRows(rows, {
      dataOrigin: "REAL",
      sector: "",
      status: "__ACTIVE__",
      priority: "",
      sortMode: "priority"
    }).map((row) => row.id),
    ["signal_real_p2"]
  );
});

test("filterAndSortSignalRows can include all statuses when requested", () => {
  assert.deepEqual(
    filterAndSortSignalRows(rows, {
      dataOrigin: "DEMO",
      sector: "",
      status: "",
      priority: "",
      sortMode: "priority"
    }).map((row) => row.id),
    ["signal_demo_p1"]
  );
});

test("filterAndSortSignalRows sorts importance after filters", () => {
  assert.deepEqual(
    filterAndSortSignalRows(rows, {
      dataOrigin: "",
      sector: "AI 硬件",
      status: "__ACTIVE__",
      priority: "",
      sortMode: "importance"
    }).map((row) => row.id),
    ["signal_real_p2", "signal_manual_p3"]
  );
});
