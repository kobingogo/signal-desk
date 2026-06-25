import test from "node:test";
import assert from "node:assert/strict";

import {
  buildSourcePresetCreateInput,
  dedupeSourcePresetsByUrl,
  getRealSourcePresetCoverageSectors,
  realSourcePresets
} from "./presets";

test("realSourcePresets cover the first A-share focus sectors", () => {
  const sectors = getRealSourcePresetCoverageSectors(realSourcePresets);

  assert.deepEqual(sectors, ["AI 硬件", "半导体", "机器人", "商业航天"]);
});

test("realSourcePresets are active real public-source entries with unique URLs", () => {
  const urls = realSourcePresets.map((preset) => preset.url);

  assert.equal(new Set(urls).size, urls.length);
  assert.ok(realSourcePresets.length >= 8);

  for (const preset of realSourcePresets) {
    assert.equal(preset.dataOrigin, "REAL");
    assert.equal(preset.enabled, true);
    assert.ok(preset.credibilityScore >= 50);
    assert.ok(preset.coverageSectors.length > 0);
    assert.ok(preset.primaryUse.length > 0);
  }
});

test("dedupeSourcePresetsByUrl skips existing sources by normalized URL", () => {
  const [firstPreset, secondPreset] = realSourcePresets;

  const deduped = dedupeSourcePresetsByUrl(realSourcePresets, [
    firstPreset.url.toUpperCase(),
    `${secondPreset.url}/`
  ]);

  assert.equal(deduped.some((preset) => preset.url === firstPreset.url), false);
  assert.equal(deduped.some((preset) => preset.url === secondPreset.url), false);
  assert.equal(deduped.length, realSourcePresets.length - 2);
});

test("buildSourcePresetCreateInput maps a preset into active source create data", () => {
  const sourceData = buildSourcePresetCreateInput(realSourcePresets[0]);

  assert.equal(sourceData.dataOrigin, "REAL");
  assert.equal(sourceData.syncStatus, "ACTIVE");
  assert.equal(sourceData.enabled, true);
  assert.deepEqual(sourceData.coverageSectors, realSourcePresets[0].coverageSectors);
  assert.deepEqual(sourceData.coverageTags, realSourcePresets[0].coverageTags);
});
