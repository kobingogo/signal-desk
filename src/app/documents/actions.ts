"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import {
  manualDocumentFormDataToInput,
  parseManualDocumentFormInput,
  type ManualDocumentFormInput
} from "@/lib/documents/manual-document";
import { prisma } from "@/lib/db";
import {
  extractDocumentById,
  parseExtractionEnv
} from "@/lib/extraction/document-extraction-workflow";
import { createContentHash } from "@/lib/ingestion/document-extraction";
import { cacheTags } from "@/lib/page-data";

import type { DocumentActionState } from "./document-action-state";

type ParseResult =
  | Readonly<{ success: true; data: ManualDocumentFormInput }>
  | Readonly<{ success: false; state: DocumentActionState }>;

function validationErrorState(
  error: z.ZodError<ManualDocumentFormInput>
): DocumentActionState {
  return {
    status: "error",
    message: "请检查手动文档表单中的字段。",
    fieldErrors: error.flatten().fieldErrors
  };
}

function unknownErrorState(): DocumentActionState {
  return {
    status: "error",
    message: "保存文档失败，请稍后重试。"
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

    const createdDocument = await prisma.document.create({
      select: {
        id: true
      },
      data: {
        sourceId: parsed.data.sourceId,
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

function parseWithState(formData: FormData): ParseResult {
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

function isNextRedirectError(error: unknown): boolean {
  return (
    error instanceof Error &&
    "digest" in error &&
    typeof error.digest === "string" &&
    error.digest.startsWith("NEXT_REDIRECT")
  );
}
