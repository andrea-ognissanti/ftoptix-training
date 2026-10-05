/**
 * Quiz Engine — FT Optix Training Quiz App
 * Supports: single-choice, multi-choice, true/false
 * With leaderboard score submission
 */
(function () {
  'use strict';

  // --- State ---
  let questions = [];
  let currentIndex = 0;
  let answers = []; // user answers per question
  let playerName = '';
  let dayNumber = 0;
  let submissionId = 0;

  // --- DOM refs ---
  const namePrompt = document.getElementById('namePrompt');
  const playerNameInput = document.getElementById('playerNameInput');
  const btnStartQuiz = document.getElementById('btnStartQuiz');
  const progressWrapper = document.getElementById('progressWrapper');
  const quizContainer = document.getElementById('quizContainer');
  const resultsContainer = document.getElementById('resultsContainer');
  const reviewContainer = document.getElementById('reviewContainer');
  const progressBar = document.getElementById('progressBar');
  const progressText = document.getElementById('progressText');
  const scoreCircle = document.getElementById('scoreCircle');
  const scoreValue = document.getElementById('scoreValue');
  const scoreDetail = document.getElementById('scoreDetail');
  const scoreFeedback = document.getElementById('scoreFeedback');
  const submissionStatus = document.getElementById('submissionStatus');
  const resultsTitle = document.getElementById('resultsTitle');
  const btnReview = document.getElementById('btnReview');
  const btnRetry = document.getElementById('btnRetry');

  // --- Init ---
  async function init() {
    const params = new URLSearchParams(window.location.search);
    dayNumber = parseInt(params.get('day'), 10);
    if (!dayNumber || dayNumber < 1 || dayNumber > 4) {
      namePrompt.innerHTML = '<p class="error">Invalid quiz day. <a href="index.html">Go back</a></p>';
      return;
    }
    document.title = `Day ${dayNumber} Quiz — FT Optix Training`;

    // Restore player name from session
    const saved = sessionStorage.getItem('quiz-player');
    if (saved) playerNameInput.value = saved;

    // Start button
    btnStartQuiz.addEventListener('click', startQuiz);
    playerNameInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') startQuiz();
    });
  }

  async function startQuiz() {
    const name = playerNameInput.value.trim();
    if (!name) {
      playerNameInput.classList.add('input-error');
      playerNameInput.focus();
      return;
    }
    playerName = name;
    sessionStorage.setItem('quiz-player', playerName);

    // Load questions
    try {
      const resp = await fetch(`data/day${dayNumber}.json`);
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const data = await resp.json();
      questions = data.questions || [];
      if (questions.length === 0) throw new Error('No questions found');
    } catch (err) {
      quizContainer.innerHTML = `<p class="error">Failed to load quiz: ${escapeHtml(err.message)}. <a href="index.html">Go back</a></p>`;
      quizContainer.classList.remove('hidden');
      namePrompt.classList.add('hidden');
      return;
    }

    answers = new Array(questions.length).fill(null);
    namePrompt.classList.add('hidden');
    progressWrapper.classList.remove('hidden');
    progressText.classList.remove('hidden');
    quizContainer.classList.remove('hidden');
    renderQuestion();
  }

  // --- Render Question ---
  function renderQuestion() {
    const q = questions[currentIndex];
    const total = questions.length;

    // Progress
    const pct = ((currentIndex) / total) * 100;
    progressBar.style.width = pct + '%';
    progressText.textContent = `Question ${currentIndex + 1} / ${total}`;

    let html = `<div class="question-card${q.bonus ? ' bonus-card' : ''}">`;
    if (q.bonus) {
      html += `<div class="bonus-badge">🎉 Bonus — does not count toward your score</div>`;
    }
    html += `<div class="question-number">Question ${currentIndex + 1}</div>`;
    html += `<h3 class="question-text">${escapeHtml(q.question)}</h3>`;

    if (q.type === 'true-false') {
      html += renderTrueFalse(q);
    } else if (q.type === 'multi-choice') {
      html += renderMultiChoice(q);
    } else {
      // single-choice (default)
      html += renderSingleChoice(q);
    }

    html += `<div class="question-nav">`;
    if (currentIndex > 0) {
      html += `<button class="btn btn-secondary" onclick="QuizEngine.prev()">← Previous</button>`;
    } else {
      html += `<span></span>`;
    }
    if (currentIndex < total - 1) {
      html += `<button class="btn btn-primary" onclick="QuizEngine.next()">Next →</button>`;
    } else {
      html += `<button class="btn btn-primary" onclick="QuizEngine.finish()">Finish Quiz</button>`;
    }
    html += `</div></div>`;

    quizContainer.innerHTML = html;
    restoreAnswer();
  }

  function renderSingleChoice(q) {
    let html = `<div class="options" data-type="single">`;
    q.options.forEach((opt, i) => {
      html += `<label class="option-label">
        <input type="radio" name="q${currentIndex}" value="${i}" onchange="QuizEngine.saveAnswer()">
        <span class="option-text">${escapeHtml(opt)}</span>
      </label>`;
    });
    html += `</div>`;
    return html;
  }

  function renderMultiChoice(q) {
    let html = `<p class="hint">Select all that apply</p>`;
    html += `<div class="options" data-type="multi">`;
    q.options.forEach((opt, i) => {
      html += `<label class="option-label">
        <input type="checkbox" name="q${currentIndex}" value="${i}" onchange="QuizEngine.saveAnswer()">
        <span class="option-text">${escapeHtml(opt)}</span>
      </label>`;
    });
    html += `</div>`;
    return html;
  }

  function renderTrueFalse(q) {
    let html = `<div class="options" data-type="single">`;
    ['True', 'False'].forEach((opt, i) => {
      html += `<label class="option-label">
        <input type="radio" name="q${currentIndex}" value="${i === 0}" onchange="QuizEngine.saveAnswer()">
        <span class="option-text">${opt}</span>
      </label>`;
    });
    html += `</div>`;
    return html;
  }

  // --- Save / Restore Answer ---
  function saveAnswer() {
    const q = questions[currentIndex];
    if (q.type === 'multi-choice') {
      const checked = quizContainer.querySelectorAll(`input[name="q${currentIndex}"]:checked`);
      answers[currentIndex] = Array.from(checked).map(el => parseInt(el.value, 10));
    } else if (q.type === 'true-false') {
      const checked = quizContainer.querySelector(`input[name="q${currentIndex}"]:checked`);
      answers[currentIndex] = checked ? checked.value === 'true' : null;
    } else {
      const checked = quizContainer.querySelector(`input[name="q${currentIndex}"]:checked`);
      answers[currentIndex] = checked ? parseInt(checked.value, 10) : null;
    }
  }

  function restoreAnswer() {
    const q = questions[currentIndex];
    const saved = answers[currentIndex];
    if (saved === null || saved === undefined) return;

    if (q.type === 'multi-choice' && Array.isArray(saved)) {
      saved.forEach(idx => {
        const el = quizContainer.querySelector(`input[name="q${currentIndex}"][value="${idx}"]`);
        if (el) el.checked = true;
      });
    } else if (q.type === 'true-false') {
      const el = quizContainer.querySelector(`input[name="q${currentIndex}"][value="${saved}"]`);
      if (el) el.checked = true;
    } else {
      const el = quizContainer.querySelector(`input[name="q${currentIndex}"][value="${saved}"]`);
      if (el) el.checked = true;
    }
  }

  // --- Navigation ---
  function next() {
    saveAnswer();
    if (currentIndex < questions.length - 1) {
      currentIndex++;
      renderQuestion();
    }
  }

  function prev() {
    saveAnswer();
    if (currentIndex > 0) {
      currentIndex--;
      renderQuestion();
    }
  }

  // --- Finish & Score ---
  function finish() {
    saveAnswer();
    progressBar.style.width = '100%';
    progressText.textContent = 'Complete';
    quizContainer.classList.add('hidden');
    resultsContainer.classList.remove('hidden');

    // Count only non-bonus questions for the score
    let correct = 0;
    let scoredTotal = 0;
    questions.forEach((q, i) => {
      if (q.bonus) return; // skip bonus from score
      scoredTotal++;
      if (isCorrect(q, answers[i])) correct++;
    });

    const pct = Math.round((correct / scoredTotal) * 100);
    scoreValue.textContent = pct + '%';
    scoreDetail.textContent = `${correct} / ${scoredTotal} correct`;

    // Color the score circle
    if (pct >= 80) {
      scoreCircle.className = 'score-circle score-pass';
      scoreFeedback.textContent = 'Great job! You passed.';
    } else if (pct >= 60) {
      scoreCircle.className = 'score-circle score-warn';
      scoreFeedback.textContent = 'Almost there — review the topics you missed.';
    } else {
      scoreCircle.className = 'score-circle score-fail';
      scoreFeedback.textContent = 'You need more practice. Review the training material.';
    }

    resultsTitle.textContent = `Day ${new URLSearchParams(window.location.search).get('day')} — Results`;

    // Submit score to server (only scored questions)
    submitScore(correct, scoredTotal);
  }

  async function submitScore(score, total) {
    const attemptId = ++submissionId;
    submissionStatus.textContent = 'Submitting score...';
    try {
      const response = await fetch('/api/scores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          player: playerName,
          day: dayNumber,
          score: score,
          total: total,
        }),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const result = await response.json();
      if (result.ok !== true) throw new Error('Missing score acknowledgement');
      if (attemptId === submissionId) {
        submissionStatus.textContent = 'Score recorded on the leaderboard.';
      }
    } catch (e) {
      if (attemptId === submissionId) {
        submissionStatus.textContent = 'Score submission not confirmed. Your calculated result is shown above.';
      }
      console.warn('Could not submit score:', e.message);
    }
  }

  function isCorrect(q, answer) {
    if (answer === null || answer === undefined) return false;
    if (q.type === 'multi-choice') {
      if (!Array.isArray(answer)) return false;
      const correct = [...q.answer].sort();
      const given = [...answer].sort();
      return JSON.stringify(correct) === JSON.stringify(given);
    }
    if (q.type === 'true-false') {
      return answer === q.answer;
    }
    // single-choice
    return answer === q.answer;
  }

  // --- Review ---
  btnReview.addEventListener('click', () => {
    reviewContainer.classList.toggle('hidden');
    if (!reviewContainer.classList.contains('hidden')) {
      renderReview();
      btnReview.textContent = 'Hide Review';
    } else {
      btnReview.textContent = 'Review Answers';
    }
  });

  btnRetry.addEventListener('click', () => {
    submissionId++;
    submissionStatus.textContent = '';
    currentIndex = 0;
    answers = new Array(questions.length).fill(null);
    resultsContainer.classList.add('hidden');
    reviewContainer.classList.add('hidden');
    quizContainer.classList.remove('hidden');
    btnReview.textContent = 'Review Answers';
    renderQuestion();
  });

  function renderReview() {
    let html = '';
    questions.forEach((q, i) => {
      const correct = isCorrect(q, answers[i]);
      html += `<div class="review-item ${correct ? 'review-correct' : 'review-wrong'}">`;
      html += `<div class="review-status">${correct ? '✓' : '✗'}</div>`;
      html += `<div class="review-body">`;
      html += `<p class="review-question"><strong>Q${i + 1}:</strong> ${escapeHtml(q.question)}</p>`;
      html += `<p class="review-your-answer">Your answer: <span>${formatAnswer(q, answers[i])}</span></p>`;
      if (!correct) {
        html += `<p class="review-correct-answer">Correct: <span>${formatAnswer(q, q.answer)}</span></p>`;
      }
      if (q.explanation) {
        html += `<p class="review-explanation">${escapeHtml(q.explanation)}</p>`;
      }
      html += `</div></div>`;
    });
    reviewContainer.innerHTML = html;
  }

  function formatAnswer(q, answer) {
    if (answer === null || answer === undefined) return '<em>No answer</em>';
    if (q.type === 'true-false') return answer ? 'True' : 'False';
    if (q.type === 'multi-choice' && Array.isArray(answer)) {
      return answer.map(idx => escapeHtml(q.options[idx])).join(', ');
    }
    if (typeof answer === 'number' && q.options) {
      return escapeHtml(q.options[answer]);
    }
    return escapeHtml(String(answer));
  }

  // --- Utilities ---
  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  // --- Public API ---
  window.QuizEngine = { next, prev, finish, saveAnswer };
  init();
})();
