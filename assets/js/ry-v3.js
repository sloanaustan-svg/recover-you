/* Recover-You V3 articles. The existing theme handles scrolling to anchors. */
(function () {
  'use strict';
  const article = document.querySelector('article.v3');
  if (!article) return;

  const hero = article.querySelector('#page-hero');
  const bar = document.getElementById('reading-progress');
  const fill = document.getElementById('reading-progress-fill');
  let frame = 0;
  function update() {
    frame = 0;
    if (!bar || !fill) return;
    const start = (hero || article).getBoundingClientRect().bottom;
    const end = article.getBoundingClientRect().bottom;
    const distance = Math.max(1, end - start - window.innerHeight);
    bar.classList.toggle('is-visible', start < 0);
    fill.style.width = Math.min(100, Math.max(0, -100 * start / distance)) + '%';
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  window.addEventListener('load', schedule);
  if (window.ResizeObserver) new ResizeObserver(schedule).observe(article);
  schedule();

  article.addEventListener('click', function (event) {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const target = document.getElementById(link.hash.slice(1));
    if (!target) return;
    if (!target.hasAttribute('tabindex')) target.tabIndex = -1;
    target.focus({ preventScroll: true });
  });

  const panels = article.querySelectorAll('details');
  let refresh = 0;
  panels.forEach(function (panel) {
    panel.addEventListener('toggle', function () {
      if (refresh) return;
      refresh = requestAnimationFrame(function () {
        refresh = 0;
        if (window.ScrollTrigger) window.ScrollTrigger.refresh();
        schedule();
      });
    });
  });
  const printButton = article.querySelector('[data-v3-print]');
  if (printButton) {
    printButton.hidden = false;
    printButton.addEventListener('click', function () { window.print(); });
  }
  let collapsed;
  window.addEventListener('beforeprint', function () {
    if (collapsed) return;
    collapsed = Array.from(panels).filter(function (panel) { return !panel.open; });
    collapsed.forEach(function (panel) { panel.open = true; });
  });
  window.addEventListener('afterprint', function () {
    if (!collapsed) return;
    collapsed.forEach(function (panel) { panel.open = false; });
    collapsed = null;
  });
})();
