import { QUESTION_BANK, TRACK_META } from './questions.js?v=9';
import {
  subscribeAuth,
  signInWithGoogle,
  signInAsGuest,
  signOutUser,
  getCurrentUser,
  saveHighScore,
  fetchLeaderboard,
  verifyFirestoreConnection,
  generateCustomExam
} from './firebase-service.js?v=9';

const PERSONAL_STATS_KEY = 'itcertquiz_personal_stats_v1';
const EXAM_SECONDS_PER_QUESTION = 90;

const state = {
  selectedTrack: 'all',
  selectedTopic: 'all',
  selectedCount: '10',
  selectedMode: 'study',
  leaderboardFilter: 'all',
  currentUser: null,
  customExamName: '',
  isGenerating: false,
  lastCertData: null
};

  // Active quiz state
  questions: [],
  currentIndex: 0,
  score: 0,
  streak: 0,
  bestStreak: 0,
  answeredCurrent: false,
  history: [], // { question, selectedIndex, isCorrect }
  timerInterval: null,
  elapsedSeconds: 0,
  remainingSeconds: 0,
  scoreSaved: false
};

// DOM Elements
const views = {
  home: document.getElementById('view-home'),
  quiz: document.getElementById('view-quiz'),
  results: document.getElementById('view-results'),
  leaderboard: document.getElementById('view-leaderboard')
};

const navButtons = document.querySelectorAll('.nav-btn');
const syncStatusEl = document.getElementById('sync-status');

// Home elements
const trackCards = document.querySelectorAll('.track-card');
const topicSection = document.getElementById('topic-section');
const topicSelector = document.getElementById('topic-selector');
const topicPoolInfo = document.getElementById('topic-pool-info');
const customExamSection = document.getElementById('custom-exam-section');
const customExamInput = document.getElementById('custom-exam-input');
const customFocusInput = document.getElementById('custom-focus-input');
const customExamError = document.getElementById('custom-exam-error');
const presetChips = document.querySelectorAll('.preset-chip');
const countButtons = document.querySelectorAll('#count-selector .seg-btn');
const modeButtons = document.querySelectorAll('#mode-selector .seg-btn');
const startQuizBtn = document.getElementById('start-quiz-btn');

// Auth elements
const headerSigninBtn = document.getElementById('header-signin-btn');
const authUserPill = document.getElementById('auth-user-pill');
const authUserName = document.getElementById('auth-user-name');
const headerSignoutBtn = document.getElementById('header-signout-btn');
const authModal = document.getElementById('auth-modal');
const authModalClose = document.getElementById('auth-modal-close');
const modalGoogleSigninBtn = document.getElementById('modal-google-signin-btn');
const modalGuestSigninBtn = document.getElementById('modal-guest-signin-btn');
const authModalError = document.getElementById('auth-modal-error');
const saveAuthGate = document.getElementById('save-auth-gate');
const resultsGoogleSigninBtn = document.getElementById('results-google-signin-btn');
const resultsGuestSigninBtn = document.getElementById('results-guest-signin-btn');
const signedInNote = document.getElementById('signed-in-note');

// Quiz elements
const hudTrack = document.getElementById('hud-track');
const hudCounter = document.getElementById('hud-counter');
const hudStreakVal = document.getElementById('hud-streak-val');
const hudScoreVal = document.getElementById('hud-score-val');
const hudTimer = document.getElementById('hud-timer');
const hudTimerVal = document.getElementById('hud-timer-val');
const progressBar = document.getElementById('quiz-progress-bar');
const progressFill = document.getElementById('quiz-progress-fill');
const questionCard = document.getElementById('question-card');
const questionDomain = document.getElementById('question-domain');
const questionDifficulty = document.getElementById('question-difficulty');
const questionText = document.getElementById('question-text');
const optionsList = document.getElementById('options-list');
const explanationBox = document.getElementById('explanation-box');
const explanationStatus = document.getElementById('explanation-status');
const explanationTrackLabel = document.getElementById('explanation-track-label');
const explanationText = document.getElementById('explanation-text');
const nextQuestionBtn = document.getElementById('next-question-btn');
const quitQuizBtn = document.getElementById('quit-quiz-btn');

// Results elements
const scoreRingFill = document.getElementById('score-ring-fill');
const resultsPct = document.getElementById('results-pct');
const resultsPassBadge = document.getElementById('results-pass-badge');
const resultsSubtitle = document.getElementById('results-subtitle');
const resRawScore = document.getElementById('res-raw-score');
const resTime = document.getElementById('res-time');
const resStreak = document.getElementById('res-streak');
const resTrack = document.getElementById('res-track');
const domainBreakdown = document.getElementById('domain-breakdown');
const saveScoreForm = document.getElementById('save-score-form');
const playerNameInput = document.getElementById('player-name-input');
const saveScoreBtn = document.getElementById('save-score-btn');
const saveScoreFeedback = document.getElementById('save-score-feedback');
const reviewList = document.getElementById('review-list');
const reviewFilterBtns = document.querySelectorAll('#review-filter .seg-btn');

// Leaderboard elements
const leaderboardFilters = document.querySelectorAll('#leaderboard-filters .filter-pill');
const leaderboardTbody = document.getElementById('leaderboard-tbody');
const refreshLeaderboardBtn = document.getElementById('refresh-leaderboard-btn');

// ==================== INITIALIZATION ====================
function init() {
  updateTrackCounts();
  renderTopicOptions();
  renderPersonalStats();
  bindEvents();
  checkFirestoreSync();
  subscribeAuth(handleAuthChange);
}

function handleAuthChange(user) {
  state.currentUser = user;
  const isSignedIn = Boolean(user);

  headerSigninBtn.hidden = isSignedIn;
  authUserPill.hidden = !isSignedIn;
  saveAuthGate.hidden = isSignedIn;
  saveScoreForm.hidden = !isSignedIn;

  if (isSignedIn) {
    const label = user.isAnonymous
      ? 'Guest'
      : (user.displayName || user.email || 'Signed In');
    authUserName.textContent = label;
    signedInNote.textContent = user.isAnonymous
      ? 'Signed in as Guest (Firebase Anonymous Auth)'
      : `Signed in as ${label}`;

    if (!playerNameInput.value.trim() && user.displayName) {
      playerNameInput.value = user.displayName.slice(0, 32);
    }
    closeAuthModal();
  } else {
    signedInNote.textContent = '';
  }
}

function openAuthModal() {
  authModalError.textContent = '';
  authModal.hidden = false;
}

function closeAuthModal() {
  authModal.hidden = true;
}

async function runAuthAction(actionFn, errorTarget) {
  if (errorTarget) errorTarget.textContent = '';
  try {
    await actionFn();
  } catch (err) {
    if (errorTarget) {
      errorTarget.textContent = err.message || 'Authentication failed.';
    }
  }
}

function renderTopicOptions() {
  const trackQuestions = state.selectedTrack === 'all'
    ? QUESTION_BANK
    : QUESTION_BANK.filter((q) => q.track === state.selectedTrack);

  const topicCounts = new Map();
  trackQuestions.forEach((q) => {
    topicCounts.set(q.domain, (topicCounts.get(q.domain) || 0) + 1);
  });

  const sortedTopics = Array.from(topicCounts.entries()).sort((a, b) => a[0].localeCompare(b[0]));

  topicSelector.innerHTML = '';
  const allBtn = createTopicPill('all', `All Topics (${trackQuestions.length})`);
  topicSelector.appendChild(allBtn);

  sortedTopics.forEach(([topic, count]) => {
    topicSelector.appendChild(createTopicPill(topic, `${topic} (${count})`));
  });

  updateTopicPoolInfo();
}

function createTopicPill(topicValue, labelText) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = `topic-pill ${state.selectedTopic === topicValue ? 'is-selected' : ''}`;
  btn.dataset.topic = topicValue;
  btn.textContent = labelText;
  btn.setAttribute('role', 'radio');
  btn.setAttribute('aria-checked', String(state.selectedTopic === topicValue));

  btn.addEventListener('click', () => {
    state.selectedTopic = topicValue;
    topicSelector.querySelectorAll('.topic-pill').forEach((p) => {
      const selected = p.dataset.topic === topicValue;
      p.classList.toggle('is-selected', selected);
      p.setAttribute('aria-checked', String(selected));
    });
    updateTopicPoolInfo();
  });

  return btn;
}

function getFilteredQuestionPool() {
  return QUESTION_BANK.filter((q) => {
    const matchTrack = state.selectedTrack === 'all' || q.track === state.selectedTrack;
    const matchTopic = state.selectedTopic === 'all' || q.domain === state.selectedTopic;
    return matchTrack && matchTopic;
  });
}

function updateTopicPoolInfo() {
  const poolSize = getFilteredQuestionPool().length;
  topicPoolInfo.textContent = `${poolSize} question${poolSize === 1 ? '' : 's'} available`;
}

function updateTrackCounts() {
  const counts = {
    all: QUESTION_BANK.length,
    'a-plus': QUESTION_BANK.filter((q) => q.track === 'a-plus').length,
    'network-plus': QUESTION_BANK.filter((q) => q.track === 'network-plus').length,
    'az-900': QUESTION_BANK.filter((q) => q.track === 'az-900').length
  };

  document.querySelectorAll('.track-count').forEach((el) => {
    const t = el.dataset.count;
    if (counts[t] !== undefined) {
      el.textContent = `${counts[t]} Qs`;
    }
  });

  const bankSizeEl = document.getElementById('stat-bank-size');
  if (bankSizeEl) bankSizeEl.textContent = `${counts.all} Qs`;
}

async function checkFirestoreSync() {
  const label = syncStatusEl.querySelector('.sync-label');
  try {
    await verifyFirestoreConnection();
    syncStatusEl.classList.add('is-online');
    syncStatusEl.classList.remove('is-offline');
    if (label) label.textContent = 'Firestore Live';
  } catch {
    syncStatusEl.classList.add('is-offline');
    syncStatusEl.classList.remove('is-online');
    if (label) label.textContent = 'Offline Mode';
  }
}

// ==================== EVENT BINDINGS ====================
function bindEvents() {
  document.getElementById('brand-home-btn').addEventListener('click', () => {
    stopTimer();
    switchView('home');
  });

  navButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.nav;
      stopTimer();
      switchView(target);
      if (target === 'leaderboard') {
        loadLeaderboard(state.leaderboardFilter);
      }
    });
  });

  trackCards.forEach((card) => {
    card.addEventListener('click', () => {
      trackCards.forEach((c) => {
        c.classList.remove('is-selected');
        c.setAttribute('aria-checked', 'false');
      });
      card.classList.add('is-selected');
      card.setAttribute('aria-checked', 'true');
      state.selectedTrack = card.dataset.track;
      state.selectedTopic = 'all';

      const isCustom = state.selectedTrack === 'custom';
      topicSection.hidden = isCustom;
      customExamSection.hidden = !isCustom;
      customExamError.hidden = true;
      startQuizBtn.querySelector('span').textContent = isCustom
        ? 'Generate & Launch Exam'
        : 'Launch Simulator';

      if (!isCustom) {
        renderTopicOptions();
      }
    });
  });

  presetChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      customExamInput.value = chip.dataset.preset || '';
      customExamError.hidden = true;
      customExamInput.focus();
    });
  });

  headerSigninBtn.addEventListener('click', openAuthModal);
  authModalClose.addEventListener('click', closeAuthModal);
  authModal.addEventListener('click', (e) => {
    if (e.target === authModal) closeAuthModal();
  });
  headerSignoutBtn.addEventListener('click', () => runAuthAction(signOutUser));
  modalGoogleSigninBtn.addEventListener('click', () => runAuthAction(signInWithGoogle, authModalError));
  modalGuestSigninBtn.addEventListener('click', () => runAuthAction(signInAsGuest, authModalError));
  resultsGoogleSigninBtn.addEventListener('click', () => runAuthAction(signInWithGoogle, saveScoreFeedback));
  resultsGuestSigninBtn.addEventListener('click', () => runAuthAction(signInAsGuest, saveScoreFeedback));

  countButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      countButtons.forEach((b) => b.classList.remove('is-selected'));
      btn.classList.add('is-selected');
      state.selectedCount = btn.dataset.count;
    });
  });

  modeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      modeButtons.forEach((b) => b.classList.remove('is-selected'));
      btn.classList.add('is-selected');
      state.selectedMode = btn.dataset.mode;
    });
  });

  startQuizBtn.addEventListener('click', startQuiz);
  nextQuestionBtn.addEventListener('click', advanceQuestion);
  quitQuizBtn.addEventListener('click', () => {
    stopTimer();
    switchView('home');
  });

  document.getElementById('retake-btn').addEventListener('click', startQuiz);
  document.getElementById('new-config-btn').addEventListener('click', () => switchView('home'));
  document.getElementById('goto-leaderboard-btn').addEventListener('click', () => {
    switchView('leaderboard');
    loadLeaderboard(state.selectedTrack);
  });

  document.getElementById('print-cert-btn').addEventListener('click', handlePrintCertificate);
  document.getElementById('download-cert-btn').addEventListener('click', handleDownloadCertificatePng);
  document.getElementById('linkedin-share-btn').addEventListener('click', handleLinkedInShare);
  document.getElementById('linkedin-profile-btn').addEventListener('click', handleLinkedInAddProfile);

  reviewFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      reviewFilterBtns.forEach((b) => b.classList.remove('is-selected'));
      btn.classList.add('is-selected');
      renderReviewList(btn.dataset.filter);
    });
  });

  saveScoreForm.addEventListener('submit', handleSaveScore);

  leaderboardFilters.forEach((pill) => {
    pill.addEventListener('click', () => {
      state.leaderboardFilter = pill.dataset.track;
      leaderboardFilters.forEach((p) => p.classList.remove('is-active'));
      pill.classList.add('is-active');
      loadLeaderboard(state.leaderboardFilter);
    });
  });

  refreshLeaderboardBtn.addEventListener('click', () => {
    loadLeaderboard(state.leaderboardFilter);
  });

  // Keyboard shortcuts during quiz
  document.addEventListener('keydown', (e) => {
    if (!views.quiz.classList.contains('is-active')) return;
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

    if (!state.answeredCurrent && ['1', '2', '3', '4'].includes(e.key)) {
      const idx = Number(e.key) - 1;
      const optionBtns = optionsList.querySelectorAll('.option-btn');
      if (optionBtns[idx]) {
        optionBtns[idx].click();
      }
    } else if (state.answeredCurrent && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      advanceQuestion();
    }
  });
}

function switchView(viewName) {
  Object.entries(views).forEach(([key, el]) => {
    el.classList.toggle('is-active', key === viewName);
  });

  navButtons.forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.nav === viewName);
  });

  if (viewName === 'leaderboard') {
    leaderboardFilters.forEach((p) => {
      p.classList.toggle('is-active', p.dataset.track === state.leaderboardFilter);
    });
  }

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ==================== QUIZ ENGINE ====================
function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function prepareQuestion(rawQ) {
  const indexedOptions = rawQ.options.map((text, idx) => ({
    text,
    isCorrect: idx === rawQ.correctIndex
  }));
  const shuffledOptions = shuffleArray(indexedOptions);
  const newCorrectIndex = shuffledOptions.findIndex((o) => o.isCorrect);

  return {
    ...rawQ,
    options: shuffledOptions.map((o) => o.text),
    correctIndex: newCorrectIndex
  };
}

async function startQuiz() {
  if (state.isGenerating) return;

  let chosenQuestions = [];
  let hudLabel = TRACK_META[state.selectedTrack]?.label || 'Mixed';

  if (state.selectedTrack === 'custom') {
    const examName = customExamInput.value.trim();
    const focusArea = customFocusInput.value.trim();
    if (examName.length < 2) {
      customExamError.textContent = 'Please enter a certification or exam name (e.g., Security+ SY0-701).';
      customExamError.hidden = false;
      customExamInput.focus();
      return;
    }

    const requestedCount = state.selectedCount === 'max' ? 15 : Number(state.selectedCount);
    state.isGenerating = true;
    customExamError.hidden = true;
    startQuizBtn.disabled = true;
    const btnSpan = startQuizBtn.querySelector('span');
    const prevLabel = btnSpan.textContent;
    btnSpan.textContent = 'Generating Unique Exam...';

    try {
      const generated = await generateCustomExam({
        examName,
        focusArea,
        count: requestedCount
      });
      state.customExamName = examName;
      chosenQuestions = generated.map(prepareQuestion);
      hudLabel = focusArea ? `${examName} • ${focusArea}` : examName;
    } catch (err) {
      customExamError.textContent = `Could not generate exam: ${err.message}`;
      customExamError.hidden = false;
      return;
    } finally {
      state.isGenerating = false;
      startQuizBtn.disabled = false;
      btnSpan.textContent = prevLabel;
    }
  } else {
    state.customExamName = '';
    const pool = getFilteredQuestionPool();
    const shuffledPool = shuffleArray(pool);
    const targetCount = state.selectedCount === 'max'
      ? shuffledPool.length
      : Math.min(Number(state.selectedCount), shuffledPool.length);
    chosenQuestions = shuffledPool.slice(0, targetCount).map(prepareQuestion);
    if (state.selectedTopic !== 'all') {
      hudLabel = `${hudLabel} • ${state.selectedTopic}`;
    }
  }

  state.questions = chosenQuestions;
  state.currentIndex = 0;
  state.score = 0;
  state.streak = 0;
  state.bestStreak = 0;
  state.answeredCurrent = false;
  state.history = [];
  state.elapsedSeconds = 0;
  state.remainingSeconds = chosenQuestions.length * EXAM_SECONDS_PER_QUESTION;
  state.scoreSaved = false;

  saveScoreFeedback.textContent = '';
  saveScoreFeedback.classList.remove('is-error');
  saveScoreBtn.disabled = false;
  saveScoreBtn.textContent = 'Save Score';

  hudTrack.textContent = hudLabel;
  hudScoreVal.textContent = '0';
  hudStreakVal.textContent = '0';
  hudTimer.classList.remove('is-warning');

  switchView('quiz');
  startTimer();
  renderCurrentQuestion();
}

function startTimer() {
  stopTimer();
  updateTimerDisplay();

  state.timerInterval = setInterval(() => {
    state.elapsedSeconds += 1;

    if (state.selectedMode === 'exam') {
      state.remainingSeconds = Math.max(0, state.remainingSeconds - 1);
      if (state.remainingSeconds <= 30) {
        hudTimer.classList.add('is-warning');
      }
      if (state.remainingSeconds === 0) {
        finishQuiz();
        return;
      }
    }

    updateTimerDisplay();
  }, 1000);
}

function stopTimer() {
  if (state.timerInterval) {
    clearInterval(state.timerInterval);
    state.timerInterval = null;
  }
}

function updateTimerDisplay() {
  const secs = state.selectedMode === 'exam' ? state.remainingSeconds : state.elapsedSeconds;
  hudTimerVal.textContent = formatDuration(secs);
}

function renderCurrentQuestion() {
  const q = state.questions[state.currentIndex];
  const total = state.questions.length;
  state.answeredCurrent = false;

  // Trigger subtle card re-animation
  questionCard.style.animation = 'none';
  void questionCard.offsetWidth;
  questionCard.style.animation = '';

  hudCounter.textContent = `${String(state.currentIndex + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
  const progressPct = Math.round((state.currentIndex / total) * 100);
  progressFill.style.width = `${progressPct}%`;
  progressBar.setAttribute('aria-valuenow', String(progressPct));

  questionDomain.textContent = q.domain;
  questionDifficulty.textContent = `${TRACK_META[q.track]?.shortLabel || ''} • ${q.difficulty}`;
  questionText.textContent = q.question;

  explanationBox.hidden = true;
  explanationBox.classList.remove('is-correct', 'is-wrong');

  optionsList.innerHTML = '';
  q.options.forEach((optText, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'option-btn';
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', 'false');

    const keySpan = document.createElement('span');
    keySpan.className = 'option-key';
    keySpan.textContent = String(idx + 1);

    const textSpan = document.createElement('span');
    textSpan.className = 'option-text';
    textSpan.textContent = optText;

    btn.appendChild(keySpan);
    btn.appendChild(textSpan);
    btn.addEventListener('click', () => handleSelectOption(idx));
    optionsList.appendChild(btn);
  });
}

function handleSelectOption(selectedIndex) {
  if (state.answeredCurrent) return;
  state.answeredCurrent = true;

  const q = state.questions[state.currentIndex];
  const isCorrect = selectedIndex === q.correctIndex;

  if (isCorrect) {
    state.score += 1;
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
  } else {
    state.streak = 0;
  }

  state.history.push({
    question: q,
    selectedIndex,
    isCorrect
  });

  hudScoreVal.textContent = String(state.score);
  hudStreakVal.textContent = String(state.streak);

  const optionBtns = optionsList.querySelectorAll('.option-btn');
  optionBtns.forEach((btn, idx) => {
    btn.disabled = true;
    if (idx === selectedIndex) {
      btn.setAttribute('aria-checked', 'true');
    }
    if (idx === q.correctIndex) {
      btn.classList.add('is-correct');
    } else if (idx === selectedIndex && !isCorrect) {
      btn.classList.add('is-wrong');
    } else {
      btn.classList.add('is-dimmed');
    }
  });

  // Update progress bar immediately on answer
  const answeredPct = Math.round(((state.currentIndex + 1) / state.questions.length) * 100);
  progressFill.style.width = `${answeredPct}%`;
  progressBar.setAttribute('aria-valuenow', String(answeredPct));

  // Show explanation
  explanationBox.hidden = false;
  explanationBox.classList.add(isCorrect ? 'is-correct' : 'is-wrong');
  explanationStatus.textContent = isCorrect ? 'Correct Answer' : 'Incorrect Answer';
  explanationTrackLabel.textContent = `${TRACK_META[q.track]?.label || ''} • ${q.domain}`;
  explanationText.textContent = q.explanation;

  const isLast = state.currentIndex >= state.questions.length - 1;
  nextQuestionBtn.textContent = isLast ? 'View Results' : 'Next Question';
}

function advanceQuestion() {
  if (state.currentIndex < state.questions.length - 1) {
    state.currentIndex += 1;
    renderCurrentQuestion();
  } else {
    finishQuiz();
  }
}

// ==================== RESULTS & ANALYTICS ====================
function finishQuiz() {
  stopTimer();

  const total = state.questions.length;
  const pct = total > 0 ? Math.round((state.score / total) * 100) : 0;

  recordPersonalStat(pct);
  renderPersonalStats();

  // Animate SVG ring (circumference = 2 * pi * 58 = 364.42)
  const circumference = 364.42;
  const offset = circumference - (pct / 100) * circumference;
  scoreRingFill.style.strokeDashoffset = String(circumference);
  scoreRingFill.style.stroke = pct >= 75 ? 'var(--accent-emerald)' : pct >= 50 ? 'var(--accent-cyan)' : 'var(--accent-amber)';

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      scoreRingFill.style.strokeDashoffset = String(offset);
    });
  });

  resultsPct.textContent = `${pct}%`;

  const passed = pct >= 75;
  resultsPassBadge.textContent = passed ? 'EXAM READY (75%+)' : 'NEEDS REVIEW';
  resultsPassBadge.classList.toggle('is-needs-review', !passed);

  const trackDisplay = state.selectedTrack === 'custom' && state.customExamName
    ? state.customExamName
    : (TRACK_META[state.selectedTrack]?.label || 'Mixed');
  resultsSubtitle.textContent = `You answered ${state.score} out of ${total} questions correctly in ${trackDisplay}.`;
  resRawScore.textContent = `${state.score} / ${total}`;
  resTime.textContent = formatDuration(state.elapsedSeconds);
  resStreak.textContent = String(state.bestStreak);
  resTrack.textContent = state.selectedTrack === 'custom' && state.customExamName
    ? state.customExamName.slice(0, 18)
    : (TRACK_META[state.selectedTrack]?.shortLabel || 'Mixed');

  prepareCertificateData(trackDisplay, pct, total);

  renderDomainBreakdown();

  // Reset review filter to All
  reviewFilterBtns.forEach((b) => b.classList.toggle('is-selected', b.dataset.filter === 'all'));
  renderReviewList('all');

  switchView('results');
}

function renderDomainBreakdown() {
  const domainMap = new Map();
  state.history.forEach(({ question, isCorrect }) => {
    const entry = domainMap.get(question.domain) || { total: 0, correct: 0 };
    entry.total += 1;
    if (isCorrect) entry.correct += 1;
    domainMap.set(question.domain, entry);
  });

  domainBreakdown.innerHTML = '';
  domainMap.forEach((stats, domainName) => {
    const pct = Math.round((stats.correct / stats.total) * 100);
    const row = document.createElement('div');
    row.className = 'domain-row';

    const top = document.createElement('div');
    top.className = 'domain-row-top';
    const nameSpan = document.createElement('span');
    nameSpan.textContent = domainName;
    const valSpan = document.createElement('span');
    valSpan.textContent = `${stats.correct}/${stats.total} (${pct}%)`;
    top.appendChild(nameSpan);
    top.appendChild(valSpan);

    const track = document.createElement('div');
    track.className = 'domain-bar-track';
    const fill = document.createElement('div');
    fill.className = 'domain-bar-fill';
    fill.style.width = `${pct}%`;
    track.appendChild(fill);

    row.appendChild(top);
    row.appendChild(track);
    domainBreakdown.appendChild(row);
  });
}

function renderReviewList(filter) {
  const items = filter === 'missed'
    ? state.history.filter((h) => !h.isCorrect)
    : state.history;

  reviewList.innerHTML = '';
  if (items.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'panel-desc';
    empty.textContent = filter === 'missed'
      ? 'Zero missed questions — perfect score!'
      : 'No questions answered in this session.';
    reviewList.appendChild(empty);
    return;
  }

  items.forEach((item, idx) => {
    const { question, selectedIndex, isCorrect } = item;
    const card = document.createElement('div');
    card.className = `review-item ${isCorrect ? 'is-correct' : 'is-wrong'}`;

    const head = document.createElement('div');
    head.className = 'review-item-head';
    const left = document.createElement('span');
    left.textContent = `#${idx + 1} • ${TRACK_META[question.track]?.shortLabel || ''} • ${question.domain}`;
    const right = document.createElement('span');
    right.textContent = isCorrect ? 'CORRECT' : 'INCORRECT';
    right.style.color = isCorrect ? 'var(--accent-emerald)' : 'var(--accent-rose)';
    head.appendChild(left);
    head.appendChild(right);

    const qEl = document.createElement('p');
    qEl.className = 'review-q';
    qEl.textContent = question.question;

    const ansWrap = document.createElement('div');
    ansWrap.className = 'review-answers';

    const yourAns = document.createElement('span');
    yourAns.textContent = `Your answer: ${question.options[selectedIndex] ?? 'Timed out'}`;
    yourAns.style.color = isCorrect ? 'var(--accent-emerald)' : 'var(--accent-rose)';
    ansWrap.appendChild(yourAns);

    if (!isCorrect) {
      const correctAns = document.createElement('span');
      correctAns.textContent = `Correct: ${question.options[question.correctIndex]}`;
      correctAns.style.color = 'var(--accent-emerald)';
      ansWrap.appendChild(correctAns);
    }

    const exp = document.createElement('p');
    exp.className = 'review-exp';
    exp.textContent = question.explanation;

    card.appendChild(head);
    card.appendChild(qEl);
    card.appendChild(ansWrap);
    card.appendChild(exp);
    reviewList.appendChild(card);
  });
}

// ==================== FIRESTORE LEADERBOARD ====================
async function handleSaveScore(e) {
  e.preventDefault();
  if (state.scoreSaved) return;

  if (!getCurrentUser()) {
    saveScoreFeedback.textContent = 'Please sign in first to save your score.';
    saveScoreFeedback.classList.add('is-error');
    return;
  }

  const playerName = playerNameInput.value.trim();
  if (!playerName) {
    saveScoreFeedback.textContent = 'Please enter a callsign.';
    saveScoreFeedback.classList.add('is-error');
    return;
  }

  const total = state.questions.length;
  const percentage = total > 0 ? (state.score / total) * 100 : 0;

  saveScoreBtn.disabled = true;
  saveScoreBtn.textContent = 'Saving...';
  saveScoreFeedback.textContent = '';
  saveScoreFeedback.classList.remove('is-error');

  try {
    const topicValue = state.selectedTrack === 'custom' && state.customExamName
      ? state.customExamName.slice(0, 64)
      : state.selectedTopic;

    await saveHighScore({
      playerName,
      track: state.selectedTrack,
      topic: topicValue,
      mode: state.selectedMode,
      score: state.score,
      totalQuestions: total,
      percentage,
      timeSpentSeconds: state.elapsedSeconds
    });

    state.scoreSaved = true;
    saveScoreBtn.textContent = 'Saved!';
    saveScoreFeedback.textContent = 'Score recorded to Cloud Firestore leaderboard.';
  } catch (err) {
    saveScoreBtn.disabled = false;
    saveScoreBtn.textContent = 'Save Score';
    saveScoreFeedback.textContent = `Could not save to Firestore: ${err.message}`;
    saveScoreFeedback.classList.add('is-error');
  }
}

async function loadLeaderboard(trackFilter = 'all') {
  state.leaderboardFilter = trackFilter;
  leaderboardTbody.innerHTML = '<tr><td colspan="8" class="table-empty">Loading scores from Firestore...</td></tr>';

  try {
    const rows = await fetchLeaderboard(trackFilter, 25);
    leaderboardTbody.innerHTML = '';

    if (rows.length === 0) {
      leaderboardTbody.innerHTML = '<tr><td colspan="8" class="table-empty">No scores recorded for this track yet. Be the first!</td></tr>';
      return;
    }

    rows.forEach((row, index) => {
      const tr = document.createElement('tr');
      const rank = index + 1;

      const tdRank = document.createElement('td');
      tdRank.className = `rank-badge ${rank <= 3 ? `rank-${rank}` : ''}`;
      tdRank.textContent = `#${rank}`;

      const tdName = document.createElement('td');
      tdName.textContent = row.playerName;
      tdName.style.fontWeight = '600';

      const tdTrack = document.createElement('td');
      tdTrack.textContent = TRACK_META[row.track]?.shortLabel || row.track;

      const tdMode = document.createElement('td');
      tdMode.textContent = row.mode === 'exam' ? 'Exam' : 'Study';

      const tdScore = document.createElement('td');
      tdScore.textContent = `${row.score} / ${row.totalQuestions}`;
      tdScore.style.fontFamily = 'var(--font-mono)';

      const tdPct = document.createElement('td');
      tdPct.textContent = `${row.percentage}%`;
      tdPct.style.fontFamily = 'var(--font-mono)';
      tdPct.style.color = row.percentage >= 75 ? 'var(--accent-emerald)' : 'var(--accent-cyan)';

      const tdTime = document.createElement('td');
      tdTime.textContent = formatDuration(row.timeSpentSeconds);
      tdTime.style.fontFamily = 'var(--font-mono)';

      const tdDate = document.createElement('td');
      tdDate.textContent = new Date(row.createdAtMs).toLocaleDateString();
      tdDate.style.color = 'var(--text-muted)';

      tr.append(tdRank, tdName, tdTrack, tdMode, tdScore, tdPct, tdTime, tdDate);
      leaderboardTbody.appendChild(tr);
    });
  } catch (err) {
    leaderboardTbody.innerHTML = '';
    const tr = document.createElement('tr');
    const td = document.createElement('td');
    td.colSpan = 8;
    td.className = 'table-empty';
    td.textContent = `Unable to load leaderboard: ${err.message}`;
    tr.appendChild(td);
    leaderboardTbody.appendChild(tr);
  }
}

// ==================== PERSONAL STATS & HELPERS ====================
function recordPersonalStat(pct) {
  try {
    const current = JSON.parse(localStorage.getItem(PERSONAL_STATS_KEY) || '{"sessions":0,"best":0,"totalPct":0}');
    current.sessions += 1;
    current.best = Math.max(current.best, pct);
    current.totalPct += pct;
    localStorage.setItem(PERSONAL_STATS_KEY, JSON.stringify(current));
  } catch {
    // Ignore storage errors
  }
}

function renderPersonalStats() {
  try {
    const current = JSON.parse(localStorage.getItem(PERSONAL_STATS_KEY) || '{"sessions":0,"best":0,"totalPct":0}');
    document.getElementById('stat-sessions').textContent = String(current.sessions);
    document.getElementById('stat-best').textContent = current.sessions > 0 ? `${current.best}%` : '--%';
    document.getElementById('stat-avg').textContent = current.sessions > 0
      ? `${Math.round(current.totalPct / current.sessions)}%`
      : '--%';
  } catch {
    // Ignore storage errors
  }
}

function formatDuration(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = Math.floor(totalSeconds % 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

// ==================== CERTIFICATE & LINKEDIN ====================
function getCandidateDisplayName() {
  const typed = playerNameInput.value.trim();
  if (typed) return typed;
  const user = getCurrentUser();
  if (user && !user.isAnonymous && user.displayName) return user.displayName;
  return 'IT Certification Candidate';
}

function prepareCertificateData(trackDisplay, pct, total) {
  const now = new Date();
  const certId = `CERT-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
  state.lastCertData = {
    certId,
    trackDisplay,
    pct,
    score: state.score,
    total,
    modeLabel: state.selectedMode === 'exam' ? 'Exam Simulator' : 'Study Mode',
    issuedDate: now.toLocaleDateString(),
    issueYear: now.getFullYear(),
    issueMonth: now.getMonth() + 1
  };
  syncPrintableCertificateDom();
}

function syncPrintableCertificateDom() {
  if (!state.lastCertData) return;
  const d = state.lastCertData;
  const name = getCandidateDisplayName();

  document.getElementById('cert-print-id').textContent = `ID: ${d.certId}`;
  document.getElementById('cert-print-track').textContent = d.trackDisplay;
  document.getElementById('cert-print-name').textContent = name;
  document.getElementById('cert-print-statement').textContent =
    `has completed the ${d.trackDisplay} readiness simulation with an accuracy of ${d.pct}% (${d.score}/${d.total}).`;
  document.getElementById('cert-print-date').textContent = d.issuedDate;
  document.getElementById('cert-print-score').textContent = `${d.pct}% (${d.score}/${d.total})`;
  document.getElementById('cert-print-mode').textContent = d.modeLabel;
}

function handlePrintCertificate() {
  if (!state.lastCertData) return;
  syncPrintableCertificateDom();
  window.print();
}

function handleDownloadCertificatePng() {
  if (!state.lastCertData) return;
  const d = state.lastCertData;
  const name = getCandidateDisplayName();

  const canvas = document.createElement('canvas');
  canvas.width = 1600;
  canvas.height = 1100;
  const ctx = canvas.getContext('2d');

  // Background
  const grad = ctx.createLinearGradient(0, 0, 1600, 1100);
  grad.addColorStop(0, '#070b14');
  grad.addColorStop(1, '#0f172a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1600, 1100);

  // Outer & inner border
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 8;
  ctx.strokeRect(48, 48, 1504, 1004);
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(70, 70, 1460, 960);

  // Header bar
  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 24px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('IT PRO CERTENGINE', 120, 140);
  ctx.textAlign = 'right';
  ctx.fillText(`ID: ${d.certId}`, 1480, 140);

  // Title
  ctx.textAlign = 'center';
  ctx.fillStyle = '#38bdf8';
  ctx.font = '700 26px monospace';
  ctx.fillText('CERTIFICATE OF EXAM READINESS', 800, 260);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '800 58px sans-serif';
  ctx.fillText(d.trackDisplay, 800, 345);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '400 28px sans-serif';
  ctx.fillText('This certifies that', 800, 440);

  ctx.fillStyle = '#34d399';
  ctx.font = '700 64px sans-serif';
  ctx.fillText(name, 800, 530);

  ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)';
  ctx.beginPath();
  ctx.moveTo(420, 560);
  ctx.lineTo(1180, 560);
  ctx.stroke();

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '400 30px sans-serif';
  ctx.fillText(
    `completed the ${d.trackDisplay} simulation with ${d.pct}% accuracy (${d.score}/${d.total})`,
    800,
    635
  );

  // Footer metrics
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
  ctx.beginPath();
  ctx.moveTo(160, 790);
  ctx.lineTo(1440, 790);
  ctx.stroke();

  const cols = [
    { label: 'DATE ISSUED', value: d.issuedDate, x: 360 },
    { label: 'ACCURACY', value: `${d.pct}%`, x: 800 },
    { label: 'MODE', value: d.modeLabel, x: 1240 }
  ];
  cols.forEach((col) => {
    ctx.fillStyle = '#64748b';
    ctx.font = '600 20px monospace';
    ctx.fillText(col.label, col.x, 855);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 34px sans-serif';
    ctx.fillText(col.value, col.x, 905);
  });

  const slug = d.trackDisplay.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const link = document.createElement('a');
  link.download = `it-pro-certificate-${slug}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

function handleLinkedInShare() {
  if (!state.lastCertData) return;
  const d = state.lastCertData;
  const shareUrl = 'https://it-quiz-dd25e.web.app';
  const text = `I just scored ${d.pct}% (${d.score}/${d.total}) on the ${d.trackDisplay} simulation using IT Pro CertEngine! #ITCertifications #Cloud #Networking\n\nTry it here: ${shareUrl}`;
  const url = `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(text)}`;
  window.open(url, '_blank', 'noopener,noreferrer');
}

function handleLinkedInAddProfile() {
  if (!state.lastCertData) return;
  const d = state.lastCertData;
  const params = new URLSearchParams({
    startTask: 'CERTIFICATION_NAME',
    name: `${d.trackDisplay} Readiness (${d.pct}%)`,
    organizationName: 'IT Pro CertEngine',
    issueYear: String(d.issueYear),
    issueMonth: String(d.issueMonth),
    certUrl: 'https://it-quiz-dd25e.web.app',
    certId: d.certId
  });
  window.open(`https://www.linkedin.com/profile/add?${params.toString()}`, '_blank', 'noopener,noreferrer');
}

init();
