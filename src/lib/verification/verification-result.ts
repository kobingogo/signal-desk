import { z } from "zod";

export const verificationResults = [
  "REINFORCES",
  "WEAKENS",
  "DISPROVES",
  "REMAINS_UNKNOWN"
] as const;

export const verificationResultSchema = z.enum(verificationResults);

export type VerificationResultValue = z.infer<typeof verificationResultSchema>;

export type VerificationResultInput = Readonly<{
  taskId: string;
  result: VerificationResultValue;
  resultSummary: string;
}>;

const verificationResultInputSchema = z.object({
  taskId: z.string().trim().min(1, "缺少验证任务 ID。"),
  result: verificationResultSchema,
  resultSummary: z
    .string()
    .transform((value) => value.replace(/\s+/gu, " ").trim())
    .pipe(z.string().min(8, "请填写验证依据摘要。").max(1000, "验证依据不能超过 1000 字。"))
});

export function parseVerificationResultInput(input: {
  taskId: unknown;
  result: unknown;
  resultSummary: unknown;
}): VerificationResultInput {
  return verificationResultInputSchema.parse(input);
}

export function parseVerificationResultFormData(
  formData: FormData
): VerificationResultInput {
  return parseVerificationResultInput({
    taskId: getFormValue(formData, "taskId"),
    result: getFormValue(formData, "result"),
    resultSummary: getFormValue(formData, "resultSummary") ?? ""
  });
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
