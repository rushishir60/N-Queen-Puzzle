
/* Globals */
let boardSize = 8;
let board = [];            // 2D array: 0 = empty, 1 = queen
let placedQueens = 0;

/* Create the board grid and attach click handlers */
function generateBoard() {
  const input = document.getElementById('boardSize');
  const size = parseInt(input.value, 10) || 8;
  boardSize = Math.max(4, Math.min(12, size)); // keep within sensible bounds
  input.value = boardSize;

  placedQueens = 0;
  board = Array.from({ length: boardSize }, () => Array(boardSize).fill(0));

  const chessboard = document.getElementById('chessboard');
  chessboard.innerHTML = '';
  chessboard.style.gridTemplateColumns = `repeat(${boardSize}, 50px)`;
  chessboard.style.gridTemplateRows = `repeat(${boardSize}, 50px)`;

  // Create cells
  for (let r = 0; r < boardSize; r++) {
    for (let c = 0; c < boardSize; c++) {
      const cell = document.createElement('div');
      cell.className = 'cell ' + ((r + c) % 2 === 0 ? 'white' : 'black');
      cell.dataset.row = r;
      cell.dataset.col = c;
      cell.addEventListener('click', onCellClick);
      chessboard.appendChild(cell);
    }
  }

  updateStatus();
}

/* Click handler for cells - toggles queen placement */
function onCellClick(evt) {
  const cell = evt.currentTarget;
  const row = parseInt(cell.dataset.row, 10);
  const col = parseInt(cell.dataset.col, 10);

  // If there is already a queen, remove it
  if (board[row][col] === 1) {
    board[row][col] = 0;
    placedQueens--;
    cell.textContent = '';
    cell.classList.remove('has-queen');
    updateStatus();
    return;
  }

  // Try to place a queen (only if it's safe)
  if (!isSafeForPlacement(row, col)) {
    flashConflict(cell);
    return;
  }

  board[row][col] = 1;
  placedQueens++;
  cell.textContent = '♕';
  cell.classList.add('has-queen');
  updateStatus();
}

/* Check if placing at (row,col) would conflict with ANY existing queen */
function isSafeForPlacement(row, col) {
  for (let r = 0; r < boardSize; r++) {
    for (let c = 0; c < boardSize; c++) {
      if (board[r][c] !== 1) continue;
      // same row or same column
      if (r === row || c === col) return false;
      // same diagonal
      if (Math.abs(r - row) === Math.abs(c - col)) return false;
    }
  }
  return true;
}

/* Backtracking solver (classic: one queen per row) */
function solveNQueen() {
  // start fresh so solver has an empty board
  generateBoard();

  const solved = solveBacktrack(0);
  if (solved) {
    renderBoard();
    document.getElementById('status').textContent = '✅ Solved automatically!';
  } else {
    document.getElementById('status').textContent = '❌ No solution found for N = ' + boardSize;
  }
}

/* Recursive backtracking that fills `board` */
function solveBacktrack(row) {
  if (row === boardSize) {
    return true; // all rows done
  }

  for (let col = 0; col < boardSize; col++) {
    if (isSafeForPlacement(row, col)) {
      board[row][col] = 1;
      if (solveBacktrack(row + 1)) return true;
      // backtrack
      board[row][col] = 0;
    }
  }
  return false;
}

/* Render board array onto the DOM cells */
function renderBoard() {
  const cells = document.querySelectorAll('.cell');
  cells.forEach(cell => {
    const r = parseInt(cell.dataset.row, 10);
    const c = parseInt(cell.dataset.col, 10);
    if (board[r][c] === 1) {
      cell.textContent = '♕';
      cell.classList.add('has-queen');
    } else {
      cell.textContent = '';
      cell.classList.remove('has-queen');
    }
  });
  // count placed queens
  placedQueens = board.flat().filter(x => x === 1).length;
  updateStatus();
}

/* Reset to an empty board (keeps the chosen N) */
function resetBoard() {
  generateBoard();
}

/* Visual flash for invalid placement */
function flashConflict(cell) {
  cell.classList.add('conflict');
  setTimeout(() => cell.classList.remove('conflict'), 350);
}

/* Validate entire board for conflicts (useful if you want to double-check) */
function validateBoard() {
  const queens = [];
  for (let r = 0; r < boardSize; r++) {
    for (let c = 0; c < boardSize; c++) {
      if (board[r][c] === 1) queens.push([r, c]);
    }
  }

  for (let i = 0; i < queens.length; i++) {
    for (let j = i + 1; j < queens.length; j++) {
      const [r1, c1] = queens[i];
      const [r2, c2] = queens[j];
      if (r1 === r2 || c1 === c2 || Math.abs(r1 - r2) === Math.abs(c1 - c2)) {
        return false;
      }
    }
  }
  return true;
}

/* Update status message under the board */
function updateStatus() {
  const status = document.getElementById('status');
  if (placedQueens === 0) {
    status.textContent = `Place queens without conflict! (N = ${boardSize})`;
  } else if (placedQueens < boardSize) {
    status.textContent = `Queens placed: ${placedQueens}/${boardSize}`;
  } else if (placedQueens === boardSize) {
    // final double-check to ensure no hidden conflicts
    if (validateBoard()) {
      status.textContent = '🎉 Puzzle Solved!';
    } else {
      status.textContent = '⚠️ All queens placed but there are conflicts!';
    }
  }
}

/* Initialize on page load */
document.addEventListener('DOMContentLoaded', () => {
  generateBoard();
  // allow pressing Enter in the input to regenerate
  const input = document.getElementById('boardSize');
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') generateBoard();
  });
});
