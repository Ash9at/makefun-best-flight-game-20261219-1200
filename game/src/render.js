// All drawing. The storm front is in every frame: a rain wall eating fields.
import { FIELDS, SORTIES, AIRCRAFT, REFITS, FEATS, MECHANICS, COUNTS } from "./data.js";
import { fieldState, gradeLanding } from "./engine.js";
const W = 1280, H = 720;
function rr(c, x, y, w, h, r, fill, stroke) {
  c.beginPath(); c.roundRect(x, y, w, h, r);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.stroke(); }
}
function text(c, s, x, y, size = 20, color = "#fff", align = "left", weight = 700) {
  c.fillStyle = color; c.font = `${weight} ${size}px system-ui, sans-serif`;
  c.textAlign = align; c.fillText(s, x, y);
}
function sky(c, dark = 0) {
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, dark ? "#1b2a44" : "#2e5f86"); g.addColorStop(0.52, "#7fa8bd");
  g.addColorStop(0.56, "#3d7a72"); g.addColorStop(1, "#17494f");
  c.fillStyle = g; c.fillRect(0, 0, W, H);
}
// The front: a diagonal wall of rain + cloud swallowing the left of frame.
export function drawFrontWall(c, edgeX, t = 0) {
  const g = c.createLinearGradient(edgeX - 260, 0, edgeX + 60, 0);
  g.addColorStop(0, "rgba(16,24,40,0.97)"); g.addColorStop(0.75, "rgba(38,54,78,0.92)");
  g.addColorStop(1, "rgba(90,120,150,0)");
  c.fillStyle = g;
  c.beginPath(); c.moveTo(0, 0); c.lineTo(edgeX + 40, 0);
  for (let y = 0; y <= H; y += 36) c.lineTo(edgeX + Math.sin(y * 0.02 + t) * 34, y);
  c.lineTo(0, H); c.closePath(); c.fill();
  c.strokeStyle = "rgba(190,220,240,0.55)"; c.lineWidth = 2;
  for (let i = 0; i < 150; i++) {
    const x = ((i * 137) % Math.max(60, edgeX + 90)), y = (i * 89 + t * 40) % H;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x - 11, y + 38); c.stroke();
  }
  // churning cloud puffs chewing along the edge of the wall
  for (let i = 0; i < 16; i++) {
    const y = i * 48 + Math.sin(i * 2.3 + t) * 10;
    const x = edgeX + Math.sin(y * 0.02 + t) * 34 - 18;
    const r = 34 + (i % 4) * 13;
    const pg = c.createRadialGradient(x, y, 4, x, y, r);
    pg.addColorStop(0, "rgba(24,36,56,0.95)"); pg.addColorStop(1, "rgba(24,36,56,0)");
    c.fillStyle = pg; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  }
  // two lightning forks, one deep in the wall, one at its lip
  const bolt = (bx, by, len, wdt) => {
    c.strokeStyle = "rgba(255,233,138,0.35)"; c.lineWidth = wdt + 6; c.beginPath();
    let x = bx, y = by; c.moveTo(x, y);
    const pts = [[x, y]];
    for (let i = 0; i < len; i++) { x += (i % 2 ? -30 : 20); y += 54; pts.push([x, y]); c.lineTo(x, y); }
    c.stroke();
    c.strokeStyle = "#fff3b0"; c.lineWidth = wdt; c.beginPath();
    pts.forEach(([px, py], i) => i ? c.lineTo(px, py) : c.moveTo(px, py)); c.stroke();
    // fork branch
    c.lineWidth = 2; c.beginPath(); c.moveTo(pts[2][0], pts[2][1]);
    c.lineTo(pts[2][0] + 52, pts[2][1] + 66); c.lineTo(pts[2][0] + 40, pts[2][1] + 118); c.stroke();
  };
  bolt(edgeX - 130, 40, 7, 3.5);
  bolt(edgeX - 30, 150, 5, 2.5);
}
// Rain over the whole frame: you are flying in the squall, not watching it.
function rainSheet(c, t = 0, n = 130) {
  c.strokeStyle = "rgba(200,230,250,0.34)"; c.lineWidth = 2;
  for (let i = 0; i < n; i++) {
    const x = (i * 173 + t * 260) % (W + 120) - 60, y = (i * 97 + t * 520) % H;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x - 14, y + 44); c.stroke();
  }
}
function islands(c, horizon = 405) {
  const cols = ["#2f7d5b", "#3b9168", "#276e52", "#478f5f"];
  [[120, 470, 300, 70], [520, 445, 380, 62], [940, 480, 420, 78], [330, 540, 520, 90], [860, 585, 560, 95]]
    .forEach(([x, y, w, h], i) => {
      c.fillStyle = cols[i % 4]; c.beginPath(); c.ellipse(x, y, w / 2, h / 2, 0, 0, 7); c.fill();
      c.fillStyle = "rgba(255,255,220,0.25)"; c.beginPath(); c.ellipse(x, y - 6, w / 2.4, h / 3, 0, 0, 7); c.fill();
    });
  // whitecaps
  c.strokeStyle = "rgba(255,255,255,0.35)"; c.lineWidth = 2;
  for (let i = 0; i < 40; i++) { const x = (i * 211) % W, y = horizon + 30 + (i * 67) % 280;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + 26, y); c.stroke(); }
}
function runwayAhead(c, cx = 800, cy = 470, scale = 1) {
  c.save(); c.translate(cx, cy); c.scale(scale, scale);
  c.fillStyle = "#24303c"; c.beginPath();
  c.moveTo(-34, 150); c.lineTo(-9, -70); c.lineTo(9, -70); c.lineTo(34, 150); c.closePath(); c.fill();
  c.strokeStyle = "#fff"; c.lineWidth = 3; c.setLineDash([16, 14]);
  c.beginPath(); c.moveTo(0, 140); c.lineTo(0, -62); c.stroke(); c.setLineDash([]);
  c.fillStyle = "#ffd94d";
  for (let i = 0; i < 5; i++) { c.fillRect(-40 + i * 2, 130 - i * 42, 6, 6); c.fillRect(34 - i * 2, 130 - i * 42, 6, 6); }
  // target ring
  c.strokeStyle = "#7dff9a"; c.lineWidth = 5; c.beginPath(); c.ellipse(0, -86, 58, 20, 0, 0, 7); c.stroke();
  c.restore();
}
export function drawAircraft(c, x, y, s = 1, bank = 6, color = "#e8572a") {
  c.save(); c.translate(x, y); c.rotate(bank * Math.PI / 180); c.scale(s, s);
  c.fillStyle = "rgba(0,0,0,0.25)"; c.beginPath(); c.ellipse(6, 64, 120, 16, 0, 0, 7); c.fill();
  // wings
  c.fillStyle = color; c.beginPath();
  c.moveTo(-168, 18); c.lineTo(-30, -8); c.lineTo(30, -8); c.lineTo(168, 18); c.lineTo(150, 34); c.lineTo(-150, 34); c.closePath(); c.fill();
  c.fillStyle = "#fff"; c.fillRect(-168, 14, 34, 10); c.fillRect(134, 14, 34, 10);
  // fuselage
  const g = c.createLinearGradient(0, -40, 0, 40); g.addColorStop(0, "#f4f6f8"); g.addColorStop(1, "#9fb2c0");
  c.fillStyle = g; c.beginPath(); c.ellipse(0, 2, 34, 52, 0, 0, 7); c.fill();
  c.fillStyle = "#17324a"; c.beginPath(); c.ellipse(0, -24, 21, 24, 0, 0, 7); c.fill(); // canopy
  c.fillStyle = "#9fd8ff"; c.beginPath(); c.ellipse(-6, -32, 9, 12, -0.4, 0, 7); c.fill();
  // tail + prop blur
  c.fillStyle = color; c.beginPath(); c.moveTo(-52, 52); c.lineTo(0, 38); c.lineTo(52, 52); c.lineTo(40, 62); c.lineTo(-40, 62); c.closePath(); c.fill();
  c.strokeStyle = "rgba(240,240,240,0.55)"; c.lineWidth = 7;
  c.beginPath(); c.ellipse(0, -54, 62, 13, 0, 0, 7); c.stroke();
  c.fillStyle = "#222"; c.beginPath(); c.arc(0, -54, 9, 0, 7); c.fill();
  c.restore();
}
function hud(c, s) {
  rr(c, 18, 16, 1244, 58, 12, "rgba(8,18,30,0.78)", "rgba(140,200,255,0.5)");
  text(c, `ALT ${Math.round(s.alt)} ft`, 40, 54, 27, "#bfe9ff");
  text(c, `SPD ${Math.round(s.speed)} kt`, 300, 54, 27, "#bfe9ff");
  text(c, `HDG ${String(Math.round(s.heading)).padStart(3, "0")}°`, 540, 54, 27, "#bfe9ff");
  text(c, `FUEL ${Math.round(s.fuel)}%`, 790, 54, 27, s.fuel < 15 ? "#ff7a6b" : "#ffe9a8");
  text(c, `COLD ${Math.round(s.cold)}%`, 1010, 54, 27, "#9fffd0");
  // compass strip
  c.fillStyle = "rgba(255,255,255,0.15)"; c.fillRect(430, 86, 420, 24);
  for (let d = -60; d <= 60; d += 15) {
    const h = ((Math.round(s.heading) + d) % 360 + 360) % 360;
    text(c, h % 90 === 0 ? "NESW"[h / 90] : String(Math.round(h / 10)), 640 + d * 3.4, 105, 16, "#dff3ff", "center");
  }
  text(c, "▼", 640, 88, 16, "#ffd94d", "center");
}
export function drawFly(c, s, t = 0) {
  sky(c); islands(c);
  // lighthouse on the closing field, beam sweeping the squall
  c.save(); c.translate(955, 400);
  const beam = c.createLinearGradient(0, 0, -420, -120);
  beam.addColorStop(0, "rgba(255,240,170,0.55)"); beam.addColorStop(1, "rgba(255,240,170,0)");
  c.fillStyle = beam; c.beginPath(); c.moveTo(0, -58); c.lineTo(-430, -150); c.lineTo(-430, -30); c.closePath(); c.fill();
  c.fillStyle = "#e8e2d4"; c.fillRect(-9, -58, 18, 62);
  c.fillStyle = "#c93a2a"; c.fillRect(-9, -44, 18, 12); c.fillRect(-9, -20, 18, 12);
  c.fillStyle = "#ffe98a"; c.beginPath(); c.arc(0, -62, 8, 0, 7); c.fill();
  c.restore();
  runwayAhead(c, 815, 452, 1.15);
  drawFrontWall(c, 430, t);
  text(c, "STORM FRONT →", 70, 150, 30, "#ffdf6b");
  text(c, "eats a field every hour", 70, 184, 20, "#cfe6ff");
  text(c, "5 fields already eaten", 70, 212, 18, "#ff9a8a", "left", 600);
  // closing field marker over runway, countdown huge
  const left = Math.max(0, 25 - (s.clock - 62));
  rr(c, 660, 272, 400, 92, 10, "rgba(120,20,10,0.92)", "#ffb3a0");
  text(c, `⚠ ${s.sortie.field.toUpperCase()} CLOSING`, 860, 304, 26, "#fff", "center");
  text(c, `${String(Math.floor(left)).padStart(2, "0")}:${String(Math.round((left % 1) * 60)).padStart(2, "0")} TO CLOSURE · FIELD 6/12 · ${s.sortie.runway}m`, 860, 340, 21, "#ffe2d9", "center");
  // smoke trail: the wing is already scorched
  for (let i = 0; i < 9; i++) {
    c.fillStyle = `rgba(40,40,46,${0.34 - i * 0.032})`;
    c.beginPath(); c.arc(575 - i * 36, 512 + i * 7 + Math.sin(i * 1.7) * 7, 12 + i * 4.5, 0, 7); c.fill();
  }
  drawAircraft(c, 640, 520, 1.25, s.bank);
  rainSheet(c, t);
  // danger vignette: the sky is closing in from the edges too
  const vg = c.createRadialGradient(640, 360, 420, 640, 360, 860);
  vg.addColorStop(0, "rgba(160,20,10,0)"); vg.addColorStop(1, "rgba(160,20,10,0.34)");
  c.fillStyle = vg; c.fillRect(0, 0, W, H);
  hud(c, s);
  // title + contract
  rr(c, 18, 590, 620, 112, 12, "rgba(8,18,30,0.85)", "rgba(255,217,77,0.7)");
  text(c, "CLOSING SKY", 40, 632, 40, "#ffd94d");
  text(c, s.sortie.title, 40, 664, 20, "#fff");
  text(c, `${s.plane.name} · ${s.sortie.cargo} · wind ${s.wind}kt gust +${Math.round(s.gust)}`, 40, 690, 17, "#cfe6ff", "left", 600);
  // divert-or-push choice
  if (s.divertPrompt && !s.landed) {
    rr(c, 790, 566, 472, 136, 12, "rgba(30,16,8,0.92)", "#ffd94d");
    text(c, "DIVERT OR PUSH?", 1026, 600, 27, "#ffd94d", "center");
    text(c, "[P] PUSH — land in the squall, full pay", 1026, 632, 19, "#fff", "center");
    text(c, "[V] DIVERT — east to an open field, half pay", 1026, 660, 19, "#bfe9ff", "center");
    text(c, "the front does not negotiate", 1026, 688, 16, "#ffb3a0", "center", 600);
  }
  if (s.message) { rr(c, 330, 120, 620, 44, 10, "rgba(140,20,10,0.9)"); text(c, s.message, 640, 149, 21, "#fff", "center"); }
  if (s.landed) {
    rr(c, 390, 210, 500, 220, 16, "rgba(8,30,20,0.94)", "#7dff9a");
    text(c, `LANDED — GRADE ${s.landed.grade}`, 640, 272, 42, "#7dff9a", "center");
    text(c, `score ${s.landed.score}/100 · sink ${s.landed.sink} · ${s.landed.speed}kt`, 640, 314, 22, "#fff", "center");
    text(c, s.landed.grade === "F" ? "the strip kept the change. [Enter] board" : "delivered before the sky shut. [Enter] board", 640, 352, 20, "#cfe6ff", "center");
    text(c, `pay $${s.sortie.pay} · cold ${Math.round(s.cold)}% · fuel ${Math.round(s.fuel)}%`, 640, 390, 20, "#ffe9a8", "center");
  }
  text(c, "←→ roll · ↑↓ pitch · Shift/Ctrl throttle · P push · V divert · M map · B board", 640, 716, 16, "rgba(255,255,255,0.85)", "center", 600);
}
export function drawMap(c, s) {
  c.fillStyle = "#0d2b3a"; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 26; i++) { c.strokeStyle = "rgba(120,200,230,0.14)"; c.beginPath();
    c.moveTo(0, i * 30); c.bezierCurveTo(400, i * 30 + 18, 880, i * 30 - 18, W, i * 30); c.stroke(); }
  drawFrontWall(c, 330, 2);
  // teeth along the front line: it is eating, not passing
  c.fillStyle = "rgba(255,90,60,0.85)";
  for (let y = 110; y < H - 40; y += 46) {
    const x = 330 + Math.sin(y * 0.02 + 2) * 34;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + 34, y + 18); c.lineTo(x, y + 36); c.closePath(); c.fill();
  }
  text(c, "EATEN", 150, 330, 34, "#ff5a3c", "center");
  text(c, "no field behind", 150, 360, 17, "#ffb3a0", "center", 600);
  text(c, "the wall answers", 150, 382, 17, "#ffb3a0", "center", 600);
  rainSheet(c, 1.5, 70);
  text(c, "THE FRONT IS THE MAP", 640, 52, 40, "#ffd94d", "center");
  text(c, "12 fields · each closes on its countdown · fly mail, rescue, vaccine & lamp oil ahead of it", 640, 86, 20, "#cfe6ff", "center", 600);
  FIELDS.forEach((f, i) => {
    const st = fieldState(f, s.clock);
    const col = st.state === "CLOSED" ? "#5a6672" : st.state === "CLOSING" ? "#ff5a3c" : "#37d67a";
    c.fillStyle = "#2f7d5b"; c.beginPath(); c.ellipse(f.x + 60, f.y + 90, 62, 26, 0, 0, 7); c.fill();
    c.fillStyle = "#24303c"; c.fillRect(f.x + 18, f.y + 86, 84, 8);
    c.fillStyle = col; c.beginPath(); c.arc(f.x + 60, f.y + 62, 13, 0, 7); c.fill();
    text(c, st.state === "CLOSED" ? "✕" : "✈", f.x + 60, f.y + 68, 16, "#fff", "center");
    rr(c, f.x - 8, f.y + 112, 136, 44, 8, "rgba(6,16,26,0.88)", col);
    text(c, f.name, f.x + 60, f.y + 132, 16, "#fff", "center");
    text(c, st.state === "CLOSED" ? "CLOSED" : `${st.state} ${Math.round(st.left)}m`, f.x + 60, f.y + 151, 15, col, "center");
  });
  text(c, "← CLOSED behind the wall", 150, 690, 20, "#ff9a8a");
  text(c, "OPEN ahead — for now →", 1010, 690, 20, "#7dff9a");
}
function gauge(c, x, y, r, label, val, max, col) {
  c.fillStyle = "#101c28"; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  c.strokeStyle = "#8fb8cc"; c.lineWidth = 3; c.stroke();
  const a = Math.PI * 0.75 + (val / max) * Math.PI * 1.5;
  c.strokeStyle = col; c.lineWidth = 5; c.beginPath(); c.moveTo(x, y);
  c.lineTo(x + Math.cos(a) * (r - 12), y + Math.sin(a) * (r - 12)); c.stroke();
  text(c, label, x, y + r - 12, 15, "#cfe6ff", "center");
  text(c, String(Math.round(val)), x, y + 6, 24, "#fff", "center");
}
export function drawCockpit(c, s) {
  sky(c, 1); islands(c, 360); runwayAhead(c, 640, 400, 1.5);
  drawFrontWall(c, 300, 4);
  // canopy frame
  c.fillStyle = "#141e28";
  c.beginPath(); c.moveTo(0, 720); c.lineTo(0, 430); c.quadraticCurveTo(640, 330, 1280, 430);
  c.lineTo(1280, 720); c.closePath(); c.fill();
  c.strokeStyle = "#3c5a70"; c.lineWidth = 10;
  c.beginPath(); c.moveTo(0, 430); c.quadraticCurveTo(640, 330, 1280, 430); c.stroke();
  c.beginPath(); c.moveTo(210, 720); c.lineTo(330, 392); c.moveTo(1070, 720); c.lineTo(950, 392); c.stroke();
  rainSheet(c, 3, 90);
  text(c, "LANTERN ISLE CLOSING — 14 MIN", 640, 140, 30, "#ffdf6b", "center");
  // MASTER CAUTION banner: wing + radio already hurt
  rr(c, 470, 252, 340, 46, 9, "#c93a2a", "#ffd94d");
  text(c, "⚠ MASTER CAUTION", 640, 284, 27, "#fff", "center");
  hud(c, s);
  gauge(c, 300, 560, 78, "ALT ft", s.alt, 3000, "#7dff9a");
  gauge(c, 500, 560, 78, "SPD kt", s.speed, 200, "#ffd94d");
  gauge(c, 700, 560, 78, "FUEL %", s.fuel, 100, "#ff9a5a");
  gauge(c, 900, 560, 78, "WIND kt", s.wind + s.gust, 45, "#9fd8ff");
  // warning lights + damage
  const warn = [["GEAR", "#ffb020"], ["RADIO ✕", "#ff5a3c"], ["TANKS", "#ffb020"], ["WING ✕", "#ff5a3c"], ["ICE MELTING", "#9fd8ff"], ["STALL", "#ffb020"]];
  warn.forEach(([w, col], i) => { rr(c, 1020, 452 + i * 42, 150, 34, 7, col);
    text(c, "⚠ " + w, 1095, 476 + i * 42, 19, "#141414", "center"); });
  rr(c, 40, 452, 170, 238, 10, "rgba(255,255,255,0.07)", "#3c5a70");
  text(c, "6-PART DAMAGE", 125, 480, 17, "#ffd94d", "center");
  Object.entries(s.damage).forEach(([k, v], i) => {
    text(c, k.toUpperCase(), 56, 512 + i * 30, 15, "#cfe6ff");
    c.fillStyle = "#2a3a48"; c.fillRect(126, 500 + i * 30, 68, 10);
    c.fillStyle = v > 30 ? "#ff5a3c" : "#ffb020"; c.fillRect(126, 500 + i * 30, 68 * v / 100, 10);
  });
  const g = gradeLanding({ sink: 1.1, speed: 84, centre: 6, wind: 24 });
  rr(c, 430, 160, 420, 92, 12, "rgba(8,30,20,0.92)", "#7dff9a");
  text(c, `LAST LANDING: GRADE ${g.grade} · ${g.score}/100`, 640, 198, 24, "#7dff9a", "center");
  text(c, "sink 1.1 · 84kt · centre +6m · xwind 24kt", 640, 230, 18, "#fff", "center", 600);
  text(c, "crosswind 24kt — crab left, kick straight late", 640, 716, 18, "#ffe9a8", "center", 600);
}
export function drawBoard(c, s) {
  c.fillStyle = "#0e1c2a"; c.fillRect(0, 0, W, H);
  drawFrontWall(c, 120, 1);
  text(c, "CLOSING SKY — 48 SORTIES · 6 AIRCRAFT · 48 REFITS · 36 FEATS · 11 MECHANICS", 700, 44, 27, "#ffd94d", "center");
  text(c, "12 fields × MAIL / RESCUE / COLD-CHAIN / BEACON — pick one before its sky shuts  [↑↓ + Enter]", 700, 74, 18, "#cfe6ff", "center", 600);
  // 48-sortie board: 4 columns of 12, countable
  SORTIES.forEach((so, i) => {
    const col = Math.floor(i / 12), row = i % 12;
    const x = 150 + col * 274, y = 92 + row * 39;
    const hot = so.id === 23;
    rr(c, x, y, 262, 33, 7, hot ? "#7a2a10" : "rgba(255,255,255,0.07)", hot ? "#ffd94d" : "rgba(140,200,255,0.25)");
    text(c, `${so.id}. ${so.kind.replace("COLD-CHAIN", "COLD")} ${so.field}`, x + 8, y + 16, 12.5, hot ? "#ffe9a8" : "#fff");
    text(c, `${so.closesIn}m · $${so.pay}`, x + 254, y + 16, 13.5, "#9fd8ff", "right", 600);
    text(c, so.weather, x + 10, y + 29, 11.5, "#9db8cc", "left", 600);
  });
  // hangar strip: 6 aircraft + refits summary, countable
  rr(c, 168, 586, 1096, 118, 12, "rgba(255,255,255,0.06)", "rgba(255,217,77,0.6)");
  text(c, "HANGAR — 6 AIRCRAFT (click / 1-6):", 186, 614, 18, "#ffd94d");
  AIRCRAFT.forEach((a, i) => {
    const x = 186 + i * 182;
    drawAircraft(c, x + 72, 646, 0.34, 0, ["#e8572a", "#2a9de8", "#37d67a", "#b06be8", "#e8b02a", "#e82a6b"][i]);
    text(c, a.name, x + 72, 694, 13, "#fff", "center");
    text(c, `${a.speed}kt · stall ${a.stall}`, x + 72, 710, 12, "#9fd8ff", "center", 600);
  });
  text(c, `REFITS ${COUNTS.refits}: Storm Glass · Long Tanks · Flaps · Armored Belly · Ice Box · Beacon · Lightning Braid · Swell Skids — Mk.1-6 each`, 700, 578, 15, "#cfe6ff", "center", 600);
}
export function drawTitle(c, s) { drawFly(c, s, 0); }
export { FEATS, MECHANICS };
