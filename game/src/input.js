// input.js — mouse taps on either panel and a keyboard crosshair hunter.
export function panelPoint(canvas, event, panels) {
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * canvas.width;
  const y = ((event.clientY - rect.top) / rect.height) * canvas.height;
  for (let i = 0; i < panels.length; i++) {
    const p = panels[i];
    if (x >= p.x && x <= p.x + p.w && y >= p.y && y <= p.y + p.h) {
      return { panel: i, x: x - p.x, y: y - p.y, canvasX: x, canvasY: y };
    }
  }
  return null;
}

export function attachInput(canvas, panels, api) {
  canvas.addEventListener("pointerdown", (event) => {
    canvas.focus();
    const hit = panelPoint(canvas, event, panels);
    if (hit) api.onTap(hit);
  });
  canvas.addEventListener("pointermove", (event) => {
    api.onHover(panelPoint(canvas, event, panels));
  });
  window.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) event.preventDefault();
    api.onKey(key, event.shiftKey);
  });
}

export function moveCrosshair(cursor, key, step, panelW, panelH) {
  if (key === "arrowleft") cursor.x -= step;
  if (key === "arrowright") cursor.x += step;
  if (key === "arrowup") cursor.y -= step;
  if (key === "arrowdown") cursor.y += step;
  cursor.x = Math.max(8, Math.min(panelW - 8, cursor.x));
  cursor.y = Math.max(8, Math.min(panelH - 8, cursor.y));
  cursor.visible = true;
}
