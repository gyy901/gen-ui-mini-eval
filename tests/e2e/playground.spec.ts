import { test, expect } from '@playwright/test';

async function seedExampleSettings(page: import('@playwright/test').Page): Promise<void> {
  await page.addInitScript(() => localStorage.setItem('genui.settings.v1', JSON.stringify({ mode: 'example', timeout: 60 })));
}

test('example generation, interactions, refinement, code, export and reset', async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', e => errors.push(e.message));
  await seedExampleSettings(page);
  await page.goto('/');
  const preview = page.frameLocator('#preview-frame');
  await expect(preview.getByText('还没有内容')).toBeVisible();
  await page.getByRole('button', { name: /生成一个习惯追踪面板/ }).click();
  await expect(preview.getByRole('heading', { name: '小步，每天向前。' })).toBeVisible();
  await preview.locator('input[type=checkbox]').nth(2).check();
  await expect(preview.locator('#completed')).toHaveText('3');
  await page.getByRole('button', { name: /做一个极简待办清单/ }).click();
  await expect(preview.getByRole('heading', { name: '给今天，留一点空间。' })).toBeVisible();
  await preview.getByRole('textbox', { name: '新任务' }).fill('完成 GENUI 演示');
  await preview.getByRole('button', { name: '添加任务 +' }).click();
  await expect(preview.getByText('完成 GENUI 演示')).toBeVisible();
  await page.getByRole('button', { name: '◐ 深色主题' }).click();
  await expect(preview.locator('#genui-container')).toHaveCSS('background-color', 'rgb(32, 42, 37)');
  await expect(preview.getByText('完成 GENUI 演示')).toBeVisible();
  await page.getByRole('button', { name: '生成代码' }).click();
  await expect(page.locator('#source-code')).toContainText('container.style.background');
  await page.getByRole('button', { name: '实时预览' }).click();
  await page.getByRole('button', { name: '手机预览' }).click();
  await expect(page.locator('#frame-wrap')).toHaveClass(/mobile/);
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: '导出 HTML' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('genui-export.html');
  const stream = await download.createReadStream(); let html = ''; for await (const chunk of stream!) html += chunk.toString();
  expect(html).toContain('完成 GENUI 演示');
  await page.getByRole('button', { name: '重置画布' }).click();
  await expect(preview.getByText('还没有内容')).toBeVisible();
  await expect(preview.locator('#genui-container')).not.toHaveAttribute('style');
  await page.screenshot({ path: 'test-results/playground-desktop.png', fullPage: true });
  expect(errors).toEqual([]);
});

test('real API contract, fresh state, failure feedback and recovery', async ({ page }) => {
  await page.goto('/'); let requestCount = 0;
  await page.route('https://model.test/v1/chat/completions', async route => {
    const body = route.request().postDataJSON();
    expect(body.model).toBe('test-model'); expect(body.reasoning_effort).toBe('high');
    expect(route.request().headers().authorization).toBe('Bearer fake-key-for-test');
    requestCount++;
    if (requestCount === 1) {
      expect(JSON.parse(body.messages[1].content).currentHTML).not.toContain('DAYLIGHT');
      await route.fulfill({ json: { choices: [{ message: { content: 'container.innerHTML = `<input aria-label="姓名" value="初始"><button>测试按钮</button>`; container.querySelector("button").onclick = () => container.querySelector("button").textContent = "已点击";' } }] } });
    } else if (requestCount === 2) {
      expect(JSON.parse(body.messages[1].content).currentHTML).toContain('value="最新姓名"');
      await route.fulfill({ status: 429, json: { error: 'test' } });
    } else await route.fulfill({ json: { choices: [{ message: { content: 'container.querySelector("button").textContent = "恢复成功";' } }] } });
  });
  await page.getByRole('button', { name: '模型设置' }).click();
  await page.locator('#mode').selectOption('live');
  await page.locator('#endpoint').fill('https://model.test/v1'); await page.locator('#model').fill('test-model');
  await page.locator('#api-key').fill('fake-key-for-test'); await page.locator('#reasoning').selectOption('high');
  await page.getByRole('button', { name: '保存并连接' }).click();
  await page.getByRole('textbox', { name: '描述你的界面' }).fill('生成一个输入框和按钮');
  await page.getByRole('button', { name: '生成界面', exact: true }).click();
  const preview = page.frameLocator('#preview-frame');
  await preview.getByRole('button', { name: '测试按钮' }).click();
  await expect(preview.getByRole('button', { name: '已点击' })).toBeVisible();
  await preview.getByRole('textbox', { name: '姓名' }).fill('最新姓名');
  await page.locator('#prompt').fill('继续修改'); await page.locator('#prompt').press('Enter');
  await expect(page.locator('.message.error')).toContainText('模型服务返回 HTTP 429');
  await expect(page.locator('#connection-label')).toHaveText('真实模型 · test-model');
  await page.locator('#prompt').fill('重试'); await page.locator('#prompt').press('Enter');
  await expect(preview.getByRole('button', { name: '恢复成功' })).toBeVisible();
  const storage = await page.evaluate(() => ({ local: JSON.parse(localStorage.getItem('genui.settings.v1') || '{}'), session: { ...sessionStorage } }));
  expect(storage.local).toMatchObject({ mode: 'live', endpoint: 'https://model.test/v1', model: 'test-model', apiKey: 'fake-key-for-test', reasoning: 'high', timeout: 60 });
  expect(storage.session).toEqual({});
  expect(requestCount).toBe(3);
});

test('streams an SSE response into the code view and applies it once complete', async ({ page }) => {
  await page.goto('/');
  await page.route('https://stream.test/chat/completions', async route => {
    const body = route.request().postDataJSON();
    expect(body.stream).toBe(true);
    const parts = ['container.innerHTML = ', `'<button id="stream-btn">流式按钮</button>';`];
    const sse = parts.map(part => `data: ${JSON.stringify({ choices: [{ delta: { content: part } }] })}\n\n`).join('') + 'data: [DONE]\n\n';
    await route.fulfill({ status: 200, contentType: 'text/event-stream', body: sse });
  });
  await page.getByRole('button', { name: '模型设置' }).click();
  await page.locator('#mode').selectOption('live');
  await page.locator('#endpoint').fill('https://stream.test');
  await page.locator('#model').fill('stream-model');
  await page.locator('#api-key').fill('fake-key-for-test');
  await page.getByRole('button', { name: '保存并连接' }).click();
  await page.locator('#prompt').fill('生成一个流式按钮');
  await page.locator('#prompt').press('Enter');
  const preview = page.frameLocator('#preview-frame');
  await expect(preview.locator('#stream-btn')).toHaveText('流式按钮');
  await page.getByRole('button', { name: '生成代码' }).click();
  await expect(page.locator('#source-code')).toContainText('stream-btn');
  await expect(page.locator('#log-list')).toContainText('http:stream');
});

test('all templates and unknown example prompts', async ({ page }) => {
  await seedExampleSettings(page);
  await page.goto('/'); const preview = page.frameLocator('#preview-frame');
  await page.getByRole('button', { name: /设计一个产品定价页/ }).click();
  await preview.getByRole('button', { name: '选择创作' }).click();
  await expect(preview.getByRole('status')).toContainText('已选择「创作」');
  await page.getByRole('button', { name: /生成一个数据概览面板/ }).click();
  await preview.getByRole('button', { name: '刷新示例' }).click();
  await expect(preview.locator('#refreshed')).toHaveText('示例数据已刷新 1 次');
  await page.locator('#prompt').fill('完全未知的要求'); await page.locator('#prompt').press('Enter');
  await expect(page.locator('.message.error')).toBeVisible();
  await expect(page.locator('#send')).toBeEnabled();
});

test('event log records lifecycle and configuration without leaking the key', async ({ page }) => {
  await seedExampleSettings(page);
  await page.goto('/');
  const log = page.locator('#log-list');
  await expect(log).toBeVisible();
  await expect(log).toContainText('mounted');
  await expect(log).not.toContainText('generation:complete');
  await page.getByRole('button', { name: /做一个极简待办清单/ }).click();
  await expect(log).toContainText('generation:start');
  await expect(log).toContainText('execution:complete');
  await page.getByRole('button', { name: '模型设置' }).click();
  await page.locator('#mode').selectOption('live');
  await page.locator('#endpoint').fill('https://model.test');
  await page.locator('#model').fill('test-model');
  await page.locator('#api-key').fill('fake-key-for-test');
  await page.locator('#timeout').fill('90');
  await page.getByRole('button', { name: '保存并连接' }).click();
  await expect(log).toContainText('config:applied');
  await expect(log).toContainText('"timeoutMs":90000');
  await expect(log).not.toContainText('fake-key-for-test');
  await page.getByRole('button', { name: '清空日志' }).click();
  await expect(log).toContainText('log:cleared');
});

test('defaults to live model and persists settings in localStorage', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#connection-label')).toHaveText('真实模型 · deepseek-flash');
  await page.getByRole('button', { name: '模型设置' }).click();
  await expect(page.locator('#mode')).toHaveValue('live');
  await expect(page.locator('#live-fields')).toBeEnabled();
  await page.locator('#endpoint').fill('https://model.test');
  await page.locator('#model').fill('persisted-model');
  await page.locator('#api-key').fill('persisted-key');
  await page.locator('#reasoning').selectOption('medium');
  await page.locator('#timeout').fill('90');
  await page.getByRole('button', { name: '保存并连接' }).click();
  await expect(page.locator('#connection-label')).toHaveText('真实模型 · persisted-model');
  await page.reload();
  await expect(page.locator('#connection-label')).toHaveText('真实模型 · persisted-model');
  await page.getByRole('button', { name: '模型设置' }).click();
  await expect(page.locator('#mode')).toHaveValue('live');
  await expect(page.locator('#endpoint')).toHaveValue('https://model.test');
  await expect(page.locator('#model')).toHaveValue('persisted-model');
  await expect(page.locator('#api-key')).toHaveValue('persisted-key');
  await expect(page.locator('#reasoning')).toHaveValue('medium');
  await expect(page.locator('#timeout')).toHaveValue('90');
});

test('mobile layout has no horizontal page overflow', async ({ page }) => {
  await seedExampleSettings(page);
  await page.setViewportSize({ width: 390, height: 844 }); await page.goto('/');
  await expect(page.getByRole('button', { name: '模型设置' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole('button', { name: /做一个极简待办清单/ }).click();
  const preview = page.frameLocator('#preview-frame');
  await expect(preview.getByRole('heading', { name: '给今天，留一点空间。' })).toBeVisible();
  expect(await preview.locator('body').evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  await page.screenshot({ path: 'test-results/playground-mobile.png', fullPage: true });
});
