const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

/* ===============================
   FULLSCREEN CANVAS
================================ */
function resizeCanvas() {
  const scale = window.devicePixelRatio || 1;
  canvas.width = Math.min(window.innerWidth, 420) * scale;
  canvas.height = Math.min(window.innerHeight, 700) * scale;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
}
resizeCanvas();
window.addEventListener("resize", resizeCanvas);

/* ===============================
   ROAD & LANES
================================ */
const ROAD_WIDTH = 280;
let ROAD_X;

const LANE_COUNT = 3;
const CAR_WIDTH = 40;
const CAR_HEIGHT = 70;

let lanes = [];
let currentLane = 1;

function setupLanes() {
  ROAD_X = (canvas.width / (window.devicePixelRatio || 1) - ROAD_WIDTH) / 2;
  const laneWidth = ROAD_WIDTH / LANE_COUNT;
  lanes = [];
  for (let i = 0; i < LANE_COUNT; i++) {
    lanes.push(
      ROAD_X + i * laneWidth + (laneWidth - CAR_WIDTH) / 2
    );
  }
}
setupLanes();

/* ===============================
   IMAGE LOADER
================================ */
const images = {};
let loaded = 0;
const TOTAL_IMAGES = 4;

function loadImage(key, src) {
  const img = new Image();
  img.src = src;
  img.onload = () => {
    loaded++;
    if (loaded === TOTAL_IMAGES) requestAnimationFrame(update);
  };
  images[key] = img;
}

loadImage("road", "assets/road.png");
loadImage("player", "assets/car.png");
loadImage("enemy", "assets/obstacle.png");
loadImage("tree", "assets/tree.png");

/* ===============================
   GAME OBJECTS
================================ */
const player = {
  x: 0,
  y: 0,
  width: CAR_WIDTH,
  height: CAR_HEIGHT
};

function resetPlayer() {
  player.x = lanes[currentLane];
  player.y = canvas.height / (window.devicePixelRatio || 1) - 100;
}
resetPlayer();

let obstacles = [];
let trees = [];
let roadY = 0;
let speed = 4;
let score = 0;
let gameOver = false;
let gameStarted = false;

/* ===============================
   INPUT CONTROLS
================================ */
// Keyboard
document.addEventListener("keydown", e => {
  if (!gameStarted) gameStarted = true;
  if (e.key === "ArrowLeft" && currentLane > 0) currentLane--;
  if (e.key === "ArrowRight" && currentLane < LANE_COUNT - 1) currentLane++;
});

// Touch (Swipe)
let touchStartX = 0;

canvas.addEventListener("touchstart", e => {
  gameStarted = true;
  touchStartX = e.changedTouches[0].screenX;
});

canvas.addEventListener("touchend", e => {
  const touchEndX = e.changedTouches[0].screenX;
  const diff = touchEndX - touchStartX;

  if (Math.abs(diff) < 40) return;

  if (diff > 0 && currentLane < LANE_COUNT - 1) currentLane++;
  if (diff < 0 && currentLane > 0) currentLane--;
});

/* ===============================
   SPAWN LOGIC
================================ */
function spawnObstacle() {
  const lane = Math.floor(Math.random() * LANE_COUNT);
  obstacles.push({
    x: lanes[lane],
    y: -CAR_HEIGHT,
    width: CAR_WIDTH,
    height: CAR_HEIGHT
  });
}

function spawnTree() {
  trees.push({
    x: Math.random() > 0.5
      ? ROAD_X - 70
      : ROAD_X + ROAD_WIDTH + 30,
    y: -80,
    width: 40,
    height: 60
  });
}

setInterval(spawnObstacle, 1100);
setInterval(spawnTree, 700);

/* ===============================
   COLLISION
================================ */
function collide(a, b) {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

/* ===============================
   GAME LOOP
================================ */
function update() {
  if (loaded < TOTAL_IMAGES) return;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Dark background
  ctx.fillStyle = "rgba(0,0,0,0.75)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Start screen
  if (!gameStarted) {
    ctx.fillStyle = "white";
    ctx.font = "bold 26px Arial";
    ctx.fillText("Tap to Start", canvas.width / 2 - 80, canvas.height / 2);
    requestAnimationFrame(update);
    return;
  }

  // Road
  roadY += speed;
  if (roadY >= canvas.height) roadY = 0;

  ctx.drawImage(images.road, ROAD_X, roadY - canvas.height, ROAD_WIDTH, canvas.height);
  ctx.drawImage(images.road, ROAD_X, roadY, ROAD_WIDTH, canvas.height);

  // Player smooth lane move
  player.x += (lanes[currentLane] - player.x) * 0.15;
  ctx.drawImage(images.player, player.x, player.y, player.width, player.height);

  // Trees
  trees.forEach((t, i) => {
    t.y += speed;
    ctx.drawImage(images.tree, t.x, t.y, t.width, t.height);
    if (t.y > canvas.height) trees.splice(i, 1);
  });

  // Obstacles
  obstacles.forEach((o, i) => {
    o.y += speed;
    ctx.drawImage(images.enemy, o.x, o.y, o.width, o.height);

    if (collide(player, o)) {
      gameOver = true;
      alert("💥 CRASH!\nScore: " + Math.floor(score));
      location.reload();
    }

    if (o.y > canvas.height) {
      obstacles.splice(i, 1);
      score += 10;
    }
  });

  // Difficulty
  speed += 0.002;
  score += 0.1;

  // UI
  ctx.fillStyle = "rgba(0,0,0,0.6)";
  ctx.fillRect(12, 12, 140, 40);

  ctx.fillStyle = "#00ff99";
  ctx.font = "bold 18px Arial";
  ctx.fillText("Score: " + Math.floor(score), 20, 38);

  ctx.fillStyle = "#ccc";
  ctx.font = "14px Arial";
  ctx.fillText("Speed: " + speed.toFixed(1), canvas.width - 95, 30);

  requestAnimationFrame(update);
}
