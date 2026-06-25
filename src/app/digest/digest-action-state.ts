import type { DigestExportFormInput } from "@/lib/digest/export";

export type DigestActionField = keyof DigestExportFormInput;

export type DigestActionState = Readonly<{
  status: "idle" | "success" | "error";
  message?: string;
  digestId?: string;
  digestBody?: string;
  fieldErrors?: Partial<Record<DigestActionField, string[]>>;
}>;

export const initialDigestActionState: DigestActionState = {
  status: "idle"
};
