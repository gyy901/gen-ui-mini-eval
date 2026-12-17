import { GENUIError } from '../src/genui';
import type { GenerationRequest } from '../src/genui';

const base = `<style>
[data-genui-root]{font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC",sans-serif;color:#26322d;background:#fcfdfb;min-height:100vh;padding:42px 36px;box-sizing:border-box;font-size:14px;line-height:1.6}
[data-genui-root] *{box-sizing:border-box}[data-genui-root] button,[data-genui-root] input{font:inherit}[data-genui-root] button{cursor:pointer}[data-genui-root] h1{font-size:28px;letter-spacing:-1px;line-height:1.3;margin:7px 0 10px}[data-genui-root] h2{font-size:15px;margin:0}[data-genui-root] p{color:#849087;margin:0}[data-genui-root] .kicker{font-size:10px;letter-spacing:2px;color:#819186;font-weight:600}[data-genui-root] .row{display:flex;align-items:center;justify-content:space-between;gap:12px}[data-genui-root] .card{border:1px solid #e5ebe5;background:#fff;border-radius:14px;padding:20px}[data-genui-root] .grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:26px 0}[data-genui-root] .muted{font-size:12px;color:#8a958d}[data-genui-root] .primary{background:#355a43;color:white;border:0;border-radius:8px;padding:10px 16px}[data-genui-root] .tag{font-size:11px;border-radius:20px;padding:5px 10px;background:#eaf1e8;color:#4b6b50}[data-genui-root] .big{font-size:29px;font-weight:650;letter-spacing:-1px;margin:7px 0}[data-genui-root] .habit{display:flex;align-items:center;gap:12px;padding:17px 0;border-bottom:1px solid #edf0ec}[data-genui-root] .habit:last-child{border:0}[data-genui-root] .habit input{accent-color:#4f7354;width:18px;height:18px}[data-genui-root] .habit:has(input:checked) .habit-title{text-decoration:line-through;color:#93a097}[data-genui-root] .habit-title{flex:1}[data-genui-root] .bars{height:100px;display:flex;align-items:end;justify-content:space-between;gap:9px;margin-top:22px}[data-genui-root] .bars span{flex:1;background:#dce7d7;border-radius:5px 5px 2px 2px}[data-genui-root] .bars span:nth-last-child(2){background:#547558}[data-genui-root] .days{display:flex;justify-content:space-around;font-size:10px;color:#97a094;margin-top:9px}[data-genui-root] .footer{font-size:10px;color:#a2aca2;text-align:center;margin-top:30px;letter-spacing:1px}
@media(max-width:480px){[data-genui-root]{padding:28px 20px}[data-genui-root] .grid{gap:8px}[data-genui-root] .grid .card{padding:13px}[data-genui-root] h1{font-size:25px}[data-genui-root] .big{font-size:24px}}
</style>`;
const habit = `${base}
<div class="row"><span class="kicker">DAYLIGHT / 日常</span><span class="tag">☀ 一个新的开始</span></div>
<div style="margin-top:36px"><p class="muted">把时间留给值得的小事</p><h1>小步，每天向前<span style="color:#6e8c65">。</span></h1><p>不必一蹴而就，今天也有一点进步。</p></div>
<div class="grid"><div class="card"><div class="muted">今日完成</div><div class="big"><span id="completed">2</span><small style="font-size:14px;color:#a1aaa0"> / 4</small></div><span class="muted">每一步都算数</span></div><div class="card"><div class="muted">连续坚持</div><div class="big">12 <small style="font-size:13px;font-weight:400">天</small></div><span class="muted" style="color:#6e8c65">↗ 比上周多 3 天</span></div><div class="card"><div class="muted">本周达成</div><div class="big">86<small style="font-size:15px">%</small></div><span class="muted">保持自己的节奏</span></div></div>
<div class="card"><div class="row"><h2>今日的小目标</h2><span class="muted">TODAY'S RITUALS</span></div>
<label class="habit"><input type="checkbox" checked><span class="habit-title">☕ &nbsp; 留 10 分钟，慢慢吃早餐</span><span class="muted">生活</span></label>
<label class="habit"><input type="checkbox" checked><span class="habit-title">📖 &nbsp; 读几页喜欢的书</span><span class="muted">成长</span></label>
<label class="habit"><input type="checkbox"><span class="habit-title">🌿 &nbsp; 出去走走，呼吸新鲜空气</span><span class="muted">健康</span></label>
<label class="habit"><input type="checkbox"><span class="habit-title">✍️ &nbsp; 记录一件今天的好事</span><span class="muted">自我</span></label></div>
<div class="card" style="margin-top:14px"><div class="row"><h2>一点一滴，看得见</h2><span class="tag">这周很棒 ↗</span></div><div class="bars"><span style="height:45%"></span><span style="height:70%"></span><span style="height:55%"></span><span style="height:88%"></span><span style="height:65%"></span><span style="height:95%"></span><span style="height:34%"></span></div><div class="days"><span>MON</span><span>TUE</span><span>WED</span><span>THU</span><span>FRI</span><span>SAT</span><span>SUN</span></div></div><div class="footer">A LITTLE BETTER, EVERY DAY.</div>`;
const todo = `${base}<span class="kicker">FOCUS / 专注</span><h1>给今天，留一点空间。</h1><p>一次只做一件重要的事。</p><form id="task-form" class="row" style="margin:28px 0"><input id="task-input" aria-label="新任务" placeholder="接下来想做什么？" required style="min-width:0;flex:1;border:1px solid #dce4da;padding:12px;border-radius:8px"><button class="primary">添加任务 +</button></form><div class="card" id="task-list"><label class="habit"><input type="checkbox"><span class="habit-title">整理这一周的灵感</span></label><label class="habit"><input type="checkbox"><span class="habit-title">完成产品首页设计</span></label><label class="habit"><input type="checkbox" checked><span class="habit-title">给植物浇水</span></label></div><div class="footer">LESS, BUT BETTER.</div>`;
const pricing = `${base}<span class="kicker">SIMPLE PLANS / 简单选择</span><h1>为下一个想法，找到空间。</h1><p>从灵感出发，按自己的节奏成长。</p><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr))">${[['入门','0','适合探索新想法','3 个项目'],['创作','29','给持续创作的你','无限项目'],['团队','99','让好想法一起发生','共享工作空间']].map(([name,price,desc,feature],i)=>`<article class="card" style="${i===1?'border-color:#5d7e56;background:#f3f7f0':''}"><span class="tag">${name}</span><div class="big" style="margin-top:20px">¥${price}<small class="muted"> / 月</small></div><p>${desc}</p><p style="margin:25px 0">✓ ${feature}<br>✓ HTML 导出<br>✓ 社区支持</p><button class="primary" data-plan="${name}" style="width:100%">选择${name}</button></article>`).join('')}</div><p id="selection" role="status" style="text-align:center">好作品，从一个小小的选择开始。</p>`;
const analytics = `${base}<div class="row"><span class="kicker">OVERVIEW / 数据概览</span><span class="tag">最近 7 天 · 示例数据</span></div><h1>每一次进步，都有迹可循。</h1><p>看看你的想法，如何与世界连接。</p><div class="grid">${[['总访问量','24,816','↑ 18.6%'],['活跃用户','1,284','↑ 12.3%'],['转化率','6.8%','↑ 2.1%']].map(([a,b,c])=>`<div class="card"><div class="muted">${a}</div><div class="big">${b}</div><span class="tag">${c}</span></div>`).join('')}</div><div class="card"><div class="row"><h2>访问趋势</h2><button class="primary" id="refresh-data">刷新示例</button></div><div class="bars" style="height:180px">${[35,52,44,67,56,82,95].map(h=>`<span style="height:${h}%"></span>`).join('')}</div><div class="days"><span>MON</span><span>TUE</span><span>WED</span><span>THU</span><span>FRI</span><span>SAT</span><span>SUN</span></div><p id="refreshed" class="muted" style="margin-top:16px">本地演示数据，不代表真实业务指标。</p></div>`;

export const starterPrompts = ['生成一个习惯追踪面板', '做一个极简待办清单', '设计一个产品定价页', '生成一个数据概览面板'];
export function templateCode(kind: 'habit' | 'todo' | 'pricing' | 'analytics'): string {
  const html = { habit, todo, pricing, analytics }[kind];
  let code = `container.innerHTML = ${JSON.stringify(html)};\n`;
  if (kind === 'habit') code += `container.querySelectorAll('input').forEach(input => input.addEventListener('change', () => { container.querySelector('#completed').textContent = String(container.querySelectorAll('input:checked').length); }));`;
  if (kind === 'todo') code += `container.querySelector('#task-form').addEventListener('submit', event => { event.preventDefault(); const input = container.querySelector('#task-input'); if (!input.value.trim()) return; const row = container.ownerDocument.createElement('label'); row.className = 'habit'; const check = container.ownerDocument.createElement('input'); check.type = 'checkbox'; const title = container.ownerDocument.createElement('span'); title.className = 'habit-title'; title.textContent = input.value.trim(); row.append(check,title); container.querySelector('#task-list').append(row); input.value = ''; });`;
  if (kind === 'pricing') code += `container.querySelectorAll('[data-plan]').forEach(button => button.addEventListener('click', () => { container.querySelector('#selection').textContent = '已选择「' + button.dataset.plan + '」方案 · 这是交互演示，不会产生扣费'; }));`;
  if (kind === 'analytics') code += `let updates = 0; container.querySelector('#refresh-data').addEventListener('click', () => { updates++; container.querySelectorAll('.bars span').forEach(bar => bar.style.height = (25 + Math.round(Math.random() * 75)) + '%'); container.querySelector('#refreshed').textContent = '示例数据已刷新 ' + updates + ' 次'; });`;
  return code;
}
function delay(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, ms);
    signal.addEventListener('abort', () => { clearTimeout(timer); reject(new Error('cancelled')); }, { once: true });
  });
}
function exampleCode(prompt: string): string {
  if (/深色|暗色|黑色/.test(prompt)) return `container.style.background = '#202a25'; container.style.color = '#e3ede2'; container.querySelectorAll('.card').forEach(card => { card.style.background = '#2c3930'; card.style.borderColor = '#415146'; });`;
  if (/蓝色/.test(prompt)) return `container.style.filter = 'hue-rotate(95deg)';`;
  if (/圆角/.test(prompt)) return `container.querySelectorAll('.card').forEach(card => { card.style.borderRadius = '24px'; });`;
  if (/待办|任务|清单/.test(prompt)) return templateCode('todo');
  if (/价格|定价|套餐/.test(prompt)) return templateCode('pricing');
  if (/数据|统计|概览/.test(prompt)) return templateCode('analytics');
  if (/习惯|追踪/.test(prompt)) return templateCode('habit');
  throw new GENUIError('RESPONSE', '本地示例支持习惯、待办、定价、数据面板，以及深色、蓝色和圆角调整。自由生成请连接真实模型。');
}
export async function exampleTransport(request: GenerationRequest, signal: AbortSignal, onDelta?: (content: string) => void): Promise<string> {
  await delay(250, signal);
  const code = exampleCode(request.prompt);
  if (!onDelta) { await delay(400, signal); return code; }
  const chunkSize = 40;
  for (let end = chunkSize; end < code.length; end += chunkSize) {
    onDelta(code.slice(0, end));
    await delay(14, signal);
  }
  onDelta(code);
  await delay(100, signal);
  return code;
}
