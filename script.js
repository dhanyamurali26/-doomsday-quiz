// ============================================================================
// DOOMSDAY: Are You Ready? — Main Quiz Engine, Audio & Visual Effects
// Plain JavaScript (no frameworks) with beginner-friendly comments.
// ============================================================================

(function () {
  "use strict";

  // --------------------------------------------------------------------------
  // 1. Constants & LocalStorage Keys
  // --------------------------------------------------------------------------
  const TIME_PER_QUESTION = 15; // seconds allowed per question
  const FINAL_EXAM_COUNT = 15; // number of random questions in Final Exam mode
  const STORAGE_HIGHSCORES_KEY = "doomsday_quiz_highscores_v1";
  const STORAGE_MUTE_KEY = "doomsday_quiz_muted_v1";
  const STORAGE_PLAYER_NAME_KEY = "doomsday_quiz_player_name_v1";
  const STORAGE_LEADERBOARD_KEY = "doomsday_quiz_leaderboard_v1";
  const MAX_LEADERBOARD_ENTRIES = 50;
  const LEADERBOARD_DISPLAY_LIMIT = 10;
  const OPTION_LETTERS = ["A", "B", "C", "D"];

  // Supabase Public REST API Configuration (protected by Row-Level Security)
  const SUPABASE_URL = "https://tauqgquwcnqkuwjwvfjf.supabase.co";
  const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_twRJ2eDlAvHKwVl_pKEz6w_Wkp5ef-R";
  const SUPABASE_LEADERBOARD_ENDPOINT = `${SUPABASE_URL}/rest/v1/leaderboard`;

  const LEADERBOARD_FILTERS = [
    { id: "all", label: "All Trials" },
    { id: "avengers", label: "Infinity Saga" },
    { id: "multiverse", label: "Multiverse" },
    { id: "f4xmen", label: "F4 & X-Men" },
    { id: "doom", label: "Doctor Doom" },
    { id: "final_exam", label: "Final Exam" }
  ];

  // --------------------------------------------------------------------------
  // 2. DOM Element References
  // --------------------------------------------------------------------------
  const appShell = document.getElementById("app-shell");
  const correctFlashEl = document.getElementById("correct-flash");

  // Screens
  const startScreen = document.getElementById("start-screen");
  const questionScreen = document.getElementById("question-screen");
  const resultScreen = document.getElementById("result-screen");

  // Header controls
  const brandHomeBtn = document.getElementById("brand-home-btn");
  const muteBtn = document.getElementById("mute-btn");
  const muteIcon = document.getElementById("mute-icon");
  const muteLabel = document.getElementById("mute-label");

  // Start Screen Player Name & Leaderboard Elements
  const playerNameInput = document.getElementById("player-name-input");
  const nameError = document.getElementById("name-error");
  const startLbFilters = document.getElementById("start-lb-filters");
  const startLbList = document.getElementById("start-lb-list");

  // Question Screen HUD & Elements
  const hudPlayer = document.getElementById("hud-player");
  const hudCategory = document.getElementById("hud-category");
  const hudProgress = document.getElementById("hud-progress");
  const hudScore = document.getElementById("hud-score");
  const hudStreak = document.getElementById("hud-streak");
  const hudTimer = document.getElementById("hud-timer");
  const progressFill = document.getElementById("progress-fill");
  const timerFill = document.getElementById("timer-fill");
  const questionSourceBadge = document.getElementById("question-source-badge");
  const questionTextEl = document.getElementById("question-text");
  const optionsGrid = document.getElementById("options-grid");
  const factBanner = document.getElementById("fact-banner");
  const answerVerdict = document.getElementById("answer-verdict");
  const funFactText = document.getElementById("fun-fact-text");
  const nextBtn = document.getElementById("next-btn");

  // Result Screen Elements
  const newRecordPill = document.getElementById("new-record-pill");
  const resultPlayerName = document.getElementById("result-player-name");
  const resultCategoryName = document.getElementById("result-category-name");
  const rankEmblem = document.getElementById("rank-emblem");
  const rankTitleEl = document.getElementById("rank-title");
  const rankFlavorEl = document.getElementById("rank-flavor");
  const finalScoreEl = document.getElementById("final-score");
  const finalAccuracyEl = document.getElementById("final-accuracy");
  const finalStreakEl = document.getElementById("final-streak");
  const finalHighscoreEl = document.getElementById("final-highscore");
  const playAgainBtn = document.getElementById("play-again-btn");
  const shareScoreBtn = document.getElementById("share-score-btn");
  const changeCatBtn = document.getElementById("change-cat-btn");
  const shareToast = document.getElementById("share-toast");
  const resultLbFilters = document.getElementById("result-lb-filters");
  const resultLbList = document.getElementById("result-lb-list");
  const resultLbPosition = document.getElementById("result-lb-position");

  // --------------------------------------------------------------------------
  // 3. Quiz State
  // --------------------------------------------------------------------------
  let startLeaderboardFilter = "all";
  let resultLeaderboardFilter = "all";
  let latestLeaderboardEntryId = null;
  let leaderboardEntries = loadLocalLeaderboard();

  let quizState = {
    playerName: "",
    categoryId: null,
    categoryLabel: "",
    questions: [],
    currentIndex: 0,
    score: 0,
    correctCount: 0,
    streak: 0,
    bestStreak: 0,
    timeLeft: TIME_PER_QUESTION,
    timerInterval: null,
    answered: false,
    lastRankTitle: ""
  };

  // --------------------------------------------------------------------------
  // 4. Web Audio Synthesizer (Zero External Audio Dependencies)
  // --------------------------------------------------------------------------
  let audioCtx = null;
  let isMuted = loadMutePreference();

  function loadMutePreference() {
    try {
      return localStorage.getItem(STORAGE_MUTE_KEY) === "true";
    } catch {
      return false;
    }
  }

  function saveMutePreference(muted) {
    try {
      localStorage.setItem(STORAGE_MUTE_KEY, String(muted));
    } catch {
      // Ignore storage errors in restricted browsing modes
    }
  }

  function updateMuteUI() {
    muteBtn.setAttribute("aria-pressed", String(isMuted));
    muteBtn.classList.toggle("muted", isMuted);
    muteIcon.textContent = isMuted ? "🔇" : "🔊";
    muteLabel.textContent = isMuted ? "MUTED" : "SFX ON";
  }

  function getAudioContext() {
    if (isMuted) return null;
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        audioCtx = new AudioContextClass();
      }
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  // Helper to play a short synthesized tone
  function playTone(freq, duration, type = "sine", volume = 0.08, delay = 0) {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  const sfx = {
    click: () => playTone(520, 0.07, "triangle", 0.05),
    correct: () => {
      playTone(523.25, 0.14, "triangle", 0.09, 0);     // C5
      playTone(659.25, 0.16, "triangle", 0.09, 0.07);  // E5
      playTone(783.99, 0.24, "sine", 0.1, 0.14);       // G5
    },
    wrong: () => {
      playTone(185, 0.2, "sawtooth", 0.07, 0);
      playTone(138, 0.28, "sawtooth", 0.07, 0.12);
    },
    tick: () => playTone(880, 0.045, "square", 0.025),
    victory: () => {
      playTone(392.0, 0.15, "triangle", 0.08, 0);      // G4
      playTone(493.88, 0.15, "triangle", 0.08, 0.1);   // B4
      playTone(587.33, 0.18, "triangle", 0.09, 0.2);   // D5
      playTone(783.99, 0.42, "sine", 0.11, 0.31);      // G5
    }
  };

  // --------------------------------------------------------------------------
  // 5. High Score Storage Helpers (localStorage)
  // --------------------------------------------------------------------------
  function loadHighScores() {
    try {
      const raw = localStorage.getItem(STORAGE_HIGHSCORES_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  function saveHighScore(categoryId, score) {
    const scores = loadHighScores();
    const prev = Number(scores[categoryId] || 0);
    const isNewRecord = score > prev;
    if (isNewRecord) {
      scores[categoryId] = score;
      try {
        localStorage.setItem(STORAGE_HIGHSCORES_KEY, JSON.stringify(scores));
      } catch {
        // Ignore storage write failure
      }
    }
    return {
      bestScore: Math.max(prev, score),
      isNewRecord
    };
  }

  function renderStartHighScores() {
    const scores = loadHighScores();
    document.querySelectorAll("[data-highscore]").forEach((el) => {
      const catId = el.getAttribute("data-highscore");
      const best = Number(scores[catId] || 0);
      el.textContent = `${best.toLocaleString()} pts`;
    });
  }

  // --------------------------------------------------------------------------
  // 5B. Player Name & Leaderboard Storage Helpers (localStorage)
  // --------------------------------------------------------------------------
  function loadSavedPlayerName() {
    try {
      return localStorage.getItem(STORAGE_PLAYER_NAME_KEY) || "";
    } catch {
      return "";
    }
  }

  function savePlayerName(name) {
    try {
      localStorage.setItem(STORAGE_PLAYER_NAME_KEY, name);
    } catch {
      // Ignore storage write failure
    }
  }

  function getValidatedPlayerName() {
    const trimmed = playerNameInput.value.trim();
    if (!trimmed) {
      nameError.classList.remove("hidden");
      playerNameInput.classList.remove("invalid");
      void playerNameInput.offsetWidth;
      playerNameInput.classList.add("invalid");
      playerNameInput.focus();
      sfx.wrong();
      return null;
    }

    nameError.classList.add("hidden");
    playerNameInput.classList.remove("invalid");
    savePlayerName(trimmed);
    return trimmed;
  }

  function loadLocalLeaderboard() {
    try {
      const raw = localStorage.getItem(STORAGE_LEADERBOARD_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? sortLeaderboardEntries(parsed) : [];
    } catch {
      return [];
    }
  }

  function saveLocalLeaderboard(entries) {
    try {
      localStorage.setItem(STORAGE_LEADERBOARD_KEY, JSON.stringify(entries));
    } catch {
      // Ignore storage write failure
    }
  }

  function sortLeaderboardEntries(entries) {
    return [...entries].sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (b.accuracyPct !== a.accuracyPct) return b.accuracyPct - a.accuracyPct;
      if (b.bestStreak !== a.bestStreak) return b.bestStreak - a.bestStreak;
      return b.timestamp - a.timestamp;
    });
  }

  function mapSupabaseRow(row) {
    return {
      id: row.id,
      name: row.player_name,
      categoryId: row.category_id,
      categoryLabel: row.category_label,
      shortCategory: row.short_category,
      score: Number(row.score || 0),
      correctCount: Number(row.correct_count || 0),
      total: Number(row.total_questions || 10),
      accuracyPct: Number(row.accuracy_pct || 0),
      rankTitle: row.rank_title,
      bestStreak: Number(row.best_streak || 0),
      timestamp: row.created_at ? new Date(row.created_at).getTime() : Date.now()
    };
  }

  function getSupabaseHeaders(extra = {}) {
    return {
      apikey: SUPABASE_PUBLISHABLE_KEY,
      ...extra
    };
  }

  async function syncLeaderboardFromServer() {
    try {
      const query =
        "select=id,player_name,category_id,category_label,short_category," +
        "score,correct_count,total_questions,accuracy_pct,rank_title,best_streak,created_at" +
        "&order=score.desc,accuracy_pct.desc,best_streak.desc,created_at.desc" +
        `&limit=${MAX_LEADERBOARD_ENTRIES}`;

      const response = await fetch(`${SUPABASE_LEADERBOARD_ENDPOINT}?${query}`, {
        headers: getSupabaseHeaders(),
        cache: "no-store"
      });
      if (!response.ok) return;
      const rows = await response.json();
      if (Array.isArray(rows)) {
        leaderboardEntries = sortLeaderboardEntries(rows.map(mapSupabaseRow));
        saveLocalLeaderboard(leaderboardEntries);
        renderAllLeaderboards();
      }
    } catch {
      // Fall back gracefully to cached localStorage entries if offline
    }
  }

  async function addLeaderboardEntry(entry) {
    // Save immediately to local cache so UI updates even if offline
    leaderboardEntries = sortLeaderboardEntries([...leaderboardEntries, entry]).slice(
      0,
      MAX_LEADERBOARD_ENTRIES
    );
    saveLocalLeaderboard(leaderboardEntries);

    let activeEntryId = entry.id;
    let overallPos = leaderboardEntries.findIndex((item) => item.id === activeEntryId) + 1;

    try {
      const payload = {
        player_name: entry.name,
        category_id: entry.categoryId,
        category_label: entry.categoryLabel,
        short_category: entry.shortCategory,
        score: entry.score,
        correct_count: entry.correctCount,
        total_questions: entry.total,
        accuracy_pct: entry.accuracyPct,
        rank_title: entry.rankTitle,
        best_streak: entry.bestStreak
      };

      const response = await fetch(SUPABASE_LEADERBOARD_ENDPOINT, {
        method: "POST",
        headers: getSupabaseHeaders({
          "Content-Type": "application/json",
          Prefer: "return=representation"
        }),
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        const insertedRows = await response.json();
        if (Array.isArray(insertedRows) && insertedRows[0] && insertedRows[0].id) {
          activeEntryId = insertedRows[0].id;
          latestLeaderboardEntryId = activeEntryId;
        }
        await syncLeaderboardFromServer();
        const serverIndex = leaderboardEntries.findIndex((item) => item.id === activeEntryId);
        if (serverIndex >= 0) {
          overallPos = serverIndex + 1;
        }
      }
    } catch {
      // Offline fallback already persisted in localStorage
    }

    return overallPos > 0 ? overallPos : null;
  }

  function renderLeaderboardSection(listEl, filtersEl, activeFilter, onSelectFilter, highlightId) {
    // Render category filter pills
    filtersEl.innerHTML = "";
    LEADERBOARD_FILTERS.forEach((filter) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "lb-filter-btn" + (filter.id === activeFilter ? " active" : "");
      btn.textContent = filter.label;
      btn.addEventListener("click", () => {
        sfx.click();
        onSelectFilter(filter.id);
      });
      filtersEl.appendChild(btn);
    });

    // Filter and sort leaderboard entries
    const allEntries = sortLeaderboardEntries(leaderboardEntries);
    const filtered =
      activeFilter === "all"
        ? allEntries
        : allEntries.filter((item) => item.categoryId === activeFilter);
    const visible = filtered.slice(0, LEADERBOARD_DISPLAY_LIMIT);

    listEl.innerHTML = "";
    if (visible.length === 0) {
      const empty = document.createElement("div");
      empty.className = "lb-empty";
      empty.textContent = "No challengers recorded yet. Complete a trial to claim #1!";
      listEl.appendChild(empty);
      return;
    }

    visible.forEach((item, index) => {
      const position = index + 1;
      const standingTitle = getLeaderboardStandingTitle(position, item);
      const isSupreme = position === 1 && Number(item.score) > 0;

      const row = document.createElement("div");
      row.className =
        "lb-row" +
        (item.id === highlightId ? " is-current" : "") +
        (isSupreme ? " is-supreme" : "");

      const posEl = document.createElement("span");
      posEl.className = "lb-pos" + (position <= 3 ? ` top-${position}` : "");
      posEl.textContent = position === 1 ? "👑 #1" : `#${position}`;

      const playerCol = document.createElement("div");
      playerCol.className = "lb-player";
      const nameEl = document.createElement("span");
      nameEl.className = "lb-player-name";
      nameEl.textContent = item.name;
      const rankEl = document.createElement("span");
      rankEl.className = "lb-player-rank";
      rankEl.textContent = standingTitle;
      playerCol.append(nameEl, rankEl);

      const trialEl = document.createElement("span");
      trialEl.className = "lb-trial";
      trialEl.textContent = item.shortCategory || item.categoryLabel;

      const scoreCol = document.createElement("div");
      scoreCol.className = "lb-score-col";
      const scoreEl = document.createElement("span");
      scoreEl.className = "lb-score";
      scoreEl.textContent = `${Number(item.score).toLocaleString()} pts`;
      const accEl = document.createElement("span");
      accEl.className = "lb-acc";
      accEl.textContent = `${item.correctCount}/${item.total} (${item.accuracyPct}%)`;
      scoreCol.append(scoreEl, accEl);

      row.append(posEl, playerCol, trialEl, scoreCol);
      listEl.appendChild(row);
    });
  }

  function renderAllLeaderboards() {
    renderLeaderboardSection(
      startLbList,
      startLbFilters,
      startLeaderboardFilter,
      (newFilter) => {
        startLeaderboardFilter = newFilter;
        renderAllLeaderboards();
      },
      latestLeaderboardEntryId
    );

    renderLeaderboardSection(
      resultLbList,
      resultLbFilters,
      resultLeaderboardFilter,
      (newFilter) => {
        resultLeaderboardFilter = newFilter;
        renderAllLeaderboards();
      },
      latestLeaderboardEntryId
    );
  }

  // --------------------------------------------------------------------------
  // 6. Utility Functions (Fisher-Yates Shuffle, Screen Switcher, Ranks)
  // --------------------------------------------------------------------------
  function shuffleArray(items) {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function showScreen(targetScreen) {
    [startScreen, questionScreen, resultScreen].forEach((screen) => {
      screen.classList.remove("active");
    });
    targetScreen.classList.add("active");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Exclusive leaderboard title: only #1 holds "Sorcerer Supreme"; everyone below gets lower titles
  function getLeaderboardStandingTitle(position, entry) {
    if (Number(entry.score) <= 0) return "Variant Nobody Knows";
    if (position === 1) return "Sorcerer Supreme";
    if (position === 2) return "Multiverse Master";
    if (position === 3) return "Avengers Initiative";
    if (position <= 6) return "Fresh Recruit";
    return "Variant Nobody Knows";
  }

  // Maps percentage accuracy to Doom-themed ranks; "Sorcerer Supreme" is reserved exclusively for #1 overall
  function getRankForAccuracy(percent, isFirstOverall = false) {
    if (isFirstOverall && percent > 0) {
      return {
        title: "Sorcerer Supreme",
        emblem: "👁️‍🗨️",
        flavor: "You hold #1 on the global leaderboard! Both Victor von Doom and the Vishanti bow to you."
      };
    }
    if (percent >= 70) {
      return {
        title: "Multiverse Master",
        emblem: "🌀",
        flavor: "Incursions hold no secrets from you—only the #1 Sorcerer Supreme stands above you."
      };
    }
    if (percent >= 50) {
      return {
        title: "Avengers Initiative",
        emblem: "🛡️",
        flavor: "Solid tactical knowledge—Earth's Mightiest Heroes can count on you."
      };
    }
    if (percent >= 30) {
      return {
        title: "Fresh Recruit",
        emblem: "⚡",
        flavor: "You survived the briefing, though Castle Doom demands sharper study."
      };
    }
    return {
      title: "Variant Nobody Knows",
      emblem: "💀",
      flavor: "The TVA nearly pruned your timeline. Brush up on the archives and try again!"
    };
  }

  // --------------------------------------------------------------------------
  // 7. Quiz Initialization & Question Flow
  // --------------------------------------------------------------------------
  function buildQuestionSet(categoryId) {
    if (categoryId === "final_exam") {
      // Combine all questions across all categories, tagging each with its source title
      const allPool = [];
      Object.values(QUIZ_CATEGORIES).forEach((cat) => {
        cat.questions.forEach((q) => {
          allPool.push({
            ...q,
            sourceTitle: cat.shortTitle
          });
        });
      });
      return shuffleArray(allPool).slice(0, FINAL_EXAM_COUNT);
    }

    const category = QUIZ_CATEGORIES[categoryId];
    return shuffleArray(category.questions).map((q) => ({
      ...q,
      sourceTitle: category.shortTitle
    }));
  }

  function startQuiz(categoryId, overrideName) {
    const playerName = overrideName || getValidatedPlayerName();
    if (!playerName) return;

    sfx.click();
    stopTimer();

    const isExam = categoryId === "final_exam";
    const categoryLabel = isExam
      ? "Doomsday Final Exam"
      : QUIZ_CATEGORIES[categoryId].title;

    quizState = {
      playerName,
      categoryId,
      categoryLabel,
      questions: buildQuestionSet(categoryId),
      currentIndex: 0,
      score: 0,
      correctCount: 0,
      streak: 0,
      bestStreak: 0,
      timeLeft: TIME_PER_QUESTION,
      timerInterval: null,
      answered: false,
      lastRankTitle: ""
    };

    hudPlayer.textContent = playerName;
    hudCategory.textContent = isExam
      ? "Final Exam"
      : QUIZ_CATEGORIES[categoryId].shortTitle;
    updateLiveHUD();
    showScreen(questionScreen);
    renderCurrentQuestion();
  }

  function updateLiveHUD() {
    const total = quizState.questions.length;
    const currentNum = Math.min(quizState.currentIndex + 1, total);

    hudProgress.textContent = `${currentNum} / ${total}`;
    hudScore.textContent = quizState.score.toLocaleString();
    hudStreak.textContent = `🔥 ${quizState.streak}`;

    const progressPct = (quizState.currentIndex / total) * 100;
    progressFill.style.width = `${progressPct}%`;
  }

  function renderCurrentQuestion() {
    stopTimer();
    quizState.answered = false;
    quizState.timeLeft = TIME_PER_QUESTION;

    const currentQ = quizState.questions[quizState.currentIndex];
    const total = quizState.questions.length;

    updateLiveHUD();
    questionSourceBadge.textContent = currentQ.sourceTitle;
    questionTextEl.textContent = currentQ.question;

    // Hide the fun-fact banner until the player answers
    factBanner.classList.add("hidden");
    factBanner.classList.remove("wrong-state");

    // Shuffle options fresh for every single question
    const shuffledOptions = shuffleArray(currentQ.options);
    optionsGrid.innerHTML = "";

    shuffledOptions.forEach((optionText, index) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "option-btn";
      btn.dataset.option = optionText;
      btn.innerHTML = `
        <span class="option-key">${OPTION_LETTERS[index]}</span>
        <span class="option-label"></span>
      `;
      btn.querySelector(".option-label").textContent = optionText;
      btn.addEventListener("click", () => handleAnswer(optionText, btn));
      optionsGrid.appendChild(btn);
    });

    // Update Next button label for the last question
    nextBtn.textContent =
      quizState.currentIndex === total - 1
        ? "Reveal Final Verdict →"
        : "Next Question →";

    startTimer();
  }

  // --------------------------------------------------------------------------
  // 8. 15-Second Countdown Timer
  // --------------------------------------------------------------------------
  function startTimer() {
    updateTimerUI();
    quizState.timerInterval = setInterval(() => {
      quizState.timeLeft -= 1;
      updateTimerUI();

      if (quizState.timeLeft > 0 && quizState.timeLeft <= 5) {
        sfx.tick();
      }

      if (quizState.timeLeft <= 0) {
        stopTimer();
        handleTimeOut();
      }
    }, 1000);
  }

  function stopTimer() {
    if (quizState.timerInterval) {
      clearInterval(quizState.timerInterval);
      quizState.timerInterval = null;
    }
  }

  function updateTimerUI() {
    const t = Math.max(0, quizState.timeLeft);
    hudTimer.textContent = `${t}s`;

    const pct = (t / TIME_PER_QUESTION) * 100;
    timerFill.style.width = `${pct}%`;

    const isWarning = t <= 8 && t > 4;
    const isDanger = t <= 4;

    hudTimer.classList.toggle("warning", isWarning);
    hudTimer.classList.toggle("danger", isDanger);
    timerFill.classList.toggle("warning", isWarning);
    timerFill.classList.toggle("danger", isDanger);
  }

  // --------------------------------------------------------------------------
  // 9. Answer Evaluation, Screen Shake, Green Flash & Fun Fact
  // --------------------------------------------------------------------------
  function handleAnswer(selectedOption, clickedBtn) {
    if (quizState.answered) return;
    quizState.answered = true;
    stopTimer();

    const currentQ = quizState.questions[quizState.currentIndex];
    const isCorrect = selectedOption === currentQ.answer;

    revealOptionStates(currentQ.answer, clickedBtn);

    if (isCorrect) {
      quizState.correctCount += 1;
      quizState.streak += 1;
      quizState.bestStreak = Math.max(quizState.bestStreak, quizState.streak);

      // Base 100 + time bonus + streak bonus
      const speedBonus = Math.round(quizState.timeLeft * 3);
      const streakBonus = (quizState.streak - 1) * 15;
      const earned = 100 + speedBonus + streakBonus;
      quizState.score += earned;

      sfx.correct();
      triggerGreenFlash();

      answerVerdict.textContent = `VERIFIED // +${earned} PTS`;
      factBanner.classList.remove("wrong-state");
    } else {
      quizState.streak = 0;
      sfx.wrong();
      triggerScreenShake();

      answerVerdict.textContent = `INCORRECT // DOOM PREVAILS`;
      factBanner.classList.add("wrong-state");
    }

    showFunFact(currentQ.funFact);
    updateLiveHUD();
  }

  function handleTimeOut() {
    if (quizState.answered) return;
    quizState.answered = true;
    quizState.streak = 0;

    const currentQ = quizState.questions[quizState.currentIndex];
    revealOptionStates(currentQ.answer, null);

    sfx.wrong();
    triggerScreenShake();

    answerVerdict.textContent = "TIME EXPIRED // TIMELINE COLLAPSED";
    factBanner.classList.add("wrong-state");
    showFunFact(currentQ.funFact);
    updateLiveHUD();
  }

  function revealOptionStates(correctAnswer, clickedBtn) {
    const buttons = optionsGrid.querySelectorAll(".option-btn");
    buttons.forEach((btn) => {
      btn.disabled = true;
      const optionVal = btn.dataset.option;

      if (optionVal === correctAnswer) {
        btn.classList.add("correct");
      } else if (btn === clickedBtn) {
        btn.classList.add("wrong");
      } else {
        btn.classList.add("dimmed");
      }
    });
  }

  function showFunFact(funFact) {
    funFactText.textContent = `Fun Fact: ${funFact}`;
    factBanner.classList.remove("hidden");
  }

  function triggerGreenFlash() {
    correctFlashEl.classList.remove("active");
    // Force reflow so rapid consecutive flashes replay cleanly
    void correctFlashEl.offsetWidth;
    correctFlashEl.classList.add("active");
  }

  function triggerScreenShake() {
    appShell.classList.remove("shake-wrong");
    void appShell.offsetWidth;
    appShell.classList.add("shake-wrong");
  }

  function advanceQuestion() {
    sfx.click();
    quizState.currentIndex += 1;

    if (quizState.currentIndex >= quizState.questions.length) {
      finishQuiz();
    } else {
      renderCurrentQuestion();
    }
  }

  // --------------------------------------------------------------------------
  // 10. Result Screen, Rank Calculation & Share Score
  // --------------------------------------------------------------------------
  async function finishQuiz() {
    stopTimer();
    progressFill.style.width = "100%";

    const total = quizState.questions.length;
    const accuracyPct = Math.round((quizState.correctCount / total) * 100);
    const rank = getRankForAccuracy(accuracyPct);
    quizState.lastRankTitle = rank.title;

    const { bestScore, isNewRecord } = saveHighScore(
      quizState.categoryId,
      quizState.score
    );

    const entryId = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const shortCategory =
      quizState.categoryId === "final_exam"
        ? "Final Exam"
        : QUIZ_CATEGORIES[quizState.categoryId].shortTitle;

    latestLeaderboardEntryId = entryId;
    resultLeaderboardFilter = "all";

    resultPlayerName.textContent = quizState.playerName.toUpperCase();
    resultCategoryName.textContent = quizState.categoryLabel;
    rankEmblem.textContent = rank.emblem;
    rankTitleEl.textContent = rank.title;
    rankFlavorEl.textContent = rank.flavor;

    finalScoreEl.textContent = `${quizState.score.toLocaleString()} pts`;
    finalAccuracyEl.textContent = `${quizState.correctCount} / ${total} (${accuracyPct}%)`;
    finalStreakEl.textContent = `🔥 ${quizState.bestStreak}`;
    finalHighscoreEl.textContent = `${bestScore.toLocaleString()} pts`;

    newRecordPill.classList.toggle("hidden", !isNewRecord || quizState.score === 0);
    shareToast.classList.add("hidden");

    renderStartHighScores();
    showScreen(resultScreen);

    sfx.victory();
    launchEnergyBurst(accuracyPct >= 50 ? 110 : 55);

    const overallPos = await addLeaderboardEntry({
      id: entryId,
      name: quizState.playerName,
      categoryId: quizState.categoryId,
      categoryLabel: quizState.categoryLabel,
      shortCategory,
      score: quizState.score,
      correctCount: quizState.correctCount,
      total,
      accuracyPct,
      rankTitle: rank.title,
      bestStreak: quizState.bestStreak,
      timestamp: Date.now()
    });

    // Promote to "Sorcerer Supreme" exclusively if this run took #1 overall with a positive score
    const finalRank = getRankForAccuracy(
      accuracyPct,
      overallPos === 1 && quizState.score > 0
    );
    quizState.lastRankTitle = finalRank.title;
    rankEmblem.textContent = finalRank.emblem;
    rankTitleEl.textContent = finalRank.title;
    rankFlavorEl.textContent = finalRank.flavor;

    resultLbPosition.textContent = overallPos ? `#${overallPos} Overall` : "Ranked";
    renderAllLeaderboards();
  }

  function shareScore() {
    sfx.click();
    const total = quizState.questions.length;
    const shareText =
      `DOOMSDAY: Are You Ready? 🛡️\n` +
      `Challenger: ${quizState.playerName}\n` +
      `Category: ${quizState.categoryLabel}\n` +
      `Rank: ${quizState.lastRankTitle}\n` +
      `Score: ${quizState.score.toLocaleString()} pts (${quizState.correctCount}/${total} correct, Best Streak: ${quizState.bestStreak})\n` +
      `Doom is coming. Can you beat my score?`;

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(shareText)
        .then(() => showShareToast("Score report copied to clipboard!"))
        .catch(() => fallbackCopyText(shareText));
    } else {
      fallbackCopyText(shareText);
    }
  }

  function fallbackCopyText(text) {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    try {
      document.execCommand("copy");
      showShareToast("Score report copied to clipboard!");
    } catch {
      showShareToast("Copy failed—screenshot your rank to share!");
    }
    document.body.removeChild(textarea);
  }

  function showShareToast(message) {
    shareToast.textContent = message;
    shareToast.classList.remove("hidden");
    setTimeout(() => {
      shareToast.classList.add("hidden");
    }, 3000);
  }

  // --------------------------------------------------------------------------
  // 11. Event Listeners & Keyboard Shortcuts
  // --------------------------------------------------------------------------
  document.querySelectorAll("[data-category]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const catId = btn.getAttribute("data-category");
      startQuiz(catId);
    });
  });

  nextBtn.addEventListener("click", advanceQuestion);

  playerNameInput.addEventListener("input", () => {
    if (playerNameInput.value.trim()) {
      nameError.classList.add("hidden");
      playerNameInput.classList.remove("invalid");
    }
  });

  playAgainBtn.addEventListener("click", () => {
    if (quizState.categoryId) {
      startQuiz(quizState.categoryId, quizState.playerName);
    }
  });

  shareScoreBtn.addEventListener("click", shareScore);

  changeCatBtn.addEventListener("click", () => {
    sfx.click();
    stopTimer();
    renderStartHighScores();
    syncLeaderboardFromServer();
    showScreen(startScreen);
  });

  brandHomeBtn.addEventListener("click", () => {
    sfx.click();
    stopTimer();
    renderStartHighScores();
    syncLeaderboardFromServer();
    showScreen(startScreen);
  });

  muteBtn.addEventListener("click", () => {
    isMuted = !isMuted;
    saveMutePreference(isMuted);
    updateMuteUI();
    if (!isMuted) {
      sfx.click();
    }
  });

  // Keyboard support during Question Screen (1-4 / A-D to answer, Enter/Space for Next)
  document.addEventListener("keydown", (event) => {
    if (!questionScreen.classList.contains("active")) return;

    const key = event.key.toLowerCase();
    const keyMap = { "1": 0, "2": 1, "3": 2, "4": 3, a: 0, b: 1, c: 2, d: 3 };

    if (!quizState.answered && key in keyMap) {
      const buttons = optionsGrid.querySelectorAll(".option-btn");
      const targetBtn = buttons[keyMap[key]];
      if (targetBtn && !targetBtn.disabled) {
        targetBtn.click();
      }
    } else if (quizState.answered && (key === "enter" || key === " ")) {
      event.preventDefault();
      advanceQuestion();
    }
  });

  // --------------------------------------------------------------------------
  // 12. Animated Background Canvas (Multiverse Collapse, Particles & Cracks)
  // --------------------------------------------------------------------------
  function initAnimatedBackground() {
    const canvas = document.getElementById("bg-canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    window.addEventListener("resize", () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    // Floating green Doom-energy particles
    const particles = Array.from({ length: 58 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 2.2 + 0.7,
      vy: -(Math.random() * 0.45 + 0.15),
      vx: (Math.random() - 0.5) * 0.28,
      alpha: Math.random() * 0.55 + 0.2
    }));

    // Drifting multiverse glitch / reality crack lines
    const cracks = Array.from({ length: 9 }, () => createCrack(width, height));

    function createCrack(w, h) {
      const segments = [];
      let cx = Math.random() * w;
      let cy = Math.random() * h;
      const segCount = 5 + Math.floor(Math.random() * 4);
      for (let i = 0; i < segCount; i++) {
        cx += (Math.random() - 0.5) * 75;
        cy += (Math.random() - 0.35) * 65;
        segments.push({ x: cx, y: cy });
      }
      return {
        segments,
        vx: (Math.random() - 0.5) * 0.18,
        vy: (Math.random() - 0.5) * 0.14,
        alpha: Math.random() * 0.22 + 0.08,
        phase: Math.random() * Math.PI * 2
      };
    }

    let time = 0;

    function animate() {
      time += 0.012;
      ctx.clearRect(0, 0, width, height);

      // 1. Slowly pulsing "multiverse collapse" core & incursion rings
      const cx = width * 0.5;
      const cy = height * 0.46;
      const maxR = Math.max(width, height) * 0.58;
      const pulse = 0.5 + 0.5 * Math.sin(time * 0.9);

      const radial = ctx.createRadialGradient(cx, cy, 10, cx, cy, maxR);
      radial.addColorStop(0, `rgba(46, 139, 87, ${0.14 + pulse * 0.08})`);
      radial.addColorStop(0.45, `rgba(24, 72, 48, ${0.08 + pulse * 0.04})`);
      radial.addColorStop(1, "rgba(4, 7, 6, 0)");
      ctx.fillStyle = radial;
      ctx.fillRect(0, 0, width, height);

      // Expanding collapse rings
      for (let r = 0; r < 3; r++) {
        const progress = ((time * 0.12 + r * 0.33) % 1);
        const radius = 80 + progress * maxR * 0.85;
        const ringAlpha = (1 - progress) * 0.16;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(74, 222, 128, ${ringAlpha})`;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }

      // 2. Drifting reality crack / glitch lines
      cracks.forEach((crack) => {
        const flicker = 0.65 + 0.35 * Math.sin(time * 2.2 + crack.phase);
        ctx.beginPath();
        crack.segments.forEach((pt, idx) => {
          pt.x += crack.vx;
          pt.y += crack.vy;
          if (idx === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        });
        ctx.strokeStyle = `rgba(74, 222, 128, ${crack.alpha * flicker})`;
        ctx.lineWidth = 1.1;
        ctx.stroke();

        // Wrap crack back if it drifts far off-screen
        const first = crack.segments[0];
        if (first.x < -160 || first.x > width + 160 || first.y < -160 || first.y > height + 160) {
          Object.assign(crack, createCrack(width, height));
        }
      });

      // 3. Floating green energy particles
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;

        if (p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(74, 222, 128, ${p.alpha})`;
        ctx.fill();
      });

      requestAnimationFrame(animate);
    }

    animate();
  }

  // --------------------------------------------------------------------------
  // 13. Result Screen Green-Energy & Silver Confetti Burst
  // --------------------------------------------------------------------------
  function launchEnergyBurst(count) {
    const canvas = document.getElementById("burst-canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ["#4ade80", "#2e8b57", "#a7f3d0", "#e2e8f0", "#94a3a0"];
    const originX = canvas.width * 0.5;
    const originY = canvas.height * 0.42;

    const sparks = Array.from({ length: count }, () => {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 7.5 + 2.5;
      return {
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.2,
        size: Math.random() * 5 + 2.5,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 1,
        decay: Math.random() * 0.015 + 0.01
      };
    });

    function drawBurst() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;

      sparks.forEach((s) => {
        if (s.life <= 0) return;
        alive = true;
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.14; // subtle gravity
        s.vx *= 0.985;
        s.life -= s.decay;

        ctx.save();
        ctx.globalAlpha = Math.max(0, s.life);
        ctx.fillStyle = s.color;
        ctx.fillRect(s.x, s.y, s.size, s.size * 0.7);
        ctx.restore();
      });

      if (alive) {
        requestAnimationFrame(drawBurst);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }

    drawBurst();
  }

  // --------------------------------------------------------------------------
  // 14. Boot Application
  // --------------------------------------------------------------------------
  playerNameInput.value = loadSavedPlayerName();
  updateMuteUI();
  renderStartHighScores();
  renderAllLeaderboards();
  syncLeaderboardFromServer();
  initAnimatedBackground();
})();
