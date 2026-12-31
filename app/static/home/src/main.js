// The entry. The theme's world first, then the scene: src/theme.js loads the active theme's
// scene module (the page's <html data-scene>, or ?theme=<name> on the standalone demo) and lays
// its config over src/config.js, and only then is src/app.js (the composition root) imported, so
// every module that reads the config at evaluation time, shader constants included, reads the
// themed values. A theme that cannot be loaded leaves the scene's own world (a warning in the
// console, never a broken page). A scene that cannot load is handed to the page's __retry
// (templates/home.html): one fresh load, then the list.
//
// While the list is the page (src/view.js) none of it is fetched: the scene is opened when it is asked for. A page that
// opens on all the themes (#gallery) waits with it too, until they are closed.
/** src/app.js once it runs, else null. */
export let scene = null;
export async function openScene() {
  try {
    const { loadTheme } = await import('./theme.js');
    await loadTheme();
    scene = await import('./app.js');
  } catch (err) {
    if (!window.__retry) throw err;   // the standalone demo: its own error listener
    console.error('the scene did not load', err);
    window.__retry();
  }
}

const looks = document.documentElement.classList;
const themes = document.getElementById('gallery');
if (!looks.contains('two-views') || (looks.contains('gl') && !(themes && !themes.hidden))) await openScene();
