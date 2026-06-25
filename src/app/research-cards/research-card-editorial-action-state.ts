import type { ResearchCardEditorialUpdateInput } from "@/lib/research-cards/editorial-update";

export type ResearchCardEditorialActionState = Readonly<{
  status: "idle" | "success" | "error";
  message?: string;
  href?: string;
  fieldErrors?: Partial<Record<keyof ResearchCardEditorialUpdateInput, string[]>>;
}>;

export const initialResearchCardEditorialActionState: ResearchCardEditorialActionState = {
  status: "idle"
};
