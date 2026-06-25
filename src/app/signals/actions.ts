"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";

import {
  generateResearchCardPromptId,
  generateResearchCardSystemPrompt
} from "../../../prompts/generate-card";
import { prisma } from "@/lib/db";
import { cacheTags } from "@/lib/page-data";
import { buildResearchCardDraftFromSignal } from "@/lib/research-cards/generation";
import {
  parseSignalEditorialUpdateFormData,
  parseSignalReviewSubmissionFormData,
  type SignalEditorialUpdateInput,
  type SignalReviewSubmissionInput
} from "@/lib/review/signal-review";
import {
  buildVerificationTaskCreationAudit,
  buildVerificationTaskPlans
} from "@/lib/verification/task-generation";

import type { SignalReviewActionState } from "./signal-review-action-state";

const signalIdFormSchema = z.object({
  signalId: z.string().trim().min(1, "缺少 Signal ID。")
});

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

function cardGenerationErrorState(message: string): SignalReviewActionState {
  return {
    status: "error",
    message
  };
}

function readSignalId(formData: FormData): string | null {
  const directValue = formData.get("signalId");
  if (typeof directValue === "string") return directValue;

  for (const [key, value] of formData.entries()) {
    if (key.endsWith("_signalId") && typeof value === "string") {
      return value;
    }
  }

  return null;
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

export async function generateResearchCardAction(
  _previousState: SignalReviewActionState,
  formData: FormData
): Promise<SignalReviewActionState> {
  const parsed = signalIdFormSchema.safeParse({
    signalId: readSignalId(formData)
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.flatten().fieldErrors.signalId?.[0] ?? "缺少 Signal ID。"
    };
  }

  try {
    const signal = await prisma.signal.findUniqueOrThrow({
      where: {
        id: parsed.data.signalId
      },
      include: {
        claims: {
          include: {
            evidence: true
          }
        },
        evidenceGaps: true,
        verificationTasks: true,
        thesisImpacts: {
          include: {
            thesis: true
          }
        },
        researchCards: {
          select: {
            id: true,
            status: true
          },
          orderBy: [{ createdAt: "desc" }],
          take: 1
        }
      }
    });

    const existingCard = signal.researchCards[0];
    if (existingCard) {
      revalidateTag(cacheTags.signals);
      revalidateTag(cacheTags.researchCards);
      revalidatePath("/signals");
      revalidatePath("/research-cards");
      revalidatePath(`/research-cards/${existingCard.id}`);

      return {
        status: "success",
        message: "该 Signal 已有研究卡草稿。",
        href: `/research-cards/${existingCard.id}`
      };
    }

    const draft = buildResearchCardDraftFromSignal(signal);
    const result = await prisma.$transaction(
      async (tx) => {
        const card = await tx.researchCard.create({
          data: {
            signalId: signal.id,
            status: "DRAFT",
            ...draft
          },
          select: {
            id: true
          }
        });

        const runCard = await tx.runCard.create({
          data: {
            runType: "research_card_generation",
            promptId: generateResearchCardPromptId,
            promptVersion: "v1",
            modelProvider: "rule-based",
            modelName: "deterministic-card-draft",
            inputIds: [signal.id],
            outputSchemaVersion: "research-card.v1",
            validationResult: "passed",
            warnings: [
              "Generated without an LLM provider; human review is required before ready/export."
            ],
            errorMessage: null,
            createdArtifacts: [card.id]
          },
          select: {
            id: true
          }
        });

        await tx.auditLog.create({
          data: {
            runCardId: runCard.id,
            entityType: "ResearchCard",
            entityId: card.id,
            action: "research_card_draft_created",
            before: {
              cardId: null
            },
            after: {
              signalId: signal.id,
              promptId: generateResearchCardPromptId,
              promptPreview: generateResearchCardSystemPrompt,
              status: "DRAFT"
            }
          }
        });

        return {
          id: card.id
        };
      },
      {
        timeout: 15000
      }
    );

    revalidateTag(cacheTags.signals);
    revalidateTag(cacheTags.researchCards);
    revalidatePath("/signals");
    revalidatePath("/research-cards");
    revalidatePath(`/research-cards/${result.id}`);

    return {
      status: "success",
      message: "研究卡草稿已生成。",
      href: `/research-cards/${result.id}`
    };
  } catch (error) {
    return cardGenerationErrorState(
      error instanceof Error ? error.message : "研究卡生成失败，请稍后重试。"
    );
  }
}

export async function generateVerificationTasksAction(
  _previousState: SignalReviewActionState,
  formData: FormData
): Promise<SignalReviewActionState> {
  const parsed = signalIdFormSchema.safeParse({
    signalId: readSignalId(formData)
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.flatten().fieldErrors.signalId?.[0] ?? "缺少 Signal ID。"
    };
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const signal = await tx.signal.findUniqueOrThrow({
        where: {
          id: parsed.data.signalId
        },
        include: {
          evidenceGaps: true,
          verificationTasks: {
            select: {
              id: true,
              gapType: true,
              status: true
            }
          }
        }
      });

      const plans = buildVerificationTaskPlans({
        signal,
        evidenceGaps: signal.evidenceGaps,
        existingTasks: signal.verificationTasks
      });

      if (plans.length === 0) {
        return {
          createdTaskIds: []
        };
      }

      const createdTasks = [];

      for (const plan of plans) {
        createdTasks.push(
          await tx.verificationTask.create({
            data: {
              signalId: plan.signalId,
              title: plan.title,
              description: plan.description,
              gapType: plan.gapType,
              suggestedSources: plan.suggestedSources,
              owner: plan.owner,
              status: plan.status
            },
            select: {
              id: true
            }
          })
        );
      }

      const createdTaskIds = createdTasks.map((task) => task.id);

      await tx.auditLog.create({
        data: buildVerificationTaskCreationAudit({
          signalId: signal.id,
          taskIds: createdTaskIds,
          plans
        })
      });

      await tx.auditLog.createMany({
        data: createdTaskIds.map((taskId, index) => ({
          entityType: "VerificationTask",
          entityId: taskId,
          action: "verification_task_created",
          before: {
            taskId: null
          },
          after: {
            signalId: signal.id,
            evidenceGapId: plans[index].evidenceGapId,
            gapType: plans[index].gapType,
            status: plans[index].status
          }
        }))
      });

      return {
        createdTaskIds
      };
    });

    revalidateTag(cacheTags.signals);
    revalidateTag(cacheTags.verification);
    revalidatePath("/signals");
    revalidatePath("/verification");

    if (result.createdTaskIds.length === 0) {
      return {
        status: "success",
        message: "没有新的证据缺口需要生成验证任务。",
        href: "/verification"
      };
    }

    return {
      status: "success",
      message: `已生成 ${result.createdTaskIds.length} 条验证任务，并写入 AuditLog。`,
      href: "/verification"
    };
  } catch (error) {
    return cardGenerationErrorState(
      error instanceof Error ? error.message : "生成验证任务失败，请稍后重试。"
    );
  }
}
