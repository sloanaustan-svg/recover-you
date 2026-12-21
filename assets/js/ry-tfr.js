// Keep all four examples readable when scripting is off and in print.
(function () {
  'use strict';
  const demo = document.querySelector('.tf-demo');
  if (!demo) return;
  const strip = demo.querySelector('.tf-tabs');
  const panels = Array.from(demo.querySelectorAll('.tf-panel'));
  strip.setAttribute('role', 'tablist');
  strip.setAttribute('aria-label', 'Possible reactions to the text');

  function choose(index) {
    tabs.forEach((button, i) => {
      button.tabIndex = index === i ? 0 : -1;
      button.setAttribute('aria-selected', String(index === i));
      panels[i].classList.toggle('tf-current', index === i);
    });
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();
  }

  const tabs = panels.map((panel, i) => {
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.id = panel.id + '-tab';
    tab.textContent = panel.querySelector('.v3-kicker').textContent;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', panel.id);
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tab.id);
    panel.tabIndex = 0;
    tab.addEventListener('click', () => choose(i));
    tab.addEventListener('keydown', event => {
      const last = panels.length - 1;
      const targets = {
        ArrowLeft: i === 0 ? last : i - 1,
        ArrowRight: i === last ? 0 : i + 1,
        Home: 0, End: last
      };
      const next = targets[event.key];
      if (typeof next !== 'number') return;
      event.preventDefault();
      choose(next);
      tabs[next].focus();
    });
    strip.append(tab);
    return tab;
  });

  strip.hidden = false;
  demo.querySelector('.tf-instructions').hidden = false;
  demo.classList.add('tf-ready');
  choose(0);
})();
