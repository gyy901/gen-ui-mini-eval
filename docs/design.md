# GENUI 产品设计

更新：2026-12-16。

## 目标

实现极简 TypeScript 生成式 UI：用户自然语言驱动真实 DOM 改动，支持交互后的持续修改。核心无第三方运行时依赖，默认兼容 Chat Completions HTTP 接口。

## 当前能力

- `new GENUI(config)` 配置端点、key、模型、reasoningEffort、超时、debug 或自定义 transport。
- `mount(id | element)` 绑定容器；`unmount()` 取消未完成生成并解绑，保留界面。
- `query(prompt)` 读取新的 HTML 快照、请求模型、eval 执行 async 函数体，返回 code/html/durationMs。
- `exportHTML()` 输出容器 outerHTML；同步表单运行时状态，排除密码与文件字段值。
- 中文工作台：创作对话、桌面/手机预览、代码查看/复制、HTML 静态导出、重置、真实模型设置。
- 四组明确标识的本地模板，可进行真实 DOM 交互；自由生成使用真实模型。

## 状态与异常

无内部长期聊天历史，每轮使用当前 DOM 作为事实源。并发 query 报 BUSY；取消/重挂载使未开始执行的旧响应失效。支持超时、HTTP/网络、无效响应与执行错误反馈。debug 日志仅记录事件、HTML 长度、耗时，不记录配置/key/完整请求。

## 边界

按原设计采用 eval，不提供代码安全隔离。iframe 仅隔离预览样式。Key 在演示内存中使用；生产代理和执行沙箱留作后续。模型未必遵守容器范围约束，代码失败可能部分修改 DOM；已经执行的代码不能被可靠终止。快照不能表达事件监听器/闭包/Shadow DOM/canvas；HTML 导出不打包监听器。后端 CORS 和 CSP 必须允许所需能力。没有发布托管网站。
