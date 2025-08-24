const canvas = document.getElementById('tetris');
const context = canvas.getContext('2d');

// Set scale agar 1 blok = 24px
const BLOCK_SIZE = 24;
const COLS = 10;
const ROWS = 20;
canvas.width = COLS * BLOCK_SIZE;
canvas.height = ROWS * BLOCK_SIZE;
context.scale(BLOCK_SIZE, BLOCK_SIZE);

const scoreElem = document.getElementById('score');
const highscoreElem = document.getElementById('highscore');
const gameOverDiv = document.getElementById('game-over');
const restartBtn = document.getElementById('restartBtn');

let board = createMatrix(COLS, ROWS);
let score = 0;
let highscore = Number(localStorage.getItem('tetrisHighscore')) || 0;
highscoreElem.textContent = highscore;

let dropCounter = 0;
let dropInterval = 700;
let lastTime = 0;
let gameOver = false;

const colors = [
    null,
    '#f44336', // T
    '#2196f3', // O
    '#ffeb3b', // L
    '#4caf50', // J
    '#e91e63', // S
    '#ff9800', // Z
    '#9c27b0'  // I
];

const pieces = 'IOLJSTZ';

function createMatrix(w, h) {
    const matrix = [];
    while (h--) {
        matrix.push(new Array(w).fill(0));
    }
    return matrix;
}

function createPiece(type) {
    switch (type) {
        case 'T': return [
            [0,1,0],
            [1,1,1],
            [0,0,0]
        ];
        case 'O': return [
            [2,2],
            [2,2]
        ];
        case 'L': return [
            [0,0,3],
            [3,3,3],
            [0,0,0]
        ];
        case 'J': return [
            [4,0,0],
            [4,4,4],
            [0,0,0]
        ];
        case 'S': return [
            [0,5,5],
            [5,5,0],
            [0,0,0]
        ];
        case 'Z': return [
            [6,6,0],
            [0,6,6],
            [0,0,0]
        ];
        case 'I': return [
            [0,0,0,0],
            [7,7,7,7],
            [0,0,0,0],
            [0,0,0,0]
        ];
    }
}

let player = {
    pos: {x: 0, y: 0},
    matrix: null,
    next: null
};

function playerReset() {
    if (!player.next) {
        player.next = createPiece(pieces[Math.floor(Math.random() * pieces.length)]);
    }
    player.matrix = player.next;
    player.next = createPiece(pieces[Math.floor(Math.random() * pieces.length)]);
    player.pos.y = 0;
    player.pos.x = Math.floor(COLS / 2) - Math.floor(player.matrix[0].length / 2);
    if (collide(board, player)) {
        gameOver = true;
        showGameOver();
    }
}

function collide(board, player) {
    const m = player.matrix;
    const o = player.pos;
    for (let y = 0; y < m.length; ++y) {
        for (let x = 0; x < m[y].length; ++x) {
            if (m[y][x] !== 0 &&
                (board[y + o.y] && board[y + o.y][x + o.x]) !== 0) {
                return true;
            }
        }
    }
    return false;
}

function merge(board, player) {
    player.matrix.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value !== 0) {
                board[y + player.pos.y][x + player.pos.x] = value;
            }
        });
    });
}

function drawMatrix(matrix, offset) {
    matrix.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value !== 0) {
                // Main color
                context.fillStyle = colors[value];
                context.fillRect(x + offset.x, y + offset.y, 1, 1);

                // 3D effect: lighter top-left, darker bottom-right
                // Top-left highlight
                context.fillStyle = shadeColor(colors[value], 40);
                context.beginPath();
                context.moveTo(x + offset.x, y + offset.y);
                context.lineTo(x + offset.x + 1, y + offset.y);
                context.lineTo(x + offset.x + 1, y + offset.y + 0.3);
                context.lineTo(x + offset.x + 0.3, y + offset.y + 1);
                context.lineTo(x + offset.x, y + offset.y + 1);
                context.closePath();
                context.fill();

                // Bottom-right shadow
                context.fillStyle = shadeColor(colors[value], -40);
                context.beginPath();
                context.moveTo(x + offset.x + 1, y + offset.y);
                context.lineTo(x + offset.x + 1, y + offset.y + 1);
                context.lineTo(x + offset.x, y + offset.y + 1);
                context.lineTo(x + offset.x + 0.7, y + offset.y + 0.7);
                context.lineTo(x + offset.x + 1, y + offset.y + 0.3);
                context.closePath();
                context.fill();

                // Thick border
                context.strokeStyle = "#fff";
                context.lineWidth = 0.08;
                context.strokeRect(x + offset.x, y + offset.y, 1, 1);
            }
        });
    });
}

// Helper to shade color (lighter/darker)
function shadeColor(color, percent) {
    let R = parseInt(color.substring(1,3),16);
    let G = parseInt(color.substring(3,5),16);
    let B = parseInt(color.substring(5,7),16);

    R = parseInt(R * (100 + percent) / 100);
    G = parseInt(G * (100 + percent) / 100);
    B = parseInt(B * (100 + percent) / 100);

    R = (R<255)?R:255;  
    G = (G<255)?G:255;  
    B = (B<255)?B:255;  

    return "#" + (R.toString(16).padStart(2,'0')) + (G.toString(16).padStart(2,'0')) + (B.toString(16).padStart(2,'0'));
}

function draw() {
    context.fillStyle = "#222";
    context.fillRect(0, 0, COLS, ROWS);

    drawMatrix(board, {x:0, y:0});
    drawMatrix(player.matrix, player.pos);
}

function playerDrop() {
    if (gameOver) return;
    player.pos.y++;
    if (collide(board, player)) {
        player.pos.y--;
        merge(board, player);
        sweepRows();
        playerReset();
    }
    dropCounter = 0;
}

function playerMove(dir) {
    if (gameOver) return;
    player.pos.x += dir;
    if (collide(board, player)) {
        player.pos.x -= dir;
    }
}

function playerRotate() {
    if (gameOver) return;
    const pos = player.pos.x;
    let offset = 1;
    rotate(player.matrix);
    while (collide(board, player)) {
        player.pos.x += offset;
        offset = -(offset + (offset > 0 ? 1 : -1));
        if (offset > player.matrix[0].length) {
            rotate(player.matrix, true);
            player.pos.x = pos;
            return;
        }
    }
}

function rotate(matrix, reverse) {
    for (let y = 0; y < matrix.length; ++y) {
        for (let x = 0; x < y; ++x) {
            [matrix[x][y], matrix[y][x]] = [matrix[y][x], matrix[x][y]];
        }
    }
    if (reverse) {
        matrix.forEach(row => row.reverse());
    } else {
        matrix.reverse();
    }
}

function sweepRows() {
    let rowCount = 1;
    outer: for (let y = board.length - 1; y >= 0; --y) {
        for (let x = 0; x < board[y].length; ++x) {
            if (board[y][x] === 0) continue outer;
        }
        const row = board.splice(y, 1)[0].fill(0);
        board.unshift(row);
        score += rowCount * 100;
        rowCount *= 2;
    }
    scoreElem.textContent = score;
    if (score > highscore) {
        highscore = score;
        highscoreElem.textContent = highscore;
        localStorage.setItem('tetrisHighscore', highscore);
    }
}

function showGameOver() {
    gameOverDiv.classList.remove('hidden');
}

function hideGameOver() {
    gameOverDiv.classList.add('hidden');
}

function restartGame() {
    board = createMatrix(COLS, ROWS);
    score = 0;
    scoreElem.textContent = score;
    player.next = null;
    gameOver = false;
    hideGameOver();
    playerReset();
    draw();
}

restartBtn.addEventListener('click', restartGame);

document.addEventListener('keydown', event => {
    if (gameOver) return;
    if (event.key === 'ArrowLeft') {
        playerMove(-1);
    } else if (event.key === 'ArrowRight') {
        playerMove(1);
    } else if (event.key === 'ArrowDown') {
        playerDrop();
    } else if (event.key === 'ArrowUp') {
        playerRotate();
    }
    draw();
});

function update(time = 0) {
    if (gameOver) return;
    const deltaTime = time - lastTime;
    lastTime = time;
    dropCounter += deltaTime;
    if (dropCounter > dropInterval) {
        playerDrop();
    }
    draw();
    requestAnimationFrame(update);
}

restartGame();
update();