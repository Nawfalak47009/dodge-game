const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

/* ===============================
   ROAD & LANE SETUP
================================ */
const ROAD_WIDTH = 220;
const ROAD_X = (canvas.width - ROAD_WIDTH) / 2;

const lanes = [
  ROAD_X + ROAD_WIDTH * 0.2 - 20,
  ROAD_X + ROAD_WIDTH * 0.5 - 20,
  ROAD_X + ROAD_WIDTH * 0.8 - 20
];

let currentLane = 1;

/* ===============================
   IMAGE LOADING
================================ */
const images = {};
let imagesLoaded = 0;
const TOTAL_IMAGES = 4;

function loadImage(key, src) {
  const img = new Image();
  img.src = src;
  img.onload = () => {
    imagesLoaded++;
    if (imagesLoaded === TOTAL_IMAGES) {
      requestAnimationFrame(update);
    }
  };
  images[key] = img;
}

loadImage("road", "assets/road.png");
loadImage("player", "assets/car.png");
loadImage("obstacle", "assets/obstacle.png");
loadImage("tree", "assets/tree.png");

/* ===============================
   GAME OBJECTS
================================ */
const player = {
  x: lanes[currentLane],
  y: 480,
  width: 40,
  height: 70
};

let obstacles = [];
let trees = [];
let roadY = 0;
let speed = 4;
let score = 0;
let gameOver = false;

/* ===============================
   CONTROLS
================================ */
document.addEventListener("keydown", e => {
  if (e.key === "ArrowLeft" && currentLane > 0) currentLane--;
  if (e.key === "ArrowRight" && currentLane < 2) currentLane++;
});

/* ===============================
   SPAWN LOGIC
================================ */
function spawnObstacle() {
  const lane = Math.floor(Math.random() * 3);
  obstacles.push({
    x: lanes[lane],
    y: -100,
    width: 40,
    height: 70
  });
}

function spawnTree() {
  const side = Math.random() > 0.5 ? "left" : "right";
  trees.push({
    x: side === "left" ? ROAD_X - 50 : ROAD_X + ROAD_WIDTH + 10,
    y: -80,
    width: 40,
    height: 60
  });
}

setInterval(spawnObstacle, 1200);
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
  if (gameOver || imagesLoaded < TOTAL_IMAGES) return;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  /* Road Scroll */
  roadY += speed;
  if (roadY >= canvas.height) roadY = 0;

  ctx.drawImage(images.road, ROAD_X, roadY - canvas.height, ROAD_WIDTH, canvas.height);
  ctx.drawImage(images.road, ROAD_X, roadY, ROAD_WIDTH, canvas.height);

  /* Smooth Lane Move */
  player.x += (lanes[currentLane] - player.x) * 0.15;
  ctx.drawImage(images.player, player.x, player.y, player.width, player.height);

  /* Trees */
  trees.forEach((t, i) => {
    t.y += speed;
    ctx.drawImage(images.tree, t.x, t.y, t.width, t.height);
    if (t.y > canvas.height) trees.splice(i, 1);
  });

  /* Obstacles */
  obstacles.forEach((o, i) => {
    o.y += speed;
    ctx.drawImage(images.obstacle, o.x, o.y, o.width, o.height);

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

  /* Difficulty */
  speed += 0.002;
  score += 0.1;

  /* UI */
  ctx.fillStyle = "rgba(0,0,0,0.6)";
  ctx.fillRect(10, 10, 130, 40);

  ctx.fillStyle = "#00ff99";
  ctx.font = "bold 18px Arial";
  ctx.fillText("Score: " + Math.floor(score), 20, 35);

  ctx.fillStyle = "#ccc";
  ctx.font = "14px Arial";
  ctx.fillText("Speed: " + speed.toFixed(1), canvas.width - 95, 30);

  requestAnimationFrame(update);
}
