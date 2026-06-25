import assert from "node:assert/strict";
import test from "node:test";

import { buildNavigationItems, normalizeNavigationCounts } from "./navigation";

test("buildNavigationItems keeps only implemented MVP routes", () => {
  const hrefs = buildNavigationItems().map((item) => item.href);

  assert.deepEqual(hrefs, [
    "/",
    "/scout",
    "/signals",
    "/documents",
    "/verification",
    "/research-cards",
    "/digest",
    "/sources"
  ]);
});

test("buildNavigationItems attaches real counts by count key", () => {
  const items = buildNavigationItems({
    dashboard: 9,
    scout: 7,
    signals: 4,
    documents: 12,
    verification: 2,
    researchCards: 3,
    digest: 1,
    sources: 5
  });

  assert.equal(items.find((item) => item.href === "/signals")?.count, 4);
  assert.equal(items.find((item) => item.href === "/scout")?.count, 7);
  assert.equal(items.find((item) => item.href === "/digest")?.count, 1);
});

test("normalizeNavigationCounts drops unknown, negative and non-finite values", () => {
  assert.deepEqual(
    normalizeNavigationCounts({
      dashboard: 4.8,
      signals: -1,
      documents: Number.POSITIVE_INFINITY,
      unknown: 99
    }),
    {
      dashboard: 4,
      signals: 0
    }
  );
});
