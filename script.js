const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const catcher = document.getElementById('catcher');
const colors = [
  { name: 'orange', color: '#ff9e00' },
  { name: 'cyan', color: '#00e9f2' },
  { name: 'lime', color: '#13ee18' },
  { name: 'pink', color: '#ffb5ce' },
  { name: 'teal', color: '#008f87' }
];
const counts = Object.fromEntries(colors.map(c => [c.name, 0]));
let balls = [], running = false, animationId = null, spawnTimer = 0;
let catcherX = 0, lastTime = 0;

function resize() {
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.max(1, window.devicePixelRatio || 1);
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  catcherX = Math.max(56, Math.min(rect.width - 56, catcherX || rect.width / 2));
  moveCatcher(catcherX);
}
function moveCatcher(x) {
  const rect = canvas.getBoundingClientRect();
  catcherX = Math.max(56, Math.min(rect.width - 56, x));
  catcher.style.left = catcherX + 'px';
}
function pointerMove(event) {
  const rect = canvas.getBoundingClientRect();
  moveCatcher(event.clientX - rect.left);
}
canvas.addEventListener('pointermove', pointerMove);
canvas.addEventListener('pointerdown', pointerMove);
window.addEventListener('resize', resize);

function updateScore() {
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  document.getElementById('total').textContent = total;
  colors.forEach(c => document.getElementById(c.name).textContent = counts[c.name]);
}
function spawnBall() {
  const rect = canvas.getBoundingClientRect();
  const chosen = colors[Math.floor(Math.random() * colors.length)];
  const radius = 12 + Math.random() * 9;
  balls.push({
    x: radius + Math.random() * (rect.width - radius * 2),
    y: -radius, r: radius, color: chosen.color, name: chosen.name,
    vx: (Math.random() - .5) * 2.2, vy: 1.4 + Math.random() * 1.4
  });
}
function drawBall(ball) {
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
  ctx.fillStyle = ball.color;
  ctx.shadowColor = ball.color;
  ctx.shadowBlur = 10;
  ctx.fill();
  ctx.shadowBlur = 0;
}
function frame(time) {
  if (!running) return;
  const rect = canvas.getBoundingClientRect();
  const dt = Math.min((time - (lastTime || time)) / 16.67, 2);
  lastTime = time;
  ctx.clearRect(0, 0, rect.width, rect.height);
  spawnTimer += dt;
  if (spawnTimer > 38) { spawnBall(); spawnTimer = 0; }
  const floor = rect.height - 28;
  balls = balls.filter(ball => {
    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;
    if (ball.x < ball.r || ball.x > rect.width - ball.r) ball.vx *= -1;
    if (ball.y + ball.r >= floor && ball.y < floor + 20 &&
        Math.abs(ball.x - catcherX) < 58) {
      counts[ball.name]++; updateScore(); return false;
    }
    if (ball.y - ball.r > rect.height) return false;
    drawBall(ball);
    return true;
  });
  animationId = requestAnimationFrame(frame);
}
function startGame() {
  if (running) return;
  running = true; lastTime = 0;
  document.getElementById('status').textContent = 'Game in progress';
  document.getElementById('hint').textContent = 'Move your mouse or finger to catch the falling balls';
  animationId = requestAnimationFrame(frame);
}
function resetGame() {
  running = false;
  if (animationId) cancelAnimationFrame(animationId);
  balls = []; spawnTimer = 0; lastTime = 0;
  Object.keys(counts).forEach(key => counts[key] = 0);
  updateScore();
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  document.getElementById('status').textContent = 'Ready when you are';
  document.getElementById('hint').textContent = 'Press Start, then move to catch the balls';
}
document.getElementById('startBtn').addEventListener('click', startGame);
document.getElementById('resetBtn').addEventListener('click', resetGame);
resize();
resetGame();
