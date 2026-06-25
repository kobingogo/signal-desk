"use client";

import { useFormState, useFormStatus } from "react-dom";

import { reviewResearchCardAction } from "./actions";
import { initialResearchCardReviewActionState } from "./research-card-review-action-state";

type ResearchCardReviewFormProps = Readonly<{
  cardId: string;
  status: string;
}>;

export function ResearchCardReviewForm({
  cardId,
  status
}: ResearchCardReviewFormProps): JSX.Element {
  const [state, formAction] = useFormState(
    reviewResearchCardAction,
    initialResearchCardReviewActionState
  );
  const disabled = status === "EXPORTED" || status === "ARCHIVED";

  return (
    <form action={formAction} className="drawer-section">
      <h3>Hallucination Review</h3>
      <input name="cardId" type="hidden" value={cardId} />
      {state.status === "success" ? (
        <div className="form-alert form-alert-success" role="status">
          {state.message}{" "}
          {state.href ? (
            <a className="text-link" href={state.href}>
              打开卡片
            </a>
          ) : null}
        </div>
      ) : null}
      {state.status === "error" ? (
        <div className="form-alert" role="alert">
          {state.message}
        </div>
      ) : null}
      {state.fieldErrors?.cardId?.[0] ? (
        <p className="field-error">{state.fieldErrors.cardId[0]}</p>
      ) : null}
      <p className="muted">
        检查无证据事实、过度推断、标题夸张、缺少不确定性和数字口径。
      </p>
      <ReviewSubmitButton disabled={disabled} status={status} />
    </form>
  );
}

function ReviewSubmitButton({
  disabled,
  status
}: Readonly<{ disabled: boolean; status: string }>): JSX.Element {
  const { pending } = useFormStatus();
  const label = status === "READY" || status === "REVIEW_FAILED" ? "Re-run Review" : "Run Review";

  return (
    <button
      className="btn btn-small btn-primary mt-2"
      disabled={disabled || pending}
      type="submit"
    >
      {pending ? "Reviewing..." : label}
    </button>
  );
}
