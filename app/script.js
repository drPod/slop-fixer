const canvas = document.getElementById('playground');
const ctx = canvas.getContext('2d');
const particleCountElement = document.getElementById('particle-count');
const fpsElement = document.getElementById('status');
const statusElement = document.getElementById('status');

let particles = [];
let isPaused = false;
let lastFrameTime = 0;
let fps = 0;
let frameCount = 0;

function resizeCanvas() {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = window.innerWidth * dpr;
  canvas.height = window.innerHeight * dpr;
  ctx.scale(dpr, dpr);
}

function createParticle(x, y) {
  const mass = Math.random() * 4 + 1;
  const radius = mass * 2;
  const color = `hsl(${mass * 30}, 100%, 50%)`;
  const velocity = {
    x: (Math.random() - 0.5) * 2,
    y: (Math.random() - 0.5) * 2
  };
  return { x, y, mass, radius, color, velocity };
}

function spawnParticle(event) {
  if (isPaused) return;
  const rect = canvas.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;
  particles.push(createParticle(x, y));
}

function applyGravity(particles, cursor) {
  const G = 1000;
  const epsilon = 1;
  particles.forEach((p1, i) => {
    particles.slice(i + 1).forEach(p2 => {
      const dx = p2.x - p1.x;
      const dy = p2.y - p1.y;
      const distanceSquared = dx * dx + dy * dy + epsilon;
      const force = G * p1.mass * p2.mass / distanceSquared;
      const angle = Math.atan2(dy, dx);
      p1.velocity.x += force * Math.cos(angle) / p1.mass;
      p1.velocity.y += force * Math.sin(angle) / p1.mass;
      p2.velocity.x -= force * Math.cos(angle) / p2.mass;
      p2.velocity.y -= force * Math.sin(angle) / p2.mass;
    });
    const cursorForce = G * p1.mass * 100000 / (distanceSquared + epsilon);
    const dx = cursor.x - p1.x;
    const dy = cursor.y - p1.y;
    const angle = Math.atan2(dy, dx);
    p1.velocity.x += cursorForce * Math.cos(angle) / p1.mass;
    p1.velocity.y += cursorForce * Math.sin(angle) / p1.mass;
  });
}

function updateParticles(deltaTime) {
  particles.forEach(p => {
    p.x += p.velocity.x * deltaTime;
    p.y += p.velocity.y * deltaTime;
  });
}

function checkCollisions() {
  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const p1 = particles[i];
      const p2 = particles[j];
      const dx = p2.x - p1.x;
      const dy = p2.y - p1.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      if (distance < p1.radius + p2.radius) {
        const totalMass = p1.mass + p2.mass;
        const totalMomentumX = p1.velocity.x * p1.mass + p2.velocity.x * p2.mass;
        const totalMomentumY = p1.velocity.y * p1.mass + p2.velocity.y * p2.mass;
        const newVelocityX = totalMomentumX / totalMass;
        const newVelocityY = totalMomentumY / totalMass;
        const newColor = `hsl(${(p1.mass * 30 + p2.mass * 30) / 2}, 100%, 50%)`;
        const newParticle = {
          x: (p1.x * p1.mass + p2.x * p2.mass) / totalMass,
          y: (p1.y * p1.mass + p2.y * p2.mass) / totalMass,
          mass: totalMass,
          radius: totalMass * 2,
          color: newColor,
          velocity: { x: newVelocityX, y: newVelocityY }
        };
        particles.splice(j, 1);
        particles[i] = newParticle;
        break;
      }
    }
  }
}

function drawParticles() {
  ctx.globalAlpha = 0.05;
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.globalAlpha = 1;
  particles.forEach(p => {
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.fill();
  });
}

function updateFPS() {
  frameCount++;
  const now = performance.now();
  if (now - lastFrameTime >= 1000) {
    fps = frameCount;
    frameCount = 0;
    lastFrameTime = now;
  }
  fpsElement.textContent = fps.toFixed(0);
}

function animate() {
  if (isPaused) {
    requestAnimationFrame(animate);
    return;
  }
  const now = performance.now();
  const deltaTime = (now - lastFrameTime) / 1000;
  lastFrameTime = now;

  ctx.globalAlpha = 0.05;
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.globalAlpha = 1;

  applyGravity(particles, { x: canvas.width / 2, y: canvas.height / 2 });
  updateParticles(deltaTime);
  checkCollisions();
  drawParticles();
  updateFPS();
  particleCountElement.textContent = particles.length;
  requestAnimationFrame(animate);
}

canvas.addEventListener('click', spawnParticle);
window.addEventListener('resize', resizeCanvas);
window.addEventListener('keydown', event => {
  if (event.key === ' ') {
    isPaused = !isPaused;
    statusElement.textContent = isPaused ? 'paused' : 'running';
    statusElement.setAttribute('data-state', isPaused ? 'paused' : 'running');
  } else if (event.key === 'R') {
    particles = [];
  } else if (event.key === 'C') {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
});

resizeCanvas();
animate();
