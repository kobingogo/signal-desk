"use client";

import { useFormState, useFormStatus } from "react-dom";

import { dataOriginLabels, dataOrigins } from "@/lib/data-origin";
import {
  sourceSyncStatusLabels,
  sourceSyncStatuses,
  sourceTypeLabels,
  sourceTypes,
  type SourceFormInput
} from "@/lib/sources/validation";

import {
  initialSourceActionState,
  type SourceActionState
} from "./source-action-state";

type SourceFormValues = Partial<SourceFormInput>;

type SourceFormProps = Readonly<{
  action: (
    state: SourceActionState,
    formData: FormData
  ) => Promise<SourceActionState>;
  initialValues?: SourceFormValues;
  submitLabel: string;
}>;

function SubmitButton({ label }: Readonly<{ label: string }>): JSX.Element {
  const { pending } = useFormStatus();

  return (
    <button className="btn btn-primary" disabled={pending} type="submit">
      {pending ? "Saving..." : label}
    </button>
  );
}

function fieldError(
  errors: SourceActionState["fieldErrors"],
  field: keyof SourceFormInput
): string | undefined {
  return errors?.[field]?.[0];
}

export function SourceForm({
  action,
  initialValues,
  submitLabel
}: SourceFormProps): JSX.Element {
  const [state, formAction] = useFormState(action, initialSourceActionState);

  return (
    <form action={formAction} className="source-form">
      {state.status === "error" ? (
        <div className="form-alert" role="alert">
          {state.message}
        </div>
      ) : null}

      <section className="form-grid">
        <div className="field">
          <label htmlFor="name">来源名称</label>
          <input
            defaultValue={initialValues?.name ?? ""}
            id="name"
            name="name"
            placeholder="例如：上交所互动易"
            required
          />
          <FieldError message={fieldError(state.fieldErrors, "name")} />
        </div>

        <div className="field">
          <label htmlFor="url">来源 URL</label>
          <input
            defaultValue={initialValues?.url ?? ""}
            id="url"
            name="url"
            placeholder="https://example.com/feed"
            required
            type="url"
          />
          <FieldError message={fieldError(state.fieldErrors, "url")} />
        </div>

        <div className="field">
          <label htmlFor="type">来源类型</label>
          <select defaultValue={initialValues?.type ?? "RSS"} id="type" name="type">
            {sourceTypes.map((type) => (
              <option key={type} value={type}>
                {sourceTypeLabels[type]}
              </option>
            ))}
          </select>
          <FieldError message={fieldError(state.fieldErrors, "type")} />
        </div>

        <div className="field">
          <label htmlFor="dataOrigin">数据来源属性</label>
          <select
            defaultValue={initialValues?.dataOrigin ?? "REAL"}
            id="dataOrigin"
            name="dataOrigin"
          >
            {dataOrigins.map((origin) => (
              <option key={origin} value={origin}>
                {dataOriginLabels[origin]}
              </option>
            ))}
          </select>
          <FieldError message={fieldError(state.fieldErrors, "dataOrigin")} />
        </div>

        <div className="field">
          <label htmlFor="credibilityScore">来源可信度</label>
          <input
            defaultValue={initialValues?.credibilityScore ?? 60}
            id="credibilityScore"
            max={100}
            min={1}
            name="credibilityScore"
            required
            type="number"
          />
          <FieldError message={fieldError(state.fieldErrors, "credibilityScore")} />
        </div>

        <div className="field">
          <label htmlFor="syncStatus">同步状态</label>
          <select
            defaultValue={initialValues?.syncStatus ?? "ACTIVE"}
            id="syncStatus"
            name="syncStatus"
          >
            {sourceSyncStatuses.map((status) => (
              <option key={status} value={status}>
                {sourceSyncStatusLabels[status]}
              </option>
            ))}
          </select>
          <FieldError message={fieldError(state.fieldErrors, "syncStatus")} />
        </div>

        <label className="source-toggle">
          <input
            defaultChecked={initialValues?.enabled ?? true}
            name="enabled"
            type="checkbox"
          />
          <span>
            <strong>启用来源</strong>
            <small>停用后不会进入后续抓取与主动检索队列。</small>
          </span>
        </label>

        <div className="field">
          <label htmlFor="coverageSectors">覆盖板块</label>
          <textarea
            defaultValue={initialValues?.coverageSectors?.join("\n") ?? ""}
            id="coverageSectors"
            name="coverageSectors"
            placeholder="AI 硬件&#10;半导体&#10;机器人"
            required
          />
          <FieldError message={fieldError(state.fieldErrors, "coverageSectors")} />
        </div>

        <div className="field">
          <label htmlFor="coverageTags">覆盖标签</label>
          <textarea
            defaultValue={initialValues?.coverageTags?.join("\n") ?? ""}
            id="coverageTags"
            name="coverageTags"
            placeholder="订单&#10;客户导入&#10;技术进展"
          />
          <FieldError message={fieldError(state.fieldErrors, "coverageTags")} />
        </div>

        <div className="field form-wide">
          <label htmlFor="primaryUse">主要用途</label>
          <textarea
            defaultValue={initialValues?.primaryUse ?? ""}
            id="primaryUse"
            name="primaryUse"
            placeholder="说明该来源适合发现哪些类型的产业链信号。"
          />
          <FieldError message={fieldError(state.fieldErrors, "primaryUse")} />
        </div>
      </section>

      <div className="form-actions">
        <a className="btn btn-ghost" href="/sources">
          Cancel
        </a>
        <SubmitButton label={submitLabel} />
      </div>
    </form>
  );
}

function FieldError({ message }: Readonly<{ message?: string }>): JSX.Element | null {
  if (!message) return null;

  return <p className="form-error">{message}</p>;
}
