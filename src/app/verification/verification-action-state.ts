import type { VerificationResultInput } from "@/lib/verification/verification-result";

export type VerificationActionState = Readonly<{
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Partial<Record<keyof VerificationResultInput, string[]>>;
}>;

export const initialVerificationActionState: VerificationActionState = {
  status: "idle"
};
