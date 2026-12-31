// What the blocks are made of, for a theme that comes in several forms (templates/partials/_bending.html, app/design.py
// FORMS): an emblem for each element and, beside them, the forms of the one chosen. The page need not be loaded again:
// the change goes round the loop from the block being looked at (the theme's own `choose`, src/theme.js). On a phone the
// emblems stand behind one button, and take the caption's place while they are up.
import { THEME } from './theme.js';

const KEPT = 60 * 60 * 24 * 30;

/** @param nav #bending, or null  @param at which block is being looked at  @param changed called when there is something new to draw */
export function createBending(nav, { at, calm, changed }) {
  if (!nav || !THEME.choose) return { dispose() {} };
  const root = document.documentElement, button = nav.querySelector('button'), links = [...nav.querySelectorAll('a')], rows = [...nav.querySelectorAll('.bending__forms ul')];
  const elementOf = (form) => rows.find((row) => row.querySelector(`[data-form="${form}"]`))?.dataset.element ?? 'all';
  const isOpen = () => root.classList.contains('is-bending');
  function open(on) { root.classList.toggle('is-bending', on); button.setAttribute('aria-expanded', String(on)); }

  function choose(form) {
    const element = elementOf(form);
    for (const a of links) if (a.dataset.element ? a.dataset.element === element : a.dataset.form === form) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    for (const row of rows) row.classList.toggle('is-on', row.dataset.element === element);
    button.replaceChildren(nav.querySelector(`a[data-element="${element}"] svg`).cloneNode(true));
    root.dataset.bending = form;
    document.cookie = `bending=${form}; path=/; max-age=${form === 'all' ? 0 : KEPT}; samesite=lax`;
    const url = new URL(location.href);
    if (url.searchParams.has('bending')) { url.searchParams.set('bending', form); try { history.replaceState(history.state, '', url); } catch { /* rate-limited: the cookie has it */ } }
    THEME.choose(form, { block: at(), calm: calm() });
    changed();
  }

  const press = (e) => {
    const a = e.target.closest('a');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    choose(a.dataset.form);
  };
  const toggle = () => open(!isOpen());
  const outside = (e) => { if (isOpen() && !nav.contains(e.target)) open(false); };
  function key(e) {
    if (e.key === 'Escape' && isOpen()) { open(false); button.focus(); }
    else {
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key], row = step && nav.contains(e.target) && e.target.closest('ul');
      if (!row) return;
      const all = [...row.querySelectorAll('a')];
      all[(all.indexOf(e.target) + step + all.length) % all.length].focus();
    }
    e.preventDefault(); e.stopPropagation();   // these keys are the scene's otherwise (src/input.js)
  }
  nav.addEventListener('click', press);
  button.addEventListener('click', toggle);
  document.addEventListener('pointerdown', outside, true);
  document.addEventListener('keydown', key, true);
  return { dispose() {
    nav.removeEventListener('click', press);
    button.removeEventListener('click', toggle);
    document.removeEventListener('pointerdown', outside, true);
    document.removeEventListener('keydown', key, true);
    open(false);
  } };
}
