import { test, expect } from '@playwright/test';

test.skip(process.env.GENUI_LIVE_TEST !== '1' || !process.env.DEEPSEEK_API_KEY, '需显式 GENUI_LIVE_TEST=1 及 DEEPSEEK_API_KEY');

test('live model generates interactive UI and refines the latest DOM', async ({ page }) => {
  test.setTimeout(180_000);
  let calls = 0;
  // Keep the real credential in the Node process; only a dummy key enters the browser.
  // This tests live generation, not provider browser CORS support.
  await page.route('https://live-model.test/chat/completions', async route => {
    calls++;
    const body = route.request().postDataJSON();
    if (calls === 2) expect(JSON.parse(body.messages[1].content).currentHTML).toContain('data-count="2"');
    const response = await fetch('https://api.deepseek.com/chat/completions', {
      method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${process.env.DEEPSEEK_API_KEY}` },
      body: JSON.stringify(body), signal: AbortSignal.timeout(70_000),
    });
    const text = await response.text();
    console.log(`Live call ${calls}: HTTP ${response.status}, response bytes ${text.length}`);
    await route.fulfill({ status: response.status, contentType: 'application/json', body: text });
  });
  await page.goto('/');
  await page.getByRole('button', { name: '模型设置' }).click();
  await page.locator('#mode').selectOption('live'); await page.locator('#endpoint').fill('https://live-model.test');
  await page.locator('#model').fill('deepseek-flash'); await page.locator('#api-key').fill('test-placeholder');
  await page.locator('#reasoning').selectOption('none'); await page.getByRole('button', { name: '保存并连接' }).click();
  await page.locator('#prompt').fill('清空容器，生成一个精简的中文计数器。必须包含 h1 标题“灵感计数器”，以及 id="counter" 的按钮，按钮 data-count="0"，文本“计数：0”。点击按钮自增 data-count 和文本。不用外部资源。');
  await page.locator('#prompt').press('Enter');
  const preview = page.frameLocator('#preview-frame');
  await expect(preview.locator('#counter')).toBeVisible({ timeout: 75_000 });
  await preview.locator('#counter').click(); await preview.locator('#counter').click();
  await expect(preview.locator('#counter')).toHaveAttribute('data-count', '2');
  await page.locator('#prompt').fill('保留计数器、当前计数值以及点击交互。只在容器内新增 id="live-note" 的段落，文字为“实时状态已保留”。');
  await page.locator('#prompt').press('Enter');
  await expect(preview.locator('#live-note')).toHaveText('实时状态已保留', { timeout: 75_000 });
  await expect(preview.locator('#counter')).toHaveAttribute('data-count', '2');
  await preview.locator('#counter').click();
  await expect(preview.locator('#counter')).toHaveAttribute('data-count', '3');
  await page.screenshot({ path: 'test-results/live-model.png', fullPage: true });
  expect(calls).toBe(2);
});
