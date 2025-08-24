const board = document.getElementById('chessboard');
const initialBoard = [
    ["bR","bN","bB","bQ","bK","bB","bN","bR"],
    ["bP","bP","bP","bP","bP","bP","bP","bP"],
    ["","","","","","","",""],
    ["","","","","","","",""],
    ["","","","","","","",""],
    ["","","","","","","",""],
    ["wP","wP","wP","wP","wP","wP","wP","wP"],
    ["wR","wN","wB","wQ","wK","wB","wN","wR"]
];

const pieceUnicode = {
    wK: "♔", wQ: "♕", wR: "♖", wB: "♗", wN: "♘", wP: "♙",
    bK: "♚", bQ: "♛", bR: "♜", bB: "♝", bN: "♞", bP: "♟"
};

let gameBoard = JSON.parse(JSON.stringify(initialBoard));
let selected = null;
let currentPlayer = 'w';

// ...existing code...

const statusDiv = document.getElementById('status');

function renderBoard() {
    board.innerHTML = '';
    let checkInfo = getCheckInfo(currentPlayer);
    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            const square = document.createElement('div');
            square.className = `square ${(row + col) % 2 === 0 ? 'white' : 'black'}`;
            square.dataset.row = row;
            square.dataset.col = col;
            const piece = gameBoard[row][col];
            if (piece) square.textContent = pieceUnicode[piece];
            if (selected && selected.row === row && selected.col === col) {
                square.classList.add('selected');
            }
            if (selected && isValidMove(selected, {row, col})) {
                square.classList.add('move');
            }
            // Highlight king if in check
            if (checkInfo.inCheck && row === checkInfo.kingPos.row && col === checkInfo.kingPos.col) {
                square.classList.add('check');
            }
            square.onclick = () => handleSquareClick(row, col);
            board.appendChild(square);
        }
    }
    updateStatus(checkInfo);
}

function updateStatus(checkInfo) {
    let turnText = currentPlayer === 'w' ? "White's turn" : "Black's turn";
    let info = turnText;
    if (checkInfo.inCheckmate) {
        info += ` - <span style="color:#e53935;font-weight:bold">Checkmate!</span>`;
    } else if (checkInfo.inCheck) {
        info += ` - <span style="color:#e53935">Check!</span>`;
    }
    statusDiv.innerHTML = info;
}

function handleSquareClick(row, col) {
    if (getCheckInfo(currentPlayer).inCheckmate) return; // Stop if checkmate
    const piece = gameBoard[row][col];
    if (selected) {
        if (isValidMove(selected, {row, col})) {
            movePiece(selected, {row, col});
            selected = null;
            currentPlayer = currentPlayer === 'w' ? 'b' : 'w';
        } else if (piece && piece[0] === currentPlayer) {
            selected = {row, col};
        } else {
            selected = null;
        }
    } else if (piece && piece[0] === currentPlayer) {
        selected = {row, col};
    }
    renderBoard();
}

// --- Check & Checkmate Logic ---
function getKingPosition(player) {
    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            if (gameBoard[r][c] === player + 'K') return {row: r, col: c};
        }
    }
    return null;
}

function getCheckInfo(player) {
    const kingPos = getKingPosition(player);
    const inCheck = isSquareAttacked(kingPos, player);
    const inCheckmate = inCheck && !hasAnyLegalMove(player);
    return {inCheck, inCheckmate, kingPos};
}

function isSquareAttacked(pos, player) {
    const enemy = player === 'w' ? 'b' : 'w';
    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            const piece = gameBoard[r][c];
            if (piece && piece[0] === enemy) {
                if (isValidMoveRaw({row: r, col: c}, pos, enemy)) return true;
            }
        }
    }
    return false;
}

// Like isValidMove, but ignores turn and king safety
function isValidMoveRaw(from, to, player) {
    const piece = gameBoard[from.row][from.col];
    if (!piece) return false;
    if (piece[0] !== player) return false;
    const target = gameBoard[to.row][to.col];
    if (target && target[0] === player) return false;

    const type = piece[1];
    const dr = to.row - from.row;
    const dc = to.col - from.col;

    switch (type) {
        case 'P': {
            let dir = player === 'w' ? -1 : 1;
            if (dc === 0 && dr === dir && !target) return true;
            if (dc === 0 && dr === 2*dir && !target && ((from.row === 6 && player === 'w') || (from.row === 1 && player === 'b')) && !gameBoard[from.row+dir][from.col]) return true;
            if (Math.abs(dc) === 1 && dr === dir && target && target[0] !== player) return true;
            return false;
        }
        case 'R':
            if (dr === 0 && dc !== 0 && clearPath(from, to)) return true;
            if (dc === 0 && dr !== 0 && clearPath(from, to)) return true;
            return false;
        case 'N':
            if ((Math.abs(dr) === 2 && Math.abs(dc) === 1) || (Math.abs(dr) === 1 && Math.abs(dc) === 2)) return true;
            return false;
        case 'B':
            if (Math.abs(dr) === Math.abs(dc) && clearPath(from, to)) return true;
            return false;
        case 'Q':
            if ((dr === 0 || dc === 0 || Math.abs(dr) === Math.abs(dc)) && clearPath(from, to)) return true;
            return false;
        case 'K':
            if (Math.abs(dr) <= 1 && Math.abs(dc) <= 1) return true;
            return false;
        default:
            return false;
    }
}

// Cek apakah player punya langkah legal yang bisa menghindari skakmat
function hasAnyLegalMove(player) {
    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            const piece = gameBoard[r][c];
            if (piece && piece[0] === player) {
                for (let rr = 0; rr < 8; rr++) {
                    for (let cc = 0; cc < 8; cc++) {
                        if (isValidMove({row: r, col: c}, {row: rr, col: cc}, true)) {
                            return true;
                        }
                    }
                }
            }
        }
    }
    return false;
}

function movePiece(from, to) {
    gameBoard[to.row][to.col] = gameBoard[from.row][from.col];
    gameBoard[from.row][from.col] = "";
}

// isValidMove: cek langkah legal dan tidak membuat raja sendiri skak
function isValidMove(from, to, ignoreCheck = false) {
    const piece = gameBoard[from.row][from.col];
    if (!piece) return false;
    if (piece[0] !== currentPlayer) return false;
    const target = gameBoard[to.row][to.col];
    if (target && target[0] === currentPlayer) return false;

    const type = piece[1];
    const dr = to.row - from.row;
    const dc = to.col - from.col;

    switch (type) {
        case 'P': {
            let dir = currentPlayer === 'w' ? -1 : 1;
            if (dc === 0 && dr === dir && !target) break;
            if (dc === 0 && dr === 2*dir && !target && ((from.row === 6 && currentPlayer === 'w') || (from.row === 1 && currentPlayer === 'b')) && !gameBoard[from.row+dir][from.col]) break;
            if (Math.abs(dc) === 1 && dr === dir && target && target[0] !== currentPlayer) break;
            return false;
        }
        case 'R':
            if ((dr === 0 && dc !== 0 && clearPath(from, to)) || (dc === 0 && dr !== 0 && clearPath(from, to))) break;
            return false;
        case 'N':
            if ((Math.abs(dr) === 2 && Math.abs(dc) === 1) || (Math.abs(dr) === 1 && Math.abs(dc) === 2)) break;
            return false;
        case 'B':
            if (Math.abs(dr) === Math.abs(dc) && clearPath(from, to)) break;
            return false;
        case 'Q':
            if ((dr === 0 || dc === 0 || Math.abs(dr) === Math.abs(dc)) && clearPath(from, to)) break;
            return false;
        case 'K':
            if (Math.abs(dr) <= 1 && Math.abs(dc) <= 1) break;
            return false;
        default:
            return false;
    }

    // Simulasi langkah, cek apakah raja sendiri jadi skak
    if (!ignoreCheck) {
        const backup = gameBoard[to.row][to.col];
        const fromPiece = gameBoard[from.row][from.col];
        gameBoard[to.row][to.col] = fromPiece;
        gameBoard[from.row][from.col] = "";
        const kingPos = type === 'K' ? to : getKingPosition(currentPlayer);
        const inCheck = isSquareAttacked(kingPos, currentPlayer);
        gameBoard[from.row][from.col] = fromPiece;
        gameBoard[to.row][to.col] = backup;
        if (inCheck) return false;
    }
    return true;
}

// ...existing code...
function clearPath(from, to) {
    let dr = to.row - from.row;
    let dc = to.col - from.col;
    let steps = Math.max(Math.abs(dr), Math.abs(dc));
    let rStep = dr === 0 ? 0 : dr / Math.abs(dr);
    let cStep = dc === 0 ? 0 : dc / Math.abs(dc);
    for (let i = 1; i < steps; i++) {
        let r = from.row + rStep * i;
        let c = from.col + cStep * i;
        if (gameBoard[r][c]) return false;
    }
    return true;
}

renderBoard();