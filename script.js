const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const hud = document.getElementById("hud");

// --- CONFIGURAÇÕES ---
const ROWS = 8;
const COLS = 8;
const TILE_SIZE = 50; 
const TOTAL_MINES = 10;

let board = [];
let gameOver = false;
let flagsPlaced = 0;
let firstClick = true; 

function initGame() {
    gameOver = false;
    firstClick = true; 
    flagsPlaced = 0;
    board = [];
    updateHUD();

    for (let r = 0; r < ROWS; r++) {
        board[r] = []; 
        for (let c = 0; c < COLS; c++) {
            board[r][c] = {
                r: r,
                c: c,
                isMine: false,
                isRevealed: false,
                isFlagged: false,
                neighborMines: 0
            };
        }
    }

    draw();
}

function updateHUD() {
    hud.innerText = `Minas: ${TOTAL_MINES} | Bandeiras: ${flagsPlaced} | Status: Jogando`;
    hud.style.color = "white";
}

function generateMines(firstRow, firstCol) {
    let minesPlanted = 0;
    while (minesPlanted < TOTAL_MINES) {
        let r = Math.floor(Math.random() * ROWS);
        let c = Math.floor(Math.random() * COLS);
        
        if (r === firstRow && c === firstCol) continue;

        if (!board[r][c].isMine) {
            board[r][c].isMine = true;
            minesPlanted++;
        }
    }

    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            if (!board[r][c].isMine) {
                board[r][c].neighborMines = countSurroundingMines(r, c);
            }
        }
    }
}

function countSurroundingMines(row, col) {
    let count = 0;
    for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
            let nr = row + dr;
            let nc = col + dc;
            if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS) {
                if (board[nr][nc].isMine) count++;
            }
        }
    }
    return count;
}

canvas.addEventListener("mousedown", (e) => {
    if (gameOver) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const c = Math.floor(x / TILE_SIZE);
    const r = Math.floor(y / TILE_SIZE);

    if (r < 0 || r >= ROWS || c < 0 || c >= COLS) return;

    if (e.button === 0) {
        if (!board[r][c].isFlagged) {
            if (firstClick) {
                generateMines(r, c);
                firstClick = false;
            }
            revealTile(r, c);
        }
    } else if (e.button === 2) {
        toggleFlag(r, c);
    }

    checkWin();
    draw();
});

canvas.addEventListener("contextmenu", (e) => {
    e.preventDefault(); 
});

window.addEventListener("keydown", (e) => {
    if (e.code === "KeyR") initGame();
});

function toggleFlag(r, c) {
    if (board[r][c].isRevealed) return; 

    if (board[r][c].isFlagged) {
        board[r][c].isFlagged = false;
        flagsPlaced--;
    } else {
        board[r][c].isFlagged = true;
        flagsPlaced++;
    }
    updateHUD();
}

function revealTile(r, c) {
    if (r < 0 || r >= ROWS || c < 0 || c >= COLS) return;
    if (board[r][c].isRevealed || board[r][c].isFlagged) return;

    board[r][c].isRevealed = true;

    if (board[r][c].isMine) {
        endGame(false);
        return;
    }

    if (board[r][c].neighborMines === 0) {
        for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
                revealTile(r + dr, c + dc);
            }
        }
    }
}

function checkWin() {
    let unrevealedSafeTiles = 0;
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            if (!board[r][c].isMine && !board[r][c].isRevealed) {
                unrevealedSafeTiles++;
            }
        }
    }

    if (unrevealedSafeTiles === 0) {
        endGame(true);
    }
}

function endGame(win) {
    gameOver = true;
    if (win) {
        hud.innerText = "PARABÉNS! Você limpou o campo!";
        hud.style.color = "#66fcf1";
    } else {
        hud.innerText = "BOOM! Você explodiu!";
        hud.style.color = "#ff5555";
        for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < COLS; c++) {
                if (board[r][c].isMine) board[r][c].isRevealed = true;
            }
        }
    }
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            let tile = board[r][c];
            let x = c * TILE_SIZE;
            let y = r * TILE_SIZE;

            if (tile.isRevealed) {
                if (tile.isMine) {
                    ctx.fillStyle = "#ff5555";
                    ctx.fillRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);
                    ctx.fillStyle = "black";
                    ctx.beginPath();
                    ctx.arc(x + TILE_SIZE/2, y + TILE_SIZE/2, 10, 0, Math.PI * 2);
                    ctx.fill();
                } else {
                    ctx.fillStyle = "#45a29e";
                    ctx.fillRect(x + 1, y + 1, TILE_SIZE - 2, TILE_SIZE - 2);

                    if (tile.neighborMines > 0) {
                        ctx.fillStyle = "#1f2833";
                        ctx.font = "bold 18px sans-serif";
                        ctx.textAlign = "center";
                        ctx.textBaseline = "middle";
                        ctx.fillText(tile.neighborMines, x + TILE_SIZE/2, y + TILE_SIZE/2);
                    }
                }
            } else if (tile.isFlagged) {
                ctx.fillStyle = "#f1c40f";
                ctx.fillRect(x + 4, y + 4, TILE_SIZE - 8, TILE_SIZE - 8);
                ctx.fillStyle = "#0b0c10";
                ctx.font = "bold 14px sans-serif";
                ctx.textAlign = "center";
                ctx.textBaseline = "middle";
                ctx.fillText("🚩", x + TILE_SIZE/2, y + TILE_SIZE/2);
            } else {
                // CORRIGIDO: Agora os blocos fechados têm uma cor diferente e as bordas usam cinza claro (#2c3540)
                ctx.fillStyle = "#15161a";
                ctx.fillRect(x + 1, y + 1, TILE_SIZE - 2, TILE_SIZE - 2);
                ctx.strokeStyle = "#2c3540";
                ctx.strokeRect(x, y, TILE_SIZE, TILE_SIZE);
            }
        }
    }
}

initGame();