# 生成式 UI 模块与演示

日期：2026-12-16。状态：已完成。

## 需求拆解

1. 根据 initial-design.md 实现可独立使用的 TypeScript GENUI，提供 mount、unmount、query、exportHTML。
2. 可配置兼容 Chat Completions 的端点、API key、模型、思考强度；每轮携带即时 DOM 状态，使用 eval 执行生成代码。
3. 开发响应式演示工作台，支持本地示例、真实模型配置、连续对话、设备预览、源码查看、HTML 导出、重置。
4. 完成模块验证、浏览器端到端测试、打包、文档、实施报告，按项目规范提交并推送。

## 方案分析与多方案对比

- UI：原生 TypeScript + Vite 对比 React。原生方案依赖小，与直接操作 DOM 的模块一致；采用原生方案。
- 模型：fetch 调用兼容 Chat Completions 的 HTTP API，对比引入供应商 SDK。采用 fetch，支持自定义 transport 便于离线演示及测试。
- 执行：按原设计使用 eval，输入约定为 async 函数体，唯一显式参数为 container。它拥有当前页面 JavaScript 权限，不声称隔离；这是本地实验模块，生产隔离和服务端代理列为后续工作。不把提示词当作安全边界。
- 并发：同一实例同一时间只允许一个 query；重复调用报清晰错误。unmount/mount 中止旧请求，代际检查防止旧响应落地；设置超时。
- 状态：outerHTML 是属性而非函数；exportHTML 克隆容器并同步表单运行时状态，避免读到过时输入值。每轮发送新快照，不维护可能过期的长历史。
- Demo：默认明确标识本地模板示例，不伪装 AI 推理；真实模式由用户填写配置，key 只保存在当前内存。真实模式不自动降级到示例。

## 验收

- 挂载与解绑、动态交互后快照、请求参数、连续修改、并发/超时/HTTP/格式/执行错误、取消后迟到结果。
- 浏览器覆盖示例生成与交互、二次调整、配置真实模式（拦截响应）、错误反馈、源码、导出、重置与移动端布局。
- npm run check、npm test、npm run test:e2e、npm run build 全部执行，真实模型如缺凭证如实记阻塞。

## 参考链接

- 初始需求：../../initial-design.md
- https://developer.mozilla.org/en-US/docs/Web/API/Element/outerHTML
- https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/eval
- https://vite.dev/guide/

## 实际结果

13 项模块测试、4 项浏览器测试、1 项真实模型测试全部通过；类型检查和生产构建通过。默认端口冲突已改为开发 4317、测试 4318。实施复盘见 ../../tracking/实现生成式UI与演示.md。
