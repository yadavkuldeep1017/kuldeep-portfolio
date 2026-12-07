(() => {
  'use strict';

  const form = document.querySelector('.dsa-filter');
  const query = document.getElementById('dsa-query');
  const level = document.getElementById('dsa-level');
  const count = document.getElementById('dsa-results');
  const itemName = document.body.dataset.page === 'dsa-solutions' ? 'problems' : 'lessons';
  const stages = [...document.querySelectorAll('.dsa-stage')].map(stage => ({
    node: stage,
    items: [...stage.querySelectorAll('.dsa-lesson')].map(lesson => ({
      node: lesson,
      text: (lesson.matches('.dsa-problem') ? lesson.querySelector('summary').textContent : lesson.textContent).toLowerCase()
    }))
  }));
  const total = stages.reduce((sum, stage) => sum + stage.items.length, 0);

  function filter() {
    const words = query.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    let found = 0;
    for (const stage of stages) {
      let visible = false;
      for (const {node, text} of stage.items) {
        const match = (!level.value || node.dataset.dsaLevel === level.value) &&
          words.every(word => text.includes(word));
        node.hidden = !match;
        if (match) {
          visible = true;
          found++;
        }
      }
      stage.node.hidden = !visible;
    }
    count.textContent = found ? `${found} of ${total} ${itemName}` : `No ${itemName} match. Try a different search or clear the filters.`;
  }

  function reset() {
    query.value = '';
    level.value = '';
    filter();
  }

  function showTarget() {
    const target = document.getElementById(location.hash.slice(1));
    if (!target?.matches('.dsa-lesson, .dsa-stage')) return;
    if (target.closest('[hidden]')) reset();
    if (target.matches('.dsa-lesson')) target.open = true;
    target.scrollIntoView({block: 'start', behavior: 'instant'});
  }

  function bindTrace(figure) {
    const controls = figure.querySelector('.dsa-trace-controls');
    const previous = controls.querySelector('[data-dsa-prev]');
    const next = controls.querySelector('[data-dsa-next]');
    const position = controls.querySelector('[data-dsa-position]');
    const steps = [...figure.querySelectorAll('[data-dsa-step]')];
    let index = 0;

    function update(focusFallback) {
      const transferFocus = document.activeElement === focusFallback;
      for (const [i, step] of steps.entries()) {
        if (i === index) step.setAttribute('aria-current', 'step');
        else step.removeAttribute('aria-current');
      }
      const label = steps[index].querySelector('strong').textContent;
      position.textContent = `Step ${index + 1} of ${steps.length} · ${label}`;
      previous.disabled = index === 0;
      next.disabled = index === steps.length - 1;
      if (transferFocus && focusFallback.disabled) {
        (focusFallback === next ? previous : next).focus();
      }
    }

    previous.addEventListener('click', () => {
      index--;
      update(previous);
    });
    next.addEventListener('click', () => {
      index++;
      update(next);
    });
    controls.hidden = false;
    update();
  }

  query.addEventListener('input', filter);
  level.addEventListener('change', filter);
  document.getElementById('dsa-clear').addEventListener('click', () => {
    reset();
    query.focus();
  });
  document.querySelectorAll('.dsa-visual').forEach(bindTrace);
  if (navigator.clipboard?.writeText) {
    document.querySelectorAll('[data-dsa-copy]').forEach(button => {
      const approach = button.closest('.dsa-approach');
      const code = approach.querySelector('pre code');
      const status = approach.querySelector('.dsa-copy-status');
      button.hidden = false;
      button.addEventListener('click', async () => {
        status.textContent = '';
        try {
          await navigator.clipboard.writeText(code.textContent);
          status.textContent = 'Copied.';
        } catch {
          status.textContent = 'Select and copy the code below.';
        }
      });
    });
  }
  document.querySelectorAll('.learning-intro a[href^="#"], .learning-content a[href^="#"]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      if (link.hash === location.hash) requestAnimationFrame(showTarget);
    });
  });
  window.addEventListener('hashchange', showTarget);
  form.hidden = false;
  count.hidden = false;
  filter();
  if (location.hash) requestAnimationFrame(showTarget);
})();
