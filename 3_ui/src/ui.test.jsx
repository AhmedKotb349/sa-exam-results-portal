// UI tests: student lookup, Arabic switch, staff console. fetch is replaced by a fake, so no server is needed.
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App.jsx';

const reply = (status, body) => Promise.resolve({ status, json: async () => body });
function mockFetch(routes) {
  globalThis.fetch = vi.fn((url, opts) => {
    for (const [prefix, fn] of Object.entries(routes)) if (String(url).startsWith(prefix)) return fn(url, opts);
    return reply(404, {});
  });
}
const health = () => reply(200, { ok: true, version: 'v1', db: 'up', results: { exam1: 5000 }, lastImport: null, rssMB: 123 });

beforeEach(() => { window.location.hash = '#/'; localStorage.clear(); });

describe('student page', () => {
  it('shows the result for valid details', async () => {
    mockFetch({ '/result': () => reply(200, { seat: 1001, name: 'Student 1001', total: 300 }) });
    render(<App />);
    await userEvent.type(screen.getByLabelText('Seat number'), '1001');
    await userEvent.type(screen.getByLabelText(/National ID/), '29900000000000');
    await userEvent.click(screen.getByRole('button', { name: 'Show my result' }));
    expect(await screen.findByText('Student 1001: total 300')).toBeInTheDocument();
  });
  it('shows a clear message for a wrong ID', async () => {
    mockFetch({ '/result': () => reply(404, { error: 'not found' }) });
    render(<App />);
    await userEvent.type(screen.getByLabelText('Seat number'), '1001');
    await userEvent.type(screen.getByLabelText(/National ID/), '29900000000099');
    await userEvent.click(screen.getByRole('button', { name: 'Show my result' }));
    expect(await screen.findByText(/No result for this seat number/)).toBeInTheDocument();
  });
  it('shows the blocked message after a 429', async () => {
    mockFetch({ '/result': () => reply(429, {}) });
    render(<App />);
    await userEvent.type(screen.getByLabelText('Seat number'), '1001');
    await userEvent.type(screen.getByLabelText(/National ID/), '29900000000099');
    await userEvent.click(screen.getByRole('button', { name: 'Show my result' }));
    expect(await screen.findByText(/Too many wrong tries/)).toBeInTheDocument();
  });
  it('switches to Arabic, right to left', async () => {
    mockFetch({});
    render(<App />);
    await userEvent.click(screen.getByRole('button', { name: 'العربية' }));
    expect(document.documentElement.dir).toBe('rtl');
    expect(document.documentElement.lang).toBe('ar');
    expect(screen.getByLabelText('رقم الجلوس')).toBeInTheDocument();
  });
});

describe('staff console', () => {
  it('asks for the admin key before an import', async () => {
    window.location.hash = '#/staff';
    mockFetch({ '/admin/health': health });
    render(<App />);
    await userEvent.click(screen.getByRole('button', { name: 'Import good sample' }));
    expect(await screen.findByText('Enter the admin key first.')).toBeInTheDocument();
  });
  it('sends the admin key and shows an accepted import', async () => {
    window.location.hash = '#/staff';
    mockFetch({ '/admin/health': health, '/admin/import': () => reply(200, { ok: true, status: 'live', rows: 5000 }) });
    render(<App />);
    await userEvent.type(screen.getByLabelText('Admin key'), 'demo-admin');
    await userEvent.click(screen.getByRole('button', { name: 'Import good sample' }));
    expect(await screen.findByText('Import accepted: 5000 rows are live.')).toBeInTheDocument();
    const call = globalThis.fetch.mock.calls.find(([u]) => String(u).startsWith('/admin/import'));
    expect(call[1].headers['x-admin-key']).toBe('demo-admin');
  });
  it('shows a rejected bad import and keeps the live results message clear', async () => {
    window.location.hash = '#/staff';
    mockFetch({ '/admin/health': health, '/admin/import': () => reply(422, { ok: false, status: 'rejected', problemCount: 3, problems: ['line 2: total must be 0 to 400'] }) });
    render(<App />);
    await userEvent.type(screen.getByLabelText('Admin key'), 'demo-admin');
    await userEvent.click(screen.getByRole('button', { name: 'Import bad sample' }));
    expect(await screen.findByText(/Import rejected \(3 problems\)/)).toBeInTheDocument();
  });
  it('shows the live status from /admin/health', async () => {
    window.location.hash = '#/staff';
    mockFetch({ '/admin/health': health });
    render(<App />);
    await waitFor(() => expect(screen.getByText('API: up')).toBeInTheDocument());
    expect(screen.getByText('exam1: 5000 rows')).toBeInTheDocument();
  });
  it('shows the memory used by the API', async () => {
    window.location.hash = '#/staff';
    mockFetch({ '/admin/health': health });
    render(<App />);
    expect(await screen.findByText('123 MB')).toBeInTheDocument();
  });
  it('says so when an action does not exist in this version', async () => {
    window.location.hash = '#/staff';
    mockFetch({ '/admin/health': health, '/admin/reset-limits': () => reply(404, {}) });
    render(<App />);
    await userEvent.type(screen.getByLabelText('Admin key'), 'demo-admin');
    await userEvent.click(screen.getByRole('button', { name: 'Clear rate-limit blocks' }));
    expect(await screen.findByText('Not available in this version.')).toBeInTheDocument();
  });
  it('says the bad import was accepted when the version accepts it (no tactics)', async () => {
    window.location.hash = '#/staff';
    mockFetch({ '/admin/health': health, '/admin/import': () => reply(200, { ok: true, status: 'live', rows: 5001 }) });
    render(<App />);
    await userEvent.type(screen.getByLabelText('Admin key'), 'demo-admin');
    await userEvent.click(screen.getByRole('tab', { name: 'Break it' }));
    await userEvent.click(screen.getByRole('button', { name: 'Send the bad import' }));
    expect(await screen.findByText('Import accepted: 5001 rows are live.')).toBeInTheDocument();
  });
  it('runs the guessing test and shows the answers in order', async () => {
    window.location.hash = '#/staff';
    let n = 0;
    mockFetch({ '/admin/health': health, '/result': () => reply(++n <= 5 ? 404 : 429, {}) });
    render(<App />);
    await userEvent.click(screen.getByRole('tab', { name: 'Break it' }));
    await userEvent.click(screen.getByRole('button', { name: 'Try 6 wrong guesses' }));
    expect(await screen.findByText(/404, 404, 404, 404, 404, 429/)).toBeInTheDocument();
  });
});
