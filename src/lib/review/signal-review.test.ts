import assert from "node:assert/strict";
import test from "node:test";

import {
  parseSignalEditorialUpdateFormData,
  parseSignalReviewFormData,
  parseSignalReviewSubmissionFormData,
  parseSignalReviewInput,
  signalReviewStatusOptions
} from "./signal-review";

test("parseSignalReviewInput accepts supported editorial review statuses", () => {
  const parsed = parseSignalReviewInput({
    status: "FORMALLY_CONFIRMED",
    note: "  官方公告已确认，后续可进入卡片生成。  "
  });

  assert.deepEqual(parsed, {
    status: "FORMALLY_CONFIRMED",
    note: "官方公告已确认，后续可进入卡片生成。"
  });
});

test("parseSignalReviewInput converts blank notes to null", () => {
  const parsed = parseSignalReviewInput({
    status: "NEEDS_CORROBORATION",
    note: "   "
  });

  assert.equal(parsed.note, null);
});

test("parseSignalReviewInput rejects unsupported status changes", () => {
  assert.throws(() =>
    parseSignalReviewInput({
      status: "UNREVIEWED",
      note: ""
    })
  );
});

test("parseSignalReviewFormData reads the clicked submit status", () => {
  const formData = new FormData();
  formData.set("status", "DISPROVEN");
  formData.set("note", "证据与原始 claim 不一致。");

  assert.deepEqual(parseSignalReviewFormData(formData), {
    status: "DISPROVEN",
    note: "证据与原始 claim 不一致。"
  });
});

test("parseSignalReviewFormData reads Next server action prefixed fields", () => {
  const formData = new FormData();
  formData.set("1_status", "FORMALLY_CONFIRMED");
  formData.set("1_note", "证据引用可回到原始文档。");
  formData.set("0", "[\"signal_1\",\"$K1\"]");

  assert.deepEqual(parseSignalReviewFormData(formData), {
    status: "FORMALLY_CONFIRMED",
    note: "证据引用可回到原始文档。"
  });
});

test("parseSignalReviewSubmissionFormData reads direct form fields and signal id", () => {
  const formData = new FormData();
  formData.set("signalId", "signal_1");
  formData.set("status", "FORMALLY_CONFIRMED");
  formData.set("note", "已确认。");

  assert.deepEqual(parseSignalReviewSubmissionFormData(formData), {
    signalId: "signal_1",
    status: "FORMALLY_CONFIRMED",
    note: "已确认。"
  });
});

test("parseSignalEditorialUpdateFormData normalizes editable research fields", () => {
  const formData = new FormData();
  formData.set("signalId", "signal_1");
  formData.set("summary", "  公司公告确认订单进入交付阶段。 ");
  formData.set("whyItMatters", "  这会影响产业链需求判断。\n需要继续观察。 ");
  formData.set("risks", "");
  formData.set("unknowns", " 客户名称仍未披露。 ");
  formData.set("note", "  根据公告修订。 ");

  assert.deepEqual(parseSignalEditorialUpdateFormData(formData), {
    signalId: "signal_1",
    summary: "公司公告确认订单进入交付阶段。",
    whyItMatters: "这会影响产业链需求判断。 需要继续观察。",
    risks: null,
    unknowns: "客户名称仍未披露。",
    note: "根据公告修订。"
  });
});

test("parseSignalEditorialUpdateFormData rejects empty editable content", () => {
  const formData = new FormData();
  formData.set("signalId", "signal_1");
  formData.set("summary", "");
  formData.set("whyItMatters", "");
  formData.set("risks", "");
  formData.set("unknowns", "");
  formData.set("note", "");

  assert.throws(() => parseSignalEditorialUpdateFormData(formData));
});

test("signalReviewStatusOptions exposes review actions in UI order", () => {
  assert.deepEqual(
    signalReviewStatusOptions.map((option) => option.status),
    ["NEEDS_CORROBORATION", "FORMALLY_CONFIRMED", "DISPROVEN", "ARCHIVED"]
  );
});
