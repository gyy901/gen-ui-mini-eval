# GENUI 模块

`index.ts` 导出 GENUI、GENUIError、GENUIConfig、GenerationRequest、QueryResult。构建输出位于 `dist/genui/`。

流程：mount → query 读取即时 HTML → fetch（`stream: true`，SSE 增量回调 `onDelta`）或自定义 transport → 完整代码提取 JavaScript → eval async 函数体 → 返回最新快照。流式文本仅用于只读展示，未完成代码不会执行；非 SSE 响应回退 JSON 解析。代码只显式接收 container，但拥有宿主页面权限，不提供隔离。配置、生命周期、限制与调用示例见根 README。
