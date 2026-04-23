const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scoreDisplay = document.getElementById('score');
const highScoreDisplay = document.getElementById('high-score');
const waveDisplay = document.getElementById('wave');
const livesDisplay = document.getElementById('lives');
const startScreen = document.getElementById('start-screen');
const pausedScreen = document.getElementById('paused-screen');
const gameOverScreen = document.getElementById('game-over-screen');
const finalScoreDisplay = document.getElementById('final-score');
const newHighDisplay = document.getElementById('new-high');
const restartBtn = document.getElementById('restart-btn');
const startBtn = document.getElementById('start-btn');

let audioContext;
let pewSound, boomSound, deadSound;

const ship = {
  x: canvas.width / 2,
  y: canvas.height / 2,
  angle: Math.PI / 2,
  velocity: { x: 0, y: 0 },
  radius: 10,
  thrusting: false,
  lives: 3,
  invulnerable: false,
  blink: false,
  blinkTimer: 0,
  blinkInterval: 0.1
};

const bullets = [];
const asteroids = [];
const particles = [];

const SIZES = { LARGE: 100, MEDIUM: 50, SMALL: 25 };
const SPAWN_DISTANCE = 150;
const INVULNERABLE_DURATION = 2;
const BLINK_DURATION = 0.1;
const BLINK_INTERVAL = 0.1;
const PARTICLE_LIFETIME = 0.6;
const BULLET_LIFETIME = 1;
const BULLET_SPEED = 500;
const BULLET_RATE_LIMIT = 0.2;
const ASTEROID_SPEED = 50;
const ASTEROID_ROTATION_SPEED = 0.01;
const ASTEROID_SPLITS = { LARGE: 2, MEDIUM: 2, SMALL: 0 };
const ASTEROID_SCORES = { LARGE: 20, MEDIUM: 50, SMALL: 100 };
const WAVE_INCREASE = 4;
const WAVE_CLEAR_BONUS = 500;
const WAVE_DELAY = 1.5;

let score = 0;
let highScore = localStorage.getItem('asteroids-high-score') || 0;
let wave = 1;
let paused = false;
let startTime = 0;
let lastBulletTime = 0;

function initAudio() {
  audioContext = new AudioContext();
  pewSound = createSound(880, 0.06);
  boomSound = createNoise(200);
  deadSound = createNoise(100);
}

function createSound(freq, duration) {
  const oscillator = audioContext.createOscillator();
  oscillator.type = 'square';
  oscillator.frequency.value = freq;
  oscillator.connect(audioContext.destination);
  oscillator.start();
  oscillator.stop(audioContext.currentTime + duration);
  return oscillator;
}

function createNoise(decay) {
  const noise = audioContext.createBufferSource();
  const buffer = audioContext.createBuffer(1, audioContext.sampleRate * decay, audioContext.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  noise.buffer = buffer;
  noise.connect(audioContext.destination);
  return noise;
}

function resizeCanvas() {
  const dpr = window.devicePixelRatio;
  canvas.width = canvas.clientWidth * dpr;
  canvas.height = canvas.clientHeight * dpr;
  ctx.scale(dpr, dpr);
}

function startGame() {
  startScreen.classList.add('hidden');
  pausedScreen.classList.add('hidden');
  gameOverScreen.classList.add('hidden');
  ship.lives = 3;
  score = 0;
  wave = 1;
  bullets.length = 0;
  asteroids.length = 0;
  particles.length = 0;
  spawnAsteroids(wave);
  startTime = performance.now();
  paused = false;
  requestAnimationFrame(gameLoop);
}

function spawnAsteroids(count) {
  for (let i = 0; i < count; i++) {
    let x, y;
    do {
      x = Math.random() * canvas.width;
      y = Math.random() * canvas.height;
    } while (Math.hypot(x - ship.x, y - ship.y) < SPAWN_DISTANCE);
    asteroids.push(createAsteroid(x, y, SIZES.LARGE));
  }
}

function createAsteroid(x, y, size) {
  const vertices = [];
  const count = Math.floor(Math.random() * 8) + 5;
  for (let i = 0; i < count; i++) {
    const angle = i / count * Math.PI * 2;
    const radius = size + (Math.random() - 0.5) * size * 0.2;
    vertices.push({ x: x + Math.cos(angle) * radius, y: y + Math.sin(angle) * radius });
  }
  return { x, y, size, vertices, velocity: { x: Math.random() * ASTEROID_SPEED * 2 - ASTEROID_SPEED, y: Math.random() * ASTEROID_SPEED * 2 - ASTEROID_SPEED }, angle: Math.random() * Math.PI * 2, rotationSpeed: Math.random() * ASTEROID_ROTATION_SPEED * 2 - ASTEROID_ROTATION_SPEED, radius: size / 2 };
}

function updateShip(delta) {
  if (ship.invulnerable) {
    ship.blinkTimer += delta;
    if (ship.blinkTimer >= BLINK_INTERVAL) {
      ship.blinkTimer = 0;
      ship.blink = !ship.blink;
    }
  } else {
    ship.blink = false;
  }

  if (ship.thrusting) {
    const thrustAngle = ship.angle + Math.PI / 2;
    ship.velocity.x += Math.cos(thrustAngle) * 500 * delta;
    ship.velocity.y += Math.sin(thrustAngle) * 500 * delta;
  }

  ship.x += ship.velocity.x * delta;
  ship.y += ship.velocity.y * delta;

  if (ship.x < 0) ship.x += canvas.width;
  if (ship.x > canvas.width) ship.x -= canvas.width;
  if (ship.y < 0) ship.y += canvas.height;
  if (ship.y > canvas.height) ship.y -= canvas.height;
}

function updateBullets(delta) {
  for (let i = bullets.length - 1; i >= 0; i--) {
    bullets[i].x += bullets[i].velocity.x * delta;
    bullets[i].y += bullets[i].velocity.y * delta;
    bullets[i].life -= delta;
    if (bullets[i].life <= 0) {
      bullets.splice(i, 1);
    }
  }
}

function updateAsteroids(delta) {
  for (let i = 0; i < asteroids.length; i++) {
    asteroids[i].x += asteroids[i].velocity.x * delta;
    asteroids[i].y += asteroids[i].velocity.y * delta;
    asteroids[i].angle += asteroids[i].rotationSpeed * delta;

    if (asteroids[i].x < 0) asteroids[i].x += canvas.width;
    if (asteroids[i].x > canvas.width) asteroids[i].x -= canvas.width;
    if (asteroids[i].y < 0) asteroids[i].y += canvas.height;
    if (asteroids[i].y > canvas.height) asteroids[i].y -= canvas.height;
  }
}

function updateParticles(delta) {
  for (let i = particles.length - 1; i >= 0; i--) {
    particles[i].x += particles[i].velocity.x * delta;
    particles[i].y += particles[i].velocity.y * delta;
    particles[i].life -= delta;
    if (particles[i].life <= 0) {
      particles.splice(i, 1);
    }
  }
}

function handleCollisions() {
  for (let i = bullets.length - 1; i >= 0; i--) {
    for (let j = asteroids.length - 1; j >= 0; j--) {
      const dx = bullets[i].x - asteroids[j].x;
      const dy = bullets[i].y - asteroids[j].y;
      const distance = Math.hypot(dx, dy);
      if (distance < bullets[i].radius + asteroids[j].radius) {
        bullets.splice(i, 1);
        splitAsteroid(asteroids[j]);
        asteroids.splice(j, 1);
        score += ASTEROID_SCORES[asteroids[j].size];
        createParticles(bullets[i].x, bullets[i].y);
        if (boomSound) boomSound.start();
        break;
      }
    }
  }

  for (let i = asteroids.length - 1; i >= 0; i--) {
    const dx = ship.x - asteroids[i].x;
    const dy = ship.y - asteroids[i].y;
    const distance = Math.hypot(dx, dy);
    if (!ship.invulnerable && distance < ship.radius + asteroids[i].radius) {
      ship.lives--;
      ship.invulnerable = true;
      ship.blinkTimer = 0;
      ship.x = canvas.width / 2;
      ship.y = canvas.height / 2;
      ship.angle = Math.PI / 2;
      ship.velocity.x = 0;
      ship.velocity.y = 0;
      createParticles(ship.x, ship.y);
      if (deadSound) deadSound.start();
      if (ship.lives <= 0) {
        endGame();
      }
      break;
    }
  }
}

function splitAsteroid(asteroid) {
  if (ASTEROID_SPLITS[asteroid.size] > 0) {
    const newSize = SIZES[asteroid.size] === SIZES.LARGE ? SIZES.MEDIUM : SIZES.SMALL;
    for (let i = 0; i < ASTEROID_SPLITS[asteroid.size]; i++) {
      const newAsteroid = createAsteroid(asteroid.x, asteroid.y, newSize);
      newAsteroid.velocity.x = asteroid.velocity.x + (Math.random() - 0.5) * 50;
      newAsteroid.velocity.y = asteroid.velocity.y + (Math.random() - 0.5) * 50;
      asteroids.push(newAsteroid);
    }
  }
}

function createParticles(x, y) {
  for (let i = 0; i < Math.floor(Math.random() * 10) + 5; i++) {
    particles.push({
      x, y,
      velocity: { x: Math.random() * 100 - 50, y: Math.random() * 100 - 50 },
      life: PARTICLE_LIFETIME
    });
  }
}

function endGame() {
  gameOverScreen.classList.remove('hidden');
  finalScoreDisplay.textContent = score;
  if (score > highScore) {
    highScore = score;
    localStorage.setItem('asteroids-high-score', highScore);
    newHighDisplay.classList.remove('hidden');
  }
  paused = true;
}

function drawShip() {
  ctx.strokeStyle = ship.blink ? 'transparent' : '#7fff9a';
  ctx.beginPath();
  ctx.moveTo(ship.x + Math.cos(ship.angle) * ship.radius, ship.y + Math.sin(ship.angle) * ship.radius);
  ctx.lineTo(ship.x + Math.cos(ship.angle - 2 * Math.PI / 3) * ship.radius, ship.y + Math.sin(ship.angle - 2 * Math.PI / 3) * ship.radius);
  ctx.lineTo(ship.x + Math.cos(ship.angle + 2 * Math.PI / 3) * ship.radius, ship.y + Math.sin(ship.angle + 2 * Math.PI / 3) * ship.radius);
  ctx.closePath();
  ctx.stroke();

  if (ship.thrusting) {
    ctx.beginPath();
    ctx.moveTo(ship.x + Math.cos(ship.angle) * ship.radius, ship.y + Math.sin(ship.angle) * ship.radius);
    ctx.lineTo(ship.x + Math.cos(ship.angle - Math.PI / 6) * (ship.radius * 0.7), ship.y + Math.sin(ship.angle - Math.PI / 6) * (ship.radius * 0.7));
    ctx.lineTo(ship.x + Math.cos(ship.angle + Math.PI / 6) * (ship.radius * 0.7), ship.y + Math.sin(ship.angle + Math.PI / 6) * (ship.radius * 0.7));
    ctx.closePath();
    ctx.fillStyle = '#7fff9a';
    ctx.fill();
  }
}

function drawBullets() {
  ctx.fillStyle = '#7fff9a';
  for (const bullet of bullets) {
    ctx.beginPath();
    ctx.arc(bullet.x, bullet.y, 2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawAsteroids() {
  ctx.strokeStyle = '#7fff9a';
  for (const asteroid of asteroids) {
    ctx.beginPath();
    ctx.moveTo(asteroid.vertices[0].x, asteroid.vertices[0].y);
    for (let i = 1; i < asteroid.vertices.length; i++) {
      ctx.lineTo(asteroid.vertices[i].x, asteroid.vertices[i].y);
    }
    ctx.closePath();
    ctx.stroke();
  }
}

function drawParticles() {
  ctx.fillStyle = '#7fff9a';
  for (const particle of particles) {
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, 1, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawHUD() {
  scoreDisplay.textContent = score;
  highScoreDisplay.textContent = highScore;
  waveDisplay.textContent = wave;
  livesDisplay.textContent = ship.lives;
  livesDisplay.classList.toggle('low', ship.lives <= 1);
}

function gameLoop(timestamp) {
  const delta = (timestamp - startTime) / 1000;
  startTime = timestamp;

  if (!paused) {
    updateShip(delta);
    updateBullets(delta);
    updateAsteroids(delta);
    updateParticles(delta);
    handleCollisions();

    if (asteroids.length === 0) {
      wave++;
      setTimeout(() => {
        spawnAsteroids(wave + WAVE_INCREASE);
        score += WAVE_CLEAR_BONUS;
      }, WAVE_DELAY * 1000);
    }
  }

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawParticles();
  drawAsteroids();
  drawBullets();
  drawShip();
  drawHUD();

  if (!paused) {
    requestAnimationFrame(gameLoop);
  }
}

document.addEventListener('keydown', (e) => {
  switch (e.key) {
    case 'ArrowLeft':
      ship.angle -= 0.05;
      break;
    case 'ArrowRight':
      ship.angle += 0.05;
      break;
    case 'ArrowUp':
      ship.thrusting = true;
      break;
    case ' ':
      if (timestamp - lastBulletTime > BULLET_RATE_LIMIT * 1000) {
        bullets.push({
          x: ship.x + Math.cos(ship.angle) * ship.radius,
          y: ship.y + Math.sin(ship.angle) * ship.radius,
          velocity: { x: Math.cos(ship.angle) * BULLET_SPEED, y: Math.sin(ship.angle) * BULLET_SPEED },
          radius: 2,
          life: BULLET_LIFETIME
        });
        lastBulletTime = timestamp;
        if (pewSound) pewSound.start();
      }
      break;
    case 'P':
      paused = !paused;
      pausedScreen.classList.toggle('hidden', !paused);
      break;
    case 'M':
      if (audioContext) {
        audioContext.suspend().then(() => {
          audioContext.state === 'suspended' ? audioContext.resume() : audioContext.suspend();
        });
      }
      break;
  }
});

document.addEventListener('keyup', (e) => {
  if (e.key === 'ArrowUp') {
    ship.thrusting = false;
  }
});

document.addEventListener('click', () => {
  if (!audioContext) {
    initAudio();
  }
});

startBtn.addEventListener('click', startGame);
restartBtn.addEventListener('click', startGame);

resizeCanvas();
window.addEventListener('resize', resizeCanvas);
