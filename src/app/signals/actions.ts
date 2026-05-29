"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";

import { prisma } from "@/lib/db";
import { cacheTags } from "@/lib/page-data";
import {
  parseSignalEditorialUpdateFormData,
  parseSignalReviewSubmissionFormData,
  type SignalEditorialUpdateInput,
  type SignalReviewSubmissionInput
} from "@/lib/review/signal-review";

import type { SignalReviewActionState } from "./signal-review-action-state";

function validationErrorState(
  error: z.ZodError<SignalReviewSubmissionInput | SignalEditorialUpdateInput>
): SignalReviewActionState {
  return {
    status: "error",
    message: "请检查人工审核表单。",
    fieldErrors: error.flatten().fieldErrors
  };
}

function unknownErrorState(): SignalReviewActionState {
  return {
    status: "error",
    message: "审核状态更新失败，请稍后重试。"
  };
}

function editorialUnknownErrorState(): SignalReviewActionState {
  return {
    status: "error",
    message: "研究字段保存失败，请稍后重试。"
  };
}

export async function setSignalReviewStatusAction(
  _previousState: SignalReviewActionState,
  formData: FormData
): Promise<SignalReviewActionState> {
  let input: SignalReviewSubmissionInput;

  try {
    input = parseSignalReviewSubmissionFormData(formData);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return validationErrorState(error);
    }

    return unknownErrorState();
  }

  try {
    await prisma.$transaction(async (tx) => {
      const existingSignal = await tx.signal.findUniqueOrThrow({
        where: {
          id: input.signalId
        },
        select: {
          id: true,
          status: true
        }
      });

      const updatedSignal = await tx.signal.update({
        where: {
          id: input.signalId
        },
        data: {
          status: input.status,
          verificationProgress:
            input.status === "FORMALLY_CONFIRMED" || input.status === "DISPROVEN"
              ? 100
              : undefined
        },
        select: {
          id: true,
          status: true,
          verificationProgress: true
        }
      });

      await tx.auditLog.create({
        data: {
          entityType: "Signal",
          entityId: input.signalId,
          action: "review_status_update",
          before: {
            status: existingSignal.status
          },
          after: {
            status: updatedSignal.status,
            verificationProgress: updatedSignal.verificationProgress,
            editorNote: input.note
          }
        }
      });
    });
  } catch {
    return unknownErrorState();
  }

  revalidateTag(cacheTags.signals);
  revalidateTag(cacheTags.verification);
  revalidatePath("/signals");
  revalidatePath("/verification");

  return {
    status: "success",
    message: "审核状态已更新，并已写入 AuditLog。"
  };
}

export async function updateSignalEditorialFieldsAction(
  _previousState: SignalReviewActionState,
  formData: FormData
): Promise<SignalReviewActionState> {
  let input: SignalEditorialUpdateInput;

  try {
    input = parseSignalEditorialUpdateFormData(formData);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return validationErrorState(error);
    }

    return editorialUnknownErrorState();
  }

  try {
    await prisma.$transaction(async (tx) => {
      const existingSignal = await tx.signal.findUniqueOrThrow({
        where: {
          id: input.signalId
        },
        select: {
          id: true,
          summary: true,
          whyItMatters: true,
          risks: true,
          unknowns: true
        }
      });

      const updatedSignal = await tx.signal.update({
        where: {
          id: input.signalId
        },
        data: {
          summary: input.summary,
          whyItMatters: input.whyItMatters,
          risks: input.risks,
          unknowns: input.unknowns
        },
        select: {
          id: true,
          summary: true,
          whyItMatters: true,
          risks: true,
          unknowns: true
        }
      });

      await tx.auditLog.create({
        data: {
          entityType: "Signal",
          entityId: input.signalId,
          action: "editorial_fields_update",
          before: {
            summary: existingSignal.summary,
            whyItMatters: existingSignal.whyItMatters,
            risks: existingSignal.risks,
            unknowns: existingSignal.unknowns
          },
          after: {
            summary: updatedSignal.summary,
            whyItMatters: updatedSignal.whyItMatters,
            risks: updatedSignal.risks,
            unknowns: updatedSignal.unknowns,
            editorNote: input.note
          }
        }
      });
    });
  } catch {
    return editorialUnknownErrorState();
  }

  revalidateTag(cacheTags.signals);
  revalidateTag(cacheTags.verification);
  revalidatePath("/signals");
  revalidatePath("/verification");

  return {
    status: "success",
    message: "研究字段已保存，并已写入 AuditLog。"
  };
}
