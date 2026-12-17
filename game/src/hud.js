// hud.js — DOM heads-up display: counters, pips, timer bar and overlay cards.
import { SCENES, DIFFICULTIES } from "./scenes.js";

const el = (id) => document.getElementById(id);
let toastTimer = 0;

export function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export function updateHud(state) {
  el("sceneName").textContent = `${state.scene.name} · ${state.difficulty.name}`;
  el("remaining").textContent = state.diffs.length - state.found.size;
  el("foundCount").textContent = `${state.found.size} / ${state.diffs.length}`;
  el("timer").textContent = formatTime(state.timeLeft);
  el("score").textContent = state.score;
  el("best").textContent = state.best;
  el("streak").textContent = state.streak > 1 ? `streak ×${state.streak} fire` : "streak ×1";
  el("difficultyLabel").textContent = state.difficulty.name;
  el("hintsLeft").textContent = state.hintsLeft;
  el("hintBtn").disabled = state.hintsLeft <= 0 || state.phase !== "playing";
  const frac = Math.max(0, state.timeLeft / state.difficulty.seconds);
  const fill = el("timefill");
  fill.style.width = `${frac * 100}%`;
  fill.className = state.timeLeft <= 20 ? "low" : "";
  const pips = el("pips");
  if (pips.childElementCount !== state.diffs.length) {
    pips.innerHTML = state.diffs.map(() => "<i></i>").join("");
  }
  [...pips.children].forEach((pip, i) => { pip.className = i < state.found.size ? "on" : ""; });
}

export function showToast(message, ms = 1700) {
  const toast = el("toast");
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, ms);
}

export function hideOverlay() {
  const overlay = el("overlay");
  overlay.className = "";
  overlay.innerHTML = "";
}

function showCard(html) {
  const overlay = el("overlay");
  overlay.innerHTML = `<div class="card">${html}</div>`;
  overlay.className = "show";
  return overlay;
}

export function showTutorial(onStart, onLevels) {
  const overlay = showCard(`
    <h2>Lantern Pairs</h2>
    <p>Two pictures hang side by side, almost twins. Somewhere between them,
    lanterns change colour, cats slip away and signs get repainted.</p>
    <p><b>Click either picture</b> where they differ — or hunt with the
    <b>arrow keys + Enter</b>. Chain finds to grow your streak multiplier.
    A wrong tap costs <b>5 seconds</b>. Hints pulse near a hiding spot.</p>
    <div class="row">
      <button class="big" id="ovStart">Start hunting</button>
      <button class="big ghost" id="ovLevels">Choose level</button>
    </div>`);
  overlay.querySelector("#ovStart").onclick = onStart;
  overlay.querySelector("#ovLevels").onclick = onLevels;
}

export function showLevelSelect(progress, onPick, onClose) {
  const cards = SCENES.map((scene, si) => {
    const earned = DIFFICULTIES.map((d) => progress[`${scene.id}:${d.id}`]?.stars || 0);
    const total = earned.reduce((a, b) => a + b, 0);
    const buttons = DIFFICULTIES.map((d, di) =>
      `<button data-scene="${si}" data-diff="${di}">${d.name} · ${d.count}${earned[di] ? ` ★${earned[di]}` : ""}</button>`).join("");
    return `<div class="levelCard"><h3>${scene.name}</h3><p>${scene.tagline}</p>
      <div class="earned">${"★".repeat(total)}${total ? ` ${total}/9 stars` : "not cleared yet"}</div>
      <div class="row">${buttons}</div></div>`;
  }).join("");
  const overlay = showCard(`
    <h2>Choose a scene</h2>
    <p>Easy hides 5 differences, Normal 7, Hard all 10 — with less time and fewer hints.</p>
    <div class="levelGrid">${cards}</div>
    <div class="row"><button class="ghost" id="ovClose">Back to game</button></div>`);
  overlay.querySelectorAll("[data-scene]").forEach((btn) => {
    btn.onclick = () => onPick(Number(btn.dataset.scene), Number(btn.dataset.diff));
  });
  overlay.querySelector("#ovClose").onclick = onClose;
}

export function showPause(onResume, onRestart, onLevels) {
  const overlay = showCard(`
    <h2>Paused</h2><p>The lanterns wait. Your timer is frozen.</p>
    <div class="row">
      <button class="big" id="ovResume">Resume</button>
      <button class="big ghost" id="ovRestart">Restart</button>
      <button class="big ghost" id="ovLevels">Levels</button>
    </div>`);
  overlay.querySelector("#ovResume").onclick = onResume;
  overlay.querySelector("#ovRestart").onclick = onRestart;
  overlay.querySelector("#ovLevels").onclick = onLevels;
}

export function showWin(state, stars, timeBonus, onNext, onReplay, onLevels) {
  const starHtml = [1, 2, 3].map((i) => `<span class="${i <= stars ? "" : "dim"}">★</span>`).join("");
  const overlay = showCard(`
    <h2>Scene cleared!</h2>
    <div class="stars">${starHtml}</div>
    <p>All ${state.diffs.length} differences found in ${state.scene.name} (${state.difficulty.name}).<br>
    Time bonus <b>+${timeBonus}</b> · Mistakes ${state.mistakes} · Final score <b>${state.score}</b></p>
    <div class="row">
      <button class="big" id="ovNext">Next scene</button>
      <button class="big ghost" id="ovReplay">Replay</button>
      <button class="big ghost" id="ovLevels">Levels</button>
    </div>`);
  overlay.querySelector("#ovNext").onclick = onNext;
  overlay.querySelector("#ovReplay").onclick = onReplay;
  overlay.querySelector("#ovLevels").onclick = onLevels;
}

export function showLose(state, onRetry, onLevels) {
  const left = state.diffs.length - state.found.size;
  const overlay = showCard(`
    <h2>Time's up</h2>
    <p>${left} difference${left === 1 ? "" : "s"} stayed hidden in ${state.scene.name}.
    The unfound spots are ringed in blue — study them, then try again.</p>
    <div class="row">
      <button class="big" id="ovRetry">Try again</button>
      <button class="big ghost" id="ovLevels">Levels</button>
    </div>`);
  overlay.querySelector("#ovRetry").onclick = onRetry;
  overlay.querySelector("#ovLevels").onclick = onLevels;
}
