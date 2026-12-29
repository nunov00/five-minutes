// One public lesson per page. Keep state and selectors inside its optional activity.
export function controls(root) {
  const $ = (s) => root.querySelector(s);
  const all = (s) => [...root.querySelectorAll(s)];
  const on = (s, f) => $(s).addEventListener('click', f);
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  const moveToTop = () => root.scrollIntoView({ block: 'start', behavior: 'instant' });
  function mode(k, m) {
    const article = $('#' + k);
    article.dataset.panel = m;
    for (const panel of article.querySelectorAll('[data-mode]')) panel.hidden = panel.dataset.mode !== m;
    const panel = article.querySelector('[data-mode="' + m + '"]');
    if (!reduce())
      panel.animate(
        [
          { opacity: 0.05, transform: 'translateY(7px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 280, easing: 'ease-out' },
      );
    if (document.activeElement === document.body || document.activeElement?.closest('[hidden]')) {
      const h = panel.querySelector('h2');
      h.tabIndex = -1;
      h.focus({ preventScroll: true });
    }
  }

  function predict(attribute, respond) {
    for (const button of all('[data-' + attribute + ']')) {
      button.addEventListener('click', () => respond(button.dataset[attribute]));
    }
  }
  return { $, all, on, reduce, clamp, moveToTop, mode, predict };
}
