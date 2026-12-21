/* CPTSD Patterns. Examples remain readable in native disclosures without JS.
   Keep searches and selections in this page only. No score or saved history. */
(function () {
  'use strict';
  const root = document.getElementById('ry-patterns');
  if (!root) return;
  const switches = document.querySelector('.cp-switch');
  const versions = Array.from(switches.querySelectorAll('button'));
  function selectVersion(active) {
    versions.forEach(function (button) {
      button.setAttribute('aria-pressed', String(button === active));
      document.getElementById(button.getAttribute('aria-controls')).hidden = button !== active;
    });
  }
  versions.forEach(button => button.addEventListener('click', () => selectVersion(button)));
  selectVersion(versions[0]);
  switches.hidden = false;

  const domains = Array.from(root.querySelectorAll('.ry-domain'));
  const cards = Array.from(root.querySelectorAll('.ry-pattern'));
  const list = document.getElementById('your-list');
  const body = document.getElementById('ry-yourlist-body');
  const feedback = document.getElementById('cp-feedback');
  const bar = document.createElement('div');
  bar.className = 'ry-tools';
  bar.innerHTML =
    '<div class="ry-tools__search"><input type="search" id="ry-pattern-search" autocomplete="off" spellcheck="false" ' +
    'aria-label="Search patterns and examples" placeholder="Search sleep, anger, work…">' +
    '<button type="button" aria-label="Clear search" hidden>×</button></div>' +
    '<div class="cp-results"><span id="ry-pattern-count" role="status"></span>' +
    '<a id="ry-pattern-jump" href="#your-list" hidden>My list ↓</a></div>' +
    '<p>Open a section. Choose <strong>Keep</strong> on a pattern to add it to your list, then tick any examples you want with it. Reloading clears the list.</p>';
  root.prepend(bar);
  const input = bar.querySelector('input');
  const clear = bar.querySelector('button');
  const count = bar.querySelector('#ry-pattern-count');
  const jumps = root.querySelectorAll('a[href="#your-list"]');
  const empty = document.createElement('p');
  empty.id = 'ry-pattern-empty';
  empty.textContent = 'No matches. Try a shorter word, or clear the search and browse. This list was never going to cover everything.';
  root.append(empty);
  const saved = new Map();
  const entries = cards.map(function (card) {
    const title = card.querySelector('h3');
    const examples = Array.from(card.querySelectorAll('li'));
    const label = title.textContent;
    const lines = [title];
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'ry-mark';
    title.after(button);
    const choices = examples.map(function (item) {
      const check = document.createElement('input');
      check.type = 'checkbox';
      check.autocomplete = 'off';
      check.checked = false;
      check.hidden = true;
      const caption = document.createElement('span');
      caption.textContent = item.textContent;
      lines.push(caption);
      const option = document.createElement('label');
      option.append(check, caption);
      item.replaceChildren(option);
      check.addEventListener('change', renderList);
      return { check, text: caption.textContent };
    });
    const entry = { card, label, choices, domain: card.closest('details'),
      fields: lines.map(node => ({ node, text: node.textContent })) };
    function keep(on) {
      if (on) saved.set(card, entry);
      else saved.delete(card);
      button.textContent = on ? '✓ Kept' : '+ Keep';
      button.setAttribute('aria-label', (on ? 'Kept' : 'Keep') + ' — ' + label);
      button.setAttribute('aria-pressed', String(on));
      card.classList.toggle('is-marked', on);
      choices.forEach(function ({ check }) {
        check.hidden = !on;
        if (!on) check.checked = false;
      });
    }
    entry.keep = keep;
    keep(false);
    button.addEventListener('click', function () {
      keep(!saved.has(card));
      renderList();
    });
    return entry;
  });

  function updateCount() {
    const total = cards.filter(c => !c.hidden).length;
    count.textContent = (input.value.trim() ? total + ' of ' : '') + cards.length + ' patterns' +
      (saved.size ? ' · ' + saved.size + ' kept' : '');
    jumps.forEach(link => { link.hidden = !saved.size; });
    empty.hidden = total !== 0;
  }

  // Match literal strings only. Change text spans, never the checkbox controls.
  let previousOpen;
  function search() {
    const term = input.value.trim().toLowerCase();
    clear.hidden = !input.value;
    if (term && !previousOpen) previousOpen = domains.filter(d => d.open);
    entries.forEach(function ({ card, fields }) {
      let hit = !term;
      fields.forEach(function ({ node, text }) {
        const lower = text.toLowerCase();
        let pos = 0;
        let index = term ? lower.indexOf(term) : -1;
        node.textContent = '';
        while (index >= 0) {
          hit = true;
          const mark = document.createElement('mark');
          mark.textContent = text.slice(index, index + term.length);
          node.append(text.slice(pos, index), mark);
          pos = index + term.length;
          index = lower.indexOf(term, pos);
        }
        node.append(text.slice(pos));
      });
      card.hidden = !hit;
    });
    domains.forEach(function (domain) {
      const hits = domain.querySelectorAll('.ry-pattern:not([hidden])').length;
      domain.hidden = hits === 0;
      if (term) domain.open = hits > 0;
      else if (previousOpen) domain.open = previousOpen.includes(domain);
      domain.querySelector('.ry-domain__meta').textContent = hits + (hits === 1 ? ' pattern' : ' patterns');
    });
    if (!term) previousOpen = null;
    updateCount();
  }
  input.addEventListener('input', search);
  clear.addEventListener('click', function () { input.value = ''; search(); input.focus(); });
  input.value = '';
  updateCount();

  function add(parent, tag, text) {
    const element = document.createElement(tag);
    element.textContent = text;
    parent.append(element);
    return element;
  }
  function renderList() {
    body.replaceChildren();
    feedback.textContent = '';
    list.hidden = !saved.size;
    domains.forEach(function (domain) {
      const group = Array.from(saved.values()).filter(entry => entry.domain === domain);
      if (!group.length) return;
      add(body, 'h3', domain.querySelector('.ry-domain__title').textContent);
      group.forEach(function ({ label, choices }) {
        const block = add(body, 'div', '');
        add(block, 'strong', label);
        choices.filter(c => c.check.checked).forEach(c => add(block, 'p', c.text));
      });
    });
    updateCount();
  }

  document.getElementById('ry-yourlist-copy').addEventListener('click', async function () {
    const text = 'Patterns I recognize\n\n' + body.innerText + '\n\nFor discussion only · recover-you.ca/cptsd-behaviours';
    try {
      await navigator.clipboard.writeText(text);
      feedback.textContent = 'List copied.';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(body);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      let copied = false;
      try { copied = document.execCommand('copy'); } catch { /* Leave the list selected. */ }
      feedback.textContent = copied ? 'List copied.' : 'Your list is selected. Use your device’s Copy command.';
    }
  });
  document.getElementById('ry-yourlist-print').addEventListener('click', function () {
    document.body.classList.add('cp-list-print');
    window.print();
  });
  window.addEventListener('afterprint', () => document.body.classList.remove('cp-list-print'));
  document.getElementById('ry-yourlist-clear').addEventListener('click', function () {
    saved.forEach(entry => entry.keep(false));
    renderList();
    input.focus();
    input.scrollIntoView({block: 'center'});
  });

  // Support links shared before the seven sections became disclosures.
  function openBookmark() {
    const target = document.getElementById(location.hash.slice(1));
    const panel = target && target.closest('.cp details');
    if (!panel) return;
    if (panel.hidden) { input.value = ''; search(); }
    panel.open = true;
    requestAnimationFrame(() => panel.scrollIntoView({block: 'start'}));
  }
  window.addEventListener('load', openBookmark);
  window.addEventListener('hashchange', openBookmark);
})();
