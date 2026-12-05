const W = 800;
const H = 450;
const GROUND = 380;
const GRAVITY = 1800;
const JUMP = 700;
const SPEED = 220;

const canvas = document.getElementById("game") as HTMLCanvasElement;
const ctx = canvas.getContext("2d")!;

const keys = new Set<string>();
addEventListener("keydown", (e) => keys.add(e.code));
addEventListener("keyup", (e) => keys.delete(e.code));

const player = { x: 150, y: GROUND - 40, w: 30, h: 40, vy: 0 };
let camX = 0;
let coins = 0;
let alive = true;

interface Item { x: number; y: number; w: number; h: number }
let obstacles: Item[] = [];
let pickups: Item[] = [];
let nextSpawn = 600;

function reset() {
  player.y = GROUND - player.h;
  player.vy = 0;
  camX = 0;
  coins = 0;
  alive = true;
  obstacles = [];
  pickups = [];
  nextSpawn = 600;
}

function overlaps(a: Item, b: Item) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function spawn() {
  while (nextSpawn < camX + W + 100) {
    obstacles.push({ x: nextSpawn, y: GROUND - 40, w: 30, h: 40 });
    pickups.push({ x: nextSpawn + 120, y: GROUND - 90, w: 20, h: 20 });
    nextSpawn += 350 + Math.random() * 250;
  }
}

function update(dt: number) {
  if (!alive) {
    if (keys.has("Space") || keys.has("Enter")) reset();
    return;
  }
  camX += SPEED * dt;
  const onGround = player.y >= GROUND - player.h;
  if (onGround && (keys.has("Space") || keys.has("ArrowUp"))) player.vy = -JUMP;
  player.vy += GRAVITY * dt;
  player.y = Math.min(player.y + player.vy * dt, GROUND - player.h);
  if (player.y >= GROUND - player.h) player.vy = 0;

  spawn();
  const p = { x: player.x + camX, y: player.y, w: player.w, h: player.h };
  if (obstacles.some((o) => overlaps(p, o))) alive = false;
  pickups = pickups.filter((c) => {
    if (overlaps(p, c)) { coins++; return false; }
    return c.x > camX - 50;
  });
  obstacles = obstacles.filter((o) => o.x > camX - 50);
}

function draw() {
  ctx.fillStyle = "#1b2a41";
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#2e4a3a";
  ctx.fillRect(0, GROUND, W, H - GROUND);

  ctx.fillStyle = "#c0392b";
  for (const o of obstacles) ctx.fillRect(o.x - camX, o.y, o.w, o.h);
  ctx.fillStyle = "#f1c40f";
  for (const c of pickups) ctx.fillRect(c.x - camX, c.y, c.w, c.h);
  ctx.fillStyle = "#ecf0f1";
  ctx.fillRect(player.x, player.y, player.w, player.h);

  ctx.fillStyle = "#fff";
  ctx.font = "20px monospace";
  ctx.fillText(`Coins: ${coins}  Distance: ${Math.floor(camX / 10)}m`, 16, 30);
  if (!alive) {
    ctx.textAlign = "center";
    ctx.fillText("Game over - press Space to restart", W / 2, H / 2);
    ctx.textAlign = "left";
  }
}

let last = performance.now();
function frame(now: number) {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
