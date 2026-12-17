import { GENUI } from '../src/genui';
import type { GENUIConfig } from '../src/genui';
import { exampleTransport, starterPrompts, templateCode } from './examples';
import './style.css';

const icons = {
  sparkle: '<path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3Z"/>',
  arrow: '<path d="M12 19V5m-6 6 6-6 6 6"/>',
  settings: '<path d="M4 7h16M4 17h16"/><circle cx="8" cy="7" r="3"/><circle cx="16" cy="17" r="3"/>',
  desktop: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4"/>',
  phone: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
  code: '<path d="m8 6-6 6 6 6m8-12 6 6-6 6m-3-15-2 18"/>',
  refresh: '<path d="M20 7v5h-5M4 17v-5h5"/><path d="M6 6a8 8 0 0 1 13 3M5 15a8 8 0 0 0 13 3"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
};
function icon(name: keyof typeof icons, size = 18): string { return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`; }
const app = document.querySelector<HTMLDivElement>('#app')!;
app.innerHTML = `
<header class="header"><a href="./" class="brand" aria-label="GENUI 首页"><span class="brand-mark">${icon('sparkle',22)}</span>genui<span class="brand-divider"></span><span class="brand-sub">PLAYGROUND</span></a><div class="header-right"><span class="version">极简内核，无限可能 <span>v0.1</span></span><button class="button settings-button" id="open-settings">${icon('settings')}模型设置</button></div></header>
<main><section class="intro"><div><div class="eyebrow"><span></span> A SMALL EXPERIMENT IN GENERATIVE UI</div><h1>让想法，<span>即刻成形。</span></h1><p>描述你想要的界面，让 AI 把它变成可以交互的真实组件。</p></div><div class="intro-note"><span class="tiny-spark">✳</span><span>从自然语言到实时界面<br><strong>一个容器，一切可能。</strong></span></div></section>
<section class="workbench" aria-label="生成式 UI 工作台">
<aside class="conversation"><div class="panel-heading"><div><span class="panel-dot"></span><h2>创作对话</h2></div><span class="mono">01 / PROMPT</span></div><div class="messages" id="messages" aria-live="polite"><div class="assistant-intro"><span class="avatar">${icon('sparkle')}</span><div><div class="message-author">GENUI <span>创作助手</span></div><p>你好，欢迎来到你的界面实验室。</p><p>右侧是你的实时预览画布。描述一个想法，让它变成可交互的界面。</p><div class="mode-note" id="mode-note"></div></div></div><div class="starter-block"><div class="starter-label">从一个灵感开始 <span>↙</span></div>${starterPrompts.map((p,i)=>`<button class="starter" data-prompt="${p}"><span class="starter-icon">${['◷','☑','▤','▥'][i]}</span>${p}<span class="starter-arrow">↗</span></button>`).join('')}</div></div><div class="composer-area"><div class="followups"><button data-prompt="改成深色主题">◐ 深色主题</button><button data-prompt="把卡片圆角加大">▢ 更大圆角</button></div><form id="prompt-form"><label class="sr-only" for="prompt">描述你的界面</label><textarea id="prompt" rows="3" placeholder="描述你的界面，或继续调整细节…" maxlength="12000"></textarea><div class="composer-bottom"><span>Shift + Enter 换行</span><button class="send" id="send" aria-label="生成界面" title="生成界面">${icon('arrow')}</button></div></form><div class="composer-caption"><span class="status-dot"></span><span id="connection-label">真实模型</span><span class="mini-label">由 GENUI 驱动</span></div></div></aside>
<div class="preview-panel"><div class="preview-toolbar"><div class="preview-tabs"><button class="tab active" id="preview-tab" aria-pressed="true">实时预览</button><button class="tab" id="code-tab" aria-pressed="false">${icon('code',15)}生成代码</button></div><div class="preview-tools"><div class="device-group"><button class="icon-button active" id="desktop" aria-label="桌面预览" aria-pressed="true">${icon('desktop',16)}</button><button class="icon-button" id="mobile" aria-label="手机预览" aria-pressed="false">${icon('phone',16)}</button></div><span class="tool-separator"></span><button class="icon-button" id="reset" aria-label="重置画布" title="重置画布">${icon('refresh',16)}</button><button class="icon-button" id="export" aria-label="导出 HTML" title="导出 HTML">${icon('download',16)}</button></div></div><div class="canvas" id="canvas"><div class="canvas-meta"><span><i></i><span id="canvas-label">暂无内容</span></span><span class="mono" id="viewport-label">RESPONSIVE CANVAS</span></div><div class="frame-wrap" id="frame-wrap"><iframe id="preview-frame" title="生成界面实时预览"></iframe></div><div id="code-view" hidden><div class="code-heading"><span id="code-heading-label">JavaScript · eval runtime</span><button class="button" id="copy-code">复制代码</button></div><pre><code id="source-code"></code></pre></div><div class="canvas-footer"><span>${icon('check',13)}<span id="render-status">等待你的第一个想法</span></span><span class="mono">HTML + CSS + JS</span></div><div class="generating" id="generating" hidden><span class="spinner"></span><span>正在构建你的想法…</span></div></div></div></section>
<section class="event-log" aria-label="内部事件日志"><div class="log-heading"><div><span class="panel-dot"></span><h2>事件日志</h2><span class="log-hint">请求 · 响应 · 执行 · 错误（不记录 API Key）</span></div><button class="button" id="clear-log">清空日志</button></div><ol class="log-list" id="log-list" aria-live="polite"></ol></section>
<footer class="page-footer"><span><span class="footer-logo">✳</span> 少一点边界，多一点想象。</span><span>自然语言 <b>→</b> JavaScript <b>→</b> 真实界面</span><span class="mono">BUILT TO BE TINY. DESIGNED TO BE OPEN.</span></footer></main>
<dialog id="settings-dialog"><form id="settings-form"><div class="dialog-title"><div><div class="eyebrow">CONNECT YOUR MODEL</div><h2>为想法，接上 AI。</h2></div><button type="button" class="icon-button" id="close-settings" aria-label="关闭设置">${icon('close')}</button></div><p class="dialog-description">连接兼容 Chat Completions 的模型服务。</p><label>运行模式<select id="mode"><option value="live">真实模型 · 自由生成</option><option value="example">本地示例 · 预置交互模板</option></select></label><fieldset id="live-fields"><label>API 端点<input type="url" id="endpoint" placeholder="https://api.deepseek.com" value="https://api.deepseek.com"></label><label>模型名称<input id="model" placeholder="deepseek-flash" value="deepseek-flash"></label><label>API Key<input type="password" id="api-key" placeholder="保存在当前浏览器本地" autocomplete="off"></label><label>思考强度<select id="reasoning"><option value="">不发送（由模型决定）</option><option value="none">none</option><option value="low">low</option><option value="medium">medium</option><option value="high">high</option></select></label><label>生成超时（秒）<input type="number" id="timeout" min="10" max="600" step="10" value="60"><small>网络较慢时可调大；超时后会取消当前请求。</small></label></fieldset><div class="settings-note">此实验通过 eval 在当前页面运行模型代码，请在可信环境使用。设置项（含 API Key）会保存在当前浏览器的 localStorage 中，请勿在公共设备使用；生产应用建议使用服务端代理。模型服务需允许浏览器跨域访问。</div><p id="settings-error" role="alert"></p><button class="save-button" type="submit">保存并连接 ${icon('arrow',16)}</button></form></dialog><div class="toast" id="toast" role="status" hidden></div>`;

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const frame = $<HTMLIFrameElement>('preview-frame');
const doc = frame.contentDocument!;
doc.open(); doc.write('<!doctype html><html lang="zh-CN"><head><meta name="viewport" content="width=device-width, initial-scale=1"><style>html,body{margin:0;min-height:100%;}body{background:#fcfdfb}button,input,select,textarea{font:inherit}#genui-empty{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;color:#9aa3b2;font-size:13px;letter-spacing:.5px;pointer-events:none}</style></head><body><div id="genui-container"></div><div id="genui-empty">还没有内容</div></body></html>'); doc.close();
const root = doc.getElementById('genui-container')!;
const emptyState = doc.getElementById('genui-empty')!;
const STORAGE_KEY = 'genui.settings.v1';
type DemoMode = 'live' | 'example';
interface DemoSettings { mode: DemoMode; endpoint: string; model: string; apiKey: string; reasoning: string; timeout: number }
const defaultSettings: DemoSettings = { mode: 'live', endpoint: 'https://api.deepseek.com', model: 'deepseek-flash', apiKey: '', reasoning: '', timeout: 60 };
function loadSettings(): DemoSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...defaultSettings };
    const parsed = JSON.parse(raw) as Partial<DemoSettings>;
    const timeout = Number(parsed.timeout);
    return {
      mode: parsed.mode === 'example' ? 'example' : 'live',
      endpoint: typeof parsed.endpoint === 'string' && parsed.endpoint.trim() ? parsed.endpoint.trim() : defaultSettings.endpoint,
      model: typeof parsed.model === 'string' && parsed.model.trim() ? parsed.model.trim() : defaultSettings.model,
      apiKey: typeof parsed.apiKey === 'string' ? parsed.apiKey : '',
      reasoning: typeof parsed.reasoning === 'string' ? parsed.reasoning : '',
      timeout: Number.isFinite(timeout) && timeout > 0 ? timeout : defaultSettings.timeout,
    };
  } catch { return { ...defaultSettings }; }
}
function saveSettings(value: DemoSettings): void {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(value)); } catch { /* 存储不可用时仅保留内存配置 */ }
}
function configFromSettings(value: DemoSettings): GENUIConfig {
  if (value.mode === 'example') return { transport: exampleTransport };
  return {
    endpoint: value.endpoint, model: value.model, apiKey: value.apiKey || undefined,
    reasoningEffort: (value.reasoning || undefined) as GENUIConfig['reasoningEffort'],
    timeoutMs: value.timeout * 1000,
  };
}
let settings = loadSettings();
let config: GENUIConfig = configFromSettings(settings);
let genui = new GENUI({ ...config, onEvent: appendLog, onDelta: handleDelta }).mount(root);
let lastCode = '';
let streaming = false;
let busy = false;
let live = settings.mode === 'live';
let toastTimer: ReturnType<typeof setTimeout>;
function updateConnectionUI(): void {
  $('connection-label').textContent = live ? `真实模型 · ${settings.model}` : '本地示例 · 无需 API Key';
  $('mode-note').innerHTML = live
    ? (settings.apiKey ? `已接入真实模型 · ${settings.model}<br>可在「模型设置」中调整参数。` : '真实模型模式 · 请在「模型设置」中填写 API Key。')
    : '本地示例模式 · 使用预置模板<br>自由生成可在「模型设置」连接 AI。';
}
function fillSettingsForm(): void {
  $<HTMLSelectElement>('mode').value = settings.mode;
  $<HTMLInputElement>('endpoint').value = settings.endpoint;
  $<HTMLInputElement>('model').value = settings.model;
  $<HTMLInputElement>('api-key').value = settings.apiKey;
  $<HTMLSelectElement>('reasoning').value = settings.reasoning;
  $<HTMLInputElement>('timeout').value = String(settings.timeout);
  $<HTMLFieldSetElement>('live-fields').disabled = settings.mode !== 'live';
}
updateConnectionUI();
fillSettingsForm();
function appendLog(event: string, detail?: Record<string, unknown>): void {
  const list = $('log-list');
  const row = document.createElement('li');
  const code = typeof detail?.code === 'string' ? detail.code : '';
  const isError = event.includes('error') || event.includes('timeout') || ['NETWORK', 'RESPONSE', 'EXECUTION', 'TIMEOUT', 'CONFIG'].includes(code);
  const isOk = event.includes('complete') || event.includes('response') || event.includes('code') || event.includes('stream');
  row.className = `log-row${isError ? ' is-error' : isOk ? ' is-ok' : ''}`;
  const time = document.createElement('time'); time.textContent = new Date().toISOString().slice(11, 23);
  const name = document.createElement('span'); name.className = 'log-event'; name.textContent = event;
  const info = document.createElement('span'); info.className = 'log-detail'; info.textContent = detail ? JSON.stringify(detail) : '';
  row.append(time, name, info);
  list.append(row);
  while (list.children.length > 200) list.firstElementChild!.remove();
  list.scrollTop = list.scrollHeight;
}
$('clear-log').addEventListener('click', () => { $('log-list').replaceChildren(); appendLog('log:cleared'); });
appendLog('ui:ready');
$('source-code').textContent = lastCode;
function toast(message: string): void {
  $('toast').textContent = message; $('toast').hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { $('toast').hidden = true; }, 3500);
}
function appendMessage(role: 'user' | 'assistant' | 'error', text: string): void {
  const item = document.createElement('div'); item.className = `message ${role}`;
  const label = document.createElement('div'); label.className = 'message-author'; label.textContent = role === 'user' ? '你' : role === 'error' ? '生成未完成' : 'GENUI';
  const body = document.createElement('p'); body.textContent = text;
  item.append(label, body); $('messages').append(item); $('messages').scrollTop = $('messages').scrollHeight;
}
function setBusy(value: boolean): void {
  busy = value;
  $<HTMLButtonElement>('send').disabled = value;
  $('generating').hidden = !value;
  $('render-status').textContent = value ? '正在生成，请稍候…' : '界面已更新，可直接交互';
  document.querySelectorAll<HTMLButtonElement>('[data-prompt], #reset, #open-settings, #export').forEach(button => { button.disabled = value; });
}
function resetCodeStream(): void {
  streaming = false;
  $('source-code').textContent = '';
  $('code-heading-label').textContent = 'JavaScript · eval runtime';
}
function handleDelta(content: string): void {
  if (!busy) return;
  if (!streaming) {
    streaming = true;
    setTab('code');
    $('code-heading-label').textContent = '流式接收中 · 尚未执行';
    $('render-status').textContent = '正在接收模型代码…';
  }
  const code = $('source-code');
  code.textContent = content;
  code.parentElement?.scrollTo({ top: code.parentElement.scrollHeight });
}
async function generate(prompt: string): Promise<void> {
  if (busy || !prompt.trim()) return;
  appendMessage('user', prompt.trim());
  $<HTMLTextAreaElement>('prompt').value = '';
  setTab('preview'); resetCodeStream(); setBusy(true);
  try {
    const result = await genui.query(prompt.trim());
    const autoShownCode = streaming;
    lastCode = result.code; $('source-code').textContent = lastCode;
    streaming = false;
    $('code-heading-label').textContent = 'JavaScript · eval runtime';
    if (autoShownCode) setTab('preview');
    emptyState.hidden = true;
    $('canvas-label').textContent = live ? '你的生成式界面' : /深色|蓝色|圆角/.test(prompt) ? '界面样式已调整' : prompt.replace(/^生成一个|^做一个|^设计一个/, '');
    appendMessage('assistant', `${live ? '界面已生成' : '本地示例已更新'}，可以在右侧直接操作。继续描述，试试下一次调整。`);
    $('viewport-label').textContent = `${(result.durationMs / 1000).toFixed(1)}s · ${live ? 'MODEL' : 'LOCAL EXAMPLE'}`;
  } catch (error) {
    streaming = false;
    $('code-heading-label').textContent = 'JavaScript · eval runtime';
    appendMessage('error', error instanceof Error ? error.message : '生成失败，请重试。');
    $('render-status').textContent = '生成失败，可调整后重试';
  } finally {
    const failed = $('render-status').textContent?.startsWith('生成失败');
    setBusy(false);
    if (failed) $('render-status').textContent = '生成失败，可调整后重试';
  }
}
$('prompt-form').addEventListener('submit', event => { event.preventDefault(); void generate($<HTMLTextAreaElement>('prompt').value); });
$('prompt').addEventListener('keydown', event => {
  if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) { event.preventDefault(); void generate($<HTMLTextAreaElement>('prompt').value); }
});
document.querySelectorAll<HTMLButtonElement>('[data-prompt]').forEach(button => button.addEventListener('click', () => { void generate(button.dataset.prompt!); }));
function setTab(tab: 'preview' | 'code'): void {
  $('frame-wrap').hidden = tab !== 'preview'; $('code-view').hidden = tab !== 'code';
  for (const name of ['preview', 'code']) { $(`${name}-tab`).classList.toggle('active', name === tab); $(`${name}-tab`).setAttribute('aria-pressed', String(name === tab)); }
}
$('preview-tab').addEventListener('click', () => setTab('preview'));
$('code-tab').addEventListener('click', () => setTab('code'));
for (const device of ['desktop','mobile']) $(device).addEventListener('click', () => {
  $('frame-wrap').classList.toggle('mobile', device === 'mobile');
  for (const name of ['desktop','mobile']) { $(name).classList.toggle('active', name === device); $(name).setAttribute('aria-pressed', String(name === device)); }
});
$('reset').addEventListener('click', async () => {
  if (busy) return;
  appendLog('canvas:reset');
  setBusy(true);
  try {
    root.removeAttribute('style'); root.replaceChildren();
    emptyState.hidden = false;
    lastCode = ''; resetCodeStream();
    $('canvas-label').textContent = '暂无内容'; $('viewport-label').textContent = 'RESPONSIVE CANVAS';
    $('render-status').textContent = '等待你的第一个想法';
    setTab('preview'); appendMessage('assistant', '画布已重置，等待你的新想法。');
  } finally { setBusy(false); }
});
$('copy-code').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(lastCode); toast('代码已复制'); } catch { toast('复制不可用，请选中代码手动复制'); }
});
$('export').addEventListener('click', () => {
  appendLog('export:html');
  const blob = new Blob([`<!doctype html><html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>GENUI Export</title><style>body{margin:0}</style></head><body>${genui.exportHTML()}</body></html>`], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = 'genui-export.html'; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast('已导出 HTML 快照（不含 JS 事件监听器）');
});
const dialog = $<HTMLDialogElement>('settings-dialog');
$('open-settings').addEventListener('click', () => { fillSettingsForm(); dialog.showModal(); });
$('close-settings').addEventListener('click', () => dialog.close());
$('mode').addEventListener('change', () => { $<HTMLFieldSetElement>('live-fields').disabled = $<HTMLSelectElement>('mode').value !== 'live'; });
$('settings-form').addEventListener('submit', event => {
  event.preventDefault();
  const nextSettings: DemoSettings = {
    mode: $<HTMLSelectElement>('mode').value === 'live' ? 'live' : 'example',
    endpoint: $<HTMLInputElement>('endpoint').value.trim(),
    model: $<HTMLInputElement>('model').value.trim(),
    apiKey: $<HTMLInputElement>('api-key').value.trim(),
    reasoning: $<HTMLSelectElement>('reasoning').value,
    timeout: Number($<HTMLInputElement>('timeout').value),
  };
  try {
    const next = configFromSettings(nextSettings);
    const instance = new GENUI({ ...next, onEvent: appendLog, onDelta: handleDelta });
    genui.unmount(); genui = instance.mount(root); config = next;
    settings = nextSettings; live = nextSettings.mode === 'live';
    saveSettings(settings); updateConnectionUI(); fillSettingsForm();
    appendLog('config:applied', live ? { mode: 'live', endpoint: next.endpoint, model: next.model, timeoutMs: next.timeoutMs } : { mode: 'example' });
    $('settings-error').textContent = ''; dialog.close(); toast(live ? '配置已保存到本地，下次生成将调用真实模型' : '已切换到本地示例');
  } catch (error) {
    const message = error instanceof Error ? error.message : '配置无效';
    appendLog('config:invalid', { code: 'CONFIG', message });
    $('settings-error').textContent = message;
  }
});
