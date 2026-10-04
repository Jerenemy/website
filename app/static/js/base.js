(() => {
  'use strict';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const header = document.querySelector('.site-header');
  let frame = 0;
  function updateScroll() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (header) {
      header.classList.toggle('is-scrolled', window.scrollY > 10);
      header.style.setProperty('--scroll-progress', max > 0 ? Math.min(1, window.scrollY / max) : 0);
    }
    frame = 0;
  }
  window.addEventListener('scroll', () => { if (!frame) frame = requestAnimationFrame(updateScroll); }, { passive: true });
  window.addEventListener('resize', updateScroll, { passive: true });
  updateScroll();
  if ('IntersectionObserver' in window && !reduced.matches) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.classList.remove('reveal-pending'); observer.unobserve(entry.target); }
      });
    }, { rootMargin: '0px 0px -30px 0px', threshold: .06 });
    document.querySelectorAll('[data-reveal]').forEach(element => {
      if (element.getBoundingClientRect().top > window.innerHeight) element.classList.add('reveal-pending');
      observer.observe(element);
    });
    reduced.addEventListener('change', event => {
      if (event.matches) { document.querySelectorAll('.reveal-pending').forEach(el => el.classList.remove('reveal-pending')); observer.disconnect(); }
    });
  }
  const links = [...document.querySelectorAll('.nav [data-section]')];
  const sections = links.map(link => document.getElementById(link.dataset.section)).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        const link = links.find(item => item.dataset.section === entry.target.id);
        if (link) { if (entry.isIntersecting) { links.forEach(item => item.removeAttribute('aria-current')); link.setAttribute('aria-current', 'location'); } else if (link.getAttribute('aria-current') === 'location') link.removeAttribute('aria-current'); }
      });
    }, { rootMargin: '-15% 0px -65% 0px', threshold: 0 });
    sections.forEach(section => observer.observe(section));
  }
  const main = document.querySelector('main');
  if (main && !main.id) main.id = 'main-content';
})();
