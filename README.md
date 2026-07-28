<div align="center">

**码上面试平台（MockPilot）** — 基于大语言模型的简历分析与模拟面试平台前端

[![React](https://img.shields.io/badge/React-19.2-61dafb?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-7.3-646cff?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-3.4-38bdf8?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Vitest](https://img.shields.io/badge/Vitest-4.0-6e9f18?logo=vitest&logoColor=white)](https://vitest.dev/)

</div>

本项目是「码上面试平台」的 Web 前端应用，基于 React 19 + TypeScript + Vite 构建，搭配 Tailwind CSS 与 shadcn/ui 组件体系，提供简历智能解析、模拟面试、AI 对话、实时语音转写与长文本语音合成等完整交互体验。前端通过 HTTP、SSE、WebSocket 多链路与后端服务协作，覆盖从简历上传、面试主流程到结果复盘的端到端用户旅程。

- 后端仓库：https://github.com/Ember452/MockPilot-mian

## 功能特性

### 模拟面试模块

- **简历驱动出题**：上传 PDF 简历后，由「简历评分面试官」智能体解析简历并生成结构化面试题、简历评分与参考建议，题目与候选人经历深度关联。
- **多 Agent 协同评估**：内置 5 个星云工作流智能体（出题官、提问官、评分官、追问官、表情分析面试官），答题后由评分官同步返回分数与反馈，LiteFlow 规则链驱动追问裁决，模拟真实多轮深挖场景。
- **分布式 Single-flight**：同一次答题请求（评分/追问/抽题/神态分析）在多实例部署下只执行一次 AI 调用，支持结果回放、心跳保活、失败分类与超时接管，避免重复扣费。
- **长会话状态治理**：基于 MongoDB 热冷分层快照 + Redis 懒加载构建可恢复运行态体系，支持中断恢复、CAS 并发保护与异步补偿，解决长时间面试中途断线的状态丢失问题。
- **问答回放与雷达图**：面试结束后生成结构化面试记录，包含逐题回放（问题 → 回答 → 分数 → 反馈）、多维雷达图评分和 AI 综合建议。
- **神态分析**：支持上传摄像头截图，由表情识别智能体评估候选人仪态表现并纳入总分。
- **面试记录管理**：分页查询历史面试记录，支持按会话查看完整报告与评分详情。

### AI 对话模块

- **多模型统一接入**：基于 Spring AI 封装 `UniversalAiChatHandler`，通过 OpenAI 兼容协议统一接入 DeepSeek、星火、豆包等模型，运行时可切换。
- **SSE 流式响应**：基于 WebFlux Flux + SSE 实现打字机式流式输出，支持 DeepSeek `reasoning_content` 思维链展示。
- **会话管理**：支持创建、分页查询、结束、删除对话，消息持久化至 MongoDB，支持历史消息回溯。

### 智能体（Agent）模块

- **智能体配置管理**：支持运行时创建、更新、启停智能体配置（API Key / Secret / FlowId / 系统提示词等），按需绑定不同星云工作流。
- **Agent SSE 对话**：智能体对话走星辰大模型工作流接口，支持上下文多轮记忆与流式输出。
- **文件上传**：支持为智能体会话上传附件，由 `FileUploadUtil` 统一处理文件类型校验与持久化。

### 语音媒体模块

- **实时语音转写（ASR）**：基于 WebSocket + 讯飞大模型 AST 实现端到端实时语音识别，支持分段增量去重（TreeMap + seg_id/pgs 重叠比对）、`committedText / liveText / displayText` 三级文本渲染，解决重复文本与前缀误删问题。
- **长文本语音合成（TTS）**：集成讯飞长文本 TTS 异步接口，支持创建合成任务、轮询状态、同步等待三种模式，可配置音色、语速、音量与音频编码格式。
- **WebSocket 通信管理**：基于 JSR 356 `@ServerEndpoint` 实现会话级 WebSocket 连接，支持心跳保活、鉴权校验、二进制音频帧接收与服务端主动推送。

### 用户与权限模块

- **Sa-Token 认证**：基于 Sa-Token 实现登录 / 注册 / 登出，Token 持久化至 Redis 支持多实例共享登录态。
- **角色权限控制**：支持管理员角色分配，管理员接口通过 `@SaCheckRole` 注解鉴权。
- **WebSocket 鉴权**：WebSocket 连接建立时通过 Token 参数校验用户身份，支持多参数名兼容（token / Authorization / access_token）。

## 技术栈

| 技术                 | 版本  | 说明                                    |
| -------------------- | ----- | --------------------------------------- |
| React                | 19.2  | UI 框架                                 |
| TypeScript           | 5.9   | 开发语言                                |
| Vite                 | 7.3   | 构建工具                                |
| Tailwind CSS         | 3.4   | 样式框架（配合 shadcn/ui CSS 变量体系） |
| React Router DOM     | 7.13  | 路由管理                                |
| Framer Motion        | 12.35 | 动画库                                  |
| Lucide React         | 0.564 | 图标库                                  |
| Redux Toolkit        | 2.11  | 全局状态管理                            |
| React Redux          | 9.2   | Redux React 绑定                        |
| TanStack React Query | 5.90  | 服务端状态 / 数据请求缓存               |
| Axios                | 1.13  | HTTP 请求                               |
| Zod                  | 4.3   | 数据校验 / 表单 Schema                  |
| React Hook Form      | 7.71  | 表单管理                                |
| React PDF            | 10.4  | PDF 简历预览                            |
| React Markdown       | 10.1  | Markdown 渲染（AI 回复展示）            |
| Vitest               | 4.0   | 单元测试框架                            |
| Radix UI             | —     | 无障碍原语组件（shadcn/ui 基础）        |

## 项目结构

```
src/
├── app/            # 应用 Providers、路由配置
├── assets/         # 静态图片资源
├── components/     # 组件库
│   ├── ui/         # shadcn/ui 基础组件
│   ├── layout/     # 侧边栏、主题切换等布局组件
│   ├── auth/       # 鉴权表单、守卫、营销面板
│   ├── chat/       # 聊天室、消息气泡、输入组合器
│   ├── home/       # 首页主视觉、快捷操作、模型选择
│   ├── interview/  # 面试简历、介绍页、报告、草稿板
│   ├── audio/      # 麦克风控制
│   ├── camera/     # 摄像头预览
│   └── feedback/   # 错误提示
├── config/         # 运行时环境变量读取
├── hooks/          # 业务 hooks（音频/鉴权/聊天/面试/布局等）
├── layouts/        # 应用主布局
├── lib/            # 请求封装、工具函数、错误处理
├── pages/          # 页面级组件（auth/chat/interview/marketing/questionbank）
├── services/       # 后端 API 服务封装
├── store/          # Redux Store 与状态切片
└── types/          # 业务领域类型定义
```

## 快速开始（本地开发）

环境要求：Node.js >= 20、npm >= 10。

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 生产构建
npm run build

# 预览构建产物
npm run preview
```

开发模式下 `/api` 请求由 Vite 代理转发到后端（默认 `http://localhost:8002`，可在 `.env.development` 的 `VITE_API_TARGET` 中修改），需先启动后端服务或后端 Docker 容器。

## Docker 部署（推荐，Ubuntu 一键全栈）

本仓库**无需单独部署**——全栈部署统一由后端仓库 [MockPilot-mian](https://github.com/Ember452/MockPilot-mian) 的 `docker-compose.yml` 编排，前端会自动以本仓库为 Docker 构建上下文远程构建（Vite 构建 + Nginx 托管并反代 `/api`）。

在装有 Docker 的 Ubuntu 服务器上只需：

```bash
# 1. Elasticsearch 内核参数（一次性）
sudo sysctl -w vm.max_map_count=262144

# 2. 克隆后端仓库（即部署入口，无需克隆本仓库）
git clone https://github.com/Ember452/MockPilot-mian.git
cd MockPilot-mian

# 3. 配置密钥（DashScope 1 项 + 讯飞 4 项，可选 BYOK_ENCRYPT_KEY）
cp .env.example .env && nano .env

# 4. 一键启动（首次 5～15 分钟）
./start.sh
```

启动后访问 `http://<服务器IP>` 即可使用全部功能（模拟面试、RAG 知识库、AI 对话、实时语音、自定义模型）。

完整的 Ubuntu 部署步骤（Docker 安装、密钥获取、验证、FAQ）请参阅后端仓库 README 的「**Docker 一键部署**」章节。

> 本地迭代前端时，可在后端仓库 `.env` 中将 `FRONTEND_BUILD_CONTEXT` 改为本地前端目录（如 `../MockPilot-Frontend/AI-Meeting-Frontend-main`），再 `docker compose up -d --build frontend` 即可用本地代码构建。

## 测试与代码规范

统一校验入口（ESLint + 类型检查 + 单元测试）：

```bash
npm run check
```

也可单独执行：

```bash
npm run lint        # ESLint 代码规范检查
npm run typecheck   # TypeScript 类型检查
npm run test:ci     # Vitest 单元测试（单次运行）
```

CI 流水线由 GitHub Actions 驱动，工作流配置见 [`.github/workflows/ci.yml`](.github/workflows/ci.yml)。提交规范遵循 commitlint conventional commits，提交前通过 Husky 触发 lint-staged 自动修复。

## 开源协作

- 许可证：[MIT](LICENSE)
- 贡献指南：[CONTRIBUTING.md](CONTRIBUTING.md)
- 行为准则：[CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)
- 安全说明：[SECURITY.md](SECURITY.md)
- 变更日志：[CHANGELOG.md](CHANGELOG.md)

## 相关仓库

- 前端（本仓库）：https://github.com/Ember452/MockPilot-Frontend
- 后端：https://github.com/Ember452/MockPilot-mian
