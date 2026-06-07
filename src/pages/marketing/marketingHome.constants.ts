export const MARKETING_PROJECT_DEMO_VIDEO_SRC = "/videos/interview.mp4";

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
  navLinks: [
    { label: "产品介绍", href: "#features", icon: "layoutGrid" },
    { label: "AI 智能体", href: "#agents", icon: "bot" },
    { label: "使用流程", href: "#workflow", icon: "listOrdered" },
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
] as const;

export const MARKETING_ADVANTAGES = MARKETING_FEATURES;

export const MARKETING_WORKFLOW = [
  "上传简历并选择目标岗位方向",
  "进入 AI 面试评估页开始模拟问答",
  "根据反馈优化表达并继续练习",
  "生成面试报告并复盘提升点",
] as const;

export const MARKETING_OUTCOMES = [
  "清晰的面试表现评分与改进方向",
  "可追溯的问答记录与复盘报告",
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

export const MARKETING_FOOTER = {
  tagline: "AI 驱动的模拟面试平台，让每一次练习都有价值。",
  links: [
    { label: "GitHub", href: "https://github.com/" },
    { label: "产品介绍", href: "#features" },
    { label: "使用流程", href: "#workflow" },
  ],
  copyright: "© 2026 MockPilot. All rights reserved.",
} as const;
