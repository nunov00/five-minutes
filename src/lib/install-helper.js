// Install Helper · Codex, project lead
// Mount once at startup on a dedicated, initially hidden <button type="button">.
// The host owns the action's position and styling. Call the returned function on unmount.
export function installHelper(button, { share, name = share ? 'app' : document.title || 'this app', offlineVerified = false, nonce } = {}) {
  const events = new AbortController();
  const { signal } = events;
  const modes = ['standalone', 'minimal-ui', 'window-controls-overlay', 'fullscreen']
    .map(mode => matchMedia(`(display-mode: ${mode})`));
  let offer, dialog, lastGuide;
  const data = shareData(share, name);
  const original = [...button.childNodes];
  const label = button.getAttribute('aria-label');
  let installed = false, busy = false, sharing = false;

  function setSharing(value) {
    if (sharing === value) return;
    sharing = value;
    dialog?.close();
    if (sharing) {
      button.textContent = 'Share ' + name;
      if (label !== null) button.setAttribute('aria-label', button.textContent);
    } else {
      button.replaceChildren(...original);
      if (label !== null) button.setAttribute('aria-label', label);
    }
  }

  function sync() {
    const app = installed || navigator.standalone === true || modes.some(mode => mode.matches);
    // A tab temporarily using the Fullscreen API is not an installed app.
    setSharing(!!data && app && !document.fullscreenElement && !document.webkitFullscreenElement);
    button.hidden = app && !sharing;
    if (app) {
      offer = undefined;
      if (!sharing) dialog?.close();
    }
  }

  function complete() {
    if (signal.aborted) return;
    installed = true;
    sync();
  }

  function help() {
    if (sharing || !canOpen()) return;
    // Use device hints only to choose the first guide, never to infer installability.
    const android = /Android/i.test(navigator.userAgent);
    const apple = /iPhone|iPad|iPod/i.test(navigator.userAgent) ||
      (/Macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
    lastGuide ??= android ? 'android' : 'ios';
    openDialog(makeGuide(name, offlineVerified === true, nonce, !android && !apple,
      lastGuide, guide => { lastGuide = guide; }));
  }

  function canOpen() {
    return !signal.aborted && !button.hidden && !document.hidden && !dialog?.open &&
      button.isConnected && button.getClientRects().length > 0;
  }

  function openDialog(current) {
    if (!current) return;
    dialog = current;
    current.addEventListener('close', () => {
      current.remove();
      if (current !== dialog) return;
      dialog = undefined;
      if (canOpen() && document.activeElement === document.body) {
        button.focus({ preventScroll: true });
      }
    }, { once: true });
    // Safari doesn't always focus a tapped button. Give the modal a return target.
    button.focus({ preventScroll: true });
    document.body.append(current);
    current.showModal();
  }

  async function shareLink() {
    try {
      if (typeof navigator.share === 'function' &&
          (!navigator.canShare || navigator.canShare(data))) {
        await navigator.share(data);
        return;
      }
    } catch (error) {
      if (error?.name === 'AbortError') return;
    }
    if (sharing && canOpen()) openDialog(makeCopyDialog(data, nonce));
  }

  async function activate(event) {
    event.preventDefault();
    if (!event.isTrusted || busy || !canOpen()) return;
    const pending = offer;
    offer = undefined; // A deferred prompt is single-use, even after dismissal.
    busy = true;
    try {
      if (sharing) return await shareLink();
      if (pending) {
        const result = await pending.prompt();
        const choice = result?.outcome ? result : await pending.userChoice;
        if (choice?.outcome === 'accepted') complete();
      } else if (typeof navigator.install === 'function' && self === top && isSecureContext) {
        await navigator.install();
        complete();
      } else {
        help();
      }
    } catch (error) {
      // Cancellation returns directly to the host. A failed API gets manual steps.
      if (error?.name !== 'AbortError') help();
    } finally {
      busy = false;
    }
  }

  window.addEventListener('beforeinstallprompt', event => {
    if (typeof event.prompt !== 'function') return;
    event.preventDefault();
    if (!button.hidden && !sharing) offer = event;
  }, { signal });
  window.addEventListener('appinstalled', complete, { signal });
  window.addEventListener('pageshow', sync, { signal });
  document.addEventListener('fullscreenchange', sync, { signal });
  for (const mode of modes) mode.addEventListener('change', sync, { signal });
  button.addEventListener('click', activate, { signal });
  sync();

  return () => {
    events.abort();
    offer = undefined;
    dialog?.close();
    dialog?.remove();
    setSharing(false);
    button.hidden = true;
  };
}

// Never infer a share target from the current page, which may contain private state.
function shareData(share, title) {
  if (typeof share?.url !== 'string') return;
  try {
    const url = new URL(share.url);
    if (url.protocol !== 'https:' || url.username || url.password) return;
    const data = { title, url: url.href };
    if (typeof share.text === 'string' && share.text.trim()) data.text = share.text;
    return data;
  } catch { return; }
}

const guides = {
  ios: [
    ['share', 'Open in Safari', 'Tap the Share icon, or choose Share from the page menu.'],
    ['add', 'Tap Add to Home Screen', 'Scroll down to find it. If it’s missing, check Edit Actions.'],
    ['check', 'Add the app', 'Turn on Open as Web App if shown. Tap Add, then open the new Home Screen icon.']
  ],
  android: [
    ['more', 'Open in Chrome', 'Tap the three dots beside the address bar.'],
    ['add', 'Choose Install', 'Look under Install and create shortcut or Add to Home screen.'],
    ['check', 'Open the app', 'Confirm installation, then tap the new icon on your Home screen or in your app list.']
  ]
};

const paths = {
  share: 'M12 15V2m-4 4 4-4 4 4M7 10H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V11a1 1 0 0 0-1-1h-2',
  more: 'M12 5h.01M12 12h.01M12 19h.01',
  add: 'M6 3h12q3 0 3 3v12q0 3-3 3H6q-3 0-3-3V6q0-3 3-3ZM12 8v8m-4-4h8',
  check: 'M4 13l5 5L20 6',
  close: 'M6 6l12 12M6 18 18 6'
};

function icon(id) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  const path = document.createElementNS(ns, 'path');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('viewBox', '0 0 24 24');
  path.setAttribute('d', paths[id]);
  path.setAttribute('stroke-width', id === 'more' ? '4' : '2');
  svg.append(path);
  return svg;
}

function el(tag, text) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  return node;
}

function makeDialog(title, nonce) {
  const dialog = el('dialog');
  if (!dialog.showModal) return;
  dialog.className = 'ih-guide';
  dialog.lang = 'en';
  dialog.dir = 'ltr';
  dialog.setAttribute('aria-label', title);
  const css = el('style', styles);
  if (nonce) css.nonce = nonce;
  const header = el('div');
  const close = el('button');
  close.type = 'button';
  close.setAttribute('aria-label', 'Close');
  close.append(icon('close'));
  close.onclick = () => dialog.close();
  header.append(el('h2', title), close);
  dialog.append(css, header);
  dialog.addEventListener('click', e => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
  });
  return dialog;
}

function makeCopyDialog({ title, url }, nonce) {
  const dialog = makeDialog('Share ' + title, nonce);
  if (!dialog) {
    window.prompt('Copy this link', url);
    return;
  }
  const field = el('textarea');
  field.rows = 2;
  field.readOnly = true;
  field.setAttribute('aria-label', 'Link to share');
  field.value = url;
  field.onclick = () => field.select();
  const copy = el('button', 'Copy link');
  copy.type = 'button';
  copy.className = 'ih-copy';
  const status = el('p');
  status.setAttribute('role', 'status');
  copy.onclick = async event => {
    if (!event.isTrusted || !dialog.open) return;
    try {
      await navigator.clipboard.writeText(url);
      status.textContent = 'Link copied.';
    } catch {
      if (!dialog.open) return;
      field.focus();
      field.select();
      status.textContent = 'Select the link and choose Copy.';
    }
  };
  dialog.append(field, copy, status);
  return dialog;
}

function makeGuide(name, offline, nonce, desktop, selected, remember) {
  const title = 'Install ' + name;
  const dialog = makeDialog(title, nonce);
  const fallback = 'No install option? Keep using this app in your browser.';
  if (!dialog) {
    const plain = key => guides[key].map(([, heading, body]) => heading + '. ' + body).join('\n');
    window.alert([title, 'iPhone / iPad\n' + plain('ios'), 'Android\n' + plain('android'), fallback].join('\n\n'));
    return;
  }
  const picker = el('div');
  picker.setAttribute('role', 'group');
  picker.setAttribute('aria-label', 'Installation guide');
  const steps = el('ol');
  steps.setAttribute('aria-live', 'polite');
  steps.setAttribute('aria-atomic', 'true');

  function choose(key) {
    remember(key);
    for (const control of picker.children) {
      control.setAttribute('aria-pressed', String(control.value === key));
    }
    steps.replaceChildren(...guides[key].map(([symbol, heading, body]) => {
      const row = el('li');
      const text = el('div');
      text.append(el('strong', heading), el('span', body));
      row.append(icon(symbol), text);
      return row;
    }));
    dialog.scrollTop = 0;
  }
  for (const [key, label] of [['ios', 'iPhone / iPad'], ['android', 'Android']]) {
    const tab = el('button', label);
    tab.type = 'button';
    tab.value = key;
    tab.onclick = () => choose(key);
    picker.append(tab);
  }
  choose(selected);
  if (desktop) dialog.append(el('p', 'To install on a phone, open this page there and follow the steps below.'));
  dialog.append(picker, steps, el('p', fallback));
  if (offline) dialog.append(el('p', 'You can also use this app offline.'));
  return dialog;
}

// Scoped to the transient dialog. Hosts can override the palette on :root or body.
const styles = `
dialog.ih-guide {
  --_accent:var(--ih-accent,#106353); --_paper:var(--ih-paper,#fff);
  --_ink:var(--ih-ink,#152c2a); --_muted:var(--ih-muted,#455a57);
  --_soft:var(--ih-soft,#e9f2ef); --_pad:clamp(16px,5vw,24px);
  position:fixed; inset:0; margin:auto; padding:0 var(--_pad) var(--_pad);
  width:min(27rem,calc(100vw - 24px)); max-width:calc(100vw - 24px);
  max-height:calc(100vh - 24px); max-height:calc(100dvh - 24px);
  border:none; border-radius:24px; box-shadow:0 24px 80px #06152140;
  background:var(--_paper); color:var(--_ink); font:400 1rem/1.45 system-ui,sans-serif;
  text-align:left; overflow:auto; overflow-wrap:anywhere; overscroll-behavior:contain;
}
dialog.ih-guide::backdrop { background:#081421a8 }
dialog.ih-guide, .ih-guide * { box-sizing:border-box }
.ih-guide > div:first-of-type {
  position:sticky; top:0; display:flex; gap:8px; align-items:center;
  justify-content:space-between; background:var(--_paper); padding:14px 0 10px;
}
.ih-guide h2 { min-width:0; display:-webkit-box; -webkit-box-orient:vertical; -webkit-line-clamp:2; overflow:hidden; margin:0; font:700 1.375rem/1.2 system-ui,sans-serif; letter-spacing:-.03em; color:inherit }
.ih-guide button {
  appearance:none; border:0; margin:0; min-height:44px; min-width:44px; display:grid;
  place-items:center; background:none; color:inherit; border-radius:12px; cursor:pointer;
  font:650 .91rem/1.2 system-ui,sans-serif; padding:6px; touch-action:manipulation;
}
.ih-guide button:focus-visible { outline:3px solid var(--_ink); outline-offset:2px }
.ih-guide button:hover { background:var(--_soft) }
.ih-guide [role=group] { display:grid; grid-template-columns:1fr 1fr; gap:5px; background:var(--_soft); padding:4px; border-radius:16px }
.ih-guide button[aria-pressed=true], .ih-guide button.ih-copy { background:var(--_accent); color:var(--ih-on-accent,#fff); box-shadow:0 1px 5px #0001 }
.ih-guide textarea { display:block; width:100%; min-height:44px; padding:10px; font:1rem/1.35 system-ui,sans-serif; resize:none; field-sizing:content; overflow-wrap:anywhere; -webkit-user-select:text; user-select:text; background:var(--_soft); color:var(--_ink); border:1px solid var(--_muted); border-radius:12px }
.ih-guide .ih-copy { width:100%; margin-top:12px }
.ih-guide [role=status] { padding:10px 0 0; text-align:center }
.ih-guide [role=status]:empty { padding:0 }
.ih-guide ol { list-style:none; margin:0; padding:4px 0 }
.ih-guide li { display:flex; gap:14px; align-items:flex-start; margin:0; padding:14px 0 }
.ih-guide li+li, .ih-guide ol+p { border-top:1px solid var(--_soft) }
.ih-guide svg { display:block; width:22px; height:22px; fill:none; stroke:currentColor; stroke-linejoin:round; stroke-linecap:round }
.ih-guide li svg { flex:none; color:var(--_accent); width:42px; height:42px; padding:10px; background:var(--_soft); border-radius:13px }
.ih-guide strong { display:block; margin-bottom:3px; font-size:1rem; line-height:1.28; font-weight:680; color:var(--_ink) }
.ih-guide span, .ih-guide p { display:block; color:var(--_muted); font:400 .914rem/1.42 system-ui,sans-serif }
.ih-guide p { margin:0; padding:0 0 14px }
.ih-guide ol~p { padding:12px 0 0; font-size:.86rem }
@media (max-height:480px) and (min-width:540px) {
  dialog.ih-guide { width:min(49rem,calc(100vw - 24px)); --_pad:16px; border-radius:18px }
  .ih-guide > div:first-of-type { padding:4px 0 }
  .ih-guide ol { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:14px }
  .ih-guide li { display:block; padding:6px 0 }
  .ih-guide li+li { border:none }
  .ih-guide li svg { width:24px; height:24px; padding:2px; margin-bottom:5px; border-radius:5px }
  .ih-guide ol~p { padding-top:6px }
}
@media (max-height:350px) and (min-width:540px) {
  .ih-guide span { font-size:.875rem; line-height:1.32 }
  .ih-guide strong { font-size:.94rem }
  .ih-guide li svg { float:left; margin-right:6px; width:19px; height:19px; padding:1px }
  .ih-guide li span { clear:both }
}
@media (max-width:350px) {
  .ih-guide li { padding:11px 0; gap:10px }
  .ih-guide li svg { width:34px; height:34px; padding:7px; border-radius:10px }
}
@media (forced-colors:active) {
  .ih-guide button[aria-pressed=true] { border:2px solid Highlight }
}
`;
