// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

// Loads the modal with a given webhook URL (it is read once, at import time).
const renderModal = async (url = 'https://hooks.test/abc', props = {}) => {
  vi.stubEnv('VITE_BUG_REPORT_URL', url);
  vi.resetModules();
  const { default: BugReportModal } = await import('./BugReportModal');
  const onClose = vi.fn();
  render(<BugReportModal isOpen onClose={onClose} {...props} />);
  return onClose;
};
const fill = (text) =>
  fireEvent.change(screen.getByLabelText('What happened?'), {
    target: { value: text },
  });
// jsdom's Blob has no .text()
const readText = (blob) =>
  new Promise((resolve) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.readAsText(blob);
  });
const send = () =>
  fireEvent.click(screen.getByRole('button', { name: 'Send report' }));

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  localStorage.clear();
});

describe('BugReportModal', () => {
  it('renders nothing when closed', async () => {
    await renderModal(undefined, { isOpen: false });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('sends description, screenshots, save and log, then confirms reception', async () => {
    const fetchFn = vi.fn().mockResolvedValue({ ok: true, status: 200 });
    vi.stubGlobal('fetch', fetchFn);
    localStorage.setItem('heroSkills_v23_p1', '{"skills":{}}');
    const onClose = await renderModal();

    fill('Boss stuck at 0 HP');
    const shot = new File(['png'], 'shot.png', { type: 'image/png' });
    fireEvent.change(screen.getByLabelText(/Screenshots/), {
      target: { files: [shot] },
    });
    send();

    expect(
      await screen.findByText('Thanks! Your report was received.'),
    ).toBeTruthy();
    const [url, { body }] = fetchFn.mock.calls[0];
    expect(url).toBe('https://hooks.test/abc?wait=true');
    expect(JSON.parse(body.get('payload_json')).content).toContain(
      'Boss stuck at 0 HP',
    );
    const names = [...body.values()]
      .filter((v) => v instanceof Blob)
      .map((f) => f.name);
    expect(names).toEqual([
      'shot.png',
      'save.json',
      'errors.log',
      'environment.json',
    ]);
    expect(JSON.parse(await readText(body.get('files[1]')))).toEqual({
      heroSkills_v23_p1: '{"skills":{}}',
    });

    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(onClose).toHaveBeenCalled();
  });

  it('lets the player keep their save out of the report', async () => {
    const fetchFn = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal('fetch', fetchFn);
    await renderModal();
    fill('bug');
    fireEvent.click(screen.getByLabelText('Attach my game save'));
    send();
    await screen.findByText('Thanks! Your report was received.');
    const names = [...fetchFn.mock.calls[0][1].body.values()]
      .filter((v) => v instanceof Blob)
      .map((f) => f.name);
    expect(names).not.toContain('save.json');
  });

  it('shows the error and keeps the form when sending fails', async () => {
    let fail;
    vi.stubGlobal(
      'fetch',
      vi.fn(
        () =>
          new Promise((_, reject) => {
            fail = reject;
          }),
      ),
    );
    await renderModal();
    fill('bug');
    send();
    expect(screen.getByRole('button', { name: 'Sending...' }).disabled).toBe(
      true,
    );
    fail(new Error('Failed to fetch'));
    expect((await screen.findByRole('alert')).textContent).toBe(
      'Failed to fetch',
    );
    expect(screen.getByLabelText('What happened?').value).toBe('bug');
  });

  it('warns and disables sending when no contact is configured', async () => {
    await renderModal('');
    expect(
      screen.getByText(
        'Bug reporting is not configured on this copy of the game.',
      ),
    ).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Send report' }).disabled).toBe(
      true,
    );
  });

  it('clicking the backdrop closes and resets the form', async () => {
    const onClose = await renderModal();
    fill('draft');
    fireEvent.click(document.querySelector('.backdrop-blur-sm'));
    expect(onClose).toHaveBeenCalled();
    expect(screen.getByLabelText('What happened?').value).toBe('');
  });
});
