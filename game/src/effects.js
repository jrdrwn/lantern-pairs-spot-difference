// effects.js — find rings, sparkle bursts, miss crosses and hint pulses.
export function createEffects() {
  return { particles: [], rings: [], misses: [], hintPulse: null, shakeUntil: 0 };
}

export function burstAt(fx, x, y, now) {
  const colors = ["#ffd75e", "#57d977", "#ff9ecb", "#7fd4ff", "#ffffff"];
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + Math.random() * 0.3;
    const speed = 60 + Math.random() * 150;
    fx.particles.push({
      x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed - 40,
      born: now, life: 620 + Math.random() * 380,
      size: 2.5 + Math.random() * 3.5, color: colors[i % colors.length],
    });
  }
  fx.rings.push({ x, y, born: now });
}

export function missAt(fx, x, y, now) {
  fx.misses.push({ x, y, born: now });
  fx.shakeUntil = now + 320;
}

export function pulseHint(fx, x, y, r, now) {
  if (!Array.isArray(fx.hintPulse)) fx.hintPulse = [];
  fx.hintPulse.push({ x, y, r, born: now, until: now + 2600 });
}

export function drawEffects(g, fx, now) {
  fx.particles = fx.particles.filter((p) => now - p.born < p.life);
  for (const p of fx.particles) {
    const t = (now - p.born) / 1000;
    const alpha = 1 - (now - p.born) / p.life;
    g.globalAlpha = Math.max(alpha, 0);
    g.fillStyle = p.color;
    g.beginPath();
    g.arc(p.x + p.vx * t, p.y + p.vy * t + 190 * t * t, p.size, 0, Math.PI * 2);
    g.fill();
  }
  g.globalAlpha = 1;
  fx.rings = fx.rings.filter((r) => now - r.born < 650);
  for (const r of fx.rings) {
    const t = (now - r.born) / 650;
    g.strokeStyle = `rgba(255,215,94,${1 - t})`;
    g.lineWidth = 5 - t * 3;
    g.beginPath(); g.arc(r.x, r.y, 14 + t * 52, 0, Math.PI * 2); g.stroke();
  }
  fx.misses = fx.misses.filter((m) => now - m.born < 750);
  for (const m of fx.misses) {
    const t = (now - m.born) / 750;
    g.strokeStyle = `rgba(255,70,70,${1 - t * 0.6})`;
    g.lineWidth = 6; g.lineCap = "round";
    const s = 15 + t * 5;
    g.beginPath();
    g.moveTo(m.x - s, m.y - s); g.lineTo(m.x + s, m.y + s);
    g.moveTo(m.x + s, m.y - s); g.lineTo(m.x - s, m.y + s);
    g.stroke();
  }
  if (Array.isArray(fx.hintPulse)) {
    fx.hintPulse = fx.hintPulse.filter((h) => now < h.until);
    for (const h of fx.hintPulse) {
      const phase = ((now - h.born) % 650) / 650;
      g.strokeStyle = `rgba(127,212,255,${0.95 - phase * 0.6})`;
      g.lineWidth = 5;
      g.setLineDash([12, 9]);
      g.beginPath(); g.arc(h.x, h.y, h.r * (0.75 + phase * 0.45), 0, Math.PI * 2); g.stroke();
      g.setLineDash([]);
    }
  }
}

export function shakeOffset(fx, now) {
  if (now >= fx.shakeUntil) return 0;
  return Math.sin(now / 18) * 5 * ((fx.shakeUntil - now) / 320);
}

export function drawFoundMarker(g, x, y, now, born) {
  const pop = born ? Math.min(1, (now - born) / 260) : 1;
  const r = 30 * (0.6 + 0.4 * pop) + Math.sin(now / 420 + x) * 1.6;
  g.strokeStyle = "#57d977"; g.lineWidth = 5;
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = "rgba(255,255,255,0.9)"; g.lineWidth = 2;
  g.beginPath(); g.arc(x, y, r + 4, 0, Math.PI * 2); g.stroke();
  g.fillStyle = "#57d977";
  g.beginPath(); g.arc(x + r * 0.72, y - r * 0.72, 11, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#ffffff"; g.lineWidth = 3; g.lineCap = "round"; g.beginPath();
  g.moveTo(x + r * 0.72 - 5, y - r * 0.72);
  g.lineTo(x + r * 0.72 - 1, y - r * 0.72 + 4);
  g.lineTo(x + r * 0.72 + 6, y - r * 0.72 - 5);
  g.stroke();
}
