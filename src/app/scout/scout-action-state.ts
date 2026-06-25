import type { ScoutProfileFormInput } from "@/lib/scout/profile";

export type ScoutActionState = Readonly<{
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Partial<Record<keyof ScoutProfileFormInput, string[]>>;
}>;

export const initialScoutActionState: ScoutActionState = {
  status: "idle"
};
