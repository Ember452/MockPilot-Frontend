export const MARKETING_TEXT = {
  heroTitle: "MockPilot",
  heroSubtitle:
    "AI 驱动的模拟面试平台，针对目标岗位定制追问，逐题反馈，帮你系统复盘每一次面试表现",
  primaryCta: "开始模拟面试",
  secondaryCta: "了解功能",
  trustBadge: "已有 2000+ 求职者完成面试训练，平均提分 23%",
  startNow: "立即体验",
  projectDemoTitle: "项目演示",
  advantagesTitle: "核心优势",
  workflowTitle: "使用流程",
  outcomeTitle: "你将获得",
  featuresTitle: "功能亮点",
  modulesTitle: "产品板块",
  modulesSubtitle: "从模拟面试到复盘提升，一站式覆盖求职训练全流程",
  navLinks: [
    { label: "产品介绍", href: "#modules", icon: "layoutGrid" },
    { label: "功能亮点", href: "#features", icon: "sparkles" },
    { label: "AI 智能体", href: "#agents", icon: "bot" },
    { label: "使用流程", href: "#workflow", icon: "listOrdered" },
    { label: "技术架构", href: "#tech", icon: "code" },
  ],
  externalLinks: [
    { label: "小林coding", href: "https://xiaolincoding.com", icon: "bookOpen" },
    { label: "JavaGuide", href: "https://javaguide.cn", icon: "graduationCap" },
  ],
} as const;

export const MARKETING_FEATURES = [
  {
    icon: "target",
    title: "岗位定制题库",
    description:
      "根据你的目标岗位方向与技能栈，智能生成高相关面试题目，覆盖真实高频场景。",
  },
  {
    icon: "brain",
    title: "实时追问与反馈",
    description:
      "模拟面试官追问逻辑，逐轮指出你的表达与结构问题，给出具体改进建议。",
  },
  {
    icon: "resume",
    title: "简历联动分析",
    description:
      "从简历亮点到回答表现统一评分，帮你快速定位短板，强化优势表达。",
  },
  {
    icon: "report",
    title: "可复盘面试报告",
    description:
      "自动沉淀评估记录与能力雷达图，清晰看到每次训练的提升轨迹。",
  },
  {
    icon: "mic",
    title: "实时语音作答",
    description:
      "语音实时转写、题目自动播报，像真实面试一样开口练习表达。",
  },
  {
    icon: "bookOpen",
    title: "RAG 可信问答",
    description:
      "知识库问答采用混合检索与精排，回答附引用来源，可靠可溯。",
  },
  {
    icon: "trendingUp",
    title: "弱项智能提炼",
    description:
      "面试结束自动提取薄弱知识点并给出复习建议，顽固弱项置顶提醒。",
  },
  {
    icon: "keyRound",
    title: "BYOK 自定义模型",
    description:
      "自带 API Key 接入任意兼容模型，密钥加密存储，用户之间完全隔离。",
  },
] as const;

export const MARKETING_ADVANTAGES = MARKETING_FEATURES;

export const MARKETING_MODULES = [
  {
    icon: "video",
    name: "模拟面试",
    description:
      "5 个 AI 智能体协同的全真模拟面试：语音作答、实时评分、多轮追问、神态分析一应俱全。",
  },
  {
    icon: "bookOpen",
    name: "知识库",
    description:
      "上传文档构建专属知识库，混合检索与重排序保证回答可信，附带引用溯源与检索观测看板。",
  },
  {
    icon: "graduationCap",
    name: "复习中心",
    description:
      "基于历次面试表现自动提炼弱项清单，顽固弱项置顶追踪，成长曲线记录每次提升。",
  },
  {
    icon: "messageSquare",
    name: "AI 对话",
    description:
      "内置通用 AI 对话助手，随时探讨技术难点、打磨回答表达。",
  },
  {
    icon: "settings",
    name: "模型设置",
    description:
      "BYOK 自带密钥接入自定义模型，配置加密存储、多用户完全隔离。",
  },
] as const;

export const MARKETING_WORKFLOW = [
  "上传简历并选择目标岗位方向",
  "进入模拟面试，语音或文字回答 AI 面试官提问",
  "AI 实时评分与多轮追问，神态分析同步进行",
  "结束面试自动生成报告与能力雷达图",
  "复习中心提炼弱项，结合知识库针对性复盘",
  "持续练习，成长曲线见证每一次提升",
] as const;

export const MARKETING_OUTCOMES = [
  "清晰的面试表现评分与改进方向",
  "可追溯的问答记录与复盘报告",
  "自动沉淀的弱项清单与成长曲线",
  "针对目标岗位的持续训练节奏",
] as const;

export const MARKETING_AGENTS = [
  {
    icon: "clipboardList",
    name: "出题官",
    description: "解析简历，生成岗位定制面试题",
  },
  {
    icon: "messageCircle",
    name: "提问官",
    description: "主持面试流程，引导候选人作答",
  },
  {
    icon: "scale",
    name: "评分官",
    description: "实时评估回答，给出分数与反馈",
  },
  {
    icon: "search",
    name: "追问官",
    description: "深挖薄弱环节，模拟多轮追问",
  },
  {
    icon: "scanEye",
    name: "神态分析官",
    description: "识别面部表情，评估仪态表现",
  },
] as const;

export const MARKETING_DEMEANOR = {
  title: "AI 神态分析",
  subtitle: "摄像头实时表情识别，纳入面试总分",
  description:
    "支持上传摄像头截图，由表情识别智能体评估候选人的自信度、专注度与仪态表现，生成独立评分并纳入综合面试报告。让你的面试准备不仅限于「说什么」，还包括「怎么表现」。",
} as const;

export const MARKETING_TECH = {
  title: "技术架构亮点",
  subtitle: "面向工程师的硬核实现，全链路可观测、可复现",
  badges: [
    "Spring Boot 3",
    "Spring AI",
    "LiteFlow",
    "Elasticsearch",
    "Redis",
    "MongoDB",
    "Milvus",
    "React 19",
    "Vite",
    "Docker",
  ],
  highlights: [
    {
      icon: "workflow",
      title: "多 Agent 协同编排",
      description:
        "5 个智能体分工协作，LiteFlow 节点级联裁决，Pipeline 串联面试全流程。",
    },
    {
      icon: "searchCheck",
      title: "CRAG 增强检索",
      description:
        "查询改写、BM25 + 向量混合召回、RRF 融合与精排，质量裁决不达标自动联网兜底。",
    },
    {
      icon: "database",
      title: "长会话状态治理",
      description:
        "MongoDB 快照 + Redis 懒加载热冷分层，长面试会话可恢复、不丢失。",
    },
    {
      icon: "zap",
      title: "分布式并发控制",
      description:
        "Redis Lua 实现 Single-flight，Fencing Token 防击穿，多级降级保可用。",
    },
    {
      icon: "audioLines",
      title: "实时语音链路",
      description:
        "WebSocket + 讯飞 ASR 实时转写，分段去重重建保证文本连贯。",
    },
    {
      icon: "boxes",
      title: "全栈容器化",
      description:
        "Docker Compose 一键启停，数据库自动初始化，开箱即用。",
    },
  ],
} as const;

export const MARKETING_FINAL_CTA = {
  title: "准备好迎接下一场面试了吗？",
  subtitle: "上传简历，5 分钟开始你的第一场 AI 模拟面试",
  button: "立即开始模拟面试",
} as const;

/**
 * 首屏产品演示窗口的循环对话脚本。
 * 文案与真实面试室 UI（InterviewHeader / ChatBubble / SmartComposer）保持一致。
 */
export const MARKETING_HERO_DEMO = {
  windowTitle: "Java 高级开发工程师模拟面试室",
  statusPill: "面试进行中",
  questionPill: "当前题号：1",
  questionPillNext: "当前题号：2",
  followUpPill: "第 1 次追问",
  scorePill: "当前总分：85",
  scorePillNext: "当前总分：86",
  cameraLabel: "正在分析状态...",
  composerPlaceholder: "输入你的回答，或点击麦克风开始语音作答...",
  script: [
    {
      id: "q1",
      role: "interviewer",
      text: "请介绍一下你在项目中是如何解决缓存穿透问题的？",
    },
    {
      id: "a1",
      role: "candidate",
      text: "我用布隆过滤器拦截无效 Key，并对空结果做短 TTL 缓存兜底。",
    },
    {
      id: "s1",
      role: "interviewer",
      variant: "feedback",
      text: "85 分：方案完整、结构清晰，建议补充误判率的权衡分析。",
    },
    {
      id: "f1",
      role: "interviewer",
      variant: "followUp",
      text: "布隆过滤器的误判率和内存占用之间如何权衡？",
    },
    {
      id: "a2",
      role: "candidate",
      text: "增大位数组并选用 3~5 个哈希函数，可将误判率压到 1% 以内。",
    },
    {
      id: "s2",
      role: "interviewer",
      variant: "feedback",
      text: "88 分：追问回应扎实，参数权衡讲得很清楚。",
    },
    {
      id: "q2",
      role: "interviewer",
      text: "下一题：高并发场景下你如何保证接口的幂等性？",
    },
    {
      id: "a3",
      role: "candidate",
      text: "用「业务唯一号 + Redis SETNX」预检，数据库唯一索引兜底。",
    },
  ],
} as const;

export const MARKETING_FOOTER = {
  tagline: "AI 驱动的模拟面试平台，让每一次练习都有价值。",
  links: [
    { label: "GitHub", href: "https://github.com/Ember452/MockPilot-project" },
    { label: "产品介绍", href: "#modules" },
    { label: "使用流程", href: "#workflow" },
  ],
  copyright: "© 2026 MockPilot. All rights reserved.",
} as const;
