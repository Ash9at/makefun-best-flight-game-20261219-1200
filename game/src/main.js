// CLOSING SKY — the front eats a field every hour; you fly mail and
// rescue ahead of it. 48 sorties, 6 aircraft, 48 refits, 36 feats, 11 mechanics.
import { SORTIES, AIRCRAFT, REFITS, FEATS, MECHANICS, COUNTS } from "./data.js";
import { newFlight, stepFlight, divert, selfTest } from "./engine.js";
import { drawFly, drawMap, drawCockpit, drawBoard } from "./render.js";
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
let state = newFlight(23, 3);
let screen = "fly", selected = 23, last = performance.now();
const keys = {};
const params = new URLSearchParams(location.search);
const shot = params.get("shot");
if (shot) { screen = shot; state.divertPrompt = true; }
addEventListener("keydown", e => {
  keys[e.key.toLowerCase()] = true;
  if (e.key === "m" || e.key === "M") screen = screen === "map" ? "fly" : "map";
  if (e.key === "b" || e.key === "B") screen = "board";
  if (e.key === "c" || e.key === "C") screen = "cockpit";
  if (e.key === "p" || e.key === "P") { state.divertPrompt = false; state.message = "PUSHING — squall landing, full pay."; }
  if (e.key === "v" || e.key === "V") divert(state);
  if (screen === "board" && e.key === "ArrowDown") selected = Math.min(48, selected + 1);
  if (screen === "board" && e.key === "ArrowUp") selected = Math.max(1, selected - 1);
  if (e.key >= "1" && e.key <= "6") state = newFlight(selected, Number(e.key) - 1);
  if (e.key === "Enter") { state = newFlight(selected, state.aircraftId); screen = "fly"; }
  if (["ArrowUp", "ArrowDown", " "].includes(e.key)) e.preventDefault();
});
addEventListener("keyup", e => { keys[e.key.toLowerCase()] = false; });
canvas.addEventListener("click", e => {
  const r = canvas.getBoundingClientRect();
  const x = (e.clientX - r.left) * 1280 / r.width, y = (e.clientY - r.top) * 720 / r.height;
  if (screen === "board") {
    SORTIES.forEach((so, i) => { const col = Math.floor(i / 12), row = i % 12;
      if (x > 150 + col * 274 && x < 412 + col * 274 && y > 92 + row * 39 && y < 125 + row * 39) selected = so.id; });
    AIRCRAFT.forEach((a, i) => { if (x > 186 + i * 182 && x < 368 + i * 182 && y > 620) state = newFlight(selected, i); });
  } else if (x > 790 && y > 566) { if (y < 640) state.divertPrompt = false; else divert(state); }
});
function input() {
  return {
    roll: (keys["arrowright"] || keys["d"] ? 1 : 0) - (keys["arrowleft"] || keys["a"] ? 1 : 0),
    pitch: (keys["arrowup"] || keys["w"] ? 1 : 0) - (keys["arrowdown"] || keys["s"] ? 1 : 0),
    throttle: (keys["shift"] ? 1 : 0) - (keys["control"] ? 1 : 0),
  };
}
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!shot && screen === "fly") stepFlight(state, input(), dt);
  if (screen === "map") drawMap(ctx, state);
  else if (screen === "cockpit") drawCockpit(ctx, state);
  else if (screen === "board") drawBoard(ctx, state);
  else drawFly(ctx, state, now / 900);
  if (!shot) requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
// Exposed for the self-test page and curious pilots.
window.CLOSING_SKY = { SORTIES, AIRCRAFT, REFITS, FEATS, MECHANICS, COUNTS, selfTest };
console.log("CLOSING SKY", COUNTS, selfTest().filter(t => !t.pass));
