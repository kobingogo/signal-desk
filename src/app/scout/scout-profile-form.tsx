"use client";

import { useFormState, useFormStatus } from "react-dom";

import {
  sourceTypeLabels,
  sourceTypes,
  type SourceTypeValue
} from "@/lib/sources/validation";

import { createScoutProfileAction } from "./actions";
import {
  initialScoutActionState,
  type ScoutActionState
} from "./scout-action-state";

function SubmitButton(): JSX.Element {
  const { pending } = useFormStatus();

  return (
    <button className="btn btn-primary" disabled={pending} type="submit">
      {pending ? "Creating..." : "Create Scout"}
    </button>
  );
}

function fieldError(
  errors: ScoutActionState["fieldErrors"],
  field: keyof NonNullable<ScoutActionState["fieldErrors"]>
): string | undefined {
  return errors?.[field]?.[0];
}

const defaultSourceTypes: SourceTypeValue[] = [
  "DISCLOSURE",
  "EXCHANGE_QA",
  "GOVERNMENT",
  "PROCUREMENT",
  "PATENT",
  "MEDIA"
];

export function ScoutProfileForm(): JSX.Element {
  const [state, formAction] = useFormState(
    createScoutProfileAction,
    initialScoutActionState
  );

  return (
    <form action={formAction} className="source-form">
      {state.status === "error" ? (
        <div className="form-alert" role="alert">
          {state.message}
        </div>
      ) : null}

      <section className="form-grid">
        <div className="field">
          <label htmlFor="name">Scout 名称</label>
          <input
            id="name"
            name="name"
            placeholder="AI 硬件 + 半导体主动检索"
            required
          />
          <FieldError message={fieldError(state.fieldErrors, "name")} />
        </div>

        <div className="field">
          <label htmlFor="scanCadence">扫描频率</label>
          <select defaultValue="manual" id="scanCadence" name="scanCadence">
            <option value="manual">手动运行</option>
            <option value="daily">每日</option>
            <option value="weekly">每周</option>
          </select>
          <FieldError message={fieldError(state.fieldErrors, "scanCadence")} />
        </div>

        <div className="field">
          <label htmlFor="sectors">关注板块</label>
          <textarea
            id="sectors"
            name="sectors"
            placeholder="AI 硬件&#10;半导体&#10;机器人"
            required
          />
          <FieldError message={fieldError(state.fieldErrors, "sectors")} />
        </div>

        <div className="field">
          <label htmlFor="targetCompanies">关注公司</label>
          <textarea
            id="targetCompanies"
            name="targetCompanies"
            placeholder="中际旭创&#10;寒武纪&#10;北方华创"
          />
          <FieldError message={fieldError(state.fieldErrors, "targetCompanies")} />
        </div>

        <div className="field">
          <label htmlFor="industrialChainNodes">产业链节点</label>
          <textarea
            id="industrialChainNodes"
            name="industrialChainNodes"
            placeholder="光模块&#10;先进封装&#10;减速器"
            required
          />
          <FieldError
            message={fieldError(state.fieldErrors, "industrialChainNodes")}
          />
        </div>

        <div className="field">
          <label htmlFor="keywords">关键词</label>
          <textarea
            id="keywords"
            name="keywords"
            placeholder="订单&#10;客户导入&#10;中标&#10;产能"
            required
          />
          <FieldError message={fieldError(state.fieldErrors, "keywords")} />
        </div>

        <div className="field form-wide">
          <label>来源类型</label>
          <div className="checkbox-grid">
            {sourceTypes.map((type) => (
              <label className="check-option" key={type}>
                <input
                  defaultChecked={defaultSourceTypes.includes(type)}
                  name="sourceTypeFilters"
                  type="checkbox"
                  value={type}
                />
                <span>{sourceTypeLabels[type]}</span>
              </label>
            ))}
          </div>
          <FieldError message={fieldError(state.fieldErrors, "sourceTypeFilters")} />
        </div>

        <label className="source-toggle">
          <input defaultChecked name="enabled" type="checkbox" />
          <span>
            <strong>启用 Scout</strong>
            <small>停用后不会进入后续手动或定时运行。</small>
          </span>
        </label>
      </section>

      <div className="form-actions">
        <SubmitButton />
      </div>
    </form>
  );
}

function FieldError({ message }: Readonly<{ message?: string }>): JSX.Element | null {
  if (!message) return null;

  return <p className="form-error">{message}</p>;
}
