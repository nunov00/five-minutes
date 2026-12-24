import { screenExample } from './feedback-screen';

interface TurnstileApi {
  render(container: HTMLElement, options: {
    sitekey: string;
    action: string;
    callback(token: string): void;
    'error-callback'(): void;
    'expired-callback'(): void;
  }): string | number;
  reset(widgetId: string | number): void;
}

declare global {
  interface Window { turnstile?: TurnstileApi }
}

const form = document.querySelector<HTMLFormElement>('[data-feedback-form]');
const widget = document.querySelector<HTMLElement>('[data-turnstile-widget]');
const submit = document.querySelector<HTMLButtonElement>('[data-feedback-submit]');
const statusElement = document.querySelector<HTMLElement>('[data-feedback-status]');

let verificationIssue = '';
let notice = 'Verification complete.';
let noticeKind: 'quiet' | 'error' | 'success' = 'quiet';

function renderStatus() {
  if (!statusElement) return;
  statusElement.textContent = verificationIssue || notice;
  statusElement.dataset.kind = verificationIssue ? 'error' : noticeKind;
}

function setStatus(message: string, kind: typeof noticeKind = 'quiet') {
  notice = message;
  noticeKind = kind;
  renderStatus();
}

function loadTurnstile(): Promise<TurnstileApi> {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async = true;
    script.defer = true;
    script.addEventListener('load', () => window.turnstile ? resolve(window.turnstile) : reject(new Error('Turnstile unavailable')));
    script.addEventListener('error', () => reject(new Error('Turnstile unavailable')));
    document.head.append(script);
  });
}

async function initialise() {
  const edit = document.querySelector<HTMLElement>('[data-feedback-edit]');
  const preview = document.querySelector<HTMLElement>('[data-feedback-preview]');
  const next = document.querySelector<HTMLButtonElement>('[data-feedback-next]');
  const back = document.querySelector<HTMLButtonElement>('[data-feedback-back]');
  const heading = document.querySelector<HTMLElement>('[data-feedback-heading]');
  const clean = document.querySelector<HTMLElement>('[data-feedback-text]');
  const category = document.querySelector<HTMLSelectElement>('#feedback-category');
  const message = document.querySelector<HTMLTextAreaElement>('#feedback-message');
  if (!form || !widget || !submit || !edit || !preview || !next || !back ||
      !heading || !clean || !category || !message) return;
  try {
    const response = await fetch('/api/feedback/config', { headers: { Accept: 'application/json' }, cache: 'no-store' });
    const config = await response.json().catch(() => null) as null | { siteKey?: unknown };
    if (!response.ok || typeof config?.siteKey !== 'string' || !config.siteKey) throw new Error('Feedback unavailable');
    const turnstile = await loadTurnstile();
    let verificationToken = '';
    let sending = false;
    let needsReload = false;
    let draft: { category: string; message: string } | undefined;
    let lastAttempt: { category: string; message: string; ref: string } | undefined;
    const updateButtons = () => {
      next.disabled = needsReload || sending || !verificationToken;
      submit.disabled = next.disabled || preview.hidden;
      back.disabled = sending;
    };
    const showEditor = () => {
      preview.hidden = submit.hidden = true;
      edit.hidden = next.hidden = false;
      clean.textContent = '';
      updateButtons();
    };
    next.addEventListener('click', () => {
      if (!form.reportValidity() || sending) return;
      const screened = screenExample(message.value);
      if (!screened || screened.length > 500 || screenExample(screened) !== screened) {
        setStatus('Please revise your message to fit 500 characters and leave out personal details.', 'error');
        return;
      }
      if (!crypto.randomUUID) {
        setStatus('Feedback requires a secure connection.', 'error');
        return;
      }
      draft = { category: category.value, message: screened };
      edit.hidden = next.hidden = true;
      preview.hidden = submit.hidden = false;
      heading.textContent = category.selectedOptions[0].textContent + ' · Preview';
      clean.textContent = screened;
      setStatus(screened === message.value.trim() ? 'Ready to send.' : 'Some details were removed.');
      updateButtons();
      heading.focus();
    });
    back.addEventListener('click', () => {
      showEditor();
      if (!needsReload) setStatus('');
      message.focus();
    });
    const setVerification = (token: string, issue = '') => {
      verificationToken = token;
      verificationIssue = issue;
      updateButtons();
      renderStatus();
    };
    const widgetId = turnstile.render(widget, {
      sitekey: config.siteKey,
      action: 'feedback',
      callback(token) { setVerification(token); },
      'error-callback'() { setVerification('', 'Verification could not be completed. Please try again.'); },
      'expired-callback'() { setVerification('', 'Verification expired. Please verify again.'); },
    });

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (needsReload || sending || preview.hidden || !draft || !verificationToken) return;
      if (!navigator.onLine) {
        setStatus('You’re offline. Reconnect and try again. Nothing is queued.', 'error');
        return;
      }
      // Previewing a different message must not replace the retry reference.
      if (lastAttempt?.category !== draft.category || lastAttempt.message !== draft.message) {
        lastAttempt = { ...draft, ref: crypto.randomUUID() };
      }
      sending = true;
      updateButtons();
      setStatus('Sending…');
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 12000);
      try {
        const result = await fetch('/api/feedback', {
          method: 'POST', credentials: 'omit', redirect: 'error', cache: 'no-store',
          referrerPolicy: 'strict-origin', signal: controller.signal,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...lastAttempt,
            website: new FormData(form).get('website'),
            turnstileToken: verificationToken,
          }),
        });
        const body = await result.json().catch(() => null) as null | { ok?: unknown; error?: unknown };
        if (result.status === 202) {
          needsReload = true;
          setStatus('Your message was not saved. Copy it, reload this page and fill in the form without autofill.', 'error');
          return;
        }
        if (result.status !== 201 || body?.ok !== true) {
          setStatus(typeof body?.error === 'string' ? body.error : 'Delivery unconfirmed. Please retry here.', 'error');
          return;
        }
        draft = lastAttempt = undefined;
        form.reset();
        showEditor();
        setStatus('Thank you. Your feedback was sent privately.', 'success');
      } catch {
        setStatus('Delivery unconfirmed. Retry here to avoid sending a duplicate.', 'error');
      } finally {
        clearTimeout(timer);
        sending = false;
        verificationToken = '';
        updateButtons();
        turnstile.reset(widgetId);
      }
    });
  } catch {
    setStatus('Feedback is temporarily unavailable. Please try again later.', 'error');
  }
}

void initialise();
