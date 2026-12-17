# 项目架构

更新：2026-12-17。技术栈：TypeScript 5、Vite 7、原生 DOM；Vitest/jsdom 单元验证，Playwright Chromium 端到端验证。

## 目录

```text
gen-ui-mini-eval/
├── src/genui/index.ts        无运行时依赖的独立模块及类型
├── demo/main.ts              工作台交互、模型配置、iframe 容器
├── demo/examples.ts          本地模板 transport
├── demo/style.css            工作台响应式样式
├── tests/genui.test.ts       模块行为与边界
├── tests/e2e/                浏览器与可选真实模型验证
├── index.html               演示入口
├── package.json             运行、构建与测试命令
├── tsconfig*.json            全项目类型检查和模块输出
├── playwright.config.ts     浏览器测试和自动开发服务器
├── vitest.config.ts         jsdom 测试配置
├── docs/                    计划、设计、报告、问题、测试
└── dist/                    忽略的静态站点和 genui ES 模块产物
```

## 调用链

1. 工作台创建 iframe 的同源文档，在其中建立容器并 mount。首屏不执行 query，仅显示居中空状态「还没有内容」；首次生成或重置后更新该状态。启动时从 localStorage 读取模型设置，默认进入真实模型模式。
2. 用户提交 → query 校验生命周期/并发 → exportHTML 克隆并补齐表单属性 → system/user messages。
3. 内置 fetch 向基础端点追加 `/chat/completions` 并固定发送 `stream: true`，或调用 transport（可传入 onDelta 输出累计文本）。仅在配置后发送 reasoning_effort，支持无 key 的本地服务。
4. 通过 AbortController 与 epoch 处理超时、取消、迟到响应。响应为 `text/event-stream` 时增量解析 SSE（忽略 reasoning_content / 空 choices / 注释，处理跨 chunk 拆行与 `[DONE]`），通过 onDelta 回调累计代码；否则回退整段 JSON。流结束后接收纯 JavaScript 或整段 JS markdown fence。
5. 间接 eval 创建 async function(container)，在完整代码到达后一次性执行，避免访问模块词法变量，但仍具有宿主页面全局权限。
6. 返回新 HTML、代码与耗时；UI 只使用 textContent 展示聊天和源码（流式期间「生成代码」标签页只读回显、不执行），生成结果进入预览 DOM。

## 构建与运行

Vite 构建工作台至 dist；tsc 另行输出 dist/genui/index.js 与类型声明。核心不引用 demo；无供应商 SDK、无数据库、无服务端、无持久化密钥。真实模型测试由 Node 转发 HTTP 避免把真实 key 写入浏览器证据。
