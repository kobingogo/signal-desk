import assert from "node:assert/strict";
import test from "node:test";

import { getResearchCardNextAction } from "./next-action";

test("getResearchCardNextAction sends READY cards to digest export", () => {
  assert.deepEqual(getResearchCardNextAction("READY"), {
    label: "加入 Digest",
    href: "/digest",
    description: "该研究卡已通过幻觉审查，可进入 Markdown Digest 手动导出流程。"
  });
});

test("getResearchCardNextAction asks draft cards to run review first", () => {
  assert.deepEqual(getResearchCardNextAction("DRAFT"), {
    label: "运行幻觉审查",
    href: null,
    description: "草稿必须先完成证据一致性和幻觉风险审查。"
  });
});

test("getResearchCardNextAction asks failed cards to rerun review after edits", () => {
  assert.deepEqual(getResearchCardNextAction("REVIEW_FAILED"), {
    label: "重跑审查",
    href: null,
    description: "这张卡仍有未处理的证据一致性问题，修订后再重跑审查。"
  });
});

test("getResearchCardNextAction marks exported cards as finished for digest flow", () => {
  assert.deepEqual(getResearchCardNextAction("EXPORTED"), {
    label: "查看 Digest",
    href: "/digest",
    description: "这张卡已经导出，后续可在 Digest 记录中复查 Markdown。"
  });
});
