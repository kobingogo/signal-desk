import assert from "node:assert/strict";
import test from "node:test";

import {
  manualDocumentFormDataToInput,
  parseManualDocumentFormInput,
  parseUrlDocumentFormInput,
  urlDocumentFormDataToInput
} from "./manual-document";

test("parseManualDocumentFormInput normalizes a manually submitted document", () => {
  const input = parseManualDocumentFormInput({
    title: "  机器人公司发布关节模组进展  ",
    url: " https://example.com/news/1 ",
    sourceId: "source_1",
    publishedAt: "2026-05-28T09:00",
    content: "第一段披露了机器人关节模组进展。\n\n\n第二段说明后续仍需客户验证。"
  });

  assert.equal(input.title, "机器人公司发布关节模组进展");
  assert.equal(input.url, "https://example.com/news/1");
  assert.equal(input.sourceId, "source_1");
  assert.equal(input.publishedAt?.toISOString(), "2026-05-28T01:00:00.000Z");
  assert.equal(
    input.content,
    "第一段披露了机器人关节模组进展。\n第二段说明后续仍需客户验证。"
  );
});

test("parseManualDocumentFormInput converts blank optional fields to null", () => {
  const input = parseManualDocumentFormInput({
    title: "产业链访谈摘录",
    url: "",
    sourceId: "",
    publishedAt: "",
    content: "这是一段足够长的手工线索正文，用于后续证据提取。"
  });

  assert.equal(input.url, null);
  assert.equal(input.sourceId, null);
  assert.equal(input.publishedAt, null);
});

test("parseManualDocumentFormInput rejects short content", () => {
  assert.throws(() =>
    parseManualDocumentFormInput({
      title: "短正文",
      url: "",
      sourceId: "",
      publishedAt: "",
      content: "太短"
    })
  );
});

test("manualDocumentFormDataToInput reads browser form fields", () => {
  const formData = new FormData();
  formData.set("title", "测试标题");
  formData.set("url", "https://example.com");
  formData.set("sourceId", "source_1");
  formData.set("publishedAt", "2026-05-28T09:00");
  formData.set("content", "这是一段足够长的产业链线索正文。");

  assert.deepEqual(manualDocumentFormDataToInput(formData), {
    title: "测试标题",
    url: "https://example.com",
    sourceId: "source_1",
    publishedAt: "2026-05-28T09:00",
    content: "这是一段足够长的产业链线索正文。"
  });
});

test("parseUrlDocumentFormInput normalizes a URL intake request", () => {
  const input = parseUrlDocumentFormInput({
    url: " https://example.com/news/robot-1 ",
    sourceId: "source_1",
    publishedAt: "2026-05-28T09:00"
  });

  assert.equal(input.url, "https://example.com/news/robot-1");
  assert.equal(input.sourceId, "source_1");
  assert.equal(input.publishedAt?.toISOString(), "2026-05-28T01:00:00.000Z");
});

test("parseUrlDocumentFormInput rejects invalid URLs", () => {
  assert.throws(() =>
    parseUrlDocumentFormInput({
      url: "not-a-url",
      sourceId: "",
      publishedAt: ""
    })
  );
});

test("urlDocumentFormDataToInput reads browser form fields", () => {
  const formData = new FormData();
  formData.set("url", "https://example.com/news/robot-1");
  formData.set("sourceId", "source_1");
  formData.set("publishedAt", "2026-05-28T09:00");

  assert.deepEqual(urlDocumentFormDataToInput(formData), {
    url: "https://example.com/news/robot-1",
    sourceId: "source_1",
    publishedAt: "2026-05-28T09:00"
  });
});
