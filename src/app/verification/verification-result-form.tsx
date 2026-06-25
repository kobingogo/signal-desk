"use client";

import { useFormState, useFormStatus } from "react-dom";

import {
  getVerificationResultMeta,
  type VerificationResultCode
} from "@/lib/domain/status";
import {
  verificationResults,
  type VerificationResultInput
} from "@/lib/verification/verification-result";

import { recordVerificationResultAction } from "./actions";
import {
  initialVerificationActionState,
  type VerificationActionState
} from "./verification-action-state";

type VerificationResultFormProps = Readonly<{
  taskId: string;
  defaultResult: VerificationResultCode | null;
  defaultSummary: string | null;
}>;

function SubmitButton(): JSX.Element {
  const { pending } = useFormStatus();

  return (
    <button className="btn btn-small" disabled={pending} type="submit">
      {pending ? "Saving..." : "Save"}
    </button>
  );
}

function fieldError(
  errors: VerificationActionState["fieldErrors"],
  field: keyof VerificationResultInput
): string | undefined {
  return errors?.[field]?.[0];
}

export function VerificationResultForm({
  taskId,
  defaultResult,
  defaultSummary
}: VerificationResultFormProps): JSX.Element {
  const [state, formAction] = useFormState(
    recordVerificationResultAction,
    initialVerificationActionState
  );

  return (
    <form action={formAction} className="inline-review-form">
      <input name="taskId" type="hidden" value={taskId} />

      {state.status !== "idle" ? (
        <div
          className={
            state.status === "success" ? "form-alert form-alert-success" : "form-alert"
          }
          role="status"
        >
          {state.message}
        </div>
      ) : null}

      <div className="field">
        <label htmlFor={`verification-result-${taskId}`}>验证结果</label>
        <select
          defaultValue={defaultResult ?? "REMAINS_UNKNOWN"}
          id={`verification-result-${taskId}`}
          name="result"
        >
          {verificationResults.map((result) => {
            const meta = getVerificationResultMeta(result);

            return (
              <option key={result} value={result}>
                {meta.label}
              </option>
            );
          })}
        </select>
        <FieldError message={fieldError(state.fieldErrors, "result")} />
      </div>

      <div className="field">
        <label htmlFor={`verification-summary-${taskId}`}>依据摘要</label>
        <textarea
          defaultValue={defaultSummary ?? ""}
          id={`verification-summary-${taskId}`}
          name="resultSummary"
          placeholder="写明找到/未找到的公开证据，以及它如何补强、削弱、证伪或保持未知。"
          rows={3}
        />
        <FieldError message={fieldError(state.fieldErrors, "resultSummary")} />
      </div>

      <SubmitButton />
    </form>
  );
}

function FieldError({ message }: Readonly<{ message?: string }>): JSX.Element | null {
  if (!message) return null;

  return <p className="form-error">{message}</p>;
}
