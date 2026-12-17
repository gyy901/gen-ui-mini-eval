# 测试

- `genui.test.ts`：Vitest + jsdom 覆盖 API、即时表单快照、HTTP 参数、SSE 流式解析与 onDelta、异常、取消、超时与并发。
- `e2e/`：Playwright Chromium 测试演示完整交互、真实模式协议、手机布局。

运行 `npm test`、`npm run test:e2e`。真实模型测试默认跳过，使用环境变量 DEEPSEEK_API_KEY 后运行 `npm run test:live`。测试不打印密钥，真实调用在 Node 测试进程转发。截图、trace、HTML 报告保留于忽略目录 `test-results/` 与 `playwright-report/`。正式记录见 docs/testing。
