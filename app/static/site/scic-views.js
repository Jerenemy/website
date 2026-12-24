/* The Street View panoramas on /scic, which ask nothing of Google until one is opened. */
for (const view of document.querySelectorAll('.view[data-view]')) {
  view.addEventListener('toggle', () => {
    if (!view.open || view.querySelector('iframe')) return;
    const frame = document.createElement('iframe');
    frame.src = view.dataset.view;
    frame.title = `${view.querySelector('summary').textContent.trim()}, in Google Street View`;
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    view.querySelector('summary').after(frame);
  });
}
