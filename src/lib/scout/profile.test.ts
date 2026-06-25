import assert from "node:assert/strict";
import test from "node:test";

import {
  buildScoutQueries,
  parseScoutProfileFormInput,
  scoutProfileFormDataToInput
} from "./profile";

test("parseScoutProfileFormInput normalizes profile fields", () => {
  const input = parseScoutProfileFormInput({
    name: "  AI 硬件主动检索  ",
    sectors: "AI 硬件\n半导体",
    targetCompanies: "中际旭创，寒武纪",
    industrialChainNodes: "光模块 / 先进封装",
    keywords: "订单, 客户导入\n产能",
    sourceTypeFilters: ["DISCLOSURE", "GOVERNMENT"],
    scanCadence: "manual",
    enabled: "on"
  });

  assert.deepEqual(input, {
    name: "AI 硬件主动检索",
    sectors: ["AI 硬件", "半导体"],
    targetCompanies: ["中际旭创", "寒武纪"],
    industrialChainNodes: ["光模块", "先进封装"],
    keywords: ["订单", "客户导入", "产能"],
    sourceTypeFilters: ["DISCLOSURE", "GOVERNMENT"],
    scanCadence: "manual",
    enabled: true
  });
});

test("buildScoutQueries creates editable query plans from profile inputs", () => {
  const queries = buildScoutQueries({
    sectors: ["AI 硬件"],
    targetCompanies: ["中际旭创"],
    industrialChainNodes: ["光模块"],
    keywords: ["客户导入"],
    sourceTypeFilters: ["DISCLOSURE", "GOVERNMENT"]
  });

  assert.deepEqual(
    queries.map((query) => ({
      queryText: query.queryText,
      sourceType: query.sourceType,
      target: query.target
    })),
    [
      {
        queryText: "AI 硬件 光模块 客户导入",
        sourceType: "DISCLOSURE",
        target: "AI 硬件 / 光模块"
      },
      {
        queryText: "中际旭创 光模块 客户导入",
        sourceType: "DISCLOSURE",
        target: "中际旭创 / 光模块"
      },
      {
        queryText: "AI 硬件 光模块 客户导入",
        sourceType: "GOVERNMENT",
        target: "AI 硬件 / 光模块"
      },
      {
        queryText: "中际旭创 光模块 客户导入",
        sourceType: "GOVERNMENT",
        target: "中际旭创 / 光模块"
      }
    ]
  );
});

test("scoutProfileFormDataToInput reads checkbox source filters", () => {
  const formData = new FormData();
  formData.set("name", "机器人检索");
  formData.set("sectors", "机器人");
  formData.set("targetCompanies", "");
  formData.set("industrialChainNodes", "减速器");
  formData.set("keywords", "招标");
  formData.append("sourceTypeFilters", "PROCUREMENT");
  formData.append("sourceTypeFilters", "GOVERNMENT");
  formData.set("scanCadence", "manual");
  formData.set("enabled", "on");

  assert.deepEqual(scoutProfileFormDataToInput(formData), {
    name: "机器人检索",
    sectors: "机器人",
    targetCompanies: "",
    industrialChainNodes: "减速器",
    keywords: "招标",
    sourceTypeFilters: ["PROCUREMENT", "GOVERNMENT"],
    scanCadence: "manual",
    enabled: "on"
  });
});
