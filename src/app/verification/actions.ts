"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";

import { prisma } from "@/lib/db";
import { cacheTags } from "@/lib/page-data";
import {
  parseVerificationResultFormData,
  type VerificationResultInput
} from "@/lib/verification/verification-result";

import type { VerificationActionState } from "./verification-action-state";

function validationErrorState(
  error: z.ZodError<VerificationResultInput>
): VerificationActionState {
  return {
    status: "error",
    message: "请检查验证结果表单。",
    fieldErrors: error.flatten().fieldErrors
  };
}

function unknownErrorState(message = "保存验证结果失败，请稍后重试。"): VerificationActionState {
  return {
    status: "error",
    message
  };
}

export async function recordVerificationResultAction(
  _previousState: VerificationActionState,
  formData: FormData
): Promise<VerificationActionState> {
  let input: VerificationResultInput;

  try {
    input = parseVerificationResultFormData(formData);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return validationErrorState(error);
    }

    return unknownErrorState();
  }

  try {
    await prisma.$transaction(async (tx) => {
      const existingTask = await tx.verificationTask.findUniqueOrThrow({
        where: {
          id: input.taskId
        },
        select: {
          id: true,
          status: true,
          result: true,
          resultSummary: true,
          signalId: true
        }
      });

      const updatedTask = await tx.verificationTask.update({
        where: {
          id: input.taskId
        },
        data: {
          status: "COMPLETED",
          result: input.result,
          resultSummary: input.resultSummary
        },
        select: {
          id: true,
          status: true,
          result: true,
          resultSummary: true,
          signalId: true
        }
      });

      await tx.auditLog.create({
        data: {
          entityType: "VerificationTask",
          entityId: updatedTask.id,
          action: "verification_result_recorded",
          before: {
            status: existingTask.status,
            result: existingTask.result,
            resultSummary: existingTask.resultSummary,
            signalId: existingTask.signalId
          },
          after: {
            status: updatedTask.status,
            result: updatedTask.result,
            resultSummary: updatedTask.resultSummary,
            signalId: updatedTask.signalId
          }
        }
      });
    });
  } catch (error) {
    return unknownErrorState(
      error instanceof Error ? error.message : "保存验证结果失败，请稍后重试。"
    );
  }

  revalidateTag(cacheTags.verification);
  revalidateTag(cacheTags.signals);
  revalidatePath("/verification");
  revalidatePath("/signals");

  return {
    status: "success",
    message: "验证结果已保存，并已写入 AuditLog。"
  };
}
