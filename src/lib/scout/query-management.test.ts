import assert from "node:assert/strict";
import test from "node:test";

import { getScoutQueryStatusLabel, getEnabledScoutQueries } from "./query-management";

test("getScoutQueryStatusLabel explains whether a query will run", () => {
  assert.equal(getScoutQueryStatusLabel(true), "Enabled");
  assert.equal(getScoutQueryStatusLabel(false), "Disabled");
});

test("getEnabledScoutQueries keeps only enabled query records", () => {
  const queries = [
    { id: "query_1", enabled: true },
    { id: "query_2", enabled: false },
    { id: "query_3", enabled: true }
  ] as const;

  assert.deepEqual(
    getEnabledScoutQueries(queries).map((query) => query.id),
    ["query_1", "query_3"]
  );
});
