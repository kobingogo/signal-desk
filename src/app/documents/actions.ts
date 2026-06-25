"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import {
  manualDocumentFormDataToInput,
  parseManualDocumentFormInput,
  parseUrlDocumentFormInput,
  urlDocumentFormDataToInput,
  type ManualDocumentFormInput,
  type UrlDocumentFormInput
} from "@/lib/documents/manual-document";
import { inferDocumentDataOrigin, type DataOriginValue } from "@/lib/data-origin";
import { prisma } from "@/lib/db";
import {
  extractDocumentById,
  parseExtractionEnv
} from "@/lib/extraction/document-extraction-workflow";
import {
  createContentHash,
  extractHtmlDocument,
  type ExtractedDocument
} from "@/lib/ingestion/document-extraction";
import { cacheTags } from "@/lib/page-data";

import type { DocumentActionState } from "./document-action-state";

type ManualParseResult =
  | Readonly<{ success: true; data: ManualDocumentFormInput }>
  | Readonly<{ success: false; state: DocumentActionState }>;

type UrlParseResult =
  | Readonly<{ success: true; data: UrlDocumentFormInput }>
  | Readonly<{ success: false; state: DocumentActionState }>;

function validationErrorState(error: z.ZodError): DocumentActionState {
  return {
    status: "error",
    message: "请检查文档表单中的字段。",
    fieldErrors: error.flatten().fieldErrors
  };
}

function unknownErrorState(): DocumentActionState {
  return {
    status: "error",
    message: "保存文档失败，请稍后重试。"
  };
}

function fetchErrorState(message: string): DocumentActionState {
  return {
    status: "error",
    message
  };
}

function duplicateErrorState(existingDocumentId: string): DocumentActionState {
  return {
    status: "error",
    message: `已存在相同 URL 或正文内容的文档：/documents/${existingDocumentId}`
  };
}

export async function createManualDocumentAction(
  _previousState: DocumentActionState,
  formData: FormData
): Promise<DocumentActionState> {
  const parsed = parseWithState(formData);
  if (!parsed.success) return parsed.state;

  const contentHash = createContentHash(parsed.data.content);

  try {
    const existingDocument = await findExistingDocument(contentHash, parsed.data.url);

    if (existingDocument) {
      return duplicateErrorState(existingDocument.id);
    }
    const dataOrigin = await resolveDocumentDataOrigin(parsed.data.sourceId, true);

    const createdDocument = await prisma.document.create({
      select: {
        id: true
      },
      data: {
        sourceId: parsed.data.sourceId,
        dataOrigin,
        url: parsed.data.url,
        title: parsed.data.title,
        content: parsed.data.content,
        contentHash,
        publishedAt: parsed.data.publishedAt,
        ingestionStatus: "stored",
        ingestionError: null
      }
    });

    revalidatePath("/documents");
    revalidateTag(cacheTags.documents);
    redirect(`/documents/${createdDocument.id}`);
  } catch (error) {
    if (isNextRedirectError(error)) {
      throw error;
    }

    return unknownErrorState();
  }
}

export async function createUrlDocumentAction(
  _previousState: DocumentActionState,
  formData: FormData
): Promise<DocumentActionState> {
  const parsed = parseUrlWithState(formData);
  if (!parsed.success) return parsed.state;

  try {
    const fetchedDocument = await fetchUrlDocument(parsed.data.url);
    const contentHash = createContentHash(fetchedDocument.content);
    const existingDocument = await findExistingDocument(contentHash, fetchedDocument.url);

    if (existingDocument) {
      return duplicateErrorState(existingDocument.id);
    }
    const dataOrigin = await resolveDocumentDataOrigin(parsed.data.sourceId, true);

    const createdDocument = await prisma.document.create({
      select: {
        id: true
      },
      data: {
        sourceId: parsed.data.sourceId,
        dataOrigin,
        url: fetchedDocument.url,
        title: fetchedDocument.title,
        content: fetchedDocument.content,
        contentHash,
        publishedAt: parsed.data.publishedAt ?? fetchedDocument.publishedAt ?? null,
        ingestionStatus: "stored",
        ingestionError: null
      }
    });

    revalidatePath("/documents");
    revalidateTag(cacheTags.documents);
    redirect(`/documents/${createdDocument.id}`);
  } catch (error) {
    if (isNextRedirectError(error)) {
      throw error;
    }

    return fetchErrorState(formatUrlIntakeError(error));
  }
}

export async function extractDocumentNowAction(documentId: string): Promise<void> {
  let redirectPath = `/documents/${documentId}?extraction=failed`;

  try {
    const env = parseExtractionEnv(process.env);
    const result = await extractDocumentById(prisma, env, documentId);

    if (result.createdSignalIds.length > 0) {
      redirectPath = "/signals?extraction=created";
    } else if (result.noEvent) {
      redirectPath = `/documents/${documentId}?extraction=no_event`;
    } else if (result.skipped) {
      redirectPath = `/documents/${documentId}?extraction=skipped`;
    } else if (result.failed) {
      redirectPath = `/documents/${documentId}?extraction=failed`;
    }
  } catch (error) {
    redirectPath =
      error instanceof Error && error.message.includes("LLM_API_KEY")
        ? `/documents/${documentId}?extraction=missing_key`
        : `/documents/${documentId}?extraction=failed`;
  }

  revalidatePath("/documents");
  revalidatePath(`/documents/${documentId}`);
  revalidatePath("/signals");
  revalidatePath("/verification");
  revalidateTag(cacheTags.documents);
  revalidateTag(cacheTags.signals);
  revalidateTag(cacheTags.verification);
  redirect(redirectPath);
}

async function findExistingDocument(
  contentHash: string,
  url: string | null
): Promise<{ id: string } | null> {
  const duplicateConditions: Array<{ contentHash: string } | { url: string }> = [
    { contentHash }
  ];

  if (url) {
    duplicateConditions.push({ url });
  }

  return prisma.document.findFirst({
    select: {
      id: true
    },
    where: {
      OR: duplicateConditions
    }
  });
}

function parseWithState(formData: FormData): ManualParseResult {
  try {
    return {
      success: true,
      data: parseManualDocumentFormInput(manualDocumentFormDataToInput(formData))
    };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        success: false,
        state: validationErrorState(error)
      };
    }

    return {
      success: false,
      state: unknownErrorState()
    };
  }
}

function parseUrlWithState(formData: FormData): UrlParseResult {
  try {
    return {
      success: true,
      data: parseUrlDocumentFormInput(urlDocumentFormDataToInput(formData))
    };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        success: false,
        state: validationErrorState(error)
      };
    }

    return {
      success: false,
      state: unknownErrorState()
    };
  }
}

async function resolveDocumentDataOrigin(
  sourceId: string | null,
  submittedManually: boolean
): Promise<DataOriginValue> {
  if (!sourceId) {
    return inferDocumentDataOrigin({
      sourceOrigin: null,
      hasSource: false,
      submittedManually
    });
  }

  const source = await prisma.source.findUnique({
    where: {
      id: sourceId
    },
    select: {
      dataOrigin: true
    }
  });

  return inferDocumentDataOrigin({
    sourceOrigin: source?.dataOrigin,
    hasSource: source !== null,
    submittedManually
  });
}

async function fetchUrlDocument(url: string): Promise<ExtractedDocument> {
  const response = await fetch(url, {
    headers: {
      "User-Agent": "SignalDesk/0.1 evidence-first manual URL intake"
    },
    signal: AbortSignal.timeout(15_000)
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status} ${response.statusText}`);
  }

  const body = await response.text();
  const document = extractHtmlDocument(body, url);

  if (document.content.length < 20) {
    throw new Error("READABLE_CONTENT_TOO_SHORT");
  }

  return document;
}

function formatUrlIntakeError(error: unknown): string {
  if (!(error instanceof Error)) {
    return "抓取 URL 失败，请检查网页是否可以公开访问。";
  }

  if (error.message === "READABLE_CONTENT_TOO_SHORT") {
    return "抓取成功，但页面可读正文不足，建议改用手动粘贴原文。";
  }

  if (error.name === "TimeoutError" || error.message.includes("timed out")) {
    return "抓取 URL 超时，请稍后重试，或改用手动粘贴原文。";
  }

  if (error.message.startsWith("HTTP ")) {
    return `抓取 URL 失败：${error.message}。`;
  }

  return "抓取 URL 失败，请确认链接可公开访问，或改用手动粘贴原文。";
}

function isNextRedirectError(error: unknown): boolean {
  return (
    error instanceof Error &&
    "digest" in error &&
    typeof error.digest === "string" &&
    error.digest.startsWith("NEXT_REDIRECT")
  );
}
