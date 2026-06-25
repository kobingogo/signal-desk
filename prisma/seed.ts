import {
  DataOrigin,
  PrismaClient,
  ResearchCardStatus,
  SignalPriority,
  SignalStatus,
  SignalType,
  SourceSyncStatus,
  SourceType,
  ThesisImpactType,
  ThesisStatus,
  VerificationResult,
  VerificationTaskStatus,
  WatchlistItemType
} from "@prisma/client";

const prisma = new PrismaClient();

const now = new Date("2026-05-27T10:48:00+08:00");

async function runSeedStep<T>(
  label: string,
  operation: () => Promise<T>
): Promise<T> {
  console.time(label);
  try {
    return await operation();
  } finally {
    console.timeEnd(label);
  }
}

async function resetDemoData(): Promise<void> {
  await prisma.auditLog.deleteMany();
  await prisma.runCard.deleteMany();
  await prisma.digestExport.deleteMany();
  await prisma.decisionNote.deleteMany();
  await prisma.researchCard.deleteMany();
  await prisma.thesisImpact.deleteMany();
  await prisma.verificationTask.deleteMany();
  await prisma.evidenceGap.deleteMany();
  await prisma.evidence.deleteMany();
  await prisma.claim.deleteMany();
  await prisma.signal.deleteMany();
  await prisma.retrievedItem.deleteMany();
  await prisma.scoutRun.deleteMany();
  await prisma.scoutQuery.deleteMany();
  await prisma.scoutProfile.deleteMany();
  await prisma.thesisWatchlistItem.deleteMany();
  await prisma.thesis.deleteMany();
  await prisma.watchlistItem.deleteMany();
  await prisma.document.deleteMany();
  await prisma.source.deleteMany();
}

async function seedSources(): Promise<Record<string, string>> {
  const sourceData = [
    {
        name: "巨潮资讯公告",
        url: "https://www.cninfo.com.cn/",
        type: SourceType.DISCLOSURE,
        dataOrigin: DataOrigin.DEMO,
        credibilityScore: 86,
        syncStatus: SourceSyncStatus.ACTIVE,
        coverageSectors: ["AI 硬件", "半导体", "机器人", "商业航天"],
        coverageTags: ["公告", "定期报告", "调研活动记录"],
        primaryUse: "正式披露、削弱传闻、保存原文",
        lastSyncedAt: now
    },
    {
        name: "互动易问答",
        url: "https://irm.cninfo.com.cn/",
        type: SourceType.EXCHANGE_QA,
        dataOrigin: DataOrigin.DEMO,
        credibilityScore: 46,
        syncStatus: SourceSyncStatus.ACTIVE,
        coverageSectors: ["AI 硬件", "半导体"],
        coverageTags: ["互动问答", "早期口径"],
        primaryUse: "早期口径、需交叉验证",
        lastSyncedAt: new Date("2026-05-27T09:18:00+08:00")
    },
    {
        name: "省级项目公示聚合",
        url: "https://example.gov.cn/projects",
        type: SourceType.GOVERNMENT,
        dataOrigin: DataOrigin.DEMO,
        credibilityScore: 82,
        syncStatus: SourceSyncStatus.DELAYED,
        coverageSectors: ["商业航天", "半导体"],
        coverageTags: ["项目备案", "验收", "公示编号"],
        primaryUse: "项目备案、验收、公示编号",
        lastSyncedAt: new Date("2026-05-27T08:56:00+08:00")
    },
    {
        name: "招投标公告索引",
        url: "https://www.ccgp.gov.cn/",
        type: SourceType.PROCUREMENT,
        dataOrigin: DataOrigin.DEMO,
        credibilityScore: 78,
        syncStatus: SourceSyncStatus.ACTIVE,
        coverageSectors: ["AI 硬件", "半导体", "机器人", "商业航天"],
        coverageTags: ["招标", "中标", "供应商短名单"],
        primaryUse: "客户导入、项目名单、供应商短名单",
        lastSyncedAt: new Date("2026-05-27T10:22:00+08:00")
    },
    {
        name: "招聘岗位监测",
        url: "https://example.com/jobs",
        type: SourceType.RECRUITMENT,
        dataOrigin: DataOrigin.DEMO,
        credibilityScore: 58,
        syncStatus: SourceSyncStatus.SYNCING,
        coverageSectors: ["半导体", "机器人"],
        coverageTags: ["岗位趋势", "技术关键词", "基地变化"],
        primaryUse: "技术方向、基地变化、岗位趋势",
        lastSyncedAt: new Date("2026-05-27T10:03:00+08:00")
    },
    {
        name: "产业社区线索池",
        url: "https://example.com/community",
        type: SourceType.COMMUNITY,
        dataOrigin: DataOrigin.DEMO,
        credibilityScore: 32,
        syncStatus: SourceSyncStatus.FAILED,
        coverageSectors: ["机器人", "AI 硬件"],
        coverageTags: ["社区", "传闻", "低可信线索"],
        primaryUse: "只用于发现候选，不进入主证据",
        lastSyncedAt: new Date("2026-05-27T07:40:00+08:00")
    }
  ];

  const sources = [];
  for (const data of sourceData) {
    sources.push(await prisma.source.create({ data }));
  }
  return Object.fromEntries(sources.map((source) => [source.name, source.id]));
}

async function seedWatchlistAndTheses(): Promise<Record<string, string>> {
  const optical = await prisma.watchlistItem.create({
    data: {
        name: "中际旭创",
        type: WatchlistItemType.COMPANY,
        ticker: "300308",
        description: "AI 算力上游高速光模块代表公司",
        userRationale: "跟踪 800G、硅光与客户导入节奏",
        sectorTags: ["AI 硬件"],
        industrialChainRole: "光模块"
    }
  });
  const semi = await prisma.watchlistItem.create({
    data: {
        name: "北方华创",
        type: WatchlistItemType.COMPANY,
        ticker: "002371",
        description: "半导体设备平台型公司",
        userRationale: "跟踪先进封装和设备验证周期",
        sectorTags: ["半导体"],
        industrialChainRole: "半导体设备"
    }
  });
  const robot = await prisma.watchlistItem.create({
    data: {
        name: "绿的谐波",
        type: WatchlistItemType.COMPANY,
        ticker: "688017",
        description: "机器人核心零部件公司",
        userRationale: "跟踪减速器客户验证与国产替代",
        sectorTags: ["机器人"],
        industrialChainRole: "减速器"
    }
  });
  const aerospace = await prisma.watchlistItem.create({
    data: {
        name: "航天电子",
        type: WatchlistItemType.COMPANY,
        ticker: "600879",
        description: "商业航天配套相关公司",
        userRationale: "跟踪地面设备和项目公示节奏",
        sectorTags: ["商业航天"],
        industrialChainRole: "地面设备"
    }
  });

  const thesisData = [
    {
      key: "光模块需求扩散",
      title: "AI 服务器上游光模块需求扩散",
      statement:
        "AI 服务器需求继续向 800G 光模块及上游 PCB / 液冷节点扩散。",
      status: ThesisStatus.STRENGTHENED,
      watchlistItemId: optical.id
    },
    {
      key: "先进封装设备验证周期缩短",
      title: "国产先进封装设备验证周期缩短",
      statement:
        "国产半导体设备公司在先进封装节点的客户验证周期可能缩短。",
      status: ThesisStatus.ACTIVE,
      watchlistItemId: semi.id
    },
    {
      key: "核心部件国产替代",
      title: "机器人核心部件国产替代推进",
      statement:
        "机器人核心零部件国产供应商有望获得更多客户验证机会。",
      status: ThesisStatus.UNDER_REVIEW,
      watchlistItemId: robot.id
    },
    {
      key: "商业航天项目节奏加速",
      title: "商业航天地面设备项目节奏加速",
      statement:
        "地方商业航天项目公示和招投标节奏可能带动地面设备节点。",
      status: ThesisStatus.EXPLORING,
      watchlistItemId: aerospace.id
    }
  ];

  const thesisIds: Record<string, string> = {};
  for (const item of thesisData) {
    const thesis = await prisma.thesis.create({
      data: {
        title: item.title,
        statement: item.statement,
        status: item.status,
        confidenceLabel: "研究假设",
        invalidationConditions: "若后续正式披露、客户侧材料或财务数据无法补强，则需要下调。",
        reviewCadence: "weekly",
        watchlistItems: {
          create: {
            watchlistItemId: item.watchlistItemId
          }
        }
      }
    });
    thesisIds[item.key] = thesis.id;
  }

  return thesisIds;
}

type SeedSignalInput = {
  title: string;
  sourceName: string;
  sourceType: SourceType;
  sector: string;
  companies: string[];
  node: string;
  signalType: SignalType;
  status: SignalStatus;
  priority: SignalPriority;
  sourceCredibility: number;
  evidenceStrength: number;
  progress: number;
  rawContent: string;
  summary: string;
  why: string;
  risks: string;
  unknowns: string;
  documentTitle: string;
  documentHash: string;
  claimStatements: string[];
  gaps: string[];
  tasks: string[];
  thesisKey: string;
  impact: ThesisImpactType;
};

async function seedSignals(
  sourceIds: Record<string, string>,
  thesisIds: Record<string, string>
): Promise<void> {
  const inputs: SeedSignalInput[] = [
    {
      title: "某光模块供应链新增 800G 交付口径",
      sourceName: "互动易问答",
      sourceType: SourceType.EXCHANGE_QA,
      sector: "AI 硬件",
      companies: ["中际旭创", "300308"],
      node: "光模块",
      signalType: SignalType.CUSTOMER_WIN,
      status: SignalStatus.EARLY_SIGNAL,
      priority: SignalPriority.P1,
      sourceCredibility: 46,
      evidenceStrength: 31,
      progress: 2,
      rawContent:
        "公司回复称高速光模块相关产品已进入部分客户小批量验证阶段，具体客户与订单规模不便披露。",
      summary: "客户未披露，需要公告/招投标交叉验证。",
      why: "若后续被公告、招投标或招聘岗位交叉验证，可能强化 AI 算力供应链景气传导假设。",
      risks: "互动易措辞泛化；未披露客户、金额和交付节奏；需要排除口径重复。",
      unknowns: "客户名称、供应商短名单、交付节奏仍缺失。",
      documentTitle: "互动易高速光模块问答快照",
      documentHash: "demo-doc-optical-800g",
      claimStatements: [
        "800G 相关产品进入小批量验证",
        "客户信息未公开",
        "当前仅能支持早期线索等级"
      ],
      gaps: ["客户侧公告", "供应商短名单", "交付节奏"],
      tasks: [
        "检索近 30 日专利与招聘关键词：800G / DSP / 硅光",
        "核对重点客户招标文件中供应商短名单",
        "跟踪下一次投资者关系记录是否重复提及"
      ],
      thesisKey: "光模块需求扩散",
      impact: ThesisImpactType.SUPPORTS
    },
    {
      title: "半导体设备厂商新增先进封装岗位",
      sourceName: "招聘岗位监测",
      sourceType: SourceType.RECRUITMENT,
      sector: "半导体",
      companies: ["北方华创", "002371"],
      node: "先进封装设备",
      signalType: SignalType.TECH_PROGRESS,
      status: SignalStatus.NEEDS_CORROBORATION,
      priority: SignalPriority.P1,
      sourceCredibility: 58,
      evidenceStrength: 44,
      progress: 3,
      rawContent:
        "招聘信息显示，公司在苏州基地新增先进封装设备调试与工艺支持岗位，岗位要求包含 TSV、混合键合、AOI 调试经验。",
      summary: "TSV / 混合键合关键词与岗位地点集中。",
      why: "岗位变化通常先于正式项目披露，可作为产能与客户导入的早期观察信号。",
      risks: "岗位可能为人才储备；无法确认订单和客户；需验证岗位数量是否持续扩张。",
      unknowns: "岗位数量趋势、地方项目公示、设备采购记录仍缺失。",
      documentTitle: "先进封装设备岗位快照",
      documentHash: "demo-doc-advanced-packaging-jobs",
      claimStatements: [
        "先进封装相关岗位密集新增",
        "地点集中于苏州基地",
        "技术关键词与 HBM 封装链条相关"
      ],
      gaps: ["岗位数量趋势", "地方项目公示", "设备采购记录"],
      tasks: [
        "保存招聘快照并记录岗位发布时间",
        "对比过去 90 天岗位数量变化",
        "检索地方项目公示与设备采购信息"
      ],
      thesisKey: "先进封装设备验证周期缩短",
      impact: ThesisImpactType.NEEDS_MORE_EVIDENCE
    },
    {
      title: "机器人减速器供应商进入新车型验证",
      sourceName: "产业社区线索池",
      sourceType: SourceType.MEDIA,
      sector: "机器人",
      companies: ["绿的谐波", "688017"],
      node: "减速器",
      signalType: SignalType.TECH_PROGRESS,
      status: SignalStatus.PARTIALLY_CORROBORATED,
      priority: SignalPriority.P2,
      sourceCredibility: 52,
      evidenceStrength: 57,
      progress: 4,
      rawContent:
        "管理层提到公司核心零部件已配合多家客户做新一代灵巧手和关节模组验证。",
      summary: "访谈口径需客户侧材料继续验证。",
      why: "若被客户公告或专利引用确认，将影响机器人核心零部件国产替代假设。",
      risks: "访谈来源可信度中等；可能为技术交流而非商业验证。",
      unknowns: "客户名称、专利共同申请、测试标准材料仍缺失。",
      documentTitle: "机器人零部件媒体访谈摘录",
      documentHash: "demo-doc-robot-reducer-media",
      claimStatements: [
        "核心零部件处于多客户验证",
        "应用指向灵巧手与关节模组",
        "尚无官方订单信息"
      ],
      gaps: ["客户名称去重", "专利共同申请", "测试标准材料"],
      tasks: [
        "关联客户名单并建立观察清单",
        "检索专利共同申请与标准测试新闻",
        "跟踪下月调研纪要是否出现客户名称"
      ],
      thesisKey: "核心部件国产替代",
      impact: ThesisImpactType.MIXED
    },
    {
      title: "商业航天地面站设备采购名单公示",
      sourceName: "省级项目公示聚合",
      sourceType: SourceType.GOVERNMENT,
      sector: "商业航天",
      companies: ["航天电子", "600879"],
      node: "地面设备",
      signalType: SignalType.ORDER_TENDER,
      status: SignalStatus.FORMALLY_CONFIRMED,
      priority: SignalPriority.P2,
      sourceCredibility: 84,
      evidenceStrength: 72,
      progress: 5,
      rawContent:
        "省级项目公示与后续招标编号一致，供应商名单中出现地面站通信设备和测控模块相关企业。",
      summary: "招标编号与地方项目公示一致。",
      why: "正式公示与招标信息互相印证，可强化商业航天地面设备项目节奏加速假设。",
      risks: "仍需确认具体供货范围、验收周期和是否涉及上市公司核心业务。",
      unknowns: "验收周期、上市公司业务映射、补充公告仍需跟踪。",
      documentTitle: "商业航天地面站设备采购公示",
      documentHash: "demo-doc-aerospace-ground-station",
      claimStatements: [
        "项目编号可追溯",
        "供应商名称与产业链节点匹配",
        "采购内容指向地面设备"
      ],
      gaps: ["验收周期", "上市公司业务映射", "补充公告"],
      tasks: [
        "保存公示与招标原文",
        "核对供应商工商关系",
        "跟踪验收与后续补充公告"
      ],
      thesisKey: "商业航天项目节奏加速",
      impact: ThesisImpactType.SUPPORTS
    },
    {
      title: "设备扩产传闻与公告口径不一致",
      sourceName: "巨潮资讯公告",
      sourceType: SourceType.DISCLOSURE,
      sector: "半导体",
      companies: ["拓荆科技", "688072"],
      node: "薄膜设备",
      signalType: SignalType.CAPACITY_EXPANSION,
      status: SignalStatus.WEAKENED,
      priority: SignalPriority.P3,
      sourceCredibility: 79,
      evidenceStrength: 68,
      progress: 4,
      rawContent:
        "公告仅披露既有产线改造与效率提升，未披露新增厂房、设备采购金额或新增产能规模。",
      summary: "公告仅提及产线改造，未披露新增产能。",
      why: "削弱此前由社区和媒体扩散出的扩产叙事，避免把未验证口径纳入假设主证据。",
      risks: "公告可能未覆盖全部项目；地方公示仍可能后续出现。",
      unknowns: "地方环评、能评公示、社区来源追溯仍需观察。",
      documentTitle: "半导体设备扩产相关公告",
      documentHash: "demo-doc-semi-capacity-announcement",
      claimStatements: [
        "传闻中的新增产能缺少公告支持",
        "公告措辞指向改造而非扩产",
        "需降低该线索权重"
      ],
      gaps: ["地方环评", "能评公示", "社区来源追溯"],
      tasks: [
        "追踪地方环评与能评公示",
        "标记社区来源为低权重",
        "在相关 thesis 中记录削弱原因"
      ],
      thesisKey: "先进封装设备验证周期缩短",
      impact: ThesisImpactType.WEAKENS
    }
  ];

  for (const [signalIndex, input] of inputs.entries()) {
    console.time(`seed signal ${signalIndex + 1}: ${input.title}`);
    const document = await prisma.document.create({
      data: {
        sourceId: sourceIds[input.sourceName],
        dataOrigin: DataOrigin.DEMO,
        url: `https://example.com/demo/${input.documentHash}`,
        title: input.documentTitle,
        content: input.rawContent,
        contentHash: input.documentHash,
        publishedAt: now
      }
    });

    const signal = await prisma.signal.create({
      data: {
        dataOrigin: DataOrigin.DEMO,
        title: input.title,
        rawContent: input.rawContent,
        sourceType: input.sourceType,
        sector: input.sector,
        relatedCompanies: input.companies,
        industrialChainNode: input.node,
        signalType: input.signalType,
        status: input.status,
        priority: input.priority,
        sourceCredibility: input.sourceCredibility,
        evidenceStrength: input.evidenceStrength,
        verificationProgress: input.progress,
        summary: input.summary,
        whyItMatters: input.why,
        risks: input.risks,
        unknowns: input.unknowns,
        evidenceGaps: {
          create: input.gaps.map((gap) => ({
            label: gap,
            severity: input.priority === SignalPriority.P1 ? "high" : "medium"
          }))
        },
        verificationTasks: {
          create: input.tasks.map((task, index) => ({
            title: task,
            description: `验证任务 ${index + 1}：${task}`,
            gapType: input.gaps[index] ?? "证据缺口",
            suggestedSources: ["公告", "互动平台", "招投标", "政府公示"],
            owner: ["Y. Chen", "M. Liu", "H. Wang"][index % 3],
            dueAt: new Date(now.getTime() + (index + 1) * 6 * 60 * 60 * 1000),
            status:
              index === 0
                ? VerificationTaskStatus.IN_PROGRESS
                : VerificationTaskStatus.OPEN,
            result:
              input.status === SignalStatus.WEAKENED
                ? VerificationResult.WEAKENS
                : null
          }))
        },
        thesisImpacts: {
          create: {
            thesisId: thesisIds[input.thesisKey],
            impactType: input.impact,
            explanation: input.why,
            evidenceCoverage: input.evidenceStrength
          }
        }
      }
    });

    for (const statement of input.claimStatements) {
      const claim = await prisma.claim.create({
        data: {
          signalId: signal.id,
          documentId: document.id,
          statement,
          claimType: input.signalType,
          confidence: input.evidenceStrength,
          status: "draft"
        }
      });

      await prisma.evidence.create({
        data: {
          claimId: claim.id,
          documentId: document.id,
          quote: input.rawContent,
          sourceUrl: document.url,
          relevanceScore: input.evidenceStrength,
          sourceCredibility: input.sourceCredibility,
          evidenceType: "source_quote"
        }
      });
    }

    if (input.title.includes("800G")) {
      await prisma.researchCard.create({
        data: {
          signalId: signal.id,
          title: input.title,
          status: ResearchCardStatus.DRAFT,
          whatChanged: input.summary,
          facts: input.claimStatements.join("\n"),
          evidence: input.rawContent,
          sourceCredibility: input.sourceCredibility,
          evidenceStrength: input.evidenceStrength,
          thesisImpact: input.why,
          analysis:
            "互动易口径具有方向性但不具备强证据力，需要结合客户公告、供应商名单、招投标和岗位变化进行交叉验证。",
          risks: input.risks,
          unknowns: input.unknowns,
          nextSignals:
            "检索客户侧公告与供应商短名单；追踪下一次调研纪要是否重复提及；对比同行是否出现相似验证口径。",
          userNotes: "保留为高优先级验证任务，不进入确认列表。"
        }
      });
    }
    console.timeEnd(`seed signal ${signalIndex + 1}: ${input.title}`);
  }
}

async function main(): Promise<void> {
  await runSeedStep("reset demo data", resetDemoData);
  const sourceIds = await runSeedStep("seed sources", seedSources);
  const thesisIds = await runSeedStep(
    "seed watchlist and theses",
    seedWatchlistAndTheses
  );
  await runSeedStep("seed signals", () => seedSignals(sourceIds, thesisIds));
}

main()
  .then(async () => {
    console.log("Seed completed.");
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
