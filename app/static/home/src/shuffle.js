// The switch for the works changing places on their own (src/trade.js), beside the speaker. On until the visitor
// turns it off, and kept for their next visit; turned on again, it shows what it does at once. Blocks can be thrown
// either way. With reduced motion nothing changes places, so the switch is not there (styles.css).
const KEY = 'tribar:shuffle';

/** @param button the toggle (aria-pressed), or null: they then change places
 *  @param turned called with whether it is on: once to begin with, then `(on, true)` for each press */
export function createShuffle(button, turned) {
  let on = true;
  try { on = !button || localStorage.getItem(KEY) !== 'off'; } catch { /* storage may be off */ }
  const show = () => button?.setAttribute('aria-pressed', String(on));
  function press() {
    on = !on; show();
    try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* it lasts for this page */ }
    turned(on, true);
  }
  button?.addEventListener('click', press);
  show(); turned(on, false);
  return { dispose() { button?.removeEventListener('click', press); } };
}
