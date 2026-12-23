// The entry. The theme's world first, then the scene: src/theme.js loads the active theme's
// scene module (the page's <html data-scene>, or ?theme=<name> on the standalone demo) and lays
// its config over src/config.js, and only then is src/app.js (the composition root) imported, so
// every module that reads the config at evaluation time, shader constants included, reads the
// themed values. A theme that cannot be loaded leaves the scene's own world (a warning in the
// console, never a broken page). A scene that cannot load is handed to the page's __retry
// (templates/home.html): one fresh load, then the list.
import { loadTheme } from './theme.js';

try {
  await loadTheme();
  await import('./app.js');
} catch (err) {
  if (!window.__retry) throw err;   // the standalone demo: its own error listener
  console.error('the scene did not load', err);
  window.__retry();
}
