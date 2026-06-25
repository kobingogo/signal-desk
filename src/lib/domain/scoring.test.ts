import assert from "node:assert/strict";
import test from "node:test";

import {
  calculateEvidenceStrength,
  calculateSignalImportance,
  calculateSignalPriority,
  explainSignalImportance,
  getScoreBand
} from "./scoring";

test("maps scores to bands", () => {
  assert.equal(getScoreBand(31), "weak");
  assert.equal(getScoreBand(58), "moderate");
  assert.equal(getScoreBand(72), "useful");
  assert.equal(getScoreBand(86), "strong");
});

test("calculates evidence strength from corroboration inputs", () => {
  assert.equal(
    calculateEvidenceStrength({
      evidenceCount: 2,
      averageSourceCredibility: 70,
      hasOfficialConfirmation: false,
      contradictionCount: 0,
      unresolvedGapCount: 2,
      continuityScore: 60
    }),
    40
  );
});

test("prioritizes fresh thesis-linked weak evidence as P1", () => {
  assert.equal(
    calculateSignalPriority({
      freshnessScore: 90,
      watchlistMatched: true,
      activeThesisLinked: true,
      evidenceGapCount: 3,
      evidenceStrength: 31,
      sourceCredibility: 46,
      duplicate: false
    }),
    "P1"
  );
});

test("calculates signal importance from impact, relevance and evidence", () => {
  assert.equal(
    calculateSignalImportance({
      freshnessScore: 80,
      sourceCredibility: 72,
      evidenceStrength: 68,
      relatedCompanyCount: 2,
      evidenceGapCount: 1,
      watchlistMatched: true,
      activeThesisLinked: true,
      contradictionCount: 0
    }),
    78
  );
});

test("explains signal importance factors for editorial review", () => {
  const explanation = explainSignalImportance({
    freshnessScore: 80,
    sourceCredibility: 72,
    evidenceStrength: 68,
    relatedCompanyCount: 2,
    evidenceGapCount: 1,
    watchlistMatched: true,
    activeThesisLinked: true,
    contradictionCount: 0
  });

  assert.match(explanation, /freshness 80/u);
  assert.match(explanation, /source 72/u);
  assert.match(explanation, /evidence 68/u);
  assert.match(explanation, /watchlist matched/u);
  assert.match(explanation, /active thesis linked/u);
});
