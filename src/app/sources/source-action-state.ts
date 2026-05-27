import type { SourceFormInput } from "@/lib/sources/validation";

export type SourceActionState = Readonly<{
  status: "idle" | "error";
  message?: string;
  fieldErrors?: Partial<Record<keyof SourceFormInput, string[]>>;
}>;

export const initialSourceActionState: SourceActionState = {
  status: "idle"
};
