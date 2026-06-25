import type {
  SignalEditorialUpdateInput,
  SignalReviewSubmissionInput
} from "@/lib/review/signal-review";

type SignalActionField = keyof SignalReviewSubmissionInput | keyof SignalEditorialUpdateInput;

export type SignalReviewActionState = Readonly<{
  status: "idle" | "success" | "error";
  message?: string;
  href?: string;
  fieldErrors?: Partial<Record<SignalActionField, string[]>>;
}>;

export const initialSignalReviewActionState: SignalReviewActionState = {
  status: "idle"
};
