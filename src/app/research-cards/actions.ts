"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";

import {
  reviewResearchCardPromptId,
  reviewResearchCardSystemPrompt
} from "../../../prompts/review-card";
import { prisma } from "@/lib/db";
import { cacheTags } from "@/lib/page-data";
import {
  parseResearchCardEditorialUpdateFormData,
  type ResearchCardEditorialUpdateInput
} from "@/lib/research-cards/editorial-update";
import { reviewResearchCardForHallucination } from "@/lib/research-cards/hallucination-review";

import type { ResearchCardEditorialActionState } from "./research-card-editorial-action-state";
import type { ResearchCardReviewActionState } from "./research-card-review-action-state";

const researchCardReviewFormSchema = z.object({
  cardId: z.string().trim().min(1, "缺少 Research Card ID。")
});

function researchCardEditorialValidationErrorState(
  error: z.ZodError<ResearchCardEditorialUpdateInput>
): ResearchCardEditorialActionState {
  return {
    status: "error",
    message: "请检查研究卡修订表单。",
    fieldErrors: error.flatten().fieldErrors
  };
}

function researchCardEditorialUnknownErrorState(
  message = "保存研究卡修订失败，请稍后重试。"
): ResearchCardEditorialActionState {
  return {
    status: "error",
    message
  };
}

export async function updateResearchCardEditorialAction(
  _previousState: ResearchCardEditorialActionState,
  formData: FormData
): Promise<ResearchCardEditorialActionState> {
  let input: ResearchCardEditorialUpdateInput;

  try {
    input = parseResearchCardEditorialUpdateFormData(formData);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return researchCardEditorialValidationErrorState(error);
    }

    return researchCardEditorialUnknownErrorState();
  }

  try {
    const updatedCard = await prisma.$transaction(async (tx) => {
      const existingCard = await tx.researchCard.findUniqueOrThrow({
        where: {
          id: input.cardId
        },
        select: {
          id: true,
          status: true,
          title: true,
          whatChanged: true,
          facts: true,
          evidence: true,
          analysis: true,
          risks: true,
          unknowns: true,
          nextSignals: true,
          userNotes: true
        }
      });

      if (existingCard.status === "EXPORTED" || existingCard.status === "ARCHIVED") {
        throw new Error("已导出或归档的研究卡不能继续编辑。");
      }

      const updated = await tx.researchCard.update({
        where: {
          id: input.cardId
        },
        data: {
          title: input.title,
          whatChanged: input.whatChanged,
          facts: input.facts,
          evidence: input.evidence,
          analysis: input.analysis,
          risks: input.risks,
          unknowns: input.unknowns,
          nextSignals: input.nextSignals,
          userNotes: input.userNotes,
          status: "DRAFT"
        },
        select: {
          id: true,
          status: true,
          title: true,
          whatChanged: true,
          facts: true,
          evidence: true,
          analysis: true,
          risks: true,
          unknowns: true,
          nextSignals: true,
          userNotes: true
        }
      });

      await tx.auditLog.create({
        data: {
          entityType: "ResearchCard",
          entityId: updated.id,
          action: "research_card_editorial_update",
          before: {
            status: existingCard.status,
            title: existingCard.title,
            whatChanged: existingCard.whatChanged,
            facts: existingCard.facts,
            evidence: existingCard.evidence,
            analysis: existingCard.analysis,
            risks: existingCard.risks,
            unknowns: existingCard.unknowns,
            nextSignals: existingCard.nextSignals,
            userNotes: existingCard.userNotes
          },
          after: {
            status: updated.status,
            title: updated.title,
            whatChanged: updated.whatChanged,
            facts: updated.facts,
            evidence: updated.evidence,
            analysis: updated.analysis,
            risks: updated.risks,
            unknowns: updated.unknowns,
            nextSignals: updated.nextSignals,
            userNotes: updated.userNotes
          }
        }
      });

      return updated;
    });

    revalidateTag(cacheTags.researchCards);
    revalidateTag(cacheTags.digest);
    revalidatePath("/research-cards");
    revalidatePath(`/research-cards/${updatedCard.id}`);
    revalidatePath("/digest");

    return {
      status: "success",
      message: "研究卡修订已保存，状态已重置为 DRAFT，请重新运行幻觉审查。",
      href: `/research-cards/${updatedCard.id}`
    };
  } catch (error) {
    return researchCardEditorialUnknownErrorState(
      error instanceof Error ? error.message : "保存研究卡修订失败，请稍后重试。"
    );
  }
}

export async function reviewResearchCardAction(
  _previousState: ResearchCardReviewActionState,
  formData: FormData
): Promise<ResearchCardReviewActionState> {
  const parsed = researchCardReviewFormSchema.safeParse({
    cardId: formData.get("cardId")
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "请检查研究卡审查表单。",
      fieldErrors: parsed.error.flatten().fieldErrors
    };
  }

  try {
    const card = await prisma.researchCard.findUniqueOrThrow({
      where: {
        id: parsed.data.cardId
      },
      include: {
        signal: {
          include: {
            claims: {
              include: {
                evidence: true
              }
            }
          }
        }
      }
    });

    const evidenceQuotes = card.signal.claims.flatMap((claim) =>
      claim.evidence.map((evidence) => evidence.quote)
    );
    const reviewResult = reviewResearchCardForHallucination({
      title: card.title,
      facts: card.facts,
      evidence: card.evidence,
      analysis: card.analysis,
      risks: card.risks,
      unknowns: card.unknowns,
      nextSignals: card.nextSignals,
      sourceCredibility: card.sourceCredibility,
      evidenceStrength: card.evidenceStrength,
      evidenceQuotes
    });
    const nextStatus = reviewResult.passed ? "READY" : "REVIEW_FAILED";
    const rationale = reviewResult.passed
      ? "幻觉审查通过：未发现阻止进入 READY 的证据一致性问题。"
      : `幻觉审查未通过：发现 ${reviewResult.issues.length} 个需编辑处理的问题。`;
    const evidenceUsed = JSON.stringify(
      {
        issues: reviewResult.issues,
        suggestedEdits: reviewResult.suggestedEdits
      },
      null,
      2
    );

    const transactionResult = await prisma.$transaction(
      async (tx) => {
        const updatedCard = await tx.researchCard.update({
          where: {
            id: card.id
          },
          data: {
            status: nextStatus
          },
          select: {
            id: true,
            status: true
          }
        });

        const decisionNote = await tx.decisionNote.create({
          data: {
            researchCardId: card.id,
            decisionType: "hallucination_review",
            rationale,
            evidenceUsed,
            risksAccepted: reviewResult.passed
              ? "No blocking hallucination risk accepted by the rule-based MVP review."
              : null,
            thesisChanges: reviewResult.passed
              ? null
              : "Card must be edited before it can be treated as ready.",
            reviewDate: new Date()
          },
          select: {
            id: true
          }
        });

        const runCard = await tx.runCard.create({
          data: {
            runType: "research_card_hallucination_review",
            promptId: reviewResearchCardPromptId,
            promptVersion: "v1",
            modelProvider: "rule-based",
            modelName: "deterministic-hallucination-review",
            inputIds: [card.id, card.signalId],
            outputSchemaVersion: "research-card-review.v1",
            validationResult: reviewResult.passed ? "passed" : "failed",
            warnings: reviewResult.issues.map((issue) => issue.message),
            errorMessage: reviewResult.passed ? null : rationale,
            createdArtifacts: [decisionNote.id]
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
            action: "research_card_hallucination_reviewed",
            before: {
              status: card.status
            },
            after: {
              status: updatedCard.status,
              promptId: reviewResearchCardPromptId,
              promptPreview: reviewResearchCardSystemPrompt,
              passed: reviewResult.passed,
              issues: reviewResult.issues
            }
          }
        });

        return updatedCard;
      },
      {
        timeout: 15000
      }
    );

    revalidateTag(cacheTags.researchCards);
    revalidateTag(cacheTags.signals);
    revalidatePath("/research-cards");
    revalidatePath(`/research-cards/${transactionResult.id}`);
    revalidatePath("/signals");

    return {
      status: "success",
      message:
        transactionResult.status === "READY"
          ? "幻觉审查通过，研究卡已标记为 READY。"
          : "幻觉审查未通过，研究卡已标记为 REVIEW_FAILED。",
      href: `/research-cards/${transactionResult.id}`
    };
  } catch (error) {
    return {
      status: "error",
      message:
        error instanceof Error
          ? error.message
          : "研究卡幻觉审查失败，请稍后重试。"
    };
  }
}
