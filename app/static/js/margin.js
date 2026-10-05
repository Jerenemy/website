/* Shared interaction layer. The page stays readable when animation is disabled. */
(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const smallScreen = matchMedia('(max-width: 760px)');

  const syncDialogLock = () => document.documentElement.classList.toggle('has-dialog', Boolean(document.querySelector('dialog[open]')));
  const closeDialog = dialog => {
    dialog.close();
    syncDialogLock();
  };
  document.querySelectorAll('[data-dialog]').forEach(button => {
    const dialog = document.getElementById(button.dataset.dialog);
    if (!dialog) return;
    button.addEventListener('click', () => { dialog.showModal(); syncDialogLock(); });
  });
  document.querySelectorAll('dialog').forEach(dialog => {
    dialog.querySelectorAll('[data-close-dialog]').forEach(button => button.addEventListener('click', () => closeDialog(dialog)));
    // Native close events may be deferred; release our scroll lock synchronously.
    dialog.addEventListener('cancel', event => { event.preventDefault(); closeDialog(dialog); });
    dialog.addEventListener('close', syncDialogLock);
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const bounds = dialog.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) closeDialog(dialog);
    });
    dialog.querySelectorAll('a[href]').forEach(link => link.addEventListener('click', () => closeDialog(dialog)));
  });

  document.querySelectorAll('[data-contact-form]').forEach(form => {
    const status = form.querySelector('[data-contact-status]') || form.querySelector('[role="status"]');
    const submit = form.querySelector('[type="submit"]');
    if (!status || !submit) return;
    let pending = false;
    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (pending || !form.reportValidity()) return;
      pending = true; submit.disabled = true; form.setAttribute('aria-busy', 'true');
      status.dataset.state = 'pending'; status.textContent = 'Sending your message…';
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 20000);
      const values = Object.fromEntries(new FormData(form).entries());
      const message = values.organization ? `Organization: ${values.organization}\n\n${values.message}` : values.message;
      try {
        const response = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, signal: controller.signal, body: JSON.stringify({ name: values.name, email: values.email, message }) });
        if (!response.ok) throw new Error('request-failed');
        status.dataset.state = 'success'; status.textContent = 'Message sent. Thank you.'; form.reset();
      } catch (error) {
        status.dataset.state = 'error';
        status.textContent = error.name === 'AbortError' ? 'The connection took too long. Your message is still here; please try again.' : 'Your message could not be sent. Your text is still here; please try again.';
      } finally {
        clearTimeout(timeout); pending = false; submit.disabled = false; form.removeAttribute('aria-busy');
      }
    });
  });

  const home = document.querySelector('[data-margin-home]');
  if (!home) return;
  const dataNode = document.getElementById('home-work-data');
  if (!dataNode) return;
  let items;
  try { items = JSON.parse(dataNode.textContent); } catch { return; }
  const projects = new Map(items.map((item, index) => [item.id, { ...item, number: index + 1 }]));
  const canvas = document.getElementById('home-canvas');
  const panel = document.getElementById('home-project');
  const buttons = [...home.querySelectorAll('[data-work]')];
  const art = [...home.querySelectorAll('[data-work-art]')];
  const announcement = document.getElementById('home-announcement');
  if (!canvas || !panel) return;
  let current = null, lastButton = null, previewTimer = 0, focusTimer = 0;

  function alignSlit(button) {
    if (smallScreen.matches) return;
    const row = button.getBoundingClientRect(), bounds = canvas.getBoundingClientRect();
    canvas.style.setProperty('--slice-y', `${Math.max(25, Math.min(bounds.height - 25, row.top + row.height / 2 - bounds.top))}px`);
  }
  function setContent(identifier) {
    const item = projects.get(identifier);
    if (!item) return;
    document.getElementById('home-project-category').textContent = `${String(item.number).padStart(2, '0')} / ${item.category}`;
    document.getElementById('home-project-title').textContent = item.title;
    document.getElementById('home-project-description').textContent = item.description;
    document.getElementById('home-project-link').href = item.href;
    art.forEach(figure => { figure.hidden = figure.dataset.workArt !== identifier; });
  }
  function preview(button) {
    clearTimeout(previewTimer);
    if (current || smallScreen.matches) return;
    alignSlit(button); setContent(button.dataset.work); canvas.classList.add('is-preview');
  }
  function endPreview() {
    previewTimer = setTimeout(() => { if (!current) canvas.classList.remove('is-preview'); }, 100);
  }
  function close(restoreFocus = true) {
    clearTimeout(focusTimer);
    if (!current) return;
    current = null; canvas.classList.remove('is-open', 'is-preview');
    panel.inert = true; panel.setAttribute('aria-hidden', 'true');
    buttons.forEach(button => button.setAttribute('aria-expanded', 'false'));
    announcement.textContent = 'Project preview closed.';
    if (restoreFocus && lastButton) lastButton.focus({ preventScroll: true });
  }
  function open(button) {
    if (current === button.dataset.work) { close(); return; }
    clearTimeout(previewTimer); clearTimeout(focusTimer);
    current = button.dataset.work; lastButton = button;
    alignSlit(button); setContent(current); canvas.classList.remove('is-preview'); canvas.classList.add('is-open');
    panel.inert = false; panel.setAttribute('aria-hidden', 'false');
    buttons.forEach(item => item.setAttribute('aria-expanded', String(item === button)));
    announcement.textContent = `${projects.get(current).title} preview opened.`;
    const opened = current;
    focusTimer = setTimeout(() => {
      if (current !== opened) return;
      document.getElementById('home-project-title').focus({ preventScroll: true });
      if (smallScreen.matches) panel.scrollIntoView({ block: 'nearest', behavior: reduced.matches ? 'auto' : 'smooth' });
    }, reduced.matches ? 0 : 650);
  }
  buttons.forEach((button, index) => {
    button.addEventListener('pointerenter', () => preview(button));
    button.addEventListener('pointerleave', endPreview);
    button.addEventListener('focus', () => preview(button));
    button.addEventListener('blur', endPreview);
    button.addEventListener('click', () => open(button));
    button.addEventListener('keydown', event => {
      if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1 : (index + (event.key === 'ArrowDown' ? 1 : -1) + buttons.length) % buttons.length;
      buttons[next].focus();
    });
  });
  home.querySelector('[data-close-work]').addEventListener('click', () => close());
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && current && !document.querySelector('dialog[open]')) close(); });
  window.addEventListener('resize', () => { const button = current ? buttons.find(item => item.dataset.work === current) : null; if (button) alignSlit(button); });
})();
