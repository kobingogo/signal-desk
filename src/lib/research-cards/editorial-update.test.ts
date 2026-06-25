import assert from "node:assert/strict";
import test from "node:test";

import {
  parseResearchCardEditorialUpdateFormData,
  parseResearchCardEditorialUpdateInput
} from "./editorial-update";

test("parseResearchCardEditorialUpdateInput normalizes editable card fields", () => {
  const input = parseResearchCardEditorialUpdateInput({
    cardId: " card_1 ",
    title: "  机器人关节模组进入小批量验证  ",
    whatChanged: " 公司披露产品进入客户验证。 ",
    facts: " - 已进入小批量验证阶段 ",
    evidence: " - Key quote: 已进入小批量验证阶段 ",
    analysis: " 需要继续等待客户侧公告交叉验证。 ",
    risks: " 客户名称和交付节奏仍未知。 ",
    unknowns: " 客户验证结果尚未披露。 ",
    nextSignals: " - 客户公告 ",
    userNotes: "  人工修订：删除过度推断。 "
  });

  assert.deepEqual(input, {
    cardId: "card_1",
    title: "机器人关节模组进入小批量验证",
    whatChanged: "公司披露产品进入客户验证。",
    facts: "- 已进入小批量验证阶段",
    evidence: "- Key quote: 已进入小批量验证阶段",
    analysis: "需要继续等待客户侧公告交叉验证。",
    risks: "客户名称和交付节奏仍未知。",
    unknowns: "客户验证结果尚未披露。",
    nextSignals: "- 客户公告",
    userNotes: "人工修订：删除过度推断。"
  });
});

test("parseResearchCardEditorialUpdateInput rejects empty required sections", () => {
  assert.throws(
    () =>
      parseResearchCardEditorialUpdateInput({
        cardId: "card_1",
        title: "",
        whatChanged: "公司披露产品进入客户验证。",
        facts: "- 已进入小批量验证阶段",
        evidence: "- Key quote: 已进入小批量验证阶段",
        analysis: "需要继续等待客户侧公告交叉验证。",
        risks: "客户名称和交付节奏仍未知。",
        unknowns: "客户验证结果尚未披露。",
        nextSignals: "- 客户公告",
        userNotes: ""
      }),
    /标题/u
  );
});

test("parseResearchCardEditorialUpdateFormData reads Next server action prefixed fields", () => {
  const formData = new FormData();
  formData.set("0_cardId", "card_1");
  formData.set("0_title", "机器人关节模组进入小批量验证");
  formData.set("0_whatChanged", "公司披露产品进入客户验证。");
  formData.set("0_facts", "- 已进入小批量验证阶段");
  formData.set("0_evidence", "- Key quote: 已进入小批量验证阶段");
  formData.set("0_analysis", "需要继续等待客户侧公告交叉验证。");
  formData.set("0_risks", "客户名称和交付节奏仍未知。");
  formData.set("0_unknowns", "客户验证结果尚未披露。");
  formData.set("0_nextSignals", "- 客户公告");
  formData.set("0_userNotes", "");

  const input = parseResearchCardEditorialUpdateFormData(formData);

  assert.equal(input.cardId, "card_1");
  assert.equal(input.userNotes, null);
});
