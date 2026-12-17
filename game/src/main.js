// main.js — Lantern Pairs game state, render loop and level flow.
import { SCENES, DIFFICULTIES, PANEL_W, PANEL_H } from "./scenes.js";
import * as audio from "./audio.js";
import * as hud from "./hud.js";
import { attachInput, moveCrosshair } from "./input.js";
import {
  createEffects, burstAt, missAt, pulseHint, drawEffects, shakeOffset, drawFoundMarker,
} from "./effects.js";

const canvas = document.getElementById("stage");
const g = canvas.getContext("2d");
const PANELS = [
  { x: 10, y: 48, w: PANEL_W, h: PANEL_H, label: "ORIGINAL" },
  { x: 610, y: 48, w: PANEL_W, h: PANEL_H, label: "THE TWIN — what changed?" },
];
const store = {
  get(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
  },
  set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode */ } },
};

const state = {
  sceneIndex: 0, difficultyIndex: 1,
  scene: SCENES[0], difficulty: DIFFICULTIES[1], diffs: [],
  found: new Set(), foundAt: new Map(), phase: "tutorial",
  timeLeft: 150, score: 0, streak: 1, mistakes: 0, hintsLeft: 3,
  best: store.get("lanternPairsBest", 0),
  progress: store.get("lanternPairsProgress", {}),
  zoom: false, hover: null,
  cursor: { x: PANEL_W / 2, y: PANEL_H / 2, visible: false },
  lastTickSecond: -1, reveal: false,
};
const fx = createEffects();
const panelArt = [document.createElement("canvas"), document.createElement("canvas")];
panelArt.forEach((c) => { c.width = PANEL_W; c.height = PANEL_H; });

function prerenderPanels() {
  const active = new Set(state.diffs.map((d) => d.id));
  state.scene.paint(panelArt[0].getContext("2d"), () => false);
  state.scene.paint(panelArt[1].getContext("2d"), (id) => active.has(id));
}

function startLevel(sceneIndex, difficultyIndex) {
  state.sceneIndex = sceneIndex;
  state.difficultyIndex = difficultyIndex;
  state.scene = SCENES[sceneIndex];
  state.difficulty = DIFFICULTIES[difficultyIndex];
  state.diffs = state.scene.diffs.slice(0, state.difficulty.count);
  state.found = new Set();
  state.foundAt = new Map();
  state.phase = "playing";
  state.timeLeft = state.difficulty.seconds;
  state.score = 0; state.streak = 1; state.mistakes = 0;
  state.hintsLeft = state.difficulty.hints;
  state.reveal = false;
  state.cursor = { x: PANEL_W / 2, y: PANEL_H / 2, visible: false };
  prerenderPanels();
  hud.hideOverlay();
  hud.updateHud(state);
  canvas.focus();
}

function remaining() { return state.diffs.length - state.found.size; }

function markFound(diff, panel, now) {
  state.found.add(diff.id);
  state.foundAt.set(diff.id, now);
  const points = Math.round(100 * state.difficulty.scoreMul * state.streak);
  state.score += points;
  state.streak = Math.min(state.streak + 1, 8);
  for (const p of PANELS) burstAt(fx, p.x + diff.x, p.y + diff.y, now);
  audio.playFind(state.streak);
  const left = remaining();
  hud.showToast(left === 1
    ? `Found! ${diff.label}  +${points} — one last difference hiding`
    : `Found! ${diff.label}  +${points}`);
  hud.updateHud(state);
  if (remaining() === 0) winLevel();
}

function tapAt(panel, x, y) {
  if (state.phase !== "playing") return;
  const now = performance.now();
  const hit = state.diffs.find((d) => !state.found.has(d.id)
    && Math.hypot(d.x - x, d.y - y) <= d.r + 8);
  if (hit) { markFound(hit, panel, now); return; }
  const already = state.diffs.some((d) => state.found.has(d.id)
    && Math.hypot(d.x - x, d.y - y) <= d.r + 8);
  if (already) { hud.showToast("Already found that one"); return; }
  state.mistakes += 1;
  state.streak = 1;
  state.timeLeft = Math.max(0, state.timeLeft - 5);
  missAt(fx, PANELS[panel].x + x, PANELS[panel].y + y, now);
  audio.playMiss();
  hud.showToast("Not a difference — minus 5 seconds");
  hud.updateHud(state);
  if (state.timeLeft <= 0) loseLevel();
}

function useHint() {
  if (state.phase !== "playing" || state.hintsLeft <= 0) return;
  const open = state.diffs.filter((d) => !state.found.has(d.id));
  if (!open.length) return;
  const target = open[Math.floor(Math.random() * open.length)];
  state.hintsLeft -= 1;
  state.score = Math.max(0, state.score - 50);
  const now = performance.now();
  for (const p of PANELS) pulseHint(fx, p.x + target.x, p.y + target.y, Math.max(target.r + 34, 74), now);
  audio.playHint();
  hud.showToast("Hint: watch the pulsing ring (−50)");
  hud.updateHud(state);
}

function starsForWin() {
  const frac = state.timeLeft / state.difficulty.seconds;
  if (frac > 0.45 && state.mistakes <= 1) return 3;
  if (frac > 0.2 && state.mistakes <= 4) return 2;
  return 1;
}

function winLevel() {
  state.phase = "won";
  const timeBonus = Math.round(state.timeLeft) * 5;
  state.score += timeBonus;
  const stars = starsForWin();
  const key = `${state.scene.id}:${state.difficulty.id}`;
  const prev = state.progress[key]?.stars || 0;
  state.progress[key] = { stars: Math.max(prev, stars), score: state.score };
  store.set("lanternPairsProgress", state.progress);
  if (state.score > state.best) { state.best = state.score; store.set("lanternPairsBest", state.best); }
  audio.playWin();
  hud.updateHud(state);
  setTimeout(() => hud.showWin(state, stars, timeBonus,
    () => startLevel((state.sceneIndex + 1) % SCENES.length, state.difficultyIndex),
    () => startLevel(state.sceneIndex, state.difficultyIndex),
    openLevels), 900);
}

function loseLevel() {
  state.phase = "lost";
  state.reveal = true;
  audio.playLose();
  hud.updateHud(state);
  setTimeout(() => hud.showLose(state,
    () => startLevel(state.sceneIndex, state.difficultyIndex), openLevels), 700);
}

function openLevels() {
  const was = state.phase;
  state.phase = "levels";
  hud.showLevelSelect(state.progress,
    (si, di) => { audio.playClick(); startLevel(si, di); },
    () => {
      state.phase = was === "levels" || was === "tutorial" ? "playing" : was;
      hud.hideOverlay();
      if (state.phase === "playing" && !state.diffs.length) startLevel(0, 1);
    });
}

function togglePause() {
  if (state.phase === "playing") {
    state.phase = "paused";
    hud.showPause(togglePause,
      () => startLevel(state.sceneIndex, state.difficultyIndex), openLevels);
  } else if (state.phase === "paused") {
    state.phase = "playing";
    hud.hideOverlay();
  }
}

function drawPanel(panel, index, now) {
  g.save();
  g.beginPath(); g.roundRect(panel.x, panel.y, panel.w, panel.h, 14); g.clip();
  g.drawImage(panelArt[index], panel.x, panel.y);
  for (const diff of state.diffs) {
    if (state.found.has(diff.id)) {
      drawFoundMarker(g, panel.x + diff.x, panel.y + diff.y, now, state.foundAt.get(diff.id));
    } else if (state.reveal) {
      g.strokeStyle = "#7fd4ff"; g.lineWidth = 4; g.setLineDash([8, 7]);
      g.beginPath(); g.arc(panel.x + diff.x, panel.y + diff.y, diff.r, 0, Math.PI * 2); g.stroke();
      g.setLineDash([]);
    }
  }
  if (state.cursor.visible && state.phase === "playing") {
    const cx = panel.x + state.cursor.x, cy = panel.y + state.cursor.y;
    g.strokeStyle = "#ffd75e"; g.lineWidth = 3;
    g.beginPath(); g.arc(cx, cy, 20, 0, Math.PI * 2); g.stroke();
    g.beginPath();
    g.moveTo(cx - 28, cy); g.lineTo(cx - 10, cy); g.moveTo(cx + 10, cy); g.lineTo(cx + 28, cy);
    g.moveTo(cx, cy - 28); g.lineTo(cx, cy - 10); g.moveTo(cx, cy + 10); g.lineTo(cx, cy + 28);
    g.stroke();
    g.fillStyle = "#ffd75e"; g.beginPath(); g.arc(cx, cy, 3, 0, Math.PI * 2); g.fill();
  }
  g.restore();
  g.strokeStyle = index === 0 ? "#8fb8d8" : "#f0b429"; g.lineWidth = 4;
  g.beginPath(); g.roundRect(panel.x, panel.y, panel.w, panel.h, 14); g.stroke();
  g.fillStyle = index === 0 ? "#bcd8ee" : "#ffd75e";
  g.font = "bold 19px Verdana, sans-serif"; g.textAlign = "left"; g.textBaseline = "middle";
  g.fillText(panel.label, panel.x + 4, 26);
}

function drawMagnifier() {
  if (!state.zoom || !state.hover || state.phase !== "playing") return;
  const { panel, x, y, canvasX, canvasY } = state.hover;
  const R = 92, zoom = 2.1, src = (R * 2) / zoom;
  g.save();
  g.beginPath(); g.arc(canvasX, canvasY, R, 0, Math.PI * 2); g.clip();
  g.drawImage(panelArt[panel], x - src / 2, y - src / 2, src, src,
    canvasX - R, canvasY - R, R * 2, R * 2);
  for (const diff of state.diffs) {
    if (!state.found.has(diff.id)) continue;
    const mx = canvasX + (diff.x - x) * zoom, my = canvasY + (diff.y - y) * zoom;
    g.strokeStyle = "#57d977"; g.lineWidth = 4;
    g.beginPath(); g.arc(mx, my, 30 * zoom * 0.62, 0, Math.PI * 2); g.stroke();
  }
  g.restore();
  g.strokeStyle = "#ffd75e"; g.lineWidth = 5;
  g.beginPath(); g.arc(canvasX, canvasY, R, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = "#7a4a12"; g.lineWidth = 10; g.lineCap = "round";
  g.beginPath();
  g.moveTo(canvasX + R * 0.72, canvasY + R * 0.72);
  g.lineTo(canvasX + R * 0.72 + 34, canvasY + R * 0.72 + 34);
  g.stroke();
}

function drawDividerBadge() {
  const x = 590, y = 268;
  g.fillStyle = "#f0b429";
  g.beginPath(); g.arc(x, y, 27, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#fff3c4"; g.lineWidth = 3;
  g.beginPath(); g.arc(x, y, 27, 0, Math.PI * 2); g.stroke();
  g.fillStyle = "#231a04"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "bold 26px Verdana, sans-serif";
  g.fillText(String(remaining()), x, y - 7);
  g.font = "bold 9px Verdana, sans-serif";
  g.fillText("LEFT", x, y + 13);
}

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  if (state.phase === "playing") {
    state.timeLeft -= dt;
    const sec = Math.ceil(state.timeLeft);
    if (sec <= 10 && sec > 0 && sec !== state.lastTickSecond) {
      state.lastTickSecond = sec;
      audio.playTick();
    }
    if (state.timeLeft <= 0) { state.timeLeft = 0; loseLevel(); }
    hud.updateHud(state);
  }
  const grad = g.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, "#1a2447"); grad.addColorStop(1, "#0c1226");
  g.fillStyle = grad; g.fillRect(0, 0, canvas.width, canvas.height);
  g.save();
  g.translate(shakeOffset(fx, now), 0);
  PANELS.forEach((panel, i) => drawPanel(panel, i, now));
  drawDividerBadge();
  drawEffects(g, fx, now);
  drawMagnifier();
  g.restore();
  requestAnimationFrame(frame);
}

attachInput(canvas, PANELS, {
  onTap: (hit) => tapAt(hit.panel, hit.x, hit.y),
  onHover: (hit) => { state.hover = hit; },
  onKey: (key, shift) => {
    if (key.startsWith("arrow")) {
      moveCrosshair(state.cursor, key, shift ? 4 : 16, PANEL_W, PANEL_H);
    } else if (key === "enter" || key === " ") {
      if (state.cursor.visible) tapAt(0, state.cursor.x, state.cursor.y);
    } else if (key === "h") useHint();
    else if (key === "p" || key === "escape") togglePause();
    else if (key === "r") startLevel(state.sceneIndex, state.difficultyIndex);
    else if (key === "z") toggleZoom();
  },
});

function toggleZoom() {
  state.zoom = !state.zoom;
  document.getElementById("zoomBtn").textContent = state.zoom ? "Zoom On" : "Zoom";
  hud.showToast(state.zoom ? "Magnifier on — hover either picture" : "Magnifier off");
}

document.getElementById("hintBtn").onclick = useHint;
document.getElementById("zoomBtn").onclick = toggleZoom;
document.getElementById("pauseBtn").onclick = togglePause;
document.getElementById("restartBtn").onclick = () => startLevel(state.sceneIndex, state.difficultyIndex);
document.getElementById("menuBtn").onclick = openLevels;
document.getElementById("soundBtn").onclick = (event) => {
  const on = !audio.isSoundOn();
  audio.setSoundOn(on);
  event.target.textContent = on ? "Sound On" : "Sound Off";
  if (on) audio.playClick();
};

// Deterministic screenshot setups: ?shot=cover|market|menu|win
function applyShotSetup(name) {
  if (name === "cover" || name === "market") {
    startLevel(name === "cover" ? 0 : 1, 1);
    const now = performance.now() - 4000;
    state.diffs.slice(0, name === "cover" ? 3 : 2)
      .forEach((d) => { state.found.add(d.id); state.foundAt.set(d.id, now); });
    state.score = name === "cover" ? 1350 : 750;
    state.streak = name === "cover" ? 4 : 3;
    state.timeLeft = name === "cover" ? 107 : 96;
    if (name === "market") {
      const target = state.diffs[3];
      for (const p of PANELS) pulseHint(fx, p.x + target.x, p.y + target.y, 86, performance.now());
      fx.hintPulse.forEach((h) => { h.until = performance.now() + 60000; });
      state.hintsLeft = 2;
    }
    hud.updateHud(state);
  } else if (name === "menu") {
    startLevel(0, 1);
    state.progress = { "harbor:normal": { stars: 3 }, "market:easy": { stars: 2 } };
    openLevels();
  } else if (name === "win") {
    startLevel(2, 0);
    const now = performance.now() - 4000;
    state.diffs.forEach((d) => { state.found.add(d.id); state.foundAt.set(d.id, now); });
    state.score = 1625; state.timeLeft = 84; state.phase = "won";
    hud.updateHud(state);
    hud.showWin(state, 3, 420,
      () => startLevel(3, 0), () => startLevel(2, 0), openLevels);
  }
}

startLevel(0, 1);
state.phase = "tutorial";
hud.showTutorial(() => { audio.playClick(); startLevel(0, 1); }, openLevels);
const shot = new URLSearchParams(location.search).get("shot");
if (shot) applyShotSetup(shot);
requestAnimationFrame(frame);
window.__lantern = { state, tapAt, startLevel, useHint };
