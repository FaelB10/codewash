import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  MAX_SCREENSHOTS,
  buildBugReport,
  readSaveData,
  sendBugReport,
} from './bugReport';

const image = (name) => new File(['png'], name, { type: 'image/png' });
const report = (overrides = {}) =>
  buildBugReport({
    description: 'The boss never dies',
    errorLog: 'log line',
    environment: { version: '1.0.0' },
    ...overrides,
  });
const fileNames = (form) =>
  [...form.entries()]
    .filter(([key]) => key.startsWith('files['))
    .map(([key, f]) => `${key}=${f.name}`);

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe('buildBugReport (Discord webhook format)', () => {
  it('puts the description in payload_json', () => {
    expect(JSON.parse(report().get('payload_json'))).toEqual({
      content: '🐛 **Bug report**\nThe boss never dies',
    });
  });

  it('cuts the message at 2000 characters (Discord limit)', () => {
    const { content } = JSON.parse(
      report({ description: 'x'.repeat(3000) }).get('payload_json'),
    );
    expect(content).toHaveLength(2000);
  });

  it('attaches screenshots, save, error log and environment', async () => {
    const form = report({
      screenshots: [image('a.png'), image('b.png')],
      saveData: { slot: '1' },
    });
    expect(fileNames(form)).toEqual([
      'files[0]=a.png',
      'files[1]=b.png',
      'files[2]=save.json',
      'files[3]=errors.log',
      'files[4]=environment.json',
    ]);
    expect(JSON.parse(await form.get('files[2]').text())).toEqual({
      slot: '1',
    });
    expect(await form.get('files[3]').text()).toBe('log line');
    expect(JSON.parse(await form.get('files[4]').text())).toEqual({
      version: '1.0.0',
    });
  });

  it('skips the save when the player opted out, and caps screenshots', () => {
    const many = Array.from({ length: 8 }, (_, i) => image(`${i}.png`));
    const names = fileNames(report({ screenshots: many }));
    expect(names).toHaveLength(MAX_SCREENSHOTS + 2);
    expect(names.some((n) => n.endsWith('save.json'))).toBe(false);
  });
});

describe('readSaveData', () => {
  it('copies every localStorage entry', () => {
    const data = { heroSkills_v23_p1: '{"skills":{}}', activeProfile: '1' };
    const storage = { ...data, getItem: (k) => data[k] };
    Object.defineProperty(storage, 'getItem', { enumerable: false });
    expect(readSaveData(storage)).toEqual(data);
  });
});

describe('sendBugReport', () => {
  const form = new FormData();

  it('POSTs the form and waits for the server to confirm reception', async () => {
    const fetchFn = vi.fn().mockResolvedValue({ ok: true, status: 200 });
    await sendBugReport(form, 'https://hooks.test/abc', fetchFn);
    expect(fetchFn).toHaveBeenCalledWith('https://hooks.test/abc?wait=true', {
      method: 'POST',
      body: form,
    });
    await sendBugReport(form, 'https://hooks.test/abc?thread_id=1', fetchFn);
    expect(fetchFn).toHaveBeenLastCalledWith(
      'https://hooks.test/abc?thread_id=1&wait=true',
      { method: 'POST', body: form },
    );
  });

  it('rejects on an HTTP error', async () => {
    const fetchFn = vi.fn().mockResolvedValue({ ok: false, status: 404 });
    await expect(
      sendBugReport(form, 'https://hooks.test/abc', fetchFn),
    ).rejects.toThrow('HTTP 404');
  });

  it('rejects on a network error', async () => {
    const fetchFn = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'));
    await expect(
      sendBugReport(form, 'https://hooks.test/abc', fetchFn),
    ).rejects.toThrow('Failed to fetch');
  });

  it('rejects without calling the network when no URL is configured', async () => {
    const fetchFn = vi.fn();
    await expect(sendBugReport(form, '', fetchFn)).rejects.toThrow(
      'not configured',
    );
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it('reads the URL from VITE_BUG_REPORT_URL and uses the global fetch by default', async () => {
    vi.stubEnv('VITE_BUG_REPORT_URL', 'https://hooks.test/env');
    const fetchFn = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal('fetch', fetchFn);
    const fresh = await import('./bugReport');
    await fresh.sendBugReport(form);
    expect(fetchFn).toHaveBeenCalledWith(
      'https://hooks.test/env?wait=true',
      expect.anything(),
    );
    vi.unstubAllGlobals();
  });
});
