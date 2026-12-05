(() => {
  'use strict';

  const filters = document.querySelector('.prep-filters');
  const search = document.querySelector('#prep-search');
  const topic = document.querySelector('#prep-topic-filter');
  const level = document.querySelector('#prep-level-filter');
  const kind = document.querySelector('#prep-kind-filter');
  const results = document.querySelector('#prep-results');
  const sections = [...document.querySelectorAll('.prep-topic')].map(section => ({
    element: section,
    topic: section.dataset.prepTopic,
    bands: [...section.querySelectorAll('.prep-band')].map(band => ({
      element: band,
      questions: [...band.querySelectorAll('.prep-question')].map(question => ({
        element: question,
        level: question.dataset.prepLevel,
        kind: question.dataset.prepKind,
        text: (question.querySelector('.prep-question-title').textContent + ' ' +
          question.querySelector('.prep-answer').textContent).toLowerCase()
      }))
    }))
  }));
  const total = sections.reduce((count, section) => count +
    section.bands.reduce((subtotal, band) => subtotal + band.questions.length, 0), 0);

  function applyFilters() {
    const keywords = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    let shown = 0;
    for (const section of sections) {
      const sameTopic = !topic.value || section.topic === topic.value;
      for (const band of section.bands) {
        let visible = false;
        for (const question of band.questions) {
          const match = sameTopic && (!level.value || question.level === level.value) &&
            (!kind.value || question.kind === kind.value) &&
            keywords.every(word => question.text.includes(word));
          question.element.hidden = !match;
          if (match) {
            visible = true;
            shown++;
          }
        }
        band.element.hidden = !visible;
      }
      section.element.hidden = section.bands.every(band => band.element.hidden);
    }
    results.textContent = shown ? `${shown} of ${total} questions and exercises` : 'No results match. Try a different search or clear the filters.';
  }

  function clearFilters() {
    search.value = '';
    topic.value = '';
    level.value = '';
    kind.value = '';
    applyFilters();
  }

  function revealLinkedQuestion() {
    if (document.getElementById('prep-library')?.hidden) return;
    const target = document.getElementById(location.hash.slice(1));
    if (!target || !target.matches('.prep-question, .prep-topic')) return;
    if (target.hidden || target.closest('[hidden]')) clearFilters();
    if (target.matches('.prep-question')) target.open = true;
    target.scrollIntoView({block: 'start', behavior: 'instant'});
  }

  search.addEventListener('input', applyFilters);
  topic.addEventListener('change', applyFilters);
  level.addEventListener('change', applyFilters);
  kind.addEventListener('change', applyFilters);
  document.querySelector('#prep-reset').addEventListener('click', () => {
    clearFilters();
    search.focus();
  });
  document.querySelectorAll('[data-prep-jump]').forEach(link => link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    clearFilters();
  }));
  window.addEventListener('hashchange', revealLinkedQuestion);
  filters.hidden = false;
  results.hidden = false;
  applyFilters();
  if (location.hash) requestAnimationFrame(revealLinkedQuestion);
})();
