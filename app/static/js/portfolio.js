(() => {
  'use strict';
  let activeDialog = null;
  let trigger = null;
  let previousOverflow = '';
  document.querySelectorAll('[data-project-open]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const dialog = document.getElementById(link.dataset.projectOpen);
      if (!dialog || typeof dialog.showModal !== 'function') return;
      event.preventDefault();
      trigger = link;
      activeDialog = dialog;
      dialog.querySelectorAll('img[data-src]').forEach(img => { img.src = img.dataset.src; img.removeAttribute('data-src'); });
      previousOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      dialog.showModal();
      dialog.scrollTop = 0;
    });
  });
  document.querySelectorAll('.project-dialog').forEach(dialog => {
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const bounds = dialog.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
    });
    dialog.addEventListener('close', () => {
      if (activeDialog !== dialog) return;
      document.body.style.overflow = previousOverflow;
      activeDialog = null;
      if (trigger) trigger.focus({ preventScroll: true });
    });
  });
})();
