// Game constants
const BOARD_WIDTH = 10;
const BOARD_HEIGHT = 20;
const CELL_SIZE = 30;

// Tetromino shapes (4x4 matrices)
const TETROMINOES = {
    I: [
        [[0,0,0,0], [1,1,1,1], [0,0,0,0], [0,0,0,0]],
        [[0,0,1,0], [0,0,1,0], [0,0,1,0], [0,0,1,0]],
        [[0,0,0,0], [0,0,0,0], [1,1,1,1], [0,0,0,0]],
        [[0,1,0,0], [0,1,0,0], [0,1,0,0], [0,1,0,0]]
    ],
    O: [
        [[0,2,2,0], [0,2,2,0], [0,0,0,0], [0,0,0,0]],
        [[0,2,2,0], [0,2,2,0], [0,0,0,0], [0,0,0,0]],
        [[0,2,2,0], [0,2,2,0], [0,0,0,0], [0,0,0,0]],
        [[0,2,2,0], [0,2,2,0], [0,0,0,0], [0,0,0,0]]
    ],
    T: [
        [[0,3,0,0], [3,3,3,0], [0,0,0,0], [0,0,0,0]],
        [[0,3,0,0], [0,3,3,0], [0,3,0,0], [0,0,0,0]],
        [[0,0,0,0], [3,3,3,0], [0,3,0,0], [0,0,0,0]],
        [[0,3,0,0], [3,3,0,0], [0,3,0,0], [0,0,0,0]]
    ],
    S: [
        [[0,4,4,0], [4,4,0,0], [0,0,0,0], [0,0,0,0]],
        [[0,4,0,0], [0,4,4,0], [0,0,4,0], [0,0,0,0]],
        [[0,0,0,0], [0,4,4,0], [4,4,0,0], [0,0,0,0]],
        [[4,0,0,0], [4,4,0,0], [0,4,0,0], [0,0,0,0]]
    ],
    Z: [
        [[5,5,0,0], [0,5,5,0], [0,0,0,0], [0,0,0,0]],
        [[0,0,5,0], [0,5,5,0], [0,5,0,0], [0,0,0,0]],
        [[0,0,0,0], [5,5,0,0], [0,5,5,0], [0,0,0,0]],
        [[0,5,0,0], [5,5,0,0], [5,0,0,0], [0,0,0,0]]
    ],
    J: [
        [[6,0,0,0], [6,6,6,0], [0,0,0,0], [0,0,0,0]],
        [[0,6,6,0], [0,6,0,0], [0,6,0,0], [0,0,0,0]],
        [[0,0,0,0], [6,6,6,0], [0,0,6,0], [0,0,0,0]],
        [[0,6,0,0], [0,6,0,0], [6,6,0,0], [0,0,0,0]]
    ],
    L: [
        [[0,0,7,0], [7,7,7,0], [0,0,0,0], [0,0,0,0]],
        [[0,7,0,0], [0,7,0,0], [0,7,7,0], [0,0,0,0]],
        [[0,0,0,0], [7,7,7,0], [7,0,0,0], [0,0,0,0]],
        [[7,7,0,0], [0,7,0,0], [0,7,0,0], [0,0,0,0]]
    ]
};

const TETROMINO_NAMES = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];

// Game state
let board = [];
let currentPiece = null;
let currentPieceX = 0;
let currentPieceY = 0;
let currentRotation = 0;
let score = 0;
let gameRunning = false;
let gameLoopInterval = null;
let fallSpeed = 1000; // milliseconds

// DOM elements
const gameBoard = document.getElementById('game-board');
const scoreDisplay = document.getElementById('score');
const gameOverDiv = document.getElementById('game-over');
const restartBtn = document.getElementById('restart-btn');

// Initialize game board
function initBoard() {
    board = Array(BOARD_HEIGHT).fill().map(() => Array(BOARD_WIDTH).fill(0));
    renderBoard();
}

// Render the game board
function renderBoard() {
    gameBoard.innerHTML = '';
    for (let y = 0; y < BOARD_HEIGHT; y++) {
        for (let x = 0; x < BOARD_WIDTH; x++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            const value = board[y][x];
            if (value > 0) {
                cell.classList.add('filled', `color-${value}`);
            }
            gameBoard.appendChild(cell);
        }
    }
    
    // Render current piece
    if (currentPiece) {
        const shape = currentPiece[currentRotation];
        for (let y = 0; y < 4; y++) {
            for (let x = 0; x < 4; x++) {
                if (shape[y][x] > 0) {
                    const boardY = currentPieceY + y;
                    const boardX = currentPieceX + x;
                    if (boardY >= 0 && boardY < BOARD_HEIGHT && boardX >= 0 && boardX < BOARD_WIDTH) {
                        const cellIndex = boardY * BOARD_WIDTH + boardX;
                        const cell = gameBoard.children[cellIndex];
                        if (cell && !cell.classList.contains('filled')) {
                            cell.classList.add('filled', `color-${shape[y][x]}`);
                        }
                    }
                }
            }
        }
    }
}

// Get random tetromino
function getRandomPiece() {
    const name = TETROMINO_NAMES[Math.floor(Math.random() * TETROMINO_NAMES.length)];
    return TETROMINOES[name];
}

// Spawn new piece
function spawnPiece() {
    currentPiece = getRandomPiece();
    currentPieceX = Math.floor(BOARD_WIDTH / 2) - 2;
    currentPieceY = 0;
    currentRotation = 0;
    
    // Check if game over
    if (checkCollision(currentPieceX, currentPieceY, currentRotation)) {
        gameOver();
        return false;
    }
    return true;
}

// Check collision
function checkCollision(x, y, rotation) {
    if (!currentPiece) return true;
    const shape = currentPiece[rotation];
    
    for (let py = 0; py < 4; py++) {
        for (let px = 0; px < 4; px++) {
            if (shape[py][px] > 0) {
                const newX = x + px;
                const newY = y + py;
                
                // Check boundaries
                if (newX < 0 || newX >= BOARD_WIDTH || newY >= BOARD_HEIGHT) {
                    return true;
                }
                
                // Check collision with placed pieces (only check if within board bounds)
                if (newY >= 0 && board[newY][newX] > 0) {
                    return true;
                }
            }
        }
    }
    return false;
}

// Lock piece to board
function lockPiece() {
    if (!currentPiece) return;
    const shape = currentPiece[currentRotation];
    
    for (let y = 0; y < 4; y++) {
        for (let x = 0; x < 4; x++) {
            if (shape[y][x] > 0) {
                const boardY = currentPieceY + y;
                const boardX = currentPieceX + x;
                if (boardY >= 0 && boardX >= 0 && boardX < BOARD_WIDTH) {
                    board[boardY][boardX] = shape[y][x];
                }
            }
        }
    }
}

// Clear full lines
function clearLines() {
    let linesCleared = 0;
    
    for (let y = BOARD_HEIGHT - 1; y >= 0; y--) {
        if (board[y].every(cell => cell > 0)) {
            // Remove the line
            board.splice(y, 1);
            // Add empty line at top
            board.unshift(Array(BOARD_WIDTH).fill(0));
            linesCleared++;
            y++; // Check same row again
        }
    }
    
    // Update score
    if (linesCleared > 0) {
        const points = [0, 100, 300, 500, 800];
        score += points[linesCleared] || 0;
        scoreDisplay.textContent = score;
    }
}

// Move piece down
function moveDown() {
    if (!currentPiece) return;
    
    if (!checkCollision(currentPieceX, currentPieceY + 1, currentRotation)) {
        currentPieceY++;
        renderBoard();
    } else {
        // Lock piece
        lockPiece();
        clearLines();
        spawnPiece();
        renderBoard();
    }
}

// Move piece left
function moveLeft() {
    if (!currentPiece) return;
    if (!checkCollision(currentPieceX - 1, currentPieceY, currentRotation)) {
        currentPieceX--;
        renderBoard();
    }
}

// Move piece right
function moveRight() {
    if (!currentPiece) return;
    if (!checkCollision(currentPieceX + 1, currentPieceY, currentRotation)) {
        currentPieceX++;
        renderBoard();
    }
}

// Rotate piece
function rotatePiece() {
    if (!currentPiece) return;
    const newRotation = (currentRotation + 1) % 4;
    if (!checkCollision(currentPieceX, currentPieceY, newRotation)) {
        currentRotation = newRotation;
        renderBoard();
    }
}

// Game loop
function gameLoop() {
    if (gameRunning) {
        moveDown();
    }
}

// Start game
function startGame() {
    initBoard();
    score = 0;
    scoreDisplay.textContent = score;
    gameRunning = true;
    gameOverDiv.classList.add('hidden');
    spawnPiece();
    renderBoard();
    
    if (gameLoopInterval) {
        clearInterval(gameLoopInterval);
    }
    gameLoopInterval = setInterval(gameLoop, fallSpeed);
}

// Game over
function gameOver() {
    gameRunning = false;
    if (gameLoopInterval) {
        clearInterval(gameLoopInterval);
    }
    gameOverDiv.classList.remove('hidden');
}

// Keyboard controls
document.addEventListener('keydown', (e) => {
    if (!gameRunning) return;
    
    switch(e.key) {
        case 'ArrowLeft':
            e.preventDefault();
            moveLeft();
            break;
        case 'ArrowRight':
            e.preventDefault();
            moveRight();
            break;
        case 'ArrowDown':
            e.preventDefault();
            moveDown();
            break;
        case 'ArrowUp':
        case ' ':
            e.preventDefault();
            rotatePiece();
            break;
    }
});

// Restart button
restartBtn.addEventListener('click', startGame);

// Start the game
startGame();
