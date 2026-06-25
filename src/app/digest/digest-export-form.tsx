"use client";

import { useState } from "react";
import { useFormState, useFormStatus } from "react-dom";

import { digestGroupLabels, getDigestCredibilityGroup } from "@/lib/digest/export";

import { createDigestExportAction } from "./actions";
import { initialDigestActionState, type DigestActionState } from "./digest-action-state";

type DigestReadyCard = Readonly<{
  id: string;
  title: string;
  whatChanged: string;
  sourceCredibility: number;
  evidenceStrength: number;
  createdAt: Date;
}>;

type DigestExportFormProps = Readonly<{
  readyCards: DigestReadyCard[];
  defaultDateFrom: string;
  defaultDateTo: string;
}>;

export function DigestExportForm({
  readyCards,
  defaultDateFrom,
  defaultDateTo
}: DigestExportFormProps): JSX.Element {
  const [state, formAction] = useFormState(
    createDigestExportAction,
    initialDigestActionState
  );
  const [copied, setCopied] = useState(false);

  async function copyDigest(): Promise<void> {
    if (!state.digestBody) return;

    await navigator.clipboard.writeText(state.digestBody);
    setCopied(true);
  }

  return (
    <div className="grid-layout layout-wide">
      <form action={formAction} className="panel panel-glow source-form">
        <div className="panel-head">
          <h2 className="panel-title">生成 Markdown Digest</h2>
          <span className="panel-note">READY cards only</span>
        </div>
        {state.status === "error" ? (
          <div className="form-alert" role="alert">
            {state.message}
          </div>
        ) : null}
        {state.status === "success" ? (
          <div className="form-alert form-alert-success" role="status">
            {state.message}
          </div>
        ) : null}

        <section className="form-grid">
          <div className="field form-wide">
            <label htmlFor="title">Digest 标题</label>
            <input
              defaultValue="SignalDesk A 股产业链情报周报"
              id="title"
              name="title"
              required
            />
            <FieldError message={fieldError(state.fieldErrors, "title")} />
          </div>
          <div className="field">
            <label htmlFor="dateFrom">开始日期</label>
            <input
              defaultValue={defaultDateFrom}
              id="dateFrom"
              name="dateFrom"
              required
              type="date"
            />
            <FieldError message={fieldError(state.fieldErrors, "dateFrom")} />
          </div>
          <div className="field">
            <label htmlFor="dateTo">结束日期</label>
            <input
              defaultValue={defaultDateTo}
              id="dateTo"
              name="dateTo"
              required
              type="date"
            />
            <FieldError message={fieldError(state.fieldErrors, "dateTo")} />
          </div>
        </section>

        <div className="drawer-section">
          <h3>选择 READY 研究卡</h3>
          <FieldError message={fieldError(state.fieldErrors, "cardIds")} />
          {readyCards.length > 0 ? (
            <div className="digest-card-list">
              {readyCards.map((card) => {
                const group = getDigestCredibilityGroup(card);

                return (
                  <label className="digest-card-option" key={card.id}>
                    <input defaultChecked name="cardIds" type="checkbox" value={card.id} />
                    <span>
                      <strong>{card.title}</strong>
                      <small>{card.whatChanged}</small>
                      <small>
                        {digestGroupLabels[group]} · source {card.sourceCredibility} ·
                        evidence {card.evidenceStrength} ·{" "}
                        {new Date(card.createdAt).toLocaleDateString("zh-CN")}
                      </small>
                    </span>
                  </label>
                );
              })}
            </div>
          ) : (
            <div className="claim">
              <strong>暂无 READY 卡片</strong>
              <span>先在 Research Cards 详情页运行审查并通过后，再生成 Digest。</span>
            </div>
          )}
        </div>

        <div className="form-actions">
          <SubmitButton disabled={readyCards.length === 0} />
        </div>
      </form>

      <aside className="panel drawer">
        <div className="drawer-section">
          <h3>Markdown Preview</h3>
          {state.digestBody ? (
            <>
              <textarea
                className="digest-output"
                readOnly
                rows={24}
                value={state.digestBody}
              />
              <button className="btn btn-small btn-primary mt-2" onClick={copyDigest} type="button">
                {copied ? "Copied" : "Copy Markdown"}
              </button>
            </>
          ) : (
            <p className="muted">生成后会在这里显示完整 Markdown，供手动复制。</p>
          )}
        </div>
      </aside>
    </div>
  );
}

function SubmitButton({ disabled }: Readonly<{ disabled: boolean }>): JSX.Element {
  const { pending } = useFormStatus();

  return (
    <button className="btn btn-primary" disabled={disabled || pending} type="submit">
      {pending ? "Generating..." : "Generate Digest"}
    </button>
  );
}

function fieldError(
  errors: DigestActionState["fieldErrors"],
  field: keyof NonNullable<DigestActionState["fieldErrors"]>
): string | undefined {
  return errors?.[field]?.[0];
}

function FieldError({ message }: Readonly<{ message?: string }>): JSX.Element | null {
  if (!message) return null;

  return <p className="form-error">{message}</p>;
}
