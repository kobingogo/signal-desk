import { z } from "zod";

import { normalizeText } from "../ingestion/document-extraction";

export type ManualDocumentFormRawInput = Readonly<{
  title: unknown;
  url: unknown;
  sourceId: unknown;
  publishedAt: unknown;
  content: unknown;
}>;

export type ManualDocumentFormInput = Readonly<{
  title: string;
  url: string | null;
  sourceId: string | null;
  publishedAt: Date | null;
  content: string;
}>;

export type UrlDocumentFormRawInput = Readonly<{
  url: unknown;
  sourceId: unknown;
  publishedAt: unknown;
}>;

export type UrlDocumentFormInput = Readonly<{
  url: string;
  sourceId: string | null;
  publishedAt: Date | null;
}>;

const optionalTrimmedStringSchema = z.preprocess(
  (value) => (typeof value === "string" ? value.trim() : value),
  z.string().transform((value) => (value.length > 0 ? value : null))
);

const requiredUrlSchema = z.preprocess(
  (value) => (typeof value === "string" ? value.trim() : value),
  z.string().url("请输入有效的原文 URL。")
);

const optionalUrlSchema = z.preprocess(
  (value) => (typeof value === "string" ? value.trim() : value),
  z
    .union([z.string().url(), z.literal("")])
    .transform((value) => (value.length > 0 ? value : null))
);

const optionalPublishedAtSchema = z.preprocess(
  (value) => (typeof value === "string" ? value.trim() : value),
  z.union([z.string(), z.literal("")]).transform((value, context) => {
    if (value.length === 0) return null;

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "请输入有效的发布时间。"
      });
      return z.NEVER;
    }

    return date;
  })
);

const manualDocumentFormInputSchema = z.object({
  title: z
    .string()
    .transform((value) => normalizeText(value))
    .pipe(z.string().min(2, "请输入文档标题。").max(180, "标题不能超过 180 字。")),
  url: optionalUrlSchema,
  sourceId: optionalTrimmedStringSchema,
  publishedAt: optionalPublishedAtSchema,
  content: z
    .string()
    .transform((value) => normalizeText(value))
    .pipe(
      z
        .string()
        .min(20, "正文至少需要 20 个字符，才能作为后续证据抽取材料。")
        .max(60_000, "正文不能超过 60000 个字符。")
    )
});

const urlDocumentFormInputSchema = z.object({
  url: requiredUrlSchema,
  sourceId: optionalTrimmedStringSchema,
  publishedAt: optionalPublishedAtSchema
});

export function parseManualDocumentFormInput(
  input: ManualDocumentFormRawInput
): ManualDocumentFormInput {
  return manualDocumentFormInputSchema.parse(input);
}

export function parseUrlDocumentFormInput(
  input: UrlDocumentFormRawInput
): UrlDocumentFormInput {
  return urlDocumentFormInputSchema.parse(input);
}

export function manualDocumentFormDataToInput(
  formData: FormData
): ManualDocumentFormRawInput {
  return {
    title: formData.get("title") ?? "",
    url: formData.get("url") ?? "",
    sourceId: formData.get("sourceId") ?? "",
    publishedAt: formData.get("publishedAt") ?? "",
    content: formData.get("content") ?? ""
  };
}

export function urlDocumentFormDataToInput(formData: FormData): UrlDocumentFormRawInput {
  return {
    url: formData.get("url") ?? "",
    sourceId: formData.get("sourceId") ?? "",
    publishedAt: formData.get("publishedAt") ?? ""
  };
}
