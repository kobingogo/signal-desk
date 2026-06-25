import type {
  ManualDocumentFormInput,
  UrlDocumentFormInput
} from "@/lib/documents/manual-document";

type DocumentActionField = keyof ManualDocumentFormInput | keyof UrlDocumentFormInput;

export type DocumentActionState = Readonly<{
  status: "idle" | "error";
  message?: string;
  fieldErrors?: Partial<Record<DocumentActionField, string[]>>;
}>;

export const initialDocumentActionState: DocumentActionState = {
  status: "idle"
};
