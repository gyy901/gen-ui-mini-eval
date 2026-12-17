# GENUI · 生成式 UI 实验室

一个无运行时依赖的 TypeScript 模块：把自然语言和容器的最新 HTML 发给模型，用 `eval` 执行返回的 JavaScript，直接生成可交互的页面。配套中文演示工作台，支持本地示例与真实模型。

## 运行

需要 Node.js 20.19+ 或 22.12+。

```bash
npm install
npm run dev
```

打开 http://127.0.0.1:4317 。默认显示空的实时预览画布（居中提示「还没有内容」），并默认接入真实模型：在「模型设置」中填写 API Key 后即可生成，默认端点为 `https://api.deepseek.com`、模型名为 `deepseek-flash`。设置项（端点、模型、API Key、思考强度、超时时间与运行模式）持久化保存在浏览器 localStorage。也可在「模型设置」切换到本地示例模式，支持习惯、待办、定价、数据面板，以及深色、蓝色、圆角调整。生成时模型以 SSE 流式返回代码，「生成代码」标签页会实时回显（只读、不执行），内容完整后再一次性应用；工作台下方的「事件日志」实时显示挂载、请求、响应、流式汇总、代码执行与错误（不记录 API Key），模型设置中可调整生成超时（默认 60 秒）。

API 端点可填基础路径（如 `https://api.deepseek.com`）或完整 `/chat/completions` 地址。API Key 保存在当前浏览器 localStorage，请勿在公共设备使用。真实模式失败会显示错误，不会退回本地模板。

## 模块用法

```ts
import { GENUI } from './src/genui';

const genui = new GENUI({
  endpoint: 'https://api.deepseek.com',
  model: 'deepseek-flash',
  apiKey: 'YOUR_KEY',
  reasoningEffort: 'none', // 按服务支持选择；省略时不发送
  timeoutMs: 60_000,
  debug: true,
  onDelta: text => console.log('streaming', text.length), // 可选：累计代码文本的流式回调，只读展示
});

genui.mount('my-container'); // 也可以传 HTMLElement
const { code, html, durationMs } = await genui.query('创建一个可增删任务的待办清单');
await genui.query('保留任务内容，把卡片改成蓝色');
console.log(genui.exportHTML());
genui.unmount(); // 中止未完成请求、解除绑定，保留现有内容
```

`mount` 返回实例，`query` 返回 Promise。未挂载、并发调用、配置错误、网络错误、空响应、代码执行错误会抛出带 `code` 的 `GENUIError`。同一实例不接受并发 query；重新挂载或解绑会取消旧请求，迟到响应不会启动执行。可通过 `transport(request, signal, onDelta)` 注入自定义模型或代理；transport 内调用 `onDelta(累计文本)` 即可向 `onDelta` 配置输出流式进度。

内置 HTTP 请求固定发送 `stream: true`。响应为 `text/event-stream` 时按 SSE 增量解析 `choices[0].delta.content` 并持续回调 `onDelta(已累计的代码文本)`；代码只有等流结束、`extractCode` 之后才会整体 `eval` 一次，未完成的前缀不会执行。服务端忽略 `stream` 返回普通 JSON 时自动回退到整段解析。取消或超时后不再触发 `onDelta`。

`exportHTML()` 通过克隆后的 `outerHTML` 读取即时状态，包含 input/textarea/select 的运行时值，跳过 password/file 内容。每轮发送新的 HTML 快照，不依赖过期的对话历史。HTML 快照不包含通过 addEventListener 设置的监听器、闭包、canvas 绘图或 Shadow DOM；需让模型在重建交互时补齐代码。演示的 HTML 导出是静态快照，下载后不保留 JS 事件监听器。

## 执行边界

这是按原始设计实现的 eval 实验。生成代码拥有宿主页面 JavaScript 权限，提示词限制不是沙箱；演示 iframe 用于样式和尺寸预览，也不是安全隔离。请只在可信、独立的测试环境使用。生产应用应增加服务端凭证代理和独立来源的执行沙箱；严格 CSP 需要允许 eval。HTTP 超时/取消无法打断同步死循环，已开始执行的异步生成代码也无法被强制终止；执行失败可能留下部分 DOM 修改。

## 验证与构建

```bash
npm run check
npm test
npx playwright install chromium
npm run test:e2e
# 可选真实模型，DEEPSEEK_API_KEY 从环境读取，Key 不进入浏览器
npm run test:live
npm run build
npm run preview
```

构建后 `dist/` 为静态演示，`dist/genui/index.js` 和 `.d.ts` 为可独立使用的 ES 模块及类型。真实模型测试通过测试进程转发请求，不涵盖供应商浏览器 CORS。

## 目录

- [src/genui](src/genui/README.md)：核心模块与 API。
- [demo](demo/README.md)：演示页面、模板及样式。
- [tests](tests/README.md)：模块与浏览器测试。
- [docs](docs/README.md)：设计、计划、问题、测试记录和实施报告。
- [TODO.md](TODO.md)：后续工作。
