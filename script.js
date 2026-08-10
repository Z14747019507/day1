// Simple Pong implementation
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const leftScoreEl = document.getElementById('leftScore');
const rightScoreEl = document.getElementById('rightScore');
const messageEl = document.getElementById('message');

const W = canvas.width;
const H = canvas.height;

let running = false;

// Paddles
const PADDLE_WIDTH = 12;
const PADDLE_HEIGHT = 90;
const PADDLE_SPEED = 6;

const leftPaddle = {
  x: 20,
  y: (H - PADDLE_HEIGHT) / 2,
  width: PADDLE_WIDTH,
  height: PADDLE_HEIGHT,
  dy: 0
};

const rightPaddle = {
  x: W - 20 - PADDLE_WIDTH,
  y: (H - PADDLE_HEIGHT) / 2,
  width: PADDLE_WIDTH,
  height: PADDLE_HEIGHT,
  speed: 4
};

// Ball
const BALL_RADIUS = 8;
let ball = {};
let leftScore = 0;
let rightScore = 0;

function resetBall(direction = 1){
  ball.x = W/2;
  ball.y = H/2;
  const speed = 5;
  // random small vertical component
  const angle = (Math.random() * Math.PI/4) - Math.PI/8;
  ball.vx = direction * speed * Math.cos(angle);
  ball.vy = speed * Math.sin(angle);
}

function startGame(){
  if (!running){
    running = true;
    messageEl.textContent = '';
    resetBall(Math.random() > 0.5 ? 1 : -1);
    requestAnimationFrame(loop);
  }
}

function stopGame(msg){
  running = false;
  messageEl.textContent = msg || 'Paused. Click the canvas or press a key to resume.';
}

function drawRect(x,y,w,h, color='#e6eef6'){
  ctx.fillStyle = color;
  ctx.fillRect(x,y,w,h);
}

function drawNet(){
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  const step = 18;
  const barW = 4, barH = 10;
  for (let y=10;y<H;y+=step){
    ctx.fillRect(W/2 - barW/2, y, barW, barH);
  }
}

function drawBall(){
  ctx.beginPath();
  ctx.fillStyle = '#0ef';
  ctx.arc(ball.x, ball.y, BALL_RADIUS, 0, Math.PI*2);
  ctx.fill();
}

function update(){
  // Apply player keyboard movement
  leftPaddle.y += leftPaddle.dy;
  leftPaddle.y = Math.max(0, Math.min(H - leftPaddle.height, leftPaddle.y));

  // Simple AI for right paddle: move towards ball
  const target = ball.y - rightPaddle.height/2;
  if (Math.abs(target - rightPaddle.y) > 2){
    if (target > rightPaddle.y) rightPaddle.y += rightPaddle.speed;
    else rightPaddle.y -= rightPaddle.speed;
  }
  rightPaddle.y = Math.max(0, Math.min(H - rightPaddle.height, rightPaddle.y));

  // Move ball
  ball.x += ball.vx;
  ball.y += ball.vy;

  // Wall collision (top/bottom)
  if (ball.y - BALL_RADIUS <= 0){
    ball.y = BALL_RADIUS;
    ball.vy = -ball.vy;
  } else if (ball.y + BALL_RADIUS >= H){
    ball.y = H - BALL_RADIUS;
    ball.vy = -ball.vy;
  }

  // Paddle collisions
  // Left paddle
  if (ball.x - BALL_RADIUS <= leftPaddle.x + leftPaddle.width){
    if (ball.y >= leftPaddle.y && ball.y <= leftPaddle.y + leftPaddle.height){
      // collision — reflect and add angle based on hit position
      const relativeY = (ball.y - (leftPaddle.y + leftPaddle.height/2)) / (leftPaddle.height/2);
      const bounceAngle = relativeY * (Math.PI/4);
      const speed = Math.min(12, Math.hypot(ball.vx, ball.vy) + 0.4);
      ball.vx = Math.abs(speed * Math.cos(bounceAngle));
      ball.vy = speed * Math.sin(bounceAngle);
      ball.x = leftPaddle.x + leftPaddle.width + BALL_RADIUS + 0.1;
    }
  }

  // Right paddle
  if (ball.x + BALL_RADIUS >= rightPaddle.x){
    if (ball.y >= rightPaddle.y && ball.y <= rightPaddle.y + rightPaddle.height){
      const relativeY = (ball.y - (rightPaddle.y + rightPaddle.height/2)) / (rightPaddle.height/2);
      const bounceAngle = relativeY * (Math.PI/4);
      const speed = Math.min(12, Math.hypot(ball.vx, ball.vy) + 0.4);
      ball.vx = -Math.abs(speed * Math.cos(bounceAngle));
      ball.vy = speed * Math.sin(bounceAngle);
      ball.x = rightPaddle.x - BALL_RADIUS - 0.1;
    }
  }

  // Score: left side missed
  if (ball.x < 0){
    rightScore++;
    rightScoreEl.textContent = rightScore;
    stopRound(-1);
  } else if (ball.x > W){
    leftScore++;
    leftScoreEl.textContent = leftScore;
    stopRound(1);
  }
}

let roundTimeout = null;
function stopRound(lastWinnerDir){
  running = false;
  messageEl.textContent = 'Point scored! Click or press a key to serve.';
  // small delay then reset ball aiming toward the loser
  clearTimeout(roundTimeout);
  roundTimeout = setTimeout(() => {
    resetBall(lastWinnerDir);
    running = true;
    messageEl.textContent = '';
    requestAnimationFrame(loop);
  }, 800);
}

function draw(){
  // clear
  ctx.clearRect(0,0,W,H);
  // background subtle
  ctx.fillStyle = 'rgba(0,0,0,0.0)';
  ctx.fillRect(0,0,W,H);

  // draw net, paddles, ball
  drawNet();
  drawRect(leftPaddle.x, leftPaddle.y, leftPaddle.width, leftPaddle.height, '#9ff');
  drawRect(rightPaddle.x, rightPaddle.y, rightPaddle.width, rightPaddle.height, '#9ff');
  drawBall();
}

function loop(){
  if (!running) return;
  update();
  draw();
  requestAnimationFrame(loop);
}

// Mouse control: move left paddle to mouse Y
canvas.addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  const scaleY = canvas.height / rect.height;
  const mouseY = (e.clientY - rect.top) * scaleY;
  leftPaddle.y = Math.max(0, Math.min(H - leftPaddle.height, mouseY - leftPaddle.height/2));
});

// Keyboard control
const keys = {};
window.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowUp' || e.key === 'Up'){
    leftPaddle.dy = -PADDLE_SPEED;
  } else if (e.key === 'ArrowDown' || e.key === 'Down'){
    leftPaddle.dy = PADDLE_SPEED;
  } else if (!running){
    startGame();
  }
});
window.addEventListener('keyup', (e) => {
  if ((e.key === 'ArrowUp' || e.key === 'Up') && leftPaddle.dy < 0) leftPaddle.dy = 0;
  if ((e.key === 'ArrowDown' || e.key === 'Down') && leftPaddle.dy > 0) leftPaddle.dy = 0;
});

// Start on canvas click / any key
canvas.addEventListener('click', () => {
  if (!running) startGame();
});

// Focus canvas to receive keyboard events
canvas.addEventListener('blur', () => {});
canvas.setAttribute('tabindex','0');
canvas.focus();

// initial setup
resetBall(1);
leftScoreEl.textContent = leftScore;
rightScoreEl.textContent = rightScore;
messageEl.textContent = 'Click the canvas or press a key to start.';
draw(); // draw initial frame
