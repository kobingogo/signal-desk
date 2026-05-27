import assert from "node:assert/strict";
import test from "node:test";

import {
  createContentHash,
  extractHtmlDocument,
  parseRssDocuments
} from "./document-extraction";

test("parseRssDocuments extracts simple RSS items", () => {
  const items = parseRssDocuments(
    `<?xml version="1.0"?>
    <rss><channel>
      <item>
        <title><![CDATA[机器人零部件公司披露客户验证进展]]></title>
        <link>https://example.com/news/robot-1</link>
        <pubDate>Wed, 27 May 2026 02:00:00 GMT</pubDate>
        <description><![CDATA[公司称核心零部件进入小批量验证。]]></description>
      </item>
    </channel></rss>`,
    "https://example.com/feed.xml"
  );

  assert.equal(items.length, 1);
  assert.deepEqual(items[0], {
    title: "机器人零部件公司披露客户验证进展",
    url: "https://example.com/news/robot-1",
    publishedAt: new Date("2026-05-27T02:00:00.000Z"),
    content: "机器人零部件公司披露客户验证进展\n公司称核心零部件进入小批量验证。"
  });
});

test("extractHtmlDocument removes scripts and normalizes readable text", () => {
  const document = extractHtmlDocument(
    `<!doctype html>
    <html>
      <head>
        <title>AI 硬件招标公告</title>
        <script>window.noise = true</script>
        <style>.hidden { display: none }</style>
      </head>
      <body>
        <h1>AI 硬件招标公告</h1>
        <p>采购单位发布液冷服务器相关招标。</p>
      </body>
    </html>`,
    "https://example.com/tender"
  );

  assert.equal(document.title, "AI 硬件招标公告");
  assert.equal(document.url, "https://example.com/tender");
  assert.equal(
    document.content,
    "AI 硬件招标公告\n采购单位发布液冷服务器相关招标。"
  );
});

test("createContentHash is stable for semantically identical whitespace", () => {
  assert.equal(
    createContentHash(" AI 硬件招标公告\n采购单位发布液冷服务器相关招标。"),
    createContentHash("AI 硬件招标公告 采购单位发布液冷服务器相关招标。")
  );
});
