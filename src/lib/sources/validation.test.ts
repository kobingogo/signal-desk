import assert from "node:assert/strict";
import test from "node:test";

import { parseSourceFormInput } from "./validation";

test("parseSourceFormInput normalizes source form fields", () => {
  const parsed = parseSourceFormInput({
    name: "  上海证券交易所互动易  ",
    url: "https://sns.sseinfo.com/",
    type: "EXCHANGE_QA",
    dataOrigin: "REAL",
    credibilityScore: "86",
    syncStatus: "ACTIVE",
    enabled: "on",
    coverageSectors: "AI 硬件, 半导体\n机器人",
    coverageTags: "互动问答，客户导入 / 技术进展",
    primaryUse: "  跟踪公司问答与项目进展  "
  });

  assert.deepEqual(parsed, {
    name: "上海证券交易所互动易",
    url: "https://sns.sseinfo.com/",
    type: "EXCHANGE_QA",
    dataOrigin: "REAL",
    credibilityScore: 86,
    syncStatus: "ACTIVE",
    enabled: true,
    coverageSectors: ["AI 硬件", "半导体", "机器人"],
    coverageTags: ["互动问答", "客户导入", "技术进展"],
    primaryUse: "跟踪公司问答与项目进展"
  });
});

test("parseSourceFormInput treats missing checkbox as disabled", () => {
  const parsed = parseSourceFormInput({
    name: "招投标公告",
    url: "https://example.com/tenders",
    type: "PROCUREMENT",
    dataOrigin: "EXPERIMENTAL",
    credibilityScore: "72",
    syncStatus: "DELAYED",
    coverageSectors: "商业航天",
    coverageTags: ""
  });

  assert.equal(parsed.enabled, false);
  assert.equal(parsed.dataOrigin, "EXPERIMENTAL");
  assert.deepEqual(parsed.coverageTags, []);
});

test("parseSourceFormInput rejects unsupported source form values", () => {
  assert.throws(() =>
    parseSourceFormInput({
      name: "",
      url: "not-a-url",
      type: "UNKNOWN",
      dataOrigin: "UNKNOWN",
      credibilityScore: "120",
      syncStatus: "ACTIVE",
      coverageSectors: ""
    })
  );
});
