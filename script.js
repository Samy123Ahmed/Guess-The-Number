/**
 * ========================================================
 * Guess The Number - Ultimate Edition Pro 🚀
 * ========================================================
 */

// 1. حالة اللعبة والمتغيرات (State)
const gameState = {
  secretNumber: 0,
  score: 15,
  maxScore: 15,
  highScore: Number(localStorage.getItem('gtm_highScore')) || 0,
  coins: Number(localStorage.getItem('gtm_coins')) || 0,
  xp: Number(localStorage.getItem('gtm_xp')) || 0,
  level: Number(localStorage.getItem('gtm_level')) || 1,
  difficulty: 'medium',
  maxRange: 50,
  soundEnabled: localStorage.getItem('gtm_sound') !== 'false',
  darkMode: localStorage.getItem('gtm_dark') !== 'false',
  isPlaying: true
};

// 2. العناصر من الـ DOM
const DOM = {
  body: document.body,
  guessInput: document.getElementById('guessInput'),
  checkBtn: document.getElementById('checkBtn'),
  againBtn: document.getElementById('againBtn'),
  hintBtn: document.getElementById('hintBtn'),
  messageEl: document.getElementById('message'),
  numberEl: document.getElementById('number'),
  scoreEl: document.getElementById('score'),
  coinsEl: document.getElementById('coins'),
  playerLevelEl: document.getElementById('playerLevel'),
  bestScoreEl: document.getElementById('bestScore'),
  xpBarEl: document.getElementById('xpBar'),
  rangeMinEl: document.getElementById('rangeMin'),
  rangeMaxEl: document.getElementById('rangeMax'),
  difficultySelect: document.getElementById('difficulty'),
  soundToggleBtn: document.getElementById('soundToggle'),
  themeToggleBtn: document.getElementById('themeToggle')
};

// 3. نظام الأصوات (Audio Context)
const AudioFX = {
  ctx: null,
  init() {
    if (!this.ctx && (window.AudioContext || window.webkitAudioContext)) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
    }
  },
  playTone(freq, type, duration) {
    if (!gameState.soundEnabled) return;
    this.init();
    if (!this.ctx) return;

    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
      gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + duration);
    } catch (e) {
      console.warn('Audio play error:', e);
    }
  },
  win() {
    this.playTone(523.25, 'triangle', 0.15);
    setTimeout(() => this.playTone(659.25, 'triangle', 0.15), 150);
    setTimeout(() => this.playTone(783.99, 'triangle', 0.3), 300);
  },
  wrong() {
    this.playTone(180, 'sawtooth', 0.2);
  },
  click() {
    this.playTone(400, 'sine', 0.05);
  }
};

// 4. تهيئة اللعبة
function initGame() {
  setDifficultyRange();
  gameState.secretNumber = Math.trunc(Math.random() * gameState.maxRange) + 1;
  gameState.score = gameState.maxScore;
  gameState.isPlaying = true;

  displayMessage('ابدأ التخمين...');
  if (DOM.numberEl) {
    DOM.numberEl.textContent = '?';
    DOM.numberEl.style.backgroundColor = '';
  }
  if (DOM.guessInput) DOM.guessInput.value = '';
  if (DOM.scoreEl) DOM.scoreEl.textContent = gameState.score;
  
  applyTheme();
  updateStatsUI();
}

// 5. تحديث الواجهة والبيانات
function updateStatsUI() {
  if (DOM.coinsEl) DOM.coinsEl.textContent = gameState.coins;
  if (DOM.playerLevelEl) DOM.playerLevelEl.textContent = gameState.level;
  if (DOM.bestScoreEl) DOM.bestScoreEl.textContent = gameState.highScore;
  
  if (DOM.xpBarEl) {
    const currentLevelXP = (gameState.xp % 100);
    DOM.xpBarEl.style.width = `${currentLevelXP}%`;
  }

  localStorage.setItem('gtm_highScore', gameState.highScore);
  localStorage.setItem('gtm_coins', gameState.coins);
  localStorage.setItem('gtm_xp', gameState.xp);
  localStorage.setItem('gtm_level', gameState.level);
}

function setDifficultyRange() {
  if (DOM.difficultySelect) {
    gameState.difficulty = DOM.difficultySelect.value;
  }
  
  if (gameState.difficulty === 'easy') {
    gameState.maxRange = 20;
    gameState.maxScore = 20;
  } else if (gameState.difficulty === 'medium') {
    gameState.maxRange = 50;
    gameState.maxScore = 15;
  } else if (gameState.difficulty === 'hard') {
    gameState.maxRange = 100;
    gameState.maxScore = 10;
  }

  if (DOM.rangeMinEl) DOM.rangeMinEl.textContent = '1';
  if (DOM.rangeMaxEl) DOM.rangeMaxEl.textContent = gameState.maxRange;
}

function displayMessage(msg) {
  if (DOM.messageEl) DOM.messageEl.textContent = msg;
}

function applyTheme() {
  if (gameState.darkMode) {
    DOM.body.classList.remove('light-theme');
    if (DOM.themeToggleBtn) DOM.themeToggleBtn.textContent = '🌙';
  } else {
    DOM.body.classList.add('light-theme');
    if (DOM.themeToggleBtn) DOM.themeToggleBtn.textContent = '☀️';
  }
}

// 6. نظام الـ XP والتقدم
function addXP(amount) {
  gameState.xp += amount;
  const newLevel = Math.floor(gameState.xp / 100) + 1;
  
  if (newLevel > gameState.level) {
    gameState.level = newLevel;
    displayMessage(`🎉 مبروك! ارتفع مستواك إلى المستوى ${gameState.level}!`);
  }
  updateStatsUI();
}

// 7. منطق التخمين والتحقق
function handleCheck() {
  if (!gameState.isPlaying) return;

  const guess = Number(DOM.guessInput.value);
  AudioFX.click();

  if (!guess || guess < 1 || guess > gameState.maxRange) {
    displayMessage(`⛔ أعد إدخال رقم صحيح بين 1 و ${gameState.maxRange}!`);
    return;
  }

  if (guess === gameState.secretNumber) {
    gameState.isPlaying = false;
    displayMessage('🎉 إجابة صحيحة! أحسنت!');
    AudioFX.win();

    if (DOM.numberEl) {
      DOM.numberEl.textContent = gameState.secretNumber;
    }

    const earnedCoins = gameState.score * 2;
    const earnedXP = gameState.score * 5;
    gameState.coins += earnedCoins;
    addXP(earnedXP);

    if (gameState.score > gameState.highScore) {
      gameState.highScore = gameState.score;
    }

    updateStatsUI();
    triggerConfetti();

  } else {
    if (gameState.score > 1) {
      displayMessage(guess > gameState.secretNumber ? '📈 الرقم أصغر من ذلك!' : '📉 الرقم أكبر من ذلك!');
      gameState.score--;
      if (DOM.scoreEl) DOM.scoreEl.textContent = gameState.score;
      AudioFX.wrong();
    } else {
      gameState.isPlaying = false;
      displayMessage('💥 للأسف، انتهت محاولاتك وفزت الخسارة!');
      if (DOM.scoreEl) DOM.scoreEl.textContent = 0;
      if (DOM.numberEl) DOM.numberEl.textContent = gameState.secretNumber;
      AudioFX.wrong();
    }
  }
}

// 8. نظام التلميحات
function handleHint() {
  if (!gameState.isPlaying) return;
  
  const hintCost = 5;
  if (gameState.coins < hintCost) {
    displayMessage(`⚠️ تحتاج إلى ${hintCost} عملات على الأقل لشراء تلميح!`);
    return;
  }

  gameState.coins -= hintCost;
  updateStatsUI();
  AudioFX.click();

  const isEven = gameState.secretNumber % 2 === 0;
  const rangeStart = Math.max(1, gameState.secretNumber - 3);
  const rangeEnd = Math.min(gameState.maxRange, gameState.secretNumber + 3);

  displayMessage(`💡 تلميح: الرقم ${isEven ? 'زوجي' : 'فردي'} ويقع تقريباً بين ${rangeStart} و ${rangeEnd}`);
}

// 9. المؤثرات
function triggerConfetti() {
  for (let i = 0; i < 30; i++) {
    const confetti = document.createElement('div');
    confetti.style.position = 'fixed';
    confetti.style.left = Math.random() * 100 + 'vw';
    confetti.style.top = '-10px';
    confetti.style.width = '10px';
    confetti.style.height = '10px';
    confetti.style.backgroundColor = ['#f59e0b', '#10b981', '#3b82f6', '#ec4899'][Math.floor(Math.random() * 4)];
    confetti.style.zIndex = '9999';
    confetti.style.pointerEvents = 'none';
    confetti.style.borderRadius = '50%';
    confetti.style.transition = 'transform 2s ease-out, opacity 2s ease-out';
    
    document.body.appendChild(confetti);

    setTimeout(() => {
      confetti.style.transform = `translateY(${window.innerHeight}px) rotate(${Math.random() * 360}deg)`;
      confetti.style.opacity = '0';
    }, 50);

    setTimeout(() => confetti.remove(), 2000);
  }
}

// 10. الأحداث (Event Listeners)
document.addEventListener('DOMContentLoaded', () => {
  initGame();

  if (DOM.checkBtn) DOM.checkBtn.addEventListener('click', handleCheck);
  if (DOM.againBtn) DOM.againBtn.addEventListener('click', () => { AudioFX.click(); initGame(); });
  if (DOM.hintBtn) DOM.hintBtn.addEventListener('click', handleHint);

  if (DOM.guessInput) {
    DOM.guessInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') handleCheck();
    });
  }

  if (DOM.difficultySelect) {
    DOM.difficultySelect.addEventListener('change', () => {
      initGame();
    });
  }

  if (DOM.soundToggleBtn) {
    DOM.soundToggleBtn.textContent = gameState.soundEnabled ? '🔊' : '🔇';
    DOM.soundToggleBtn.addEventListener('click', () => {
      gameState.soundEnabled = !gameState.soundEnabled;
      localStorage.setItem('gtm_sound', gameState.soundEnabled);
      DOM.soundToggleBtn.textContent = gameState.soundEnabled ? '🔊' : '🔇';
    });
  }

  if (DOM.themeToggleBtn) {
    DOM.themeToggleBtn.addEventListener('click', () => {
      gameState.darkMode = !gameState.darkMode;
      localStorage.setItem('gtm_dark', gameState.darkMode);
      applyTheme();
    });
  }
});
