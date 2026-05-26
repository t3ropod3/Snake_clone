const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const highScoreEl = document.getElementById('high-score');
const startBtn = document.getElementById('start-btn');
const pauseBtn = document.getElementById('pause-btn');
const overlay = document.getElementById('overlay');
const overlayTitle = document.getElementById('overlay-title');
const overlayMessage = document.getElementById('overlay-message');

const cellSize = 20;
const boardSize = canvas.width / cellSize;

let snake = [{ x: 10, y: 10 }];
let direction = { x: 1, y: 0 };
let nextDirection = { x: 1, y: 0 };
let food = { x: 5, y: 5 };
let score = 0;
let highScore = Number(localStorage.getItem('snake-high-score') || 0);
let gameLoopId = null;
let running = false;
let paused = false;

function updateHighScore() {
  highScoreEl.textContent = highScore;
}

function resetGame() {
  snake = [{ x: 10, y: 10 }];
  direction = { x: 1, y: 0 };
  nextDirection = { x: 1, y: 0 };
  food = spawnFood();
  score = 0;
  scoreEl.textContent = String(score);
  running = true;
  paused = false;
  pauseBtn.disabled = false;
  overlay.classList.add('hidden');
  clearInterval(gameLoopId);
  gameLoopId = setInterval(loop, 120);
}

function spawnFood() {
  let position;
  do {
    position = {
      x: Math.floor(Math.random() * boardSize),
      y: Math.floor(Math.random() * boardSize),
    };
  } while (snake.some((segment) => segment.x === position.x && segment.y === position.y));
  return position;
}

function setOverlay(title, message) {
  overlayTitle.textContent = title;
  overlayMessage.textContent = message;
  overlay.classList.remove('hidden');
}

function drawBackground() {
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = 'rgba(148, 163, 184, 0.18)';
  for (let x = 0; x < canvas.width; x += cellSize) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }
  for (let y = 0; y < canvas.height; y += cellSize) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }
}

function drawSnake() {
  snake.forEach((segment, index) => {
    ctx.fillStyle = index === 0 ? '#86efac' : '#4ade80';
    ctx.fillRect(segment.x * cellSize, segment.y * cellSize, cellSize - 1, cellSize - 1);
  });
}

function drawFood() {
  ctx.fillStyle = '#fda4af';
  ctx.beginPath();
  ctx.arc(
    food.x * cellSize + cellSize / 2,
    food.y * cellSize + cellSize / 2,
    cellSize / 2 - 1,
    0,
    Math.PI * 2
  );
  ctx.fill();
}

function moveSnake() {
  direction = nextDirection;

  const head = {
    x: snake[0].x + direction.x,
    y: snake[0].y + direction.y,
  };

  if (
    head.x < 0 ||
    head.x >= boardSize ||
    head.y < 0 ||
    head.y >= boardSize ||
    snake.some((segment) => segment.x === head.x && segment.y === head.y)
  ) {
    endGame();
    return;
  }

  snake.unshift(head);

  if (head.x === food.x && head.y === food.y) {
    score += 10;
    scoreEl.textContent = String(score);
    if (score > highScore) {
      highScore = score;
      localStorage.setItem('snake-high-score', String(highScore));
      updateHighScore();
    }
    food = spawnFood();
  } else {
    snake.pop();
  }
}

function loop() {
  if (!running || paused) {
    return;
  }

  moveSnake();
  drawBackground();
  drawFood();
  drawSnake();
}

function endGame() {
  running = false;
  paused = false;
  clearInterval(gameLoopId);
  pauseBtn.disabled = true;
  setOverlay('Fim de jogo', `Sua pontuação foi ${score}. Pressione iniciar para jogar novamente.`);
}

function togglePause() {
  if (!running) {
    return;
  }

  paused = !paused;
  pauseBtn.textContent = paused ? 'Continuar' : 'Pausar';
  if (!paused) {
    overlay.classList.add('hidden');
  } else {
    setOverlay('Pausado', 'Pressione continuar para retomar o jogo.');
  }
}

function applyDirection(dx, dy) {
  if (dx === 0 && dy === -1 && direction.y !== 1) {
    nextDirection = { x: 0, y: -1 };
  } else if (dx === 0 && dy === 1 && direction.y !== -1) {
    nextDirection = { x: 0, y: 1 };
  } else if (dx === -1 && dy === 0 && direction.x !== 1) {
    nextDirection = { x: -1, y: 0 };
  } else if (dx === 1 && dy === 0 && direction.x !== -1) {
    nextDirection = { x: 1, y: 0 };
  }
}

function changeDirection(key) {
  if (key === 'ArrowUp') {
    applyDirection(0, -1);
  } else if (key === 'ArrowDown') {
    applyDirection(0, 1);
  } else if (key === 'ArrowLeft') {
    applyDirection(-1, 0);
  } else if (key === 'ArrowRight') {
    applyDirection(1, 0);
  }
}

function handleControlClick(direction) {
  if (direction === 'up') {
    applyDirection(0, -1);
  } else if (direction === 'down') {
    applyDirection(0, 1);
  } else if (direction === 'left') {
    applyDirection(-1, 0);
  } else if (direction === 'right') {
    applyDirection(1, 0);
  }
}

window.addEventListener('keydown', (event) => {
  changeDirection(event.key);

  if (event.key === ' ') {
    event.preventDefault();
    togglePause();
  }
});

for (const button of document.querySelectorAll('[data-direction]')) {
  button.addEventListener('click', () => {
    handleControlClick(button.dataset.direction);
  });
}

startBtn.addEventListener('click', () => {
  resetGame();
  drawBackground();
  drawFood();
  drawSnake();
});

pauseBtn.addEventListener('click', togglePause);

updateHighScore();
setOverlay('Snake', 'Pressione iniciar para começar.');
drawBackground();
drawFood();
drawSnake();
