import assert from "node:assert/strict";
import test from "node:test";

import {
  parseVerificationResultFormData,
  parseVerificationResultInput
} from "./verification-result";

test("parseVerificationResultInput normalizes a completed verification result", () => {
  const input = parseVerificationResultInput({
    taskId: " task_1 ",
    result: "REINFORCES",
    resultSummary: "  客户侧公告确认该供应商进入短名单。\n\n后续仍需跟踪订单金额。 "
  });

  assert.deepEqual(input, {
    taskId: "task_1",
    result: "REINFORCES",
    resultSummary: "客户侧公告确认该供应商进入短名单。 后续仍需跟踪订单金额。"
  });
});

test("parseVerificationResultInput rejects empty evidence summary", () => {
  assert.throws(() =>
    parseVerificationResultInput({
      taskId: "task_1",
      result: "WEAKENS",
      resultSummary: ""
    })
  );
});

test("parseVerificationResultFormData reads direct fields", () => {
  const formData = new FormData();
  formData.set("taskId", "task_1");
  formData.set("result", "DISPROVES");
  formData.set("resultSummary", "公开材料显示项目供应商不包含该公司。");

  assert.deepEqual(parseVerificationResultFormData(formData), {
    taskId: "task_1",
    result: "DISPROVES",
    resultSummary: "公开材料显示项目供应商不包含该公司。"
  });
});

test("parseVerificationResultFormData reads Next server action prefixed fields", () => {
  const formData = new FormData();
  formData.set("1_taskId", "task_2");
  formData.set("1_result", "REMAINS_UNKNOWN");
  formData.set("1_resultSummary", "未找到客户侧材料，结论保持未知。");

  assert.deepEqual(parseVerificationResultFormData(formData), {
    taskId: "task_2",
    result: "REMAINS_UNKNOWN",
    resultSummary: "未找到客户侧材料，结论保持未知。"
  });
});
