import { describe, expect, it, vi } from 'vitest';
import { handleRequest, type FeedbackEnv } from '../../deploy/cloudflare/worker';

const origin = 'https://five-minutes-v2.vitoria-nuno.workers.dev';

function env(overrides: Partial<FeedbackEnv> = {}): FeedbackEnv {
  return {
    ASSETS: { fetch: vi.fn(async () => new Response('asset', { status: 200 })) },
    FEEDBACK_ALLOWED_HOSTNAME: new URL(origin).hostname,
    FEEDBACK_SUBMIT_TOKEN: 'x'.repeat(43),
    TURNSTILE_SECRET_KEY: 'turnstile-secret',
    TURNSTILE_SITE_KEY: 'public-site-key',
    ...overrides,
  };
}

function submission(body: Record<string, unknown>, headers: Record<string, string> = {}): Request {
  return new Request(`${origin}/api/feedback`, {
    method: 'POST',
    headers: { Origin: origin, 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
  });
}

const validBody = {
  category: 'Bug',
  ref: '1c2a4567-0000-4000-8000-0123456789ab',
  message: 'The Library link is not working for me.',
  turnstileToken: 'verified-token',
  website: '',
};

describe('Cloudflare feedback Worker', () => {
  it.each([
    { FEEDBACK_SUBMIT_TOKEN: undefined },
    { FEEDBACK_SUBMIT_TOKEN: 'short' },
    { FEEDBACK_SUBMIT_TOKEN: '!'.repeat(43) },
    { TURNSTILE_SECRET_KEY: undefined },
    { TURNSTILE_SECRET_KEY: 'x'.repeat(43) },
    { TURNSTILE_SITE_KEY: 'x'.repeat(43) },
  ])('fails closed when runtime secrets are missing, malformed or reused', async (overrides) => {
    const response = await handleRequest(
      new Request(`${origin}/api/feedback/config`),
      env(overrides),
    );

    expect(response.status).toBe(503);
    expect(response.headers.get('cache-control')).toBe('no-store');
    expect(await response.json()).toEqual({ error: 'Feedback is temporarily unavailable.' });
  });

  it('fails closed on a branch Preview hostname even if all bindings are present', async () => {
    const previewOrigin = 'https://feature-feedback-five-minutes-v2.vitoria-nuno.workers.dev';
    const response = await handleRequest(
      new Request(`${previewOrigin}/api/feedback/config`),
      env(),
    );

    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ error: 'Feedback is temporarily unavailable.' });
  });

  it('exposes only the public Turnstile site key', async () => {
    const response = await handleRequest(new Request(`${origin}/api/feedback/config`), env());

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ siteKey: 'public-site-key' });
  });

  it('passes non-API requests to the static asset binding', async () => {
    const bindings = env();
    const request = new Request(`${origin}/adult/example`);
    const response = await handleRequest(request, bindings);

    expect(await response.text()).toBe('asset');
    expect(bindings.ASSETS.fetch).toHaveBeenCalledWith(request);
  });

  it('rejects cross-origin and cross-site submissions before external calls', async () => {
    const fetcher = vi.fn();
    const request = submission(validBody, { Origin: 'https://example.com', 'Sec-Fetch-Site': 'cross-site' });
    const response = await handleRequest(request, env(), fetcher);

    expect(response.status).toBe(403);
    expect(fetcher).not.toHaveBeenCalled();
  });

  it('rejects a cross-site request even when its Origin header matches', async () => {
    const fetcher = vi.fn();
    const response = await handleRequest(
      submission(validBody, { 'Sec-Fetch-Site': 'cross-site' }),
      env(),
      fetcher,
    );

    expect(response.status).toBe(403);
    expect(fetcher).not.toHaveBeenCalled();
  });

  it('rejects non-JSON and over-limit streaming bodies before external calls', async () => {
    const fetcher = vi.fn();
    const wrongType = new Request(`${origin}/api/feedback`, {
      method: 'POST',
      headers: { Origin: origin, 'Content-Type': 'text/plain' },
      body: 'not json',
    });
    const oversized = new Request(`${origin}/api/feedback`, {
      method: 'POST',
      headers: { Origin: origin, 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...validBody, padding: 'x'.repeat(8_192) }),
    });

    expect((await handleRequest(wrongType, env(), fetcher)).status).toBe(415);
    expect((await handleRequest(oversized, env(), fetcher)).status).toBe(413);
    expect(fetcher).not.toHaveBeenCalled();
  });

  it.each(['Bug', 'Feature', 'Praise', 'Other'])('validates Turnstile and relays only the screened %s report', async (category) => {
    const calls: Array<{ input: string; init?: RequestInit }> = [];
    const fetcher = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      calls.push({ input: String(input), init });
      if (String(input).includes('siteverify')) {
        return Response.json({ success: true, hostname: new URL(origin).hostname, action: 'feedback' });
      }
      return Response.json({ saved: true });
    });
    const request = submission(
      { ...validBody, category },
      { 'CF-Connecting-IP': '192.0.2.10', 'User-Agent': 'private-reader-agent', Cookie: 'private=1', 'X-Feedback-Submit': 'browser' },
    );
    const response = await handleRequest(request, env(), fetcher);

    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({ ok: true });
    expect(calls).toHaveLength(2);

    const turnstileBody = String(calls[0].init?.body);
    expect(turnstileBody).toContain('secret=turnstile-secret');
    expect(turnstileBody).toContain('response=verified-token');
    expect(turnstileBody).not.toContain('192.0.2.10');

    expect(calls[0].init?.redirect).toBe('manual');
    expect(turnstileBody).not.toContain('x'.repeat(43));
    expect(calls[1].input).toBe('https://feedback-shared.vitoria-nuno.chatgpt.site/api/five-minutes/submit');
    expect(calls[1].init).toMatchObject({ method: 'POST', redirect: 'manual', credentials: 'omit' });
    expect(calls[1].init?.headers).toEqual({
      'Content-Type': 'application/json', Origin: origin, 'X-Feedback-Submit': 'x'.repeat(43),
    });
    expect(JSON.parse(String(calls[1].init?.body))).toEqual({
      category, ref: validBody.ref, text: validBody.message,
    });
  });

  it.each([
    ['unsuccessful verification', Response.json({ success: false })],
    ['wrong hostname', Response.json({ success: true, hostname: 'example.com', action: 'feedback' })],
    ['wrong action', Response.json({ success: true, hostname: new URL(origin).hostname, action: 'other' })],
    ['redirect', Response.json({ success: true, hostname: new URL(origin).hostname, action: 'feedback' }, { status: 307 })],
    ['provider failure', Response.json({ error: 'unavailable' }, { status: 503 })],
  ])('rejects Turnstile %s', async (_case, providerResponse) => {
    const fetcher = vi.fn(async () => providerResponse);
    const response = await handleRequest(submission(validBody), env(), fetcher);

    expect(response.status).toBe(400);
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it.each([
    [307, { saved: true }],
    [403, { saved: true }],
    [201, { saved: true }],
    [200, { saved: 'true' }],
    [200, { saved: false }],
    [200, { message: 'Forbidden details' }],
  ] as const)('requires a confirmed save, protecting service errors (%s)', async (status, data) => {
    const fetcher = vi.fn(async (input: RequestInfo | URL) => {
      if (String(input).includes('siteverify')) {
        return Response.json({ success: true, hostname: new URL(origin).hostname, action: 'feedback' });
      }
      return Response.json(data, { status });
    });
    const response = await handleRequest(submission(validBody), env(), fetcher);

    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({ error: 'Delivery unconfirmed. Retry here to avoid sending a duplicate.' });
  });

  it.each([
    [400, 'Please edit your comment and remove any sensitive details.'],
    [429, 'The inbox is busy. Please try again later.'],
    [502, 'Delivery unconfirmed. Retry here to avoid sending a duplicate.'],
  ] as const)('handles rejection or timeout without exposing service details (%s)', async (status, error) => {
    const fetcher = vi.fn(async (input: RequestInfo | URL) => {
      if (String(input).includes('siteverify')) {
        return Response.json({ success: true, hostname: new URL(origin).hostname, action: 'feedback' });
      }
      if (status === 502) throw new DOMException('private upstream details', 'TimeoutError');
      return Response.json({ error: 'private upstream details' }, { status });
    });
    const response = await handleRequest(submission(validBody), env(), fetcher);
    expect(response.status).toBe(status);
    expect(await response.json()).toEqual({ error });
    expect(fetcher).toHaveBeenCalledTimes(2);
  });

  it('drops honeypot submissions without contacting Turnstile or the shared service', async () => {
    const fetcher = vi.fn();
    const response = await handleRequest(submission({ ...validBody, website: 'spam.example' }), env(), fetcher);

    expect(response.status).toBe(202);
    expect(await response.json()).toEqual({ ok: true });
    expect(fetcher).not.toHaveBeenCalled();
  });

  it('rejects unknown fields and oversized messages', async () => {
    const fetcher = vi.fn();
    const unknown = await handleRequest(submission({ ...validBody, email: 'person@example.com' }), env(), fetcher);
    const oversized = await handleRequest(submission({ ...validBody, message: 'x'.repeat(501) }), env(), fetcher);

    expect(unknown.status).toBe(400);
    expect(oversized.status).toBe(400);
    expect(fetcher).not.toHaveBeenCalled();
  });

  it.each([
    { ref: undefined }, { ref: 'broken' }, { category: 'constructor' },
    { message: 'Write to name@example.com' }, { message: 'https://example.com' },
    { message: '   ' }, { app: 'other' },
  ])('rejects unscreened messages and invalid packet fields before verification', async (bad) => {
    const fetcher = vi.fn();
    const response = await handleRequest(submission({ ...validBody, ...bad }), env(), fetcher);
    expect(response.status).toBe(400);
    expect(fetcher).not.toHaveBeenCalled();
  });

  it('rejects unsafe control characters', async () => {
    const fetcher = vi.fn();
    const response = await handleRequest(
      submission({ ...validBody, message: 'Useful detail\u0000hidden instruction' }),
      env(),
      fetcher,
    );

    expect(response.status).toBe(400);
    expect(fetcher).not.toHaveBeenCalled();
  });
});
