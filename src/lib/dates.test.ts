import assert from "node:assert/strict";
import test from "node:test";

import { formatOptionalDateTime, formatOptionalShortDate, toIsoString } from "./dates";

test("toIsoString accepts Date and cached ISO string values", () => {
  assert.equal(
    toIsoString(new Date("2026-05-29T08:00:00.000Z")),
    "2026-05-29T08:00:00.000Z"
  );
  assert.equal(
    toIsoString("2026-05-29T08:00:00.000Z"),
    "2026-05-29T08:00:00.000Z"
  );
});

test("formatOptionalDateTime returns fallback for null or invalid dates", () => {
  assert.equal(formatOptionalDateTime(null), "未知");
  assert.equal(formatOptionalDateTime("not-a-date"), "未知");
});

test("formatOptionalShortDate formats cached date strings", () => {
  assert.match(formatOptionalShortDate("2026-05-29T08:00:00.000Z"), /2026/);
});
