// The themes, behind one button in the scene's corner. The list of them is the server's
// (templates/partials/_themes.html), and where there is no scene it simply stands at the foot of the page.

/** @param nav #themes, or null  @param button what opens it, or null */
export function createThemeMenu(nav, button) {
  if (!nav || !button) return { dispose() {} };
  const isOpen = () => nav.classList.contains('is-open');
  function set(open) {
    nav.classList.toggle('is-open', open);
    button.setAttribute('aria-expanded', String(open));
  }
  const toggle = () => set(!isOpen());
  const outside = (e) => { if (isOpen() && !nav.contains(e.target)) set(false); };
  const left = (e) => { if (e.relatedTarget && !nav.contains(e.relatedTarget)) set(false); };
  function key(e) {
    if (!isOpen()) return;
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (e.key === 'Escape') { set(false); button.focus(); }
    else if (step && nav.contains(e.target)) {
      const all = [...nav.querySelectorAll('a')], at = all.indexOf(document.activeElement);
      all[at < 0 ? (step > 0 ? 0 : all.length - 1) : (at + step + all.length) % all.length].focus();
    } else return;
    e.preventDefault(); e.stopPropagation();   // these keys are the scene's otherwise (src/input.js)
  }
  button.addEventListener('click', toggle);
  document.addEventListener('pointerdown', outside, true);
  nav.addEventListener('focusout', left);
  document.addEventListener('keydown', key, true);
  return { dispose() {
    button.removeEventListener('click', toggle);
    document.removeEventListener('pointerdown', outside, true);
    nav.removeEventListener('focusout', left);
    document.removeEventListener('keydown', key, true);
    set(false);
  } };
}
