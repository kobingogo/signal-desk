import assert from "node:assert/strict";
import test from "node:test";

import { defaultSignalInboxSortMode } from "./signal-inbox-sort";

test("defaultSignalInboxSortMode prioritizes important signals first", () => {
  assert.equal(defaultSignalInboxSortMode, "importance");
});
