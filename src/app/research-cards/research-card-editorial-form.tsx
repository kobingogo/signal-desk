"use client";

import { useFormState, useFormStatus } from "react-dom";

import { updateResearchCardEditorialAction } from "./actions";
import { initialResearchCardEditorialActionState } from "./research-card-editorial-action-state";

type ResearchCardEditorialFormProps = Readonly<{
  card: {
    id: string;
    status: string;
    title: string;
    whatChanged: string;
    facts: string;
    evidence: string;
    analysis: string;
    risks: string;
    unknowns: string;
    nextSignals: string;
    userNotes: string | null;
  };
}>;

export function ResearchCardEditorialForm({
  card
}: ResearchCardEditorialFormProps): JSX.Element {
  const [state, formAction] = useFormState(
    updateResearchCardEditorialAction,
    initialResearchCardEditorialActionState
  );
  const disabled = card.status === "EXPORTED" || card.status === "ARCHIVED";

  return (
    <form action={formAction} className="drawer-section">
      <h3>人工修订</h3>
      <input name="cardId" type="hidden" value={card.id} />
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
      <CardTextField
        defaultValue={card.title}
        disabled={disabled}
        error={state.fieldErrors?.title?.[0]}
        label="标题"
        name="title"
      />
      <CardTextArea
        defaultValue={card.whatChanged}
        disabled={disabled}
        error={state.fieldErrors?.whatChanged?.[0]}
        label="One-line summary"
        name="whatChanged"
      />
      <CardTextArea
        defaultValue={card.facts}
        disabled={disabled}
        error={state.fieldErrors?.facts?.[0]}
        label="Facts"
        name="facts"
      />
      <CardTextArea
        defaultValue={card.evidence}
        disabled={disabled}
        error={state.fieldErrors?.evidence?.[0]}
        label="Evidence"
        name="evidence"
      />
      <CardTextArea
        defaultValue={card.analysis}
        disabled={disabled}
        error={state.fieldErrors?.analysis?.[0]}
        label="Why it matters"
        name="analysis"
      />
      <CardTextArea
        defaultValue={card.risks}
        disabled={disabled}
        error={state.fieldErrors?.risks?.[0]}
        label="Risks"
        name="risks"
      />
      <CardTextArea
        defaultValue={card.unknowns}
        disabled={disabled}
        error={state.fieldErrors?.unknowns?.[0]}
        label="Unknowns"
        name="unknowns"
      />
      <CardTextArea
        defaultValue={card.nextSignals}
        disabled={disabled}
        error={state.fieldErrors?.nextSignals?.[0]}
        label="Next signals"
        name="nextSignals"
      />
      <CardTextArea
        defaultValue={card.userNotes ?? ""}
        disabled={disabled}
        error={state.fieldErrors?.userNotes?.[0]}
        label="人工备注"
        name="userNotes"
      />
      <p className="muted mt-2">
        保存修订会把状态重置为 DRAFT，必须重新运行幻觉审查后才可进入 Digest。
      </p>
      <EditorialSubmitButton disabled={disabled} />
    </form>
  );
}

function CardTextField({
  defaultValue,
  disabled,
  error,
  label,
  name
}: Readonly<{
  defaultValue: string;
  disabled: boolean;
  error?: string;
  label: string;
  name: string;
}>): JSX.Element {
  return (
    <div className="field mt-2">
      <label htmlFor={`card-${name}`}>{label}</label>
      <input
        defaultValue={defaultValue}
        disabled={disabled}
        id={`card-${name}`}
        name={name}
        required
      />
      <FieldError message={error} />
    </div>
  );
}

function CardTextArea({
  defaultValue,
  disabled,
  error,
  label,
  name
}: Readonly<{
  defaultValue: string;
  disabled: boolean;
  error?: string;
  label: string;
  name: string;
}>): JSX.Element {
  return (
    <div className="field mt-2">
      <label htmlFor={`card-${name}`}>{label}</label>
      <textarea
        defaultValue={defaultValue}
        disabled={disabled}
        id={`card-${name}`}
        name={name}
        required={name !== "userNotes"}
      />
      <FieldError message={error} />
    </div>
  );
}

function FieldError({ message }: Readonly<{ message?: string }>): JSX.Element | null {
  if (!message) return null;

  return <p className="form-error">{message}</p>;
}

function EditorialSubmitButton({
  disabled
}: Readonly<{ disabled: boolean }>): JSX.Element {
  const { pending } = useFormStatus();

  return (
    <button
      className="btn btn-small btn-primary mt-2"
      disabled={disabled || pending}
      type="submit"
    >
      {pending ? "Saving..." : "Save Revision"}
    </button>
  );
}
