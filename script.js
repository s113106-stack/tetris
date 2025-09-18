const canvas = document.getElementById('tetris');
const context = canvas.getContext('2d');
const nextCanvas = document.getElementById('next');
const nextContext = nextCanvas.getContext('2d');
const scoreElement = document.getElementById('score');
const gameOverElement = document.getElementById('game-over');

const ROWS = 20;
const COLS = 10;
const BLOCK_SIZE = 20;

const COLORS = [
    null,
    '#FF0D72',
    '#0DC2FF',
    '#0DFF72',
    '#F538FF',
    '#FF8E0D',
    '#FFE138',
    '#3877FF'
];

const SHAPES = [
    [],
    [[1, 1, 1, 1]], // I
    [[2, 2, 0], [0, 2, 2]], // Z
    [[0, 3, 3], [3, 3, 0]], // S
    [[4, 4, 4], [0, 0, 4]], // J
    [[5, 5, 5], [5, 0, 0]], // L
    [[6, 6, 6], [0, 6, 0]], // T
    [[7, 7], [7, 7]] // O
];

let board = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
let score = 0;
let gameOver = false;
let gameInterval;

const GAME_SPEED = 500; // milliseconds

let currentPiece;
let nextPiece;

function createPiece(shape) {
    return {
        shape: shape,
        x: Math.floor(COLS / 2) - Math.floor(shape[0].length / 2),
        y: 0
    };
}

function draw() {
    context.clearRect(0, 0, canvas.width, canvas.height);
    drawBoard();
    drawPiece(currentPiece);
}

function drawBoard() {
    for (let row = 0; row < ROWS; row++) {
        for (let col = 0; col < COLS; col++) {
            if (board[row][col]) {
                context.fillStyle = COLORS[board[row][col]];
                context.fillRect(col * BLOCK_SIZE, row * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
            }
        }
    }
}

function drawPiece(piece) {
    context.fillStyle = COLORS[piece.shape[0][0] || piece.shape[0][1] || piece.shape[1][0] || piece.shape[1][1]];
    piece.shape.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value) {
                context.fillRect((piece.x + x) * BLOCK_SIZE, (piece.y + y) * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
            }
        });
    });
}

function drawNextPiece() {
    nextContext.clearRect(0, 0, nextCanvas.width, nextCanvas.height);
    const shape = nextPiece.shape;
    const color = COLORS[shape[0][0] || shape[0][1] || shape[1][0] || shape[1][1]];
    nextContext.fillStyle = color;
    shape.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value) {
                nextContext.fillRect(x * BLOCK_SIZE, y * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
            }
        });
    });
}

function update() {
    if (!gameOver) {
        movePiece('down');
    }
}

function movePiece(direction) {
    let newX = currentPiece.x;
    let newY = currentPiece.y;

    switch (direction) {
        case 'left':
            newX--;
            break;
        case 'right':
            newX++;
            break;
        case 'down':
            newY++;
            break;
    }

    if (isValidMove(currentPiece.shape, newX, newY)) {
        currentPiece.x = newX;
        currentPiece.y = newY;
    } else if (direction === 'down') {
        lockPiece();
        clearLines();
        spawnPiece();
    }
}

function rotatePiece() {
    const shape = currentPiece.shape;
    const newShape = shape[0].map((_, colIndex) => shape.map(row => row[colIndex]).reverse());

    if (isValidMove(newShape, currentPiece.x, currentPiece.y)) {
        currentPiece.shape = newShape;
    }
}

function isValidMove(shape, x, y) {
    for (let row = 0; row < shape.length; row++) {
        for (let col = 0; col < shape[row].length; col++) {
            if (shape[row][col] && 
                (board[y + row] && board[y + row][x + col]) !== 0 ||
                x + col < 0 ||
                x + col >= COLS ||
                y + row >= ROWS) {
                return false;
            }
        }
    }
    return true;
}

function lockPiece() {
    currentPiece.shape.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value) {
                board[currentPiece.y + y][currentPiece.x + x] = value;
            }
        });
    });
}

function clearLines() {
    let linesCleared = 0;
    for (let row = ROWS - 1; row >= 0; row--) {
        if (board[row].every(cell => cell !== 0)) {
            linesCleared++;
            board.splice(row, 1);
            board.unshift(Array(COLS).fill(0));
            row++;
        }
    }
    if (linesCleared > 0) {
        score += linesCleared * 10;
        scoreElement.innerText = score;
    }
}

function spawnPiece() {
    currentPiece = nextPiece;
    const newShape = SHAPES[Math.floor(Math.random() * (SHAPES.length - 1)) + 1];
    nextPiece = createPiece(newShape);
    drawNextPiece();

    if (!isValidMove(currentPiece.shape, currentPiece.x, currentPiece.y)) {
        gameOver = true;
        gameOverElement.classList.remove('hidden');
        clearInterval(gameInterval);
    }
}

function gameLoop() {
    update();
    draw();
}

document.addEventListener('keydown', event => {
    switch (event.code) {
        case 'ArrowLeft':
            movePiece('left');
            break;
        case 'ArrowRight':
            movePiece('right');
            break;
        case 'ArrowDown':
            movePiece('down');
            break;
        case 'ArrowUp':
            rotatePiece();
            break;
    }
});

function init() {
    const firstShape = SHAPES[Math.floor(Math.random() * (SHAPES.length - 1)) + 1];
    nextPiece = createPiece(firstShape);
    spawnPiece();
    gameInterval = setInterval(gameLoop, GAME_SPEED);
}

init();
