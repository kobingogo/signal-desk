import { z } from "zod";

export const signalReviewStatusSchema = z.enum([
  "NEEDS_CORROBORATION",
  "FORMALLY_CONFIRMED",
  "DISPROVEN",
  "ARCHIVED"
]);

export type SignalReviewStatus = z.infer<typeof signalReviewStatusSchema>;

export type SignalReviewInput = Readonly<{
  status: SignalReviewStatus;
  note: string | null;
}>;

export type SignalReviewSubmissionInput = SignalReviewInput &
  Readonly<{
    signalId: string;
  }>;

export type SignalEditorialUpdateInput = Readonly<{
  signalId: string;
  summary: string | null;
  whyItMatters: string | null;
  risks: string | null;
  unknowns: string | null;
  note: string | null;
}>;

export type SignalReviewStatusOption = Readonly<{
  status: SignalReviewStatus;
  label: string;
  intent: "neutral" | "positive" | "negative";
}>;

export const signalReviewStatusOptions: SignalReviewStatusOption[] = [
  {
    status: "NEEDS_CORROBORATION",
    label: "Needs Corroboration",
    intent: "neutral"
  },
  {
    status: "FORMALLY_CONFIRMED",
    label: "Approve",
    intent: "positive"
  },
  {
    status: "DISPROVEN",
    label: "Reject",
    intent: "negative"
  },
  {
    status: "ARCHIVED",
    label: "Archive",
    intent: "neutral"
  }
];

const signalReviewInputSchema = z.object({
  status: signalReviewStatusSchema,
  note: z
    .string()
    .transform((value) => value.replace(/\s+/gu, " ").trim())
    .pipe(z.string().max(600, "审核备注不能超过 600 字。"))
    .transform((value) => (value.length > 0 ? value : null))
});

const signalReviewSubmissionInputSchema = signalReviewInputSchema.extend({
  signalId: z.string().trim().min(1, "缺少要审核的信号 ID。")
});

const nullableEditorialTextSchema = z
  .string()
  .transform((value) => value.replace(/\s+/gu, " ").trim())
  .pipe(z.string().max(1800, "编辑字段不能超过 1800 字。"))
  .transform((value) => (value.length > 0 ? value : null));

const signalEditorialUpdateInputSchema = z
  .object({
    signalId: z.string().trim().min(1, "缺少要编辑的信号 ID。"),
    summary: nullableEditorialTextSchema,
    whyItMatters: nullableEditorialTextSchema,
    risks: nullableEditorialTextSchema,
    unknowns: nullableEditorialTextSchema,
    note: z
      .string()
      .transform((value) => value.replace(/\s+/gu, " ").trim())
      .pipe(z.string().max(600, "编辑备注不能超过 600 字。"))
      .transform((value) => (value.length > 0 ? value : null))
  })
  .refine(
    (value) =>
      value.summary !== null ||
      value.whyItMatters !== null ||
      value.risks !== null ||
      value.unknowns !== null,
    {
      message: "至少保留一个可审阅字段。",
      path: ["summary"]
    }
  );

export function parseSignalReviewInput(input: {
  status: unknown;
  note: unknown;
}): SignalReviewInput {
  return signalReviewInputSchema.parse(input);
}

export function parseSignalReviewSubmissionInput(input: {
  signalId: unknown;
  status: unknown;
  note: unknown;
}): SignalReviewSubmissionInput {
  return signalReviewSubmissionInputSchema.parse(input);
}

export function parseSignalEditorialUpdateInput(input: {
  signalId: unknown;
  summary: unknown;
  whyItMatters: unknown;
  risks: unknown;
  unknowns: unknown;
  note: unknown;
}): SignalEditorialUpdateInput {
  return signalEditorialUpdateInputSchema.parse(input);
}

export function parseSignalReviewFormData(formData: FormData): SignalReviewInput {
  return parseSignalReviewInput({
    status: getFormValue(formData, "status"),
    note: getFormValue(formData, "note") ?? ""
  });
}

export function parseSignalReviewSubmissionFormData(
  formData: FormData
): SignalReviewSubmissionInput {
  return parseSignalReviewSubmissionInput({
    signalId: getFormValue(formData, "signalId"),
    status: getFormValue(formData, "status"),
    note: getFormValue(formData, "note") ?? ""
  });
}

export function parseSignalEditorialUpdateFormData(
  formData: FormData
): SignalEditorialUpdateInput {
  return parseSignalEditorialUpdateInput({
    signalId: getFormValue(formData, "signalId"),
    summary: getFormValue(formData, "summary") ?? "",
    whyItMatters: getFormValue(formData, "whyItMatters") ?? "",
    risks: getFormValue(formData, "risks") ?? "",
    unknowns: getFormValue(formData, "unknowns") ?? "",
    note: getFormValue(formData, "note") ?? ""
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
