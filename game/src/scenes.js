// scenes.js — four hand-built procedural scenes. Each painter draws the same
// picture twice; `has(id)` is true only on the right panel, where that
// difference is applied. Panel space is 560 x 440.
export const PANEL_W = 560;
export const PANEL_H = 440;

function circ(g, x, y, r, fill) { g.fillStyle = fill; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
function ell(g, x, y, rx, ry, fill) { g.fillStyle = fill; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill(); }
function rect(g, x, y, w, h, fill) { g.fillStyle = fill; g.fillRect(x, y, w, h); }
function rrect(g, x, y, w, h, r, fill) {
  g.fillStyle = fill; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill();
}
function tri(g, x1, y1, x2, y2, x3, y3, fill) {
  g.fillStyle = fill; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineTo(x3, y3); g.closePath(); g.fill();
}
function line(g, x1, y1, x2, y2, w, stroke) {
  g.strokeStyle = stroke; g.lineWidth = w; g.lineCap = "round";
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
}
function text(g, str, x, y, size, fill, align = "center") {
  g.fillStyle = fill; g.font = `bold ${size}px Verdana, sans-serif`;
  g.textAlign = align; g.textBaseline = "middle"; g.fillText(str, x, y);
}
function sky(g, top, mid, bottom, horizon) {
  const grad = g.createLinearGradient(0, 0, 0, horizon);
  grad.addColorStop(0, top); grad.addColorStop(0.6, mid); grad.addColorStop(1, bottom);
  rect(g, 0, 0, PANEL_W, horizon, grad);
}
function cloud(g, x, y, s, fill) {
  ell(g, x, y, 34 * s, 15 * s, fill); ell(g, x - 24 * s, y + 5 * s, 24 * s, 11 * s, fill);
  ell(g, x + 26 * s, y + 5 * s, 26 * s, 12 * s, fill); ell(g, x + 2 * s, y - 9 * s, 24 * s, 13 * s, fill);
}
function gull(g, x, y, s, stroke) {
  g.strokeStyle = stroke; g.lineWidth = 2.4 * s; g.lineCap = "round"; g.beginPath();
  g.moveTo(x - 13 * s, y); g.quadraticCurveTo(x - 5 * s, y - 8 * s, x, y);
  g.quadraticCurveTo(x + 5 * s, y - 8 * s, x + 13 * s, y); g.stroke();
}
function lantern(g, x, y, s, body) {
  line(g, x, y - 16 * s, x, y - 9 * s, 2, "#3a2c14");
  ell(g, x, y, 10 * s, 12 * s, body);
  ell(g, x, y, 5 * s, 12 * s, "rgba(255,255,255,0.35)");
  rect(g, x - 6 * s, y - 14 * s, 12 * s, 4 * s, "#7a4a12");
  rect(g, x - 6 * s, y + 10 * s, 12 * s, 4 * s, "#7a4a12");
}
function cat(g, x, y, s, fur) {
  ell(g, x, y, 17 * s, 11 * s, fur); circ(g, x + 15 * s, y - 9 * s, 9 * s, fur);
  tri(g, x + 8 * s, y - 15 * s, x + 11 * s, y - 24 * s, x + 14 * s, y - 15 * s, fur);
  tri(g, x + 16 * s, y - 16 * s, x + 20 * s, y - 24 * s, x + 22 * s, y - 14 * s, fur);
  g.strokeStyle = fur; g.lineWidth = 4.5 * s; g.lineCap = "round"; g.beginPath();
  g.moveTo(x - 15 * s, y - 2 * s); g.quadraticCurveTo(x - 28 * s, y - 14 * s, x - 24 * s, y - 26 * s); g.stroke();
  circ(g, x + 18 * s, y - 10 * s, 1.6 * s, "#1c1c28");
}
function pine(g, x, y, s, green) {
  rect(g, x - 4 * s, y - 14 * s, 8 * s, 16 * s, "#5b3a1e");
  tri(g, x - 26 * s, y - 8 * s, x + 26 * s, y - 8 * s, x, y - 52 * s, green);
  tri(g, x - 20 * s, y - 34 * s, x + 20 * s, y - 34 * s, x, y - 74 * s, green);
  tri(g, x - 13 * s, y - 58 * s, x + 13 * s, y - 58 * s, x, y - 92 * s, green);
}

function paintHarbor(g, has) {
  sky(g, "#35507e", "#e88ca0", "#ffd9a0", 300);
  circ(g, 300, 268, 40, "#ffdf8e"); circ(g, 300, 268, 30, "#fff3c4");
  cloud(g, 110, 66, 1, "rgba(255,225,220,0.9)");
  if (!has("cloud")) cloud(g, 430, 52, 0.75, "rgba(255,225,220,0.85)");
  cloud(g, 250, 110, 0.6, "rgba(255,210,215,0.7)");
  gull(g, 170, 120, 1, "#2c3a5e"); gull(g, 215, 95, 0.8, "#2c3a5e");
  if (has("gull")) gull(g, 345, 88, 1, "#2c3a5e");
  rect(g, 0, 300, PANEL_W, 140, "#2e6f8e");
  for (let i = 0; i < 26; i++) {
    const x = (i * 83) % 540 + 8, y = 312 + ((i * 37) % 112);
    line(g, x, y, x + 22, y, 2.5, i % 3 ? "rgba(255,255,255,0.35)" : "rgba(255,217,160,0.65)");
  }
  ell(g, 300, 318, 46, 7, "rgba(255,223,142,0.55)");
  // houses on the left quay
  rect(g, 0, 288, 150, 14, "#6b4a2f");
  const houses = [[14, "#c95d4e"], [58, "#e0a458"], [102, "#7fa6a3"]];
  houses.forEach(([x, c], i) => {
    rect(g, x, 232, 40, 58, c); tri(g, x - 4, 234, x + 44, 234, x + 20, 208, "#5b3a4a");
    const lit = !(i === 1 && has("window"));
    rrect(g, x + 8, 246, 10, 13, 2, lit ? "#ffe9a8" : "#33415e");
    rrect(g, x + 23, 246, 10, 13, 2, "#ffe9a8");
    rrect(g, x + 15, 268, 11, 22, 2, "#4a2f22");
  });
  // lighthouse
  tri(g, 486, 300, 522, 300, 514, 150, "#f2ede0"); tri(g, 486, 300, 522, 300, 518, 218, "#f2ede0");
  rect(g, 492, 196, 24, 26, "#d64545"); rect(g, 496, 246, 17, 24, "#d64545");
  rrect(g, 490, 126, 28, 26, 3, "#33415e"); circ(g, 504, 139, 8, "#ffe9a8");
  tri(g, 486, 128, 522, 128, 504, 104, "#33415e");
  line(g, 504, 104, 504, 76, 3, "#33415e");
  tri(g, 504, 76, 504, 94, 532, 85, has("flag") ? "#1fa8a0" : "#d64545");
  ell(g, 504, 306, 44, 12, "#54677d");
  // sailboat
  tri(g, 196, 196, 196, 292, 252, 292, has("sail") ? "#f6f1e3" : "#f6f1e3");
  tri(g, 188, 216, 188, 292, 142, 292, "#e8e0cc");
  if (!has("sail")) { rect(g, 196, 238, 34, 13, "#d64545"); rect(g, 196, 262, 44, 13, "#d64545"); }
  line(g, 192, 190, 192, 300, 4, "#5b3a1e");
  tri(g, 192, 190, 192, 204, 214, 197, "#f0b429");
  g.fillStyle = "#7a4a2f"; g.beginPath();
  g.moveTo(132, 298); g.lineTo(262, 298); g.lineTo(238, 326); g.lineTo(154, 326); g.closePath(); g.fill();
  rect(g, 132, 292, 130, 8, "#96603c");
  circ(g, 176, 311, 6, "#ffe9a8"); circ(g, 204, 311, 6, "#ffe9a8"); circ(g, 228, 311, 6, "#ffe9a8");
  // small rowboat + buoy
  g.fillStyle = "#3f7d6b"; g.beginPath();
  g.moveTo(330, 344); g.lineTo(402, 344); g.lineTo(386, 362); g.lineTo(344, 362); g.closePath(); g.fill();
  line(g, 366, 344, 392, 326, 4, "#8a5a33");
  if (!has("buoy")) {
    tri(g, 438, 330, 458, 330, 448, 306, "#e2574c"); rect(g, 436, 330, 24, 10, "#f2ede0");
    circ(g, 448, 302, 5, "#ffd75e"); ell(g, 448, 346, 20, 5, "rgba(255,255,255,0.4)");
  }
  // dock foreground
  rect(g, 0, 392, PANEL_W, 48, "#8a5a33");
  for (let x = 6; x < PANEL_W; x += 46) line(g, x, 392, x, 440, 3, "#6f4525");
  rect(g, 0, 392, PANEL_W, 7, "#a06a3d");
  // sign
  rect(g, 88, 344, 7, 52, "#5b3a1e"); rrect(g, 52, 318, 80, 32, 5, "#f2ede0");
  text(g, has("sign") ? "PIER 6" : "PIER 9", 92, 335, 19, "#33415e");
  // barrels
  const barrel = (x) => {
    rrect(g, x, 356, 30, 40, 7, "#96603c");
    line(g, x + 2, 367, x + 28, 367, 3.5, "#5b3a1e"); line(g, x + 2, 385, x + 28, 385, 3.5, "#5b3a1e");
  };
  barrel(196); barrel(230); if (!has("barrel")) barrel(264);
  if (!has("cat")) cat(g, 352, 386, 1, "#3c3c4c");
  // dock lamp
  rect(g, 466, 316, 6, 80, "#33415e");
  lantern(g, 469, 302, 1.25, has("lamp") ? "#7fd4ff" : "#ffd75e");
  circ(g, 469, 302, 30, "rgba(255,215,94,0.16)");
}

function paintMarket(g, has) {
  sky(g, "#141c3f", "#27356b", "#3d3a6e", 440);
  circ(g, 492, 58, 27, "#f6efce"); circ(g, has("moon") ? 478 : 506, 50, 23, "#1b2550");
  for (let i = 0; i < 40; i++) circ(g, (i * 137) % 550 + 5, (i * 53) % 150 + 8, i % 5 ? 1.6 : 2.6, "rgba(255,244,200,0.85)");
  if (has("star")) { circ(g, 120, 44, 4, "#fff6c9"); line(g, 108, 44, 132, 44, 2, "#fff6c9"); line(g, 120, 32, 120, 56, 2, "#fff6c9"); }
  // rooftops
  rect(g, 20, 178, 200, 70, "#1a2447"); rect(g, 340, 168, 200, 80, "#1d2950");
  tri(g, -10, 190, 120, 120, 250, 190, "#1e2a52"); tri(g, 300, 180, 440, 105, 570, 180, "#232f5c");
  rrect(g, 70, 150, 16, 20, 2, "#ffd75e"); rrect(g, 400, 140, 16, 20, 2, "#ffd75e");
  rrect(g, 440, 152, 16, 20, 2, has("window") ? "#33415e" : "#ffd75e");
  // lantern strings
  const string = (y, sag, colors, skip) => {
    g.strokeStyle = "rgba(240,220,180,0.6)"; g.lineWidth = 2; g.beginPath();
    g.moveTo(-6, y); g.quadraticCurveTo(280, y + sag, 566, y - 8); g.stroke();
    for (let i = 0; i < 7; i++) {
      if (i === skip) continue;
      const t = (i + 0.5) / 7, x = -6 + t * 572;
      const yy = (1 - t) * (1 - t) * y + 2 * (1 - t) * t * (y + sag) + t * t * (y - 8);
      lantern(g, x, yy + 16, 0.95, colors[i % colors.length]);
    }
  };
  string(96, 46, ["#ff6b5e", "#ffd75e", "#ff9ecb", "#7fd4ff"], has("bunting") ? 3 : -1);
  string(150, 38, ["#ffd75e", "#ff9ecb", "#8be08b", "#ff6b5e"], -1);
  // ground
  rect(g, 0, 368, PANEL_W, 72, "#2c2340");
  for (let i = 0; i < 12; i++) ell(g, 30 + i * 46, 396 + (i % 3) * 14, 20, 6, "rgba(255,255,255,0.07)");
  // left stall: noodles
  rect(g, 34, 252, 8, 128, "#5b3a1e"); rect(g, 196, 252, 8, 128, "#5b3a1e");
  for (let i = 0; i < 6; i++) {
    g.fillStyle = i % 2 ? "#f2ede0" : (has("awning") ? "#1fa8a0" : "#d64545");
    g.beginPath(); const x = 22 + i * 32;
    g.moveTo(x, 252); g.lineTo(x + 32, 252); g.lineTo(x + 26, 216); g.lineTo(x + 6, 216); g.closePath(); g.fill();
    circ(g, x + 16, 252, 8, i % 2 ? "#f2ede0" : (has("awning") ? "#1fa8a0" : "#d64545"));
  }
  rrect(g, 58, 258, 124, 34, 6, "#f6c453");
  text(g, has("sign") ? "DUMPLING" : "NOODLES", 120, 276, has("sign") ? 19 : 22, "#7a2d12");
  rect(g, 30, 330, 180, 14, "#8a5a33"); rect(g, 38, 344, 164, 36, "#6f4525");
  circ(g, 76, 322, 17, "#3c3c4c"); ell(g, 76, 314, 19, 7, "#f2ede0"); ell(g, 76, 313, 14, 5, "#e8a458");
  g.strokeStyle = "rgba(255,255,255,0.75)"; g.lineWidth = 2.5; g.beginPath();
  g.moveTo(68, 304); g.quadraticCurveTo(62, 292, 68, 282); g.moveTo(82, 304); g.quadraticCurveTo(76, 292, 82, 282); g.stroke();
  const jar = (x, c) => { ell(g, x, 318, 13, 16, c); rect(g, x - 8, 298, 16, 7, "#5b3a1e"); };
  jar(128, "#7fa6a3"); jar(158, has("jar") ? "#b565d8" : "#e0a458"); jar(186, "#c95d4e");
  // right stall: fruit
  rect(g, 330, 252, 8, 128, "#5b3a1e"); rect(g, 512, 252, 8, 128, "#5b3a1e");
  for (let i = 0; i < 6; i++) {
    g.fillStyle = i % 2 ? "#f2ede0" : "#3f7d6b";
    g.beginPath(); const x = 318 + i * 35;
    g.moveTo(x, 252); g.lineTo(x + 35, 252); g.lineTo(x + 28, 214); g.lineTo(x + 7, 214); g.closePath(); g.fill();
    circ(g, x + 17, 252, 8, i % 2 ? "#f2ede0" : "#3f7d6b");
  }
  rect(g, 326, 330, 200, 14, "#8a5a33"); rect(g, 334, 344, 184, 36, "#6f4525");
  const pile = (x, c) => {
    [[-16, 0], [0, 0], [16, 0], [-8, -13], [8, -13], [0, -25]].forEach(([dx, dy]) => circ(g, x + dx, 322 + dy, 10, c));
  };
  pile(372, has("fruit") ? "#d64545" : "#f28c28");
  pile(438, "#8be08b"); pile(492, "#b565d8");
  if (has("lantern")) lantern(g, 426, 282, 1.3, "#ff6b5e");
  // crates + cat foreground
  const crate = (x, y) => { rrect(g, x, y, 44, 34, 3, "#96603c"); line(g, x + 3, y + 3, x + 41, y + 31, 3, "#6f4525"); line(g, x + 41, y + 3, x + 3, y + 31, 3, "#6f4525"); };
  crate(228, 382); if (!has("crate")) crate(228, 348);
  crate(496, 388);
  if (!has("cat")) cat(g, 300, 404, 1.05, "#e8e0cc");
}

function paintCabin(g, has) {
  sky(g, "#1d2b52", "#3d5a8a", "#a8c6e0", 440);
  circ(g, 74, 62, 26, "#f6efce"); circ(g, 86, 54, 22, "#24355f");
  for (let i = 0; i < 34; i++) circ(g, (i * 149) % 550 + 5, (i * 47) % 130 + 6, i % 4 ? 1.5 : 2.5, "rgba(255,255,255,0.9)");
  if (has("star")) { circ(g, 300, 40, 4, "#fff6c9"); line(g, 288, 40, 312, 40, 2, "#fff6c9"); line(g, 300, 28, 300, 52, 2, "#fff6c9"); }
  // peaks
  tri(g, -30, 300, 150, 90, 330, 300, "#5a7396");
  tri(g, 110, 138, 150, 90, 192, 140, "#ffffff"); tri(g, 132, 128, 150, 90, 168, 128, "#dfeaf5");
  tri(g, 230, 300, 420, 70, 600, 300, "#4a6488");
  tri(g, 376, 122, 420, 70, 466, 124, "#ffffff"); tri(g, 400, 108, 420, 70, 442, 110, "#dfeaf5");
  rect(g, 0, 292, PANEL_W, 148, "#eef4fb");
  ell(g, 120, 330, 190, 42, "#e2ecf7"); ell(g, 470, 350, 180, 48, "#e8f0f9");
  // pines
  pine(g, 44, 340, 1.1, "#2e5d4b"); pine(g, 96, 322, 0.85, "#35705a");
  if (!has("pine")) pine(g, 500, 330, 1.05, "#2e5d4b");
  pine(g, 540, 356, 0.9, "#35705a"); pine(g, 160, 352, 0.7, "#2e5d4b");
  // cabin
  rect(g, 218, 268, 150, 96, "#8a5a33");
  for (let y = 280; y < 364; y += 14) line(g, 218, y, 368, y, 2.5, "#6f4525");
  tri(g, 202, 272, 384, 272, 293, 196, "#5b3a2a");
  tri(g, 202, 272, 384, 272, 366, 252, "#ffffff"); tri(g, 220, 252, 293, 196, 366, 252, "#f4f9ff");
  if (has("roofsnow")) ell(g, 262, 238, 30, 9, "#5b3a2a");
  rect(g, 330, 196, 22, 44, "#7d7d8c"); rect(g, 326, 190, 30, 10, "#5f5f6e");
  if (!has("smoke")) {
    circ(g, 342, 172, 10, "rgba(255,255,255,0.85)"); circ(g, 354, 150, 14, "rgba(255,255,255,0.75)");
    circ(g, 372, 124, 18, "rgba(255,255,255,0.6)");
  }
  rrect(g, 276, 300, 36, 64, 4, has("door") ? "#1fa8a0" : "#b03a2e");
  circ(g, 304, 334, 3.5, "#ffd75e");
  ell(g, 294, 282, 17, 10, "#2e5d4b"); circ(g, 294, 282, 4, "#d64545"); circ(g, 284, 276, 3, "#d64545"); circ(g, 304, 276, 3, "#d64545");
  const win = (x) => {
    rrect(g, x, 292, 34, 34, 3, "#ffe9a8"); line(g, x + 17, 292, x + 17, 326, 3, "#5b3a1e");
    line(g, x, 309, x + 34, 309, 3, "#5b3a1e"); rect(g, x - 3, 326, 40, 6, "#ffffff");
  };
  win(232); win(322);
  if (has("curtain")) { rect(g, 322, 292, 15, 34, "#c95d7e"); rect(g, 341, 292, 15, 34, "#c95d7e"); }
  // wood pile
  const logs = has("logs") ? 5 : 6;
  for (let i = 0; i < logs; i++) {
    const x = 392 + (i % 3) * 24, y = 348 - Math.floor(i / 3) * 22;
    circ(g, x, y, 11, "#c99a63"); circ(g, x, y, 6, "#a97c48"); circ(g, x, y, 2.5, "#7d5a30");
  }
  // snowman
  circ(g, 128, 384, 30, "#ffffff"); circ(g, 128, 336, 21, "#ffffff"); circ(g, 128, 302, 15, "#ffffff");
  rect(g, 110, 316, 36, 9, has("scarf") ? "#1fa8a0" : "#d64545");
  rect(g, 138, 322, 10, 26, has("scarf") ? "#1fa8a0" : "#d64545");
  tri(g, 128, 302, 128, 308, 148, 305, "#f28c28");
  circ(g, 122, 297, 2.2, "#22222e"); circ(g, 134, 297, 2.2, "#22222e");
  circ(g, 128, 334, 3, "#22222e"); circ(g, 128, 348, 3, "#22222e");
  line(g, 108, 336, 76, 314, 4, "#5b3a1e"); line(g, 148, 336, 178, 318, 4, "#5b3a1e");
  rect(g, 112, 272, 32, 7, "#33415e"); rect(g, 118, 250, 20, 24, "#33415e");
  // path lanterns + rabbit
  rect(g, 196, 372, 5, 34, "#5b3a1e"); lantern(g, 198, 362, 1, "#ffd75e");
  rect(g, 388, 392, 5, 34, "#5b3a1e"); lantern(g, 390, 382, 1, has("lamp") ? "#ff9ecb" : "#ffd75e");
  if (!has("rabbit")) {
    ell(g, 470, 402, 20, 13, "#f4f7fb"); circ(g, 488, 392, 10, "#f4f7fb");
    ell(g, 484, 368, 4.5, 14, "#f4f7fb"); ell(g, 494, 368, 4.5, 14, "#f4f7fb");
    ell(g, 484, 370, 2, 9, "#ff9ecb"); ell(g, 494, 370, 2, 9, "#ff9ecb");
    circ(g, 491, 390, 1.8, "#22222e"); circ(g, 452, 398, 7, "#ffffff");
  }
  for (let i = 0; i < 46; i++) circ(g, (i * 113) % 556 + 2, (i * 71) % 430 + 4, 2.2, "rgba(255,255,255,0.75)");
}

function paintOasis(g, has) {
  sky(g, "#7ec8e3", "#bfe6f2", "#ffe9c4", 300);
  const sunR = has("sun") ? 30 : 42;
  circ(g, 84, 76, sunR + 12, "rgba(255,215,94,0.35)"); circ(g, 84, 76, sunR, "#ffd75e"); circ(g, 84, 76, sunR - 10, "#ffe9a8");
  cloud(g, 300, 60, 0.9, "rgba(255,255,255,0.95)"); cloud(g, 470, 96, 0.65, "rgba(255,255,255,0.9)");
  gull(g, 210, 110, 0.9, "#4a6488"); gull(g, 255, 88, 0.7, "#4a6488");
  if (has("bird")) gull(g, 392, 130, 0.9, "#4a6488");
  // dunes
  g.fillStyle = "#f0cf96"; g.beginPath(); g.moveTo(0, 300);
  g.quadraticCurveTo(160, 220, 340, 292); g.quadraticCurveTo(470, 340, 560, 290);
  g.lineTo(560, 440); g.lineTo(0, 440); g.closePath(); g.fill();
  g.fillStyle = "#e6bd7d"; g.beginPath(); g.moveTo(0, 356);
  g.quadraticCurveTo(200, 300, 420, 356); g.quadraticCurveTo(510, 378, 560, 362);
  g.lineTo(560, 440); g.lineTo(0, 440); g.closePath(); g.fill();
  for (let i = 0; i < 16; i++) {
    const x = (i * 97) % 530 + 10, y = 330 + ((i * 41) % 96);
    line(g, x, y, x + 26, y - 3, 2.5, "rgba(180,130,70,0.5)");
  }
  // pond
  ell(g, 300, 392, 118, 34, "#3fa7c4"); ell(g, 300, 388, 104, 27, "#5fc3dc");
  ell(g, 262, 384, 34, 8, "rgba(255,255,255,0.5)"); ell(g, 348, 398, 26, 6, "rgba(255,255,255,0.4)");
  if (!has("lily")) {
    ell(g, 246, 398, 15, 7, "#3f9d63"); circ(g, 246, 392, 5, "#ff9ecb");
    ell(g, 356, 382, 12, 6, "#3f9d63");
  }
  // palms
  const palm = (x, y, s, coconuts) => {
    g.strokeStyle = "#8a5a33"; g.lineWidth = 11 * s; g.lineCap = "round"; g.beginPath();
    g.moveTo(x, y); g.quadraticCurveTo(x + 8 * s, y - 70 * s, x + 26 * s, y - 118 * s); g.stroke();
    const tx = x + 26 * s, ty = y - 118 * s;
    g.strokeStyle = "#2e8b57"; g.lineWidth = 6 * s;
    [[-58, -26], [-40, -44], [-8, -52], [28, -46], [56, -28], [64, 2]].forEach(([dx, dy]) => {
      g.beginPath(); g.moveTo(tx, ty);
      g.quadraticCurveTo(tx + dx * s * 0.7, ty + dy * s, tx + dx * s, ty + dy * s + 30 * s); g.stroke();
    });
    for (let i = 0; i < coconuts; i++) circ(g, tx - 8 * s + i * 13 * s, ty + 10 * s, 7 * s, "#6f4525");
  };
  palm(168, 392, 1.05, has("coconut") ? 2 : 3);
  palm(430, 398, 0.9, 3); palm(74, 360, 0.7, 2);
  // tent
  tri(g, 36, 398, 96, 292, 156, 398, "#c95d4e");
  tri(g, 36, 398, 96, 292, 78, 398, "#b04a3e");
  for (let i = 0; i < 3; i++) {
    const y = 330 + i * 24, w = 26 + i * 15;
    rect(g, 96 - w, y, w * 2, 8, has("tent") && i === 1 ? "#1fa8a0" : "#f2ede0");
  }
  tri(g, 78, 398, 96, 344, 114, 398, "#4a2f22");
  line(g, 96, 292, 96, 268, 3, "#5b3a1e"); tri(g, 96, 268, 96, 282, 120, 275, "#ffd75e");
  // camel
  const camel = (blanket) => {
    ell(g, 478, 318, 46, 26, "#d9a868");
    ell(g, 462, 296, 20, 15, "#d9a868"); ell(g, 496, 296, 18, 14, "#d9a868");
    rrect(g, 452, 288, 52, 24, 6, blanket);
    rect(g, 452, 306, 52, 6, "#ffd75e");
    g.strokeStyle = "#d9a868"; g.lineWidth = 15; g.lineCap = "round"; g.beginPath();
    g.moveTo(516, 306); g.quadraticCurveTo(538, 272, 532, 248); g.stroke();
    ell(g, 534, 244, 15, 10, "#d9a868"); circ(g, 540, 241, 2.2, "#22222e");
    tri(g, 522, 238, 526, 226, 532, 237, "#c9975a");
    [[448, 372], [472, 376], [498, 376], [516, 370]].forEach(([x, y]) => {
      line(g, x, 336, x - 2, y, 9, "#d9a868"); ell(g, x - 2, y + 3, 9, 4, "#c9975a");
    });
    g.strokeStyle = "#c9975a"; g.lineWidth = 5; g.beginPath();
    g.moveTo(434, 308); g.quadraticCurveTo(424, 336, 430, 356); g.stroke();
  };
  camel(has("blanket") ? "#1fa8a0" : "#b565d8");
  // cactus + pots + rug + rocks
  const cactus = (x, y, s, flower) => {
    rrect(g, x - 9 * s, y - 74 * s, 18 * s, 74 * s, 9 * s, "#3f9d63");
    rrect(g, x - 30 * s, y - 52 * s, 12 * s, 30 * s, 6 * s, "#3f9d63");
    rrect(g, x - 30 * s, y - 34 * s, 24 * s, 11 * s, 5 * s, "#3f9d63");
    rrect(g, x + 18 * s, y - 62 * s, 12 * s, 34 * s, 6 * s, "#357f52");
    rrect(g, x + 6 * s, y - 40 * s, 24 * s, 11 * s, 5 * s, "#357f52");
    if (flower) { circ(g, x, y - 80 * s, 8 * s, "#ff6b9d"); circ(g, x, y - 80 * s, 3.5 * s, "#ffd75e"); }
  };
  cactus(212, 352, 0.9, !has("flower"));
  const pot = (x, y, c) => {
    g.fillStyle = c; g.beginPath();
    g.moveTo(x - 11, y - 26); g.lineTo(x + 11, y - 26); g.lineTo(x + 7, y); g.lineTo(x - 7, y);
    g.closePath(); g.fill(); rect(g, x - 13, y - 31, 26, 7, c);
  };
  pot(140, 424, "#b5654a"); if (!has("pot")) pot(172, 424, "#7fa6a3"); pot(204, 424, "#e0a458");
  g.fillStyle = has("rug") ? "#1fa8a0" : "#b03a2e"; g.beginPath();
  g.moveTo(438, 424); g.lineTo(492, 406); g.lineTo(540, 424); g.lineTo(486, 440); g.closePath(); g.fill();
  g.strokeStyle = "#ffd75e"; g.lineWidth = 3; g.beginPath();
  g.moveTo(452, 423); g.lineTo(491, 411); g.lineTo(526, 423); g.lineTo(487, 434); g.closePath(); g.stroke();
  ell(g, 96, 428, 22, 10, "#b09a80");
  if (!has("rock")) ell(g, 330, 432, 18, 9, "#b09a80");
  ell(g, 372, 436, 13, 7, "#9c8668");
}

export const SCENES = [
  {
    id: "harbor", name: "Harbor at Dawn", tagline: "Gulls, sails and a lighthouse flag", paint: paintHarbor,
    diffs: [
      { id: "flag", x: 518, y: 85, r: 30, label: "Lighthouse flag changed colour" },
      { id: "sail", x: 218, y: 252, r: 40, label: "Sail stripes vanished" },
      { id: "gull", x: 345, y: 88, r: 28, label: "An extra gull appeared" },
      { id: "sign", x: 92, y: 334, r: 38, label: "The pier sign changed number" },
      { id: "buoy", x: 448, y: 326, r: 32, label: "The buoy is gone" },
      { id: "window", x: 71, y: 252, r: 26, label: "A house window went dark" },
      { id: "barrel", x: 279, y: 376, r: 30, label: "One barrel is missing" },
      { id: "cat", x: 352, y: 380, r: 34, label: "The dock cat slipped away" },
      { id: "lamp", x: 469, y: 302, r: 28, label: "Dock lamp changed colour" },
      { id: "cloud", x: 430, y: 52, r: 44, label: "A small cloud drifted off" },
    ],
  },
  {
    id: "market", name: "Night Market", tagline: "Lantern strings and two busy stalls", paint: paintMarket,
    diffs: [
      { id: "awning", x: 118, y: 234, r: 52, label: "Noodle awning changed colour" },
      { id: "sign", x: 120, y: 276, r: 44, label: "The stall sign was repainted" },
      { id: "fruit", x: 372, y: 310, r: 40, label: "Oranges became apples" },
      { id: "lantern", x: 426, y: 282, r: 32, label: "An extra lantern hangs here" },
      { id: "moon", x: 492, y: 56, r: 38, label: "The moon flipped its shadow" },
      { id: "jar", x: 158, y: 312, r: 28, label: "A jar changed colour" },
      { id: "crate", x: 250, y: 365, r: 34, label: "A crate is missing" },
      { id: "cat", x: 300, y: 398, r: 36, label: "The market cat wandered off" },
      { id: "window", x: 448, y: 162, r: 26, label: "A rooftop window went dark" },
      { id: "bunting", x: 280, y: 128, r: 34, label: "One lantern left the string" },
    ],
  },
  {
    id: "cabin", name: "Mountain Cabin", tagline: "Snow, smoke and a scarfed snowman", paint: paintCabin,
    diffs: [
      { id: "smoke", x: 360, y: 146, r: 42, label: "Chimney smoke vanished" },
      { id: "door", x: 294, y: 332, r: 38, label: "The cabin door changed colour" },
      { id: "scarf", x: 128, y: 326, r: 34, label: "Snowman scarf changed colour" },
      { id: "pine", x: 500, y: 282, r: 48, label: "A pine tree is missing" },
      { id: "curtain", x: 339, y: 309, r: 30, label: "Curtains closed over the window" },
      { id: "logs", x: 428, y: 337, r: 36, label: "One firewood log is gone" },
      { id: "rabbit", x: 472, y: 390, r: 40, label: "The snow rabbit hopped away" },
      { id: "lamp", x: 390, y: 382, r: 28, label: "Path lantern changed colour" },
      { id: "star", x: 300, y: 40, r: 28, label: "A bright star appeared" },
      { id: "roofsnow", x: 262, y: 238, r: 38, label: "Snow slid off the roof" },
    ],
  },
  {
    id: "oasis", name: "Desert Oasis", tagline: "Palms, a camel and still pond water", paint: paintOasis,
    diffs: [
      { id: "blanket", x: 478, y: 300, r: 42, label: "Camel blanket changed colour" },
      { id: "sun", x: 84, y: 76, r: 52, label: "The sun shrank" },
      { id: "tent", x: 96, y: 358, r: 44, label: "A tent stripe changed colour" },
      { id: "bird", x: 392, y: 130, r: 30, label: "An extra bird appeared" },
      { id: "coconut", x: 196, y: 282, r: 32, label: "One coconut is missing" },
      { id: "flower", x: 212, y: 280, r: 28, label: "The cactus flower vanished" },
      { id: "pot", x: 172, y: 410, r: 28, label: "A clay pot is missing" },
      { id: "rug", x: 489, y: 423, r: 38, label: "The rug changed colour" },
      { id: "lily", x: 300, y: 392, r: 52, label: "Pond lilies vanished" },
      { id: "rock", x: 330, y: 432, r: 28, label: "A rock is missing" },
    ],
  },
];

export const DIFFICULTIES = [
  { id: "easy", name: "Easy", count: 5, seconds: 180, hints: 4, scoreMul: 1 },
  { id: "normal", name: "Normal", count: 7, seconds: 150, hints: 3, scoreMul: 1.5 },
  { id: "hard", name: "Hard", count: 10, seconds: 120, hints: 2, scoreMul: 2.5 },
];
