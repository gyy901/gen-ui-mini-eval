import { afterEach, describe, expect, it, vi } from 'vitest';
import { GENUI } from '../src/genui';
import type { GenerationRequest } from '../src/genui';

afterEach(() => { document.body.innerHTML = ''; vi.unstubAllGlobals(); });
function root() { const node = document.createElement('div'); node.id = 'root'; document.body.append(node); return node; }
const ok = (code: unknown) => new Response(JSON.stringify({ choices: [{ message: { content: code } }] }), { status: 200 });

describe('GENUI public lifecycle', () => {
  it('supports ID/element mounting and leaves content on unmount', async () => {
    const node = root();
    const ui = new GENUI({ transport: async () => 'container.textContent="hello";' });
    await expect(ui.query('hello')).rejects.toMatchObject({ code: 'MOUNT' });
    expect(() => ui.mount('missing')).toThrow('找不到');
    expect(ui.mount('root')).toBe(ui);
    await ui.query('hello');
    expect(ui.exportHTML()).toContain('hello');
    ui.unmount(); expect(node.textContent).toBe('hello');
    expect(() => ui.exportHTML()).toThrow('mount');
    expect(ui.mount(node)).toBe(ui);
  });
  it('takes a fresh snapshot including user input, selection and checkbox state', async () => {
    const node = root();
    node.innerHTML = '<input value="old"><input type="checkbox" checked><textarea>old</textarea><select><option>A</option><option>B</option></select><input type="password" value="secret">';
    const input = node.querySelector('input')!; input.value = 'new';
    node.querySelectorAll('input')[1].checked = false;
    node.querySelector('textarea')!.value = 'edited';
    node.querySelector('select')!.selectedIndex = 1;
    const requests: GenerationRequest[] = [];
    const ui = new GENUI({ transport: async r => { requests.push(r); return 'container.dataset.changed="yes";'; } }).mount(node);
    await ui.query('first');
    expect(requests[0].html).toContain('value="new"');
    expect(requests[0].html).not.toContain('checked');
    expect(requests[0].html).toContain('>edited</textarea>');
    expect(requests[0].html).toContain('<option selected="">B');
    expect(requests[0].html).not.toContain('secret');
    input.value = 'newer'; await ui.query('second');
    expect(requests[1].html).toContain('value="newer"');
    expect(requests[1].html).toContain('data-changed="yes"');
    expect(input.getAttribute('value')).toBe('old'); // snapshot never mutates live attributes
  });
  it('executes fenced async code and event handlers', async () => {
    const node = root();
    const ui = new GENUI({ transport: async () => '```javascript\nawait Promise.resolve(); container.innerHTML="<button>add</button>"; container.querySelector("button").onclick=()=>container.dataset.clicked="yes";\n```' }).mount(node);
    const result = await ui.query('button'); node.querySelector('button')!.click();
    expect(node.dataset.clicked).toBe('yes'); expect(result.code).toContain('await'); expect(result.durationMs).toBeGreaterThanOrEqual(0);
  });
});

describe('transport and failures', () => {
  it('sends compatible endpoint, reasoning, auth, and current HTML', async () => {
    const mock = vi.fn().mockResolvedValue(ok('container.textContent="result";')); vi.stubGlobal('fetch', mock);
    const ui = new GENUI({ endpoint: 'https://example.test/v1/', model: 'demo', apiKey: 'test-secret', reasoningEffort: 'high' }).mount(root());
    await ui.query('make a card');
    const [url, init] = mock.mock.calls[0];
    expect(url).toBe('https://example.test/v1/chat/completions');
    expect(init.headers.Authorization).toBe('Bearer test-secret');
    const body = JSON.parse(init.body); expect(body.reasoning_effort).toBe('high'); expect(body.model).toBe('demo');
    expect(JSON.parse(body.messages[1].content).prompt).toBe('make a card');
    expect(init.body).not.toContain('test-secret');
  });
  it.each([
    [new Response('bad', { status: 401 }), 'NETWORK'],
    [new Response('bad', { status: 200 }), 'RESPONSE'],
    [ok(null), 'RESPONSE'], [ok(''), 'RESPONSE'],
    [ok('throw new Error("broken")'), 'EXECUTION'],
    [ok('not valid javascript !!!'), 'EXECUTION'],
  ])('surfaces response or execution errors and permits retry (%s)', async (response, code) => {
    const mock = vi.fn().mockResolvedValueOnce(response).mockResolvedValueOnce(ok('container.textContent="recovered";'));
    vi.stubGlobal('fetch', mock);
    const ui = new GENUI({ endpoint: 'https://example.test/chat/completions', model: 'demo' }).mount(root());
    await expect(ui.query('first')).rejects.toMatchObject({ code });
    await expect(ui.query('retry')).resolves.toMatchObject({ html: expect.stringContaining('recovered') });
    expect(mock.mock.calls[0][0]).toBe('https://example.test/chat/completions');
  });
  it('rejects concurrent requests and cancels a transport which ignores abort', async () => {
    let resolve!: (value: string) => void;
    const old = root(); const fresh = root();
    const ui = new GENUI({ transport: () => new Promise(r => { resolve = r; }) }).mount(old);
    const pending = ui.query('first');
    await expect(ui.query('second')).rejects.toMatchObject({ code: 'BUSY' });
    ui.mount(fresh);
    await expect(pending).rejects.toMatchObject({ code: 'CANCELLED' });
    resolve('container.textContent="late"'); await Promise.resolve();
    expect(old.textContent).toBe(''); expect(fresh.textContent).toBe('');
  });
  it('times out even a non-cooperative transport', async () => {
    const ui = new GENUI({ timeoutMs: 15, transport: () => new Promise(() => {}) }).mount(root());
    await expect(ui.query('first')).rejects.toMatchObject({ code: 'TIMEOUT' });
  });
  it('validates config and empty prompts', async () => {
    expect(() => new GENUI({})).toThrow('端点');
    expect(() => new GENUI({ endpoint: 'file:///test', model: 'x' })).toThrow('HTTP');
    expect(() => new GENUI({ endpoint: 'wrong', model: 'x' })).toThrow('完整 URL');
    expect(() => new GENUI({ timeoutMs: 0, transport: async () => '' })).toThrow('正数');
    const ui = new GENUI({ transport: async () => '' }).mount(root());
    await expect(ui.query(' ')).rejects.toMatchObject({ code: 'CONFIG' });
  });
});
