"use client";

import { useFormState, useFormStatus } from "react-dom";

import type { UrlDocumentFormInput } from "@/lib/documents/manual-document";

import {
  initialDocumentActionState,
  type DocumentActionState
} from "./document-action-state";

type SourceOption = Readonly<{
  id: string;
  name: string;
  credibilityScore: number;
}>;

type UrlDocumentFormProps = Readonly<{
  action: (
    state: DocumentActionState,
    formData: FormData
  ) => Promise<DocumentActionState>;
  sources: SourceOption[];
}>;

function SubmitButton(): JSX.Element {
  const { pending } = useFormStatus();

  return (
    <button className="btn btn-primary" disabled={pending} type="submit">
      {pending ? "Fetching..." : "Fetch URL"}
    </button>
  );
}

function fieldError(
  errors: DocumentActionState["fieldErrors"],
  field: keyof UrlDocumentFormInput
): string | undefined {
  return errors?.[field]?.[0];
}

export function UrlDocumentForm({
  action,
  sources
}: UrlDocumentFormProps): JSX.Element {
  const [state, formAction] = useFormState(action, initialDocumentActionState);

  return (
    <form action={formAction} className="source-form">
      {state.status === "error" ? (
        <div className="form-alert" role="alert">
          {state.message}
        </div>
      ) : null}

      <section className="form-grid">
        <div className="field form-wide">
          <label htmlFor="url-intake-url">原文 URL</label>
          <input
            id="url-intake-url"
            name="url"
            placeholder="https://example.com/article"
            required
            type="url"
          />
          <FieldError message={fieldError(state.fieldErrors, "url")} />
        </div>

        <div className="field">
          <label htmlFor="url-intake-source-id">关联来源</label>
          <select id="url-intake-source-id" name="sourceId" defaultValue="">
            <option value="">Manual / 未关联来源</option>
            {sources.map((source) => (
              <option key={source.id} value={source.id}>
                {source.name} · {source.credibilityScore}
              </option>
            ))}
          </select>
          <FieldError message={fieldError(state.fieldErrors, "sourceId")} />
        </div>

        <div className="field">
          <label htmlFor="url-intake-published-at">发布时间</label>
          <input
            id="url-intake-published-at"
            name="publishedAt"
            type="datetime-local"
          />
          <FieldError message={fieldError(state.fieldErrors, "publishedAt")} />
        </div>
      </section>

      <div className="form-actions">
        <a className="btn btn-ghost" href="/documents">
          Cancel
        </a>
        <SubmitButton />
      </div>
    </form>
  );
}

function FieldError({ message }: Readonly<{ message?: string }>): JSX.Element | null {
  if (!message) return null;

  return <p className="form-error">{message}</p>;
}
