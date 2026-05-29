import type { ManualDocumentFormInput } from "@/lib/documents/manual-document";

export type DocumentActionState = Readonly<{
  status: "idle" | "error";
  message?: string;
  fieldErrors?: Partial<Record<keyof ManualDocumentFormInput, string[]>>;
}>;

export const initialDocumentActionState: DocumentActionState = {
  status: "idle"
};
