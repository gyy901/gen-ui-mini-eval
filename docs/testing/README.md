# 测试档案

当前项目是 Web 模块，不是 Android 应用。使用[Web 端到端测试规范](Web端到端测试规范.md)；保留原有 Android 规范作为历史模板，不执行 APK、真机或安装包上传步骤。

- 模块：`npm test`。
- 演示端到端：`npm run test:e2e`。
- 可选真实模型：环境变量 DEEPSEEK_API_KEY + `npm run test:live`。
- 结果：`Web首版验证/`，每轮单独建目录；本地证据不入 Git。
