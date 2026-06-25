import type { DataOriginValue } from "../data-origin";
import type { SourceSyncStatusValue, SourceTypeValue } from "./validation";

export type SourcePreset = Readonly<{
  name: string;
  url: string;
  type: SourceTypeValue;
  dataOrigin: DataOriginValue;
  credibilityScore: number;
  enabled: boolean;
  coverageSectors: string[];
  coverageTags: string[];
  primaryUse: string;
}>;

export type SourcePresetCreateInput = Readonly<{
  name: string;
  url: string;
  type: SourceTypeValue;
  dataOrigin: DataOriginValue;
  credibilityScore: number;
  syncStatus: SourceSyncStatusValue;
  enabled: boolean;
  coverageSectors: string[];
  coverageTags: string[];
  primaryUse: string;
}>;

const firstFocusSectors = ["AI 硬件", "半导体", "机器人", "商业航天"] as const;

export const realSourcePresets: SourcePreset[] = [
  {
    name: "巨潮资讯",
    url: "https://www.cninfo.com.cn",
    type: "DISCLOSURE",
    dataOrigin: "REAL",
    credibilityScore: 90,
    enabled: true,
    coverageSectors: [...firstFocusSectors],
    coverageTags: ["A股公告", "定期报告", "临时公告", "上市公司"],
    primaryUse: "跟踪 A 股上市公司公告、年报、问询回复等一手披露材料。"
  },
  {
    name: "上海证券交易所",
    url: "https://www.sse.com.cn",
    type: "DISCLOSURE",
    dataOrigin: "REAL",
    credibilityScore: 90,
    enabled: true,
    coverageSectors: [...firstFocusSectors],
    coverageTags: ["上交所公告", "科创板", "监管问询", "上市公司"],
    primaryUse: "跟踪沪市和科创板上市公司公告、监管问询和交易所规则。"
  },
  {
    name: "深圳证券交易所",
    url: "https://www.szse.cn",
    type: "DISCLOSURE",
    dataOrigin: "REAL",
    credibilityScore: 90,
    enabled: true,
    coverageSectors: [...firstFocusSectors],
    coverageTags: ["深交所公告", "创业板", "监管问询", "上市公司"],
    primaryUse: "跟踪深市和创业板上市公司公告、互动问答和交易所规则。"
  },
  {
    name: "互动易",
    url: "https://irm.cninfo.com.cn",
    type: "EXCHANGE_QA",
    dataOrigin: "REAL",
    credibilityScore: 60,
    enabled: true,
    coverageSectors: [...firstFocusSectors],
    coverageTags: ["投资者问答", "公司回应", "早期线索"],
    primaryUse: "捕捉上市公司对产能、客户、技术进展和业务布局的公开回应。"
  },
  {
    name: "上证 e 互动",
    url: "https://sns.sseinfo.com",
    type: "EXCHANGE_QA",
    dataOrigin: "REAL",
    credibilityScore: 60,
    enabled: true,
    coverageSectors: [...firstFocusSectors],
    coverageTags: ["投资者问答", "公司回应", "早期线索"],
    primaryUse: "捕捉沪市上市公司在互动平台披露的业务进展和澄清信息。"
  },
  {
    name: "中国政府采购网",
    url: "https://www.ccgp.gov.cn",
    type: "PROCUREMENT",
    dataOrigin: "REAL",
    credibilityScore: 80,
    enabled: true,
    coverageSectors: ["AI 硬件", "半导体", "机器人"],
    coverageTags: ["政府采购", "中标公告", "采购需求", "订单线索"],
    primaryUse: "跟踪政府采购和中标公告中的设备、算力、机器人与实验平台需求。"
  },
  {
    name: "中国招标投标公共服务平台",
    url: "https://www.cebpubservice.com",
    type: "PROCUREMENT",
    dataOrigin: "REAL",
    credibilityScore: 80,
    enabled: true,
    coverageSectors: ["AI 硬件", "半导体", "机器人", "商业航天"],
    coverageTags: ["招投标", "中标候选", "项目建设", "订单线索"],
    primaryUse: "跟踪产业链项目招标、中标候选和建设进度等可验证商业信号。"
  },
  {
    name: "国家知识产权局",
    url: "https://www.cnipa.gov.cn",
    type: "PATENT",
    dataOrigin: "REAL",
    credibilityScore: 78,
    enabled: true,
    coverageSectors: ["AI 硬件", "半导体", "机器人", "商业航天"],
    coverageTags: ["专利", "技术路线", "知识产权", "研发线索"],
    primaryUse: "跟踪专利公开和知识产权公告，用于识别技术方向和研发持续性。"
  },
  {
    name: "工业和信息化部",
    url: "https://www.miit.gov.cn",
    type: "GOVERNMENT",
    dataOrigin: "REAL",
    credibilityScore: 85,
    enabled: true,
    coverageSectors: ["AI 硬件", "半导体", "机器人"],
    coverageTags: ["产业政策", "名单公示", "试点项目", "标准"],
    primaryUse: "跟踪工信部政策、公示名单、试点示范和产业标准变化。"
  },
  {
    name: "国家发展和改革委员会",
    url: "https://www.ndrc.gov.cn",
    type: "GOVERNMENT",
    dataOrigin: "REAL",
    credibilityScore: 85,
    enabled: true,
    coverageSectors: ["AI 硬件", "半导体", "机器人", "商业航天"],
    coverageTags: ["产业政策", "重大项目", "投资方向", "规划"],
    primaryUse: "跟踪宏观产业政策、重大工程和投资方向变化。"
  },
  {
    name: "国家航天局",
    url: "https://www.cnsa.gov.cn",
    type: "GOVERNMENT",
    dataOrigin: "REAL",
    credibilityScore: 85,
    enabled: true,
    coverageSectors: ["商业航天"],
    coverageTags: ["航天政策", "发射任务", "国际合作", "监管"],
    primaryUse: "跟踪航天政策、任务公告和监管口径，作为商业航天线索的官方参照。"
  }
];

function normalizePresetUrl(url: string): string {
  return url.trim().replace(/\/+$/u, "").toLowerCase();
}

export function getRealSourcePresetCoverageSectors(
  presets: readonly SourcePreset[]
): string[] {
  const sectorSet = new Set(presets.flatMap((preset) => preset.coverageSectors));

  return firstFocusSectors.filter((sector) => sectorSet.has(sector));
}

export function dedupeSourcePresetsByUrl(
  presets: readonly SourcePreset[],
  existingUrls: readonly string[]
): SourcePreset[] {
  const existingUrlSet = new Set(existingUrls.map(normalizePresetUrl));

  return presets.filter((preset) => !existingUrlSet.has(normalizePresetUrl(preset.url)));
}

export function buildSourcePresetCreateInput(
  preset: SourcePreset
): SourcePresetCreateInput {
  return {
    name: preset.name,
    url: preset.url,
    type: preset.type,
    dataOrigin: preset.dataOrigin,
    credibilityScore: preset.credibilityScore,
    syncStatus: "ACTIVE",
    enabled: preset.enabled,
    coverageSectors: preset.coverageSectors,
    coverageTags: preset.coverageTags,
    primaryUse: preset.primaryUse
  };
}
