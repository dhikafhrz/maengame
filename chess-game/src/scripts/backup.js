function movePiece(from, to) {
    gameBoard[to.row][to.col] = gameBoard[from.row][from.col];
    gameBoard[from.row][from.col] = "";
}