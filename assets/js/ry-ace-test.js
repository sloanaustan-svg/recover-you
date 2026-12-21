/* No form submission, storage, analytics or URL state. */
(function () {
  'use strict';
  const example = document.querySelector('.ace-example');
  const switches = example.querySelector('.ace-switch');
  const stories = example.querySelectorAll('.ace-stories p');
  function showStory(index) {
    Array.from(switches.children).forEach((button, i) => {
      button.setAttribute('aria-pressed', String(i === index));
      stories[i].hidden = i !== index;
    });
    example.dataset.story = index;
  }
  Array.from(switches.children).forEach((button, i) => {
    button.addEventListener('click', () => showStory(i));
  });
  showStory(0);
  switches.hidden = false;

  const panel = document.getElementById('ace-questions');
  const questions = document.getElementById('ry-ace-form');
  const rows = questions.querySelectorAll('fieldset');
  const progress = document.getElementById('ace-progress-text');
  const bar = document.getElementById('ry-ace-bar');
  const button = document.getElementById('ace-count');
  const result = document.getElementById('ry-ace-result');
  const title = document.getElementById('ry-ace-score');
  const context = document.getElementById('ace-context');
  const feedback = document.getElementById('ace-feedback');

  function counts() {
    const yes = questions.querySelectorAll('[value="yes"]:checked').length;
    const no = questions.querySelectorAll('[value="no"]:checked').length;
    const skipped = questions.querySelectorAll('[value="skip"]:checked').length;
    return { yes, answered: yes + no, skipped };
  }

  function update() {
    const { answered, skipped } = counts();
    result.hidden = true;
    title.textContent = context.textContent = feedback.textContent = '';
    progress.textContent = answered + ' answered · ' + skipped + ' skipped · ' +
      (rows.length - answered - skipped) + ' blank';
    bar.style.width = ((answered + skipped) / rows.length * 100) + '%';
    button.disabled = !answered;
    button.textContent = answered === rows.length ? 'Show my count' : 'Review answers so far';
  }

  function clear() {
    questions.querySelectorAll('input').forEach(input => { input.checked = false; });
    update();
  }

  questions.addEventListener('change', update);
  button.addEventListener('click', () => {
    const { yes, answered } = counts();
    if (!answered) return;
    const partial = answered < rows.length;
    title.textContent = partial ? 'Partial reflection · ' + answered + ' of ' + rows.length + ' answered'
      : 'You marked yes for ' + yes + ' of ' + rows.length + ' categories.';
    context.textContent = partial
      ? 'There’s no total. Skipped and blank questions are unknown. You can leave them that way.'
      : yes === 0 ? 'Zero means none of these ten questions fit. It doesn’t mean nothing happened.'
      : 'Each category counted once, however many times it happened. The number can’t measure the impact on you.';
    result.hidden = false;
    result.focus({ preventScroll: true });
    result.scrollIntoView({ block: 'center', behavior: 'instant' });
  });

  document.getElementById('ry-ace-clear').addEventListener('click', () => {
    clear();
    feedback.textContent = 'All answers cleared.';
  });
  panel.querySelectorAll('.ace-close').forEach(close => {
    close.hidden = false;
    close.addEventListener('click', () => {
      clear();
      panel.open = false;
      panel.querySelector('summary').focus();
    });
  });
  panel.addEventListener('toggle', () => { if (!panel.open) clear(); });
  window.addEventListener('pagehide', clear);
  window.addEventListener('pageshow', clear);
  clear();
  questions.querySelector('.ace-controls').hidden = false;
})();
