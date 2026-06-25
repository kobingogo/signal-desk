import assert from "node:assert/strict";
import test from "node:test";

import {
  dataOriginLabels,
  filterByDataOrigin,
  inferDocumentDataOrigin,
  normalizeDataOrigin
} from "./data-origin";

test("normalizeDataOrigin accepts supported origins and falls back to demo", () => {
  assert.equal(normalizeDataOrigin("REAL"), "REAL");
  assert.equal(normalizeDataOrigin("manual"), "MANUAL");
  assert.equal(normalizeDataOrigin("unknown"), "DEMO");
  assert.equal(normalizeDataOrigin(null), "DEMO");
});

test("inferDocumentDataOrigin treats explicit source origin as authoritative", () => {
  assert.equal(
    inferDocumentDataOrigin({
      sourceOrigin: "REAL",
      hasSource: true,
      submittedManually: true
    }),
    "REAL"
  );
  assert.equal(
    inferDocumentDataOrigin({
      sourceOrigin: null,
      hasSource: false,
      submittedManually: true
    }),
    "MANUAL"
  );
});

test("filterByDataOrigin returns all records when no origin is selected", () => {
  const records = [
    { id: "source_1", dataOrigin: "REAL" },
    { id: "source_2", dataOrigin: "DEMO" },
    { id: "source_3", dataOrigin: "MANUAL" }
  ] as const;

  assert.deepEqual(filterByDataOrigin(records, "REAL").map((record) => record.id), [
    "source_1"
  ]);
  assert.deepEqual(filterByDataOrigin(records, "").map((record) => record.id), [
    "source_1",
    "source_2",
    "source_3"
  ]);
});

test("dataOriginLabels uses investor-facing Chinese labels", () => {
  assert.equal(dataOriginLabels.REAL, "真实来源");
  assert.equal(dataOriginLabels.DEMO, "演示数据");
});
