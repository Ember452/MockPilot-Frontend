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

模拟面试是本平台的核心链路。用户上传 PDF 简历后，前端通过 react-pdf 完成简历原貌预览，并调用后端智能体完成简历解析与结构化出题；面试主流程集成摄像头预览、麦克风采集与草稿板作答，支持实时语音转写把作答过程文字化，并把面试官提问、追问、神态分析等环节串联为多轮深挖会话。面试结束后生成结构化报告，包含逐题回放、多维雷达图评分与 AI 综合建议，可在报告详情页查看完整问答记录与反馈。

### AI 对话模块

对话页面基于 SSE 流式订阅实现打字机式输出，支持思维链（reasoning_content）折叠展示、知识库面板联动与消息历史回溯。会话运行态由 Redux Toolkit 管理，消息持久化由后端完成，前端负责会话列表、历史加载与切换的交互编排。模型选择器支持在运行时切换 DeepSeek、星火、豆包等模型。

### 智能体与模型管理

首页与对话页内置模型选择器，基于 TanStack React Query 拉取模型列表并缓存，支持为不同会话绑定不同模型；智能体会话支持文件附件上传，通过统一的请求封装处理鉴权注入与错误重试。

### 语音媒体模块

前端实现了两路语音能力：实时语音转写（ASR）基于 WebSocket 与后端讯飞大模型 AST 对接，通过分段增量去重渲染 committedText / liveText / displayText 三级文本，解决重复文本与前缀误删问题；长文本语音合成（TTS）由前端发起任务并缓存音频元素，支持播放编排与缓存复用，避免重复请求。麦克风采集封装为 PCM 流与录音控制两层 hook，便于在面试与草稿板场景复用。

### 鉴权与布局

登录态由后端 Sa-Token 下发，前端通过 auth token 管理模块统一持久化与请求注入，并以路由守卫包裹受保护页面。应用主布局采用侧边栏 + 内容区结构，侧边栏集成了会话历史、面试记录列表、用户菜单与搜索，支持主题切换与响应式适配；营销首页与首页主视觉配合 Framer Motion 动画与鼠标特效，提升首屏观感。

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

## 快速开始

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
