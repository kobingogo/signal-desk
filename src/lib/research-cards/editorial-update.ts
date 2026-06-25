import { z } from "zod";

export type ResearchCardEditorialUpdateInput = Readonly<{
  cardId: string;
  title: string;
  whatChanged: string;
  facts: string;
  evidence: string;
  analysis: string;
  risks: string;
  unknowns: string;
  nextSignals: string;
  userNotes: string | null;
}>;

const requiredText = (label: string, maxLength = 4000) =>
  z
    .string()
    .transform(normalizeText)
    .pipe(z.string().min(1, `${label}不能为空。`).max(maxLength, `${label}不能超过 ${maxLength} 字。`));

const optionalText = z
  .string()
  .transform(normalizeText)
  .pipe(z.string().max(2000, "人工备注不能超过 2000 字。"))
  .transform((value) => (value.length > 0 ? value : null));

const researchCardEditorialUpdateSchema = z.object({
  cardId: z.string().transform(normalizeText).pipe(z.string().min(1, "缺少 Research Card ID。")),
  title: requiredText("标题", 180),
  whatChanged: requiredText("One-line summary"),
  facts: requiredText("Facts"),
  evidence: requiredText("Evidence"),
  analysis: requiredText("Why it matters"),
  risks: requiredText("Risks"),
  unknowns: requiredText("Unknowns"),
  nextSignals: requiredText("Next signals"),
  userNotes: optionalText
});

export function parseResearchCardEditorialUpdateInput(input: {
  cardId: unknown;
  title: unknown;
  whatChanged: unknown;
  facts: unknown;
  evidence: unknown;
  analysis: unknown;
  risks: unknown;
  unknowns: unknown;
  nextSignals: unknown;
  userNotes: unknown;
}): ResearchCardEditorialUpdateInput {
  return researchCardEditorialUpdateSchema.parse(input);
}

export function parseResearchCardEditorialUpdateFormData(
  formData: FormData
): ResearchCardEditorialUpdateInput {
  return parseResearchCardEditorialUpdateInput({
    cardId: getFormValue(formData, "cardId"),
    title: getFormValue(formData, "title"),
    whatChanged: getFormValue(formData, "whatChanged"),
    facts: getFormValue(formData, "facts"),
    evidence: getFormValue(formData, "evidence"),
    analysis: getFormValue(formData, "analysis"),
    risks: getFormValue(formData, "risks"),
    unknowns: getFormValue(formData, "unknowns"),
    nextSignals: getFormValue(formData, "nextSignals"),
    userNotes: getFormValue(formData, "userNotes") ?? ""
  });
}

function normalizeText(value: string): string {
  return value.replace(/\s+/gu, " ").trim();
}

function getFormValue(formData: FormData, fieldName: string): FormDataEntryValue | null {
  const directValue = formData.get(fieldName);
  if (directValue !== null) return directValue;

  for (const [key, value] of formData.entries()) {
    if (key.endsWith(`_${fieldName}`)) {
      return value;
    }
  }

  return null;
}
