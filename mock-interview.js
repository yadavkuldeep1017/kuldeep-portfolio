(() => {
  'use strict';

  const entry = document.querySelector('.prep-mock-entry');
  const openButton = document.getElementById('mock-open');
  const library = document.getElementById('prep-library');
  const mock = document.getElementById('mock-interview');
  const setup = document.getElementById('mock-setup');
  const topic = document.getElementById('mock-topic');
  const level = document.getElementById('mock-level');
  const error = document.getElementById('mock-setup-error');
  const progress = document.getElementById('mock-progress');
  const position = document.getElementById('mock-position');
  const prompt = document.getElementById('mock-prompt');
  const task = document.getElementById('mock-task');
  const answer = document.getElementById('mock-answer');
  const previous = mock.querySelector('[data-mock-action="previous"]');
  const next = mock.querySelector('[data-mock-action="next"]');
  const finishEarly = mock.querySelector('[data-mock-action="finish"]');
  const review = document.getElementById('mock-review');
  const screens = [...mock.querySelectorAll('[data-mock-screen]')];
  let session = null;

  function showScreen(name) {
    for (const screen of screens) {
      screen.hidden = screen.dataset.mockScreen !== name;
    }
    mock.querySelector('[data-mock-screen="' + name + '"] h2').focus();
  }

  function showSetup() {
    session = null;
    review.replaceChildren();
    error.hidden = true;
    library.hidden = true;
    entry.hidden = true;
    mock.hidden = false;
    showScreen('setup');
  }

  function showLibrary() {
    session = null;
    review.replaceChildren();
    mock.hidden = true;
    library.hidden = false;
    entry.hidden = false;
    openButton.focus();
  }

  function shuffle(items) {
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }
    return items;
  }

  function start(event) {
    event.preventDefault();
    const matching = [...library.querySelectorAll('.prep-question')].filter(question =>
      question.closest('.prep-topic').dataset.prepTopic === topic.value &&
      question.dataset.prepLevel === level.value
    );
    if (!matching.length) {
      error.textContent = 'No questions match that selection. Try another difficulty or topic.';
      error.hidden = false;
      return;
    }
    error.hidden = true;
    session = {
      questions: shuffle(matching).slice(0, 5),
      responses: new Map(),
      index: 0,
      label: topic.selectedOptions[0].textContent + ' · ' + level.selectedOptions[0].textContent
    };
    showQuestion();
  }

  function title(question) {
    return question.querySelector('.prep-question-title').textContent;
  }

  function showQuestion() {
    const {questions, responses, index, label} = session;
    const question = questions[index];
    const last = index === questions.length - 1;
    position.textContent = `Question ${index + 1} of ${questions.length} · ${label}`;
    progress.max = questions.length;
    progress.value = index + 1;
    prompt.textContent = title(question);
    task.replaceChildren();
    const exercise = question.querySelector('.prep-exercise-prompt');
    if (exercise) task.append(exercise.cloneNode(true));
    answer.value = responses.get(question.id) || '';
    previous.disabled = index === 0;
    next.textContent = last ? 'Finish and review' : 'Next question';
    finishEarly.hidden = last;
    showScreen('question');
  }

  function saveAnswer() {
    const question = session.questions[session.index];
    session.responses.set(question.id, answer.value);
  }

  function advance() {
    if (session.index === session.questions.length - 1) {
      finish();
      return;
    }
    saveAnswer();
    session.index++;
    showQuestion();
  }

  function goBack() {
    if (session.index === 0) return;
    saveAnswer();
    session.index--;
    showQuestion();
  }

  function reviewQuestion(question, index) {
    const item = document.createElement('details');
    item.className = 'mock-review-item prep-question';
    if (index === 0) item.open = true;

    const header = document.createElement('summary');
    const text = document.createElement('span');
    text.className = 'prep-question-title';
    text.textContent = `${index + 1}. ${title(question)}`;
    const written = session.responses.get(question.id);
    const status = document.createElement('span');
    status.className = 'prep-level';
    status.textContent = written?.trim() ? 'Answered' : 'Unanswered';
    header.append(text, status);

    const body = document.createElement('div');
    body.className = 'mock-review-body';
    const ownAnswer = document.createElement('div');
    ownAnswer.className = 'mock-response';
    const responseHeading = document.createElement('h3');
    responseHeading.textContent = 'Your answer';
    const response = document.createElement('p');
    response.textContent = written?.trim() ? written : 'No answer recorded.';
    ownAnswer.append(responseHeading, response);

    const suggested = question.querySelector('.prep-answer').cloneNode(true);
    suggested.querySelector('.prep-question-footer a[href^="#"]')?.remove();
    const codingSolution = suggested.querySelector('.prep-solution');
    if (codingSolution) codingSolution.open = true;
    const suggestionHeading = document.createElement('h3');
    suggestionHeading.textContent = 'Suggested answer';
    suggested.prepend(suggestionHeading);
    body.append(ownAnswer, suggested);
    item.append(header, body);
    return item;
  }

  function finish() {
    saveAnswer();
    const {questions, responses, label} = session;
    const answered = questions.filter(question => responses.get(question.id)?.trim()).length;
    document.getElementById('mock-summary').textContent =
      `${label} · ${answered} of ${questions.length} answered`;
    review.replaceChildren(...questions.map(reviewQuestion));
    answer.value = '';
    showScreen('review');
  }

  openButton.addEventListener('click', showSetup);
  setup.addEventListener('submit', start);
  previous.addEventListener('click', goBack);
  next.addEventListener('click', advance);
  finishEarly.addEventListener('click', finish);
  mock.querySelector('[data-mock-action="setup"]').addEventListener('click', showSetup);
  mock.querySelectorAll('[data-mock-action="library"]').forEach(button => {
    button.addEventListener('click', showLibrary);
  });
  entry.hidden = false;
})();
