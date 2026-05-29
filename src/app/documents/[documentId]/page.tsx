import { notFound } from "next/navigation";

import { AppShell } from "@/components/app-shell/app-shell";
import { Badge } from "@/components/ui/badge";
import { prisma } from "@/lib/db";
import {
  getDocumentExtractionReadiness,
  getReadinessMessage
} from "@/lib/extraction/document-extraction-workflow";

import { extractDocumentNowAction } from "../actions";

type DocumentDetailPageProps = Readonly<{
  params: {
    documentId: string;
  };
  searchParams?: {
    extraction?: string;
  };
}>;

export const dynamic = "force-dynamic";

export default async function DocumentDetailPage({
  params,
  searchParams
}: DocumentDetailPageProps): Promise<JSX.Element> {
  const document = await prisma.document.findUnique({
    where: {
      id: params.documentId
    },
    include: {
      source: true,
      claims: true,
      evidence: true
    }
  });

  if (!document) notFound();

  const extractionReadiness = getDocumentExtractionReadiness({
    claimCount: document.claims.length,
    contentLength: document.content.trim().length,
    ingestionStatus: document.ingestionStatus,
    hasLlmApiKey: Boolean(process.env.LLM_API_KEY || process.env.OPENAI_API_KEY)
  });
  const extractionAction = extractDocumentNowAction.bind(null, document.id);

  return (
    <AppShell
      activeHref="/documents"
      actions={
        <a className="btn btn-ghost" href="/documents">
          Back to Documents
        </a>
      }
      footerMeta={`${document.claims.length} claims · ${document.evidence.length} evidence`}
      footerTitle="Document detail"
      title="Document Detail / 原始文档详情"
      subtitle={document.title}
    >
      <section className="grid-layout layout-wide">
        <article className="panel panel-glow">
          <div className="panel-head">
            <h2 className="panel-title">{document.title}</h2>
            <Badge tone="new">{document.ingestionStatus}</Badge>
          </div>
          <div className="panel-body">
            <div className="document-meta">
              <div>
                <span className="label">SOURCE</span>
                <strong>{document.source?.name ?? "Manual"}</strong>
              </div>
              <div>
                <span className="label">PUBLISHED</span>
                <strong>
                  {document.publishedAt
                    ? document.publishedAt.toLocaleString("zh-CN")
                    : "未知"}
                </strong>
              </div>
              <div>
                <span className="label">FETCHED</span>
                <strong>{document.fetchedAt.toLocaleString("zh-CN")}</strong>
              </div>
            </div>

            <div className="document-content">
              <pre>{document.content}</pre>
            </div>
          </div>
        </article>

        <aside className="grid-layout drawer">
          <article className="panel">
            <div className="panel-head">
              <h2 className="panel-title">来源追溯</h2>
            </div>
            <div className="panel-body claim-list">
              <div className="claim">
                <strong>文档 URL</strong>
                <span>{document.url ?? "无 URL"}</span>
              </div>
              <div className="claim">
                <strong>来源 URL</strong>
                <span>{document.source?.url ?? "无来源 URL"}</span>
              </div>
              <div className="claim">
                <strong>Content Hash</strong>
                <span className="mono">{document.contentHash}</span>
              </div>
            </div>
          </article>

          <article className="panel">
            <div className="panel-head">
              <h2 className="panel-title">后续处理</h2>
            </div>
            <div className="panel-body claim-list">
              {searchParams?.extraction ? (
                <ExtractionNotice status={searchParams.extraction} />
              ) : null}
              <div className="claim">
                <strong>Candidate extraction</strong>
                <span>{getReadinessMessage(extractionReadiness.reason)}</span>
              </div>
              <div className="claim">
                <strong>证据边界</strong>
                <span>任何 signal 结论都必须能回到该页面的原文片段。</span>
              </div>
              <form action={extractionAction}>
                <button
                  className="btn btn-primary w-full"
                  disabled={!extractionReadiness.canExtract}
                  type="submit"
                >
                  Extract Candidate Signals
                </button>
              </form>
            </div>
          </article>
        </aside>
      </section>
    </AppShell>
  );
}

function ExtractionNotice({
  status
}: Readonly<{ status: string }>): JSX.Element | null {
  const messages: Record<string, { label: string; tone: "new" | "ok" | "warn" | "danger" }> = {
    created: {
      label: "已生成候选信号，正在跳转到 Signal Inbox。",
      tone: "ok"
    },
    no_event: {
      label: "模型未找到有证据支撑的候选信号。",
      tone: "warn"
    },
    skipped: {
      label: "该文档当前不可重复抽取。",
      tone: "warn"
    },
    failed: {
      label: "抽取失败，请检查模型配置或稍后重试。",
      tone: "danger"
    },
    missing_key: {
      label: "缺少 LLM_API_KEY，请先配置模型 API Key。",
      tone: "danger"
    }
  };
  const message = messages[status];

  if (!message) return null;

  return (
    <div className="claim">
      <strong>抽取结果</strong>
      <span>
        <Badge tone={message.tone}>{message.label}</Badge>
      </span>
    </div>
  );
}
