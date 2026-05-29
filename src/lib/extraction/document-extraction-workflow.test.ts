import assert from "node:assert/strict";
import test from "node:test";

import { getDocumentExtractionReadiness } from "./document-extraction-workflow";

test("getDocumentExtractionReadiness allows a stored document without claims", () => {
  assert.deepEqual(
    getDocumentExtractionReadiness({
      claimCount: 0,
      contentLength: 240,
      ingestionStatus: "stored",
      hasLlmApiKey: true
    }),
    {
      canExtract: true,
      reason: "ready"
    }
  );
});

test("getDocumentExtractionReadiness blocks documents that already have claims", () => {
  assert.deepEqual(
    getDocumentExtractionReadiness({
      claimCount: 2,
      contentLength: 240,
      ingestionStatus: "stored",
      hasLlmApiKey: true
    }),
    {
      canExtract: false,
      reason: "already_extracted"
    }
  );
});

test("getDocumentExtractionReadiness blocks missing LLM configuration", () => {
  assert.deepEqual(
    getDocumentExtractionReadiness({
      claimCount: 0,
      contentLength: 240,
      ingestionStatus: "stored",
      hasLlmApiKey: false
    }),
    {
      canExtract: false,
      reason: "missing_llm_api_key"
    }
  );
});

test("getDocumentExtractionReadiness blocks short documents", () => {
  assert.deepEqual(
    getDocumentExtractionReadiness({
      claimCount: 0,
      contentLength: 42,
      ingestionStatus: "stored",
      hasLlmApiKey: true
    }),
    {
      canExtract: false,
      reason: "content_too_short"
    }
  );
});
