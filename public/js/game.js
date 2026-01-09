/**
 * 💎 Minesweeper Deluxe - Game Engine
 * A premium Minesweeper implementation with all the bells and whistles
 */

// ═══════════════════════════════════════════════════════════════════════════
// TYPES & INTERFACES
// ═══════════════════════════════════════════════════════════════════════════

/**
 * @typedef {Object} Cell
 * @property {boolean} isMine - Whether this cell contains a mine
 * @property {boolean} isRevealed - Whether this cell has been revealed
 * @property {boolean} isFlagged - Whether this cell is flagged
 * @property {number} adjacentMines - Count of adjacent mines (0-8)
 * @property {number} row - Row position
 * @property {number} col - Column position
 */

/**
 * @typedef {'playing' | 'won' | 'lost' | 'idle'} GameState
 */

/**
 * @typedef {Object} GameConfig
 * @property {number} rows
 * @property {number} cols
 * @property {number} mines
 * @property {string} difficulty
 */

// ═══════════════════════════════════════════════════════════════════════════
// GAME STATE
// ═══════════════════════════════════════════════════════════════════════════

const state = {
  /** @type {Cell[][]} */
  board: [],
  /** @type {GameState} */
  gameState: 'idle',
  /** @type {GameConfig} */
  config: { rows: 9, cols: 9, mines: 10, difficulty: 'Beginner' },
  timer: 0,
  timerInterval: null,
  flagsPlaced: 0,
  cellsRevealed: 0,
  firstClick: true,
};

// ═══════════════════════════════════════════════════════════════════════════
// DOM ELEMENTS
// ═══════════════════════════════════════════════════════════════════════════

const elements = {
  board: document.getElementById('gameBoard'),
  mineCount: document.getElementById('mineCount'),
  timer: document.getElementById('timer'),
  gameEmoji: document.getElementById('gameEmoji'),
  newGameBtn: document.getElementById('newGameBtn'),
  customSettings: document.getElementById('customSettings'),
  customRows: document.getElementById('customRows'),
  customCols: document.getElementById('customCols'),
  customMines: document.getElementById('customMines'),
  victoryModal: document.getElementById('victoryModal'),
  gameOverModal: document.getElementById('gameOverModal'),
  scoresModal: document.getElementById('scoresModal'),
  victoryTime: document.getElementById('victoryTime'),
  newHighScore: document.getElementById('newHighScore'),
  scoresList: document.getElementById('scoresList'),
  soundToggle: document.getElementById('soundToggle'),
  soundIcon: document.getElementById('soundIcon'),
};

// ═══════════════════════════════════════════════════════════════════════════
// INITIALIZATION
// ═══════════════════════════════════════════════════════════════════════════

document.addEventListener('DOMContentLoaded', () => {
  initEventListeners();
  newGame();
});

function initEventListeners() {
  // New game button
  elements.newGameBtn.addEventListener('click', newGame);
  
  // Difficulty buttons
  document.querySelectorAll('.difficulty-btn').forEach(btn => {
    btn.addEventListener('click', () => selectDifficulty(btn));
  });
  
  // Sound toggle
  elements.soundToggle.addEventListener('click', toggleSound);
  
  // Score tabs
  document.querySelectorAll('[data-tab]').forEach(tab => {
    tab.addEventListener('click', () => switchScoreTab(tab));
  });
  
  // Prevent context menu on game board
  elements.board.addEventListener('contextmenu', e => e.preventDefault());
}

// ═══════════════════════════════════════════════════════════════════════════
// GAME LOGIC
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Start a new game with current configuration
 */
function newGame() {
  // Reset state
  state.gameState = 'idle';
  state.timer = 0;
  state.flagsPlaced = 0;
  state.cellsRevealed = 0;
  state.firstClick = true;
  
  // Stop timer
  if (state.timerInterval) {
    clearInterval(state.timerInterval);
    state.timerInterval = null;
  }
  
  // Create empty board
  state.board = createEmptyBoard(state.config.rows, state.config.cols);
  
  // Render
  renderBoard();
  updateDisplay();
  setEmoji('😊');
  
  // Close any open modals
  elements.victoryModal.close();
  elements.gameOverModal.close();
  
  playSound('newGame');
}

/**
 * Create an empty board without mines (placed on first click)
 */
function createEmptyBoard(rows, cols) {
  const board = [];
  for (let r = 0; r < rows; r++) {
    const row = [];
    for (let c = 0; c < cols; c++) {
      row.push({
        isMine: false,
        isRevealed: false,
        isFlagged: false,
        adjacentMines: 0,
        row: r,
        col: c,
      });
    }
    board.push(row);
  }
  return board;
}

/**
 * Place mines on the board (avoiding first click area)
 */
function placeMines(safeRow, safeCol) {
  const { rows, cols, mines } = state.config;
  let placed = 0;
  
  // Create safe zone around first click (3x3)
  const isSafe = (r, c) => {
    return Math.abs(r - safeRow) <= 1 && Math.abs(c - safeCol) <= 1;
  };
  
  while (placed < mines) {
    const r = Math.floor(Math.random() * rows);
    const c = Math.floor(Math.random() * cols);
    
    if (!state.board[r][c].isMine && !isSafe(r, c)) {
      state.board[r][c].isMine = true;
      placed++;
    }
  }
  
  // Calculate adjacent mine counts
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (!state.board[r][c].isMine) {
        state.board[r][c].adjacentMines = countAdjacentMines(r, c);
      }
    }
  }
}

/**
 * Count mines adjacent to a cell
 */
function countAdjacentMines(row, col) {
  let count = 0;
  forEachNeighbor(row, col, (r, c) => {
    if (state.board[r][c].isMine) count++;
  });
  return count;
}

/**
 * Helper to iterate over neighboring cells
 */
function forEachNeighbor(row, col, callback) {
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const r = row + dr;
      const c = col + dc;
      if (r >= 0 && r < state.config.rows && c >= 0 && c < state.config.cols) {
        callback(r, c);
      }
    }
  }
}

/**
 * Handle cell left-click (reveal)
 */
function handleCellClick(row, col) {
  if (state.gameState === 'won' || state.gameState === 'lost') return;
  
  const cell = state.board[row][col];
  if (cell.isRevealed || cell.isFlagged) return;
  
  // First click - place mines and start timer
  if (state.firstClick) {
    state.firstClick = false;
    state.gameState = 'playing';
    placeMines(row, col);
    startTimer();
  }
  
  // Check for mine
  if (cell.isMine) {
    gameOver(row, col);
    return;
  }
  
  // Reveal cell(s)
  revealCell(row, col);
  
  // Check for win
  checkWin();
}

/**
 * Handle cell right-click (flag)
 */
function handleCellRightClick(row, col, event) {
  event.preventDefault();
  
  if (state.gameState === 'won' || state.gameState === 'lost') return;
  
  const cell = state.board[row][col];
  if (cell.isRevealed) return;
  
  // Toggle flag
  cell.isFlagged = !cell.isFlagged;
  state.flagsPlaced += cell.isFlagged ? 1 : -1;
  
  // Play sound
  playSound(cell.isFlagged ? 'flag' : 'unflag');
  
  // Update cell appearance with animation
  const cellEl = getCellElement(row, col);
  if (cell.isFlagged) {
    cellEl.classList.add('flag-plant');
    cellEl.innerHTML = '🚩';
  } else {
    cellEl.classList.remove('flag-plant');
    cellEl.innerHTML = '';
  }
  
  updateDisplay();
}

/**
 * Handle middle-click (chord - reveal adjacent if flags match)
 */
function handleCellMiddleClick(row, col) {
  if (state.gameState === 'won' || state.gameState === 'lost') return;
  
  const cell = state.board[row][col];
  if (!cell.isRevealed || cell.adjacentMines === 0) return;
  
  // Count adjacent flags
  let flagCount = 0;
  forEachNeighbor(row, col, (r, c) => {
    if (state.board[r][c].isFlagged) flagCount++;
  });
  
  // If flags match adjacent mine count, reveal all unflagged neighbors
  if (flagCount === cell.adjacentMines) {
    let hitMine = false;
    forEachNeighbor(row, col, (r, c) => {
      const neighbor = state.board[r][c];
      if (!neighbor.isRevealed && !neighbor.isFlagged) {
        if (neighbor.isMine) {
          hitMine = true;
          gameOver(r, c);
        } else {
          revealCell(r, c);
        }
      }
    });
    
    if (!hitMine) {
      playSound('chord');
      checkWin();
    }
  }
}

/**
 * Reveal a cell (and cascade if empty)
 */
function revealCell(row, col) {
  const cell = state.board[row][col];
  if (cell.isRevealed || cell.isFlagged || cell.isMine) return;
  
  cell.isRevealed = true;
  state.cellsRevealed++;
  
  // Update cell appearance
  const cellEl = getCellElement(row, col);
  cellEl.classList.remove('cell-hidden');
  cellEl.classList.add('cell-revealed', 'animate-reveal');
  
  if (cell.adjacentMines > 0) {
    cellEl.innerHTML = cell.adjacentMines;
    cellEl.classList.add(`cell-${cell.adjacentMines}`);
    playSound('reveal');
  } else {
    // Empty cell - cascade reveal
    playSound('cascade');
    forEachNeighbor(row, col, (r, c) => {
      setTimeout(() => revealCell(r, c), 20);
    });
  }
}

/**
 * Game over - hit a mine
 */
function gameOver(hitRow, hitCol) {
  state.gameState = 'lost';
  stopTimer();
  setEmoji('😵');
  playSound('explosion');
  
  // Reveal all mines
  const { rows, cols } = state.config;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cell = state.board[r][c];
      if (cell.isMine) {
        const cellEl = getCellElement(r, c);
        cellEl.classList.remove('cell-hidden');
        cellEl.classList.add('cell-mine');
        
        if (r === hitRow && c === hitCol) {
          cellEl.classList.add('cell-exploded');
          cellEl.innerHTML = '💥';
        } else {
          cellEl.innerHTML = '💣';
        }
      } else if (cell.isFlagged) {
        // Wrong flag
        const cellEl = getCellElement(r, c);
        cellEl.innerHTML = '❌';
      }
    }
  }
  
  // Show game over modal after a short delay
  setTimeout(() => {
    elements.gameOverModal.showModal();
  }, 500);
}

/**
 * Check if player has won
 */
function checkWin() {
  const totalCells = state.config.rows * state.config.cols;
  const safeCells = totalCells - state.config.mines;
  
  if (state.cellsRevealed === safeCells) {
    victory();
  }
}

/**
 * Victory!
 */
function victory() {
  state.gameState = 'won';
  stopTimer();
  setEmoji('😎');
  playSound('victory');
  
  // Auto-flag remaining mines
  const { rows, cols } = state.config;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cell = state.board[r][c];
      if (cell.isMine && !cell.isFlagged) {
        cell.isFlagged = true;
        const cellEl = getCellElement(r, c);
        cellEl.innerHTML = '🚩';
        cellEl.classList.add('flag-plant');
      }
    }
  }
  
  // Format time
  const minutes = Math.floor(state.timer / 60);
  const seconds = state.timer % 60;
  elements.victoryTime.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  
  // Check for high score
  const isNewHighScore = saveHighScore(state.config.difficulty, state.timer);
  elements.newHighScore.classList.toggle('hidden', !isNewHighScore);
  
  // Show confetti and modal
  createConfetti();
  setTimeout(() => {
    elements.victoryModal.showModal();
  }, 500);
}

// ═══════════════════════════════════════════════════════════════════════════
// RENDERING
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Render the game board
 */
function renderBoard() {
  const { rows, cols } = state.config;
  
  // Set grid template
  elements.board.style.gridTemplateColumns = `repeat(${cols}, minmax(0, 1fr))`;
  
  // Clear and rebuild
  elements.board.innerHTML = '';
  
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cellEl = document.createElement('div');
      cellEl.className = 'cell cell-hidden';
      cellEl.dataset.row = r;
      cellEl.dataset.col = c;
      
      // Event listeners
      cellEl.addEventListener('click', () => handleCellClick(r, c));
      cellEl.addEventListener('contextmenu', (e) => handleCellRightClick(r, c, e));
      cellEl.addEventListener('auxclick', (e) => {
        if (e.button === 1) handleCellMiddleClick(r, c);
      });
      
      // Hover sound
      cellEl.addEventListener('mouseenter', () => {
        if (state.gameState === 'playing' || state.gameState === 'idle') {
          playSound('hover');
        }
      });
      
      elements.board.appendChild(cellEl);
    }
  }
}

/**
 * Get cell element by coordinates
 */
function getCellElement(row, col) {
  return elements.board.querySelector(`[data-row="${row}"][data-col="${col}"]`);
}

/**
 * Update display (mine count, timer)
 */
function updateDisplay() {
  const remaining = state.config.mines - state.flagsPlaced;
  elements.mineCount.textContent = remaining.toString().padStart(3, '0');
  elements.timer.textContent = Math.min(999, state.timer).toString().padStart(3, '0');
}

/**
 * Set the face emoji
 */
function setEmoji(emoji) {
  elements.gameEmoji.textContent = emoji;
}

// ═══════════════════════════════════════════════════════════════════════════
// TIMER
// ═══════════════════════════════════════════════════════════════════════════

function startTimer() {
  state.timerInterval = setInterval(() => {
    state.timer++;
    updateDisplay();
  }, 1000);
}

function stopTimer() {
  if (state.timerInterval) {
    clearInterval(state.timerInterval);
    state.timerInterval = null;
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// DIFFICULTY MANAGEMENT
// ═══════════════════════════════════════════════════════════════════════════

function selectDifficulty(btn) {
  // Update active state
  document.querySelectorAll('.difficulty-btn').forEach(b => {
    b.classList.remove('btn-primary');
    b.classList.add('btn-outline');
  });
  btn.classList.remove('btn-outline');
  btn.classList.add('btn-primary');
  
  const name = btn.dataset.name;
  
  if (name === 'Custom') {
    elements.customSettings.classList.remove('hidden');
    elements.customSettings.classList.add('flex');
    return;
  }
  
  elements.customSettings.classList.add('hidden');
  
  state.config = {
    rows: parseInt(btn.dataset.rows),
    cols: parseInt(btn.dataset.cols),
    mines: parseInt(btn.dataset.mines),
    difficulty: name,
  };
  
  newGame();
}

function applyCustomSettings() {
  const rows = Math.min(30, Math.max(5, parseInt(elements.customRows.value) || 10));
  const cols = Math.min(50, Math.max(5, parseInt(elements.customCols.value) || 10));
  const maxMines = (rows * cols) - 9; // Leave space for first click safe zone
  const mines = Math.min(maxMines, Math.max(1, parseInt(elements.customMines.value) || 15));
  
  state.config = { rows, cols, mines, difficulty: 'Custom' };
  newGame();
}

// ═══════════════════════════════════════════════════════════════════════════
// HIGH SCORES
// ═══════════════════════════════════════════════════════════════════════════

function getHighScores() {
  const scores = localStorage.getItem('minesweeper-scores');
  return scores ? JSON.parse(scores) : {
    Beginner: [],
    Intermediate: [],
    Expert: [],
    Custom: [],
  };
}

function saveHighScore(difficulty, time) {
  if (difficulty === 'Custom') return false; // Don't track custom games
  
  const scores = getHighScores();
  const list = scores[difficulty] || [];
  
  // Add new score
  list.push({
    time,
    date: new Date().toLocaleDateString(),
  });
  
  // Sort and keep top 10
  list.sort((a, b) => a.time - b.time);
  scores[difficulty] = list.slice(0, 10);
  
  localStorage.setItem('minesweeper-scores', JSON.stringify(scores));
  
  // Return true if this is a new high score (top 3)
  return list.indexOf(list.find(s => s.time === time)) < 3;
}

function showScores() {
  loadScoreTab('beginner');
  elements.scoresModal.showModal();
}

function switchScoreTab(tab) {
  document.querySelectorAll('[data-tab]').forEach(t => t.classList.remove('tab-active'));
  tab.classList.add('tab-active');
  loadScoreTab(tab.dataset.tab);
}

function loadScoreTab(difficulty) {
  const diffKey = difficulty.charAt(0).toUpperCase() + difficulty.slice(1);
  const scores = getHighScores()[diffKey] || [];
  
  if (scores.length === 0) {
    elements.scoresList.innerHTML = `
      <div class="text-center opacity-50 py-8">
        <div class="text-4xl mb-2">🎮</div>
        <p>No scores yet. Start playing!</p>
      </div>
    `;
    return;
  }
  
  elements.scoresList.innerHTML = scores.map((score, i) => {
    const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`;
    const minutes = Math.floor(score.time / 60);
    const seconds = score.time % 60;
    const timeStr = `${minutes}:${seconds.toString().padStart(2, '0')}`;
    
    return `
      <div class="flex items-center justify-between p-3 bg-base-200 rounded-lg ${i < 3 ? 'ring-2 ring-primary/30' : ''}">
        <span class="text-xl w-12">${medal}</span>
        <span class="font-mono text-lg font-bold">${timeStr}</span>
        <span class="text-sm opacity-60">${score.date}</span>
      </div>
    `;
  }).join('');
}

function clearScores() {
  if (confirm('Clear all high scores?')) {
    localStorage.removeItem('minesweeper-scores');
    loadScoreTab('beginner');
    playSound('clear');
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// CONFETTI EFFECT
// ═══════════════════════════════════════════════════════════════════════════

function createConfetti() {
  const colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#ffeaa7', '#dfe6e9', '#a29bfe'];
  const container = document.createElement('div');
  container.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:9999;overflow:hidden;';
  document.body.appendChild(container);
  
  for (let i = 0; i < 100; i++) {
    const confetti = document.createElement('div');
    confetti.style.cssText = `
      position: absolute;
      width: ${Math.random() * 10 + 5}px;
      height: ${Math.random() * 10 + 5}px;
      background: ${colors[Math.floor(Math.random() * colors.length)]};
      left: ${Math.random() * 100}%;
      top: -20px;
      border-radius: ${Math.random() > 0.5 ? '50%' : '0'};
      animation: confettiFall ${Math.random() * 3 + 2}s linear forwards;
    `;
    container.appendChild(confetti);
  }
  
  // Add keyframes
  const style = document.createElement('style');
  style.textContent = `
    @keyframes confettiFall {
      to {
        transform: translateY(100vh) rotate(${Math.random() * 720}deg);
        opacity: 0;
      }
    }
  `;
  document.head.appendChild(style);
  
  // Cleanup
  setTimeout(() => {
    container.remove();
    style.remove();
  }, 5000);
}

// ═══════════════════════════════════════════════════════════════════════════
// SOUND TOGGLE
// ═══════════════════════════════════════════════════════════════════════════

function toggleSound() {
  const enabled = !getSoundEnabled();
  setSoundEnabled(enabled);
  elements.soundIcon.textContent = enabled ? '🔊' : '🔇';
  playSound('click');
}
