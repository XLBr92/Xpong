const canvas = document.getElementById('pong');
const ctx = canvas.getContext('2d');

const WIDTH = canvas.width;
const HEIGHT = canvas.height;

// Paddle settings
const PADDLE_WIDTH = 16;
const PADDLE_HEIGHT = 90;
const PADDLE_MARGIN = 24;
const PADDLE_SPEED = 6;

// Ball settings
const BALL_BASE_SIZE = 18;
const BALL_SPEED = 7;

// Game state
let leftPaddle = {
  x: PADDLE_MARGIN,
  y: HEIGHT / 2 - PADDLE_HEIGHT / 2,
  width: PADDLE_WIDTH,
  height: PADDLE_HEIGHT,
  dy: 0
};

let rightPaddle = {
  x: WIDTH - PADDLE_MARGIN - PADDLE_WIDTH,
  y: HEIGHT / 2 - PADDLE_HEIGHT / 2,
  width: PADDLE_WIDTH,
  height: PADDLE_HEIGHT,
  dy: 0
};

let ball = {
  x: WIDTH / 2 - BALL_BASE_SIZE / 2,
  y: HEIGHT / 2 - BALL_BASE_SIZE / 2,
  size: BALL_BASE_SIZE,
  dx: BALL_SPEED * (Math.random() > 0.5 ? 1 : -1),
  dy: BALL_SPEED * (Math.random() * 2 - 1)
};

let leftScore = 0;
let rightScore = 0;

function resetBall(direction = 1) {
  ball.x = WIDTH / 2 - BALL_BASE_SIZE / 2;
  ball.y = HEIGHT / 2 - BALL_BASE_SIZE / 2;
  ball.dx = BALL_SPEED * direction;
  ball.dy = BALL_SPEED * (Math.random() * 2 - 1);
}

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

// 3D Table lines
function drawTable3D() {
  // Floor shine
  let floorGrad = ctx.createLinearGradient(0, HEIGHT, 0, HEIGHT - 100);
  floorGrad.addColorStop(0, "rgba(33, 150, 243, 0.07)");
  floorGrad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, HEIGHT - 100, WIDTH, 100);

  // Perspective side lines
  ctx.save();
  ctx.strokeStyle = "#0ff8";
  ctx.lineWidth = 4;
  ctx.beginPath();
  // Left side
  ctx.moveTo(PADDLE_MARGIN, 0);
  ctx.lineTo(PADDLE_MARGIN, HEIGHT);
  // Right side
  ctx.moveTo(WIDTH - PADDLE_MARGIN, 0);
  ctx.lineTo(WIDTH - PADDLE_MARGIN, HEIGHT);
  ctx.stroke();
  ctx.restore();

  // Center pseudo-3D net
  for (let i = 0; i < HEIGHT; i += 30) {
    ctx.save();
    ctx.beginPath();
    ctx.strokeStyle = "#ffffff44";
    ctx.lineWidth = 5;
    ctx.shadowColor = "#0ff";
    ctx.shadowBlur = 8;
    ctx.moveTo(WIDTH/2 - 1, i + 6);
    ctx.lineTo(WIDTH/2 - 1, i + 20);
    ctx.stroke();
    ctx.restore();
  }
}

// 3D Paddle with gradient and shadow
function drawPaddle3D(paddle, color1, color2) {
  let grad = ctx.createLinearGradient(
    paddle.x, paddle.y, 
    paddle.x + paddle.width, paddle.y + paddle.height
  );
  grad.addColorStop(0, color1);
  grad.addColorStop(1, color2);
  ctx.save();
  ctx.shadowColor = "#000";
  ctx.shadowBlur = 18;
  ctx.fillStyle = grad;
  ctx.fillRect(paddle.x, paddle.y, paddle.width, paddle.height);
  ctx.restore();

  // Edge highlight
  ctx.save();
  ctx.strokeStyle = "#fff5";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(paddle.x + 2, paddle.y + 2);
  ctx.lineTo(paddle.x + 2, paddle.y + paddle.height - 2);
  ctx.stroke();
  ctx.restore();
}

// 3D Ball (pseudo-sphere with gradient + shadow)
function drawBall3D() {
  // Ball "depth": grows when near center, shrinks near wall
  const centerDist = Math.abs(ball.x + ball.size / 2 - WIDTH / 2) / (WIDTH / 2);
  const size3d = BALL_BASE_SIZE + 8 * (1 - centerDist);

  ctx.save();
  ctx.shadowColor = "#7df9ff";
  ctx.shadowBlur = 24;

  // Spherical radial gradient
  let grad = ctx.createRadialGradient(
    ball.x + size3d*0.65, ball.y + size3d*0.45, size3d*0.15,
    ball.x + size3d/2, ball.y + size3d/2, size3d/2
  );
  grad.addColorStop(0, "#e0f7fa");
  grad.addColorStop(0.3, "#61dafb");
  grad.addColorStop(1, "#0ff3");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(
    ball.x + size3d/2, ball.y + size3d/2,
    size3d/2, 0, 2 * Math.PI
  );
  ctx.fill();
  ctx.restore();

  // Ball shadow on table
  ctx.save();
  ctx.globalAlpha = 0.22;
  ctx.fillStyle = "#000";
  ctx.beginPath();
  ctx.ellipse(
    ball.x + size3d/2,
    ball.y + size3d/2 + 14,
    size3d*0.55, size3d*0.18,
    0, 0, Math.PI*2
  );
  ctx.fill();
  ctx.restore();
}

function draw() {
  // Clear
  ctx.clearRect(0, 0, WIDTH, HEIGHT);

  // Table
  drawTable3D();

  // Paddles
  drawPaddle3D(leftPaddle, "#fbeee0", "#f2a154");
  drawPaddle3D(rightPaddle, "#e0f7fa", "#009ffd");

  // Ball
  drawBall3D();
}

function update() {
  // Ball movement
  ball.x += ball.dx;
  ball.y += ball.dy;

  // Ball collision with top/bottom
  if (ball.y <= 0) {
    ball.y = 0;
    ball.dy *= -1;
  }
  if (ball.y + ball.size >= HEIGHT) {
    ball.y = HEIGHT - ball.size;
    ball.dy *= -1;
  }

  // Ball collision with left paddle
  if (
    ball.x <= leftPaddle.x + leftPaddle.width &&
    ball.x >= leftPaddle.x &&
    ball.y + ball.size >= leftPaddle.y &&
    ball.y <= leftPaddle.y + leftPaddle.height
  ) {
    ball.x = leftPaddle.x + leftPaddle.width;
    ball.dx *= -1;
    // Add some "spin"
    let collidePoint = (ball.y + ball.size / 2) - (leftPaddle.y + leftPaddle.height / 2);
    collidePoint /= leftPaddle.height / 2;
    ball.dy = BALL_SPEED * collidePoint;
  }

  // Ball collision with right paddle
  if (
    ball.x + ball.size >= rightPaddle.x &&
    ball.x + ball.size <= rightPaddle.x + rightPaddle.width &&
    ball.y + ball.size >= rightPaddle.y &&
    ball.y <= rightPaddle.y + rightPaddle.height
  ) {
    ball.x = rightPaddle.x - ball.size;
    ball.dx *= -1;
    // Add some "spin"
    let collidePoint = (ball.y + ball.size / 2) - (rightPaddle.y + rightPaddle.height / 2);
    collidePoint /= rightPaddle.height / 2;
    ball.dy = BALL_SPEED * collidePoint;
  }

  // Score update
  if (ball.x < 0) {
    rightScore++;
    document.getElementById('right-score').textContent = rightScore;
    resetBall(-1);
  } else if (ball.x > WIDTH) {
    leftScore++;
    document.getElementById('left-score').textContent = leftScore;
    resetBall(1);
  }

  // Right paddle AI - follow the ball with some lag
  let paddleCenter = rightPaddle.y + rightPaddle.height / 2;
  if (paddleCenter < ball.y + ball.size / 2 - 12) {
    rightPaddle.y += PADDLE_SPEED;
  } else if (paddleCenter > ball.y + ball.size / 2 + 12) {
    rightPaddle.y -= PADDLE_SPEED;
  }
  rightPaddle.y = clamp(rightPaddle.y, 0, HEIGHT - rightPaddle.height);
}

// Mouse controls for left paddle
canvas.addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  const mouseY = e.clientY - rect.top;
  leftPaddle.y = clamp(mouseY - leftPaddle.height / 2, 0, HEIGHT - leftPaddle.height);
});

function gameLoop() {
  update();
  draw();
  requestAnimationFrame(gameLoop);
}

gameLoop();