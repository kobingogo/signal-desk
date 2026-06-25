export type ResearchCardReviewActionState = Readonly<{
  status: "idle" | "success" | "error";
  message?: string;
  href?: string;
  fieldErrors?: Partial<Record<"cardId", string[]>>;
}>;

export const initialResearchCardReviewActionState: ResearchCardReviewActionState = {
  status: "idle"
};
