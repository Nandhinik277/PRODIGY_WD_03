const boardEl = document.getElementById('board');
const cells = document.querySelectorAll('.cell');
const statusEl = document.getElementById('game-status');
const resetBtn = document.getElementById('reset-btn');
const modeBtn = document.getElementById('mode-btn');
const modal = document.getElementById('modal');
const modalTitle = document.getElementById('modal-title');
const modalText = document.getElementById('modal-text');
const modalIcon = document.getElementById('modal-icon');
const modalClose = document.getElementById('modal-close');

const scoreXEl = document.getElementById('score-x');
const scoreOEl = document.getElementById('score-o');
const scoreDrawEl = document.getElementById('score-draw');

let board = ["", "", "", "", "", "", "", "", ""];
let currentPlayer = "X";
let isGameActive = true;
let isVsCpu = true;
let scores = { X: 0, O: 0, draw: 0 };

const winningConditions = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
];

function handleCellClick(e) {
    const clickedCell = e.target;
    const clickedCellIndex = parseInt(clickedCell.getAttribute('data-index'));

    if (board[clickedCellIndex] !== "" || !isGameActive) return;

    updateCell(clickedCell, clickedCellIndex);
    checkResult();

    if (isGameActive && isVsCpu && currentPlayer === "O") {
        statusEl.innerText = "CPU is thinking...";
        setTimeout(cpuMove, 600);
    }
}

function updateCell(cell, index) {
    board[index] = currentPlayer;
    cell.innerText = currentPlayer;
    cell.classList.add('taken');
    cell.classList.add(currentPlayer === "X" ? 'glow-x' : 'glow-o');
}

function checkResult() {
    let roundWon = false;
    let winningLine = null;

    for (let i = 0; i < winningConditions.length; i++) {
        const [a, b, c] = winningConditions[i];
        if (board[a] && board[a] === board[b] && board[a] === board[c]) {
            roundWon = true;
            winningLine = [a, b, c];
            break;
        }
    }

    if (roundWon) {
        endGame(currentPlayer, winningLine);
        return;
    }

    if (!board.includes("")) {
        endGame("draw");
        return;
    }

    currentPlayer = currentPlayer === "X" ? "O" : "X";
    updateStatusText();
}

function updateStatusText() {
    if (isVsCpu) {
        statusEl.innerText = currentPlayer === "X" ? "Your Turn" : "CPU's Turn";
    } else {
        statusEl.innerText = `Player ${currentPlayer}'s Turn`;
    }
}

function highlightWinner(line) {
    line.forEach(index => {
        cells[index].style.backgroundColor = 'rgba(56, 189, 248, 0.2)';
        cells[index].style.borderColor = '#38bdf8';
    });
}

function endGame(winner, winningLine) {
    isGameActive = false;
    if (winner === "draw") {
        scores.draw++;
        scoreDrawEl.innerText = scores.draw;
        showModal("It's a Draw!", "Great minds think alike.", "🤝");
    } else {
        highlightWinner(winningLine);
        scores[winner]++;
        scoreXEl.innerText = scores.X;
        scoreOEl.innerText = scores.O;
        const title = winner === "X" ? "X Wins!" : "O Wins!";
        const text = isVsCpu && winner === "O" ? "The CPU outsmarted you." : `Player ${winner} dominated the board.`;
        showModal(title, text, winner === "X" ? "🔥" : "🤖");
    }
}

function showModal(title, text, icon) {
    modalTitle.innerText = title;
    modalText.innerText = text;
    modalIcon.innerText = icon;
    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

function resetGame() {
    board = ["", "", "", "", "", "", "", "", ""];
    isGameActive = true;
    currentPlayer = "X";
    updateStatusText();
    modal.classList.add('hidden');
    modal.classList.remove('flex');
    cells.forEach(cell => {
        cell.innerText = "";
        cell.classList.remove('taken', 'glow-x', 'glow-o');
        cell.style.backgroundColor = '';
        cell.style.borderColor = '';
    });
}

function toggleMode() {
    isVsCpu = !isVsCpu;
    modeBtn.innerText = isVsCpu ? "VS CPU" : "2 PLAYERS";
    modeBtn.classList.toggle('bg-sky-600');
    modeBtn.classList.toggle('bg-purple-600');
    modeBtn.classList.toggle('border-sky-800');
    modeBtn.classList.toggle('border-purple-800');
    resetGame();
}

function cpuMove() {
    if (!isGameActive) return;
    let bestScore = -Infinity;
    let move;
    for (let i = 0; i < 9; i++) {
        if (board[i] === "") {
            board[i] = "O";
            let score = minimax(board, 0, false);
            board[i] = "";
            if (score > bestScore) {
                bestScore = score;
                move = i;
            }
        }
    }
    updateCell(cells[move], move);
    checkResult();
}

const scoresMap = { X: -10, O: 10, draw: 0 };

function minimax(boardState, depth, isMaximizing) {
    let result = checkWinnerForAi();
    if (result !== null) return scoresMap[result];

    if (isMaximizing) {
        let bestScore = -Infinity;
        for (let i = 0; i < 9; i++) {
            if (boardState[i] === "") {
                boardState[i] = "O";
                let score = minimax(boardState, depth + 1, false);
                boardState[i] = "";
                bestScore = Math.max(score, bestScore);
            }
        }
        return bestScore;
    } else {
        let bestScore = Infinity;
        for (let i = 0; i < 9; i++) {
            if (boardState[i] === "") {
                boardState[i] = "X";
                let score = minimax(boardState, depth + 1, true);
                boardState[i] = "";
                bestScore = Math.min(score, bestScore);
            }
        }
        return bestScore;
    }
}

function checkWinnerForAi() {
    for (let i = 0; i < winningConditions.length; i++) {
        const [a, b, c] = winningConditions[i];
        if (board[a] && board[a] === board[b] && board[a] === board[c]) {
            return board[a];
        }
    }
    if (!board.includes("")) return "draw";
    return null;
}

cells.forEach(cell => cell.addEventListener('click', handleCellClick));
resetBtn.addEventListener('click', resetGame);
modeBtn.addEventListener('click', toggleMode);
modalClose.addEventListener('click', resetGame);
updateStatusText();