"use client";

import { useFormState, useFormStatus } from "react-dom";

import type { ManualDocumentFormInput } from "@/lib/documents/manual-document";

import {
  initialDocumentActionState,
  type DocumentActionState
} from "./document-action-state";

type SourceOption = Readonly<{
  id: string;
  name: string;
  credibilityScore: number;
}>;

type ManualDocumentFormProps = Readonly<{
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
      {pending ? "Saving..." : "Save Document"}
    </button>
  );
}

function fieldError(
  errors: DocumentActionState["fieldErrors"],
  field: keyof ManualDocumentFormInput
): string | undefined {
  return errors?.[field]?.[0];
}

export function ManualDocumentForm({
  action,
  sources
}: ManualDocumentFormProps): JSX.Element {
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
          <label htmlFor="title">文档标题</label>
          <input
            id="title"
            name="title"
            placeholder="例如：某公司机器人关节模组客户验证进展摘录"
            required
          />
          <FieldError message={fieldError(state.fieldErrors, "title")} />
        </div>

        <div className="field">
          <label htmlFor="sourceId">关联来源</label>
          <select id="sourceId" name="sourceId" defaultValue="">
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
          <label htmlFor="publishedAt">发布时间</label>
          <input id="publishedAt" name="publishedAt" type="datetime-local" />
          <FieldError message={fieldError(state.fieldErrors, "publishedAt")} />
        </div>

        <div className="field form-wide">
          <label htmlFor="url">原文 URL</label>
          <input
            id="url"
            name="url"
            placeholder="https://example.com/article 或留空"
            type="url"
          />
          <FieldError message={fieldError(state.fieldErrors, "url")} />
        </div>

        <div className="field form-wide">
          <label htmlFor="content">原始正文 / 消息摘录</label>
          <textarea
            id="content"
            name="content"
            placeholder="粘贴公告、新闻、研报摘录、产业链访谈纪要或你手工整理的原始消息。后续抽取的 evidence quote 必须能从这里回查。"
            required
            rows={18}
          />
          <FieldError message={fieldError(state.fieldErrors, "content")} />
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
