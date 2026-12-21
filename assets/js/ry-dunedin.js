// Enhance the written visit summaries. Without JavaScript all ages remain readable.
(function () {
  'use strict';
  const explorer = document.querySelector('.dn-explorer');
  if (!explorer) return;
  const choices = explorer.querySelector('fieldset');
  const chart = explorer.querySelector('.dn-chart');
  const visits = Array.from(explorer.querySelectorAll('[data-age]'));

  function show(visit) {
    visits.forEach(item => item.classList.toggle('dn-current', item === visit));
    const count = Number(visit.querySelector('.dn-count strong').textContent.replace(/,/g, ''));
    // 61 columns by 17 rows = 1,037 dots. Fill complete rows, then the remainder.
    const y = Math.floor(count / 61) * 10;
    const x = (count % 61) * 10;
    chart.querySelector('path').setAttribute('d', 'M0 0H610V' + y + 'H' + x + 'v10H0Z');
  }

  visits.forEach((visit, i) => {
    const label = document.createElement('label');
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = 'dn-age';
    input.value = visit.dataset.age;
    input.setAttribute('aria-label', 'Age ' + input.value);
    input.checked = i === 0;
    input.addEventListener('change', () => show(visit));
    label.append(input, input.value);
    choices.querySelector('div').append(label);
  });
  show(visits[0]);
  explorer.classList.add('dn-ready');
  chart.hidden = choices.hidden = false;
})();
