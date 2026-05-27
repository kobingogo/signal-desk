import assert from "node:assert/strict";
import test from "node:test";

import {
  getSignalStatusMeta,
  getVerificationResultMeta
} from "./status";

test("maps signal statuses to Chinese labels and tones", () => {
  assert.deepEqual(getSignalStatusMeta("EARLY_SIGNAL"), {
    label: "早期信号",
    tone: "warn",
    progress: 2
  });
  assert.deepEqual(getSignalStatusMeta("FORMALLY_CONFIRMED"), {
    label: "正式确认",
    tone: "ok",
    progress: 5
  });
});

test("maps verification results to review language", () => {
  assert.deepEqual(getVerificationResultMeta("WEAKENS"), {
    label: "削弱",
    tone: "danger"
  });
});
