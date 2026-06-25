"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";

import {
  generateDigestPromptId,
  generateDigestSystemPrompt
} from "../../../prompts/generate-digest";
import { prisma } from "@/lib/db";
import {
  buildDigestExportedCardAuditEntries,
  buildMarkdownDigest,
  parseDigestExportFormData,
  type DigestExportFormInput
} from "@/lib/digest/export";
import { cacheTags } from "@/lib/page-data";

import type { DigestActionState } from "./digest-action-state";

function validationErrorState(error: z.ZodError<DigestExportFormInput>): DigestActionState {
  return {
    status: "error",
    message: "请检查 Digest 导出表单。",
    fieldErrors: error.flatten().fieldErrors
  };
}

function unknownErrorState(message = "生成 Markdown Digest 失败，请稍后重试。"): DigestActionState {
  return {
    status: "error",
    message
  };
}

export async function createDigestExportAction(
  _previousState: DigestActionState,
  formData: FormData
): Promise<DigestActionState> {
  let input: DigestExportFormInput;

  try {
    input = parseDigestExportFormData(formData);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return validationErrorState(error);
    }

    return unknownErrorState();
  }

  try {
    const cards = await prisma.researchCard.findMany({
      where: {
        id: {
          in: input.cardIds
        },
        status: "READY",
        createdAt: {
          gte: input.dateFrom,
          lte: input.dateTo
        }
      },
      orderBy: [{ sourceCredibility: "desc" }, { evidenceStrength: "desc" }]
    });

    if (cards.length === 0) {
      return unknownErrorState("所选日期范围内没有可导出的 READY 研究卡。");
    }

    const body = buildMarkdownDigest({
      title: input.title,
      dateFrom: input.dateFrom,
      dateTo: input.dateTo,
      cards
    });

    const result = await prisma.$transaction(
      async (tx) => {
        const digestExport = await tx.digestExport.create({
          data: {
            title: input.title,
            body,
            dateFrom: input.dateFrom,
            dateTo: input.dateTo
          },
          select: {
            id: true
          }
        });

        const runCard = await tx.runCard.create({
          data: {
            runType: "markdown_digest_export",
            promptId: generateDigestPromptId,
            promptVersion: "v1",
            modelProvider: "rule-based",
            modelName: "deterministic-markdown-digest",
            inputIds: cards.map((card) => card.id),
            outputSchemaVersion: "markdown-digest.v1",
            validationResult: "passed",
            warnings: [
              "Digest is saved for manual copy only; no automatic publishing was performed."
            ],
            errorMessage: null,
            createdArtifacts: [digestExport.id]
          },
          select: {
            id: true
          }
        });

        await tx.auditLog.create({
          data: {
            runCardId: runCard.id,
            entityType: "DigestExport",
            entityId: digestExport.id,
            action: "markdown_digest_export_created",
            before: {
              digestId: null
            },
            after: {
              digestId: digestExport.id,
              title: input.title,
              dateFrom: input.dateFrom.toISOString(),
              dateTo: input.dateTo.toISOString(),
              cardIds: cards.map((card) => card.id),
              promptId: generateDigestPromptId,
              promptPreview: generateDigestSystemPrompt
            }
          }
        });

        await tx.researchCard.updateMany({
          where: {
            id: {
              in: cards.map((card) => card.id)
            }
          },
          data: {
            status: "EXPORTED"
          }
        });

        const cardAuditEntries = buildDigestExportedCardAuditEntries({
          digestId: digestExport.id,
          digestTitle: input.title,
          cards
        });

        if (cardAuditEntries.length > 0) {
          await tx.auditLog.createMany({
            data: cardAuditEntries.map((entry) => ({
              runCardId: runCard.id,
              entityType: entry.entityType,
              entityId: entry.entityId,
              action: entry.action,
              before: entry.before,
              after: entry.after
            }))
          });
        }

        return digestExport;
      },
      {
        timeout: 15000
      }
    );

    revalidateTag(cacheTags.digest);
    revalidateTag(cacheTags.researchCards);
    revalidatePath("/digest");
    revalidatePath("/research-cards");

    return {
      status: "success",
      message: "Markdown Digest 已生成并保存，可手动复制。",
      digestId: result.id,
      digestBody: body
    };
  } catch (error) {
    return unknownErrorState(
      error instanceof Error ? error.message : "生成 Markdown Digest 失败，请稍后重试。"
    );
  }
}
