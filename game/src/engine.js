// Flight model + front + landing grade. Pure functions where possible.
import { FIELDS, AIRCRAFT, SORTIES } from "./data.js";
export function fieldState(field, clockMin) {
  const left = field.closeAt - clockMin;
  if (left <= 0) return { state: "CLOSED", left: 0 };
  if (left <= 25) return { state: "CLOSING", left };
  return { state: "OPEN", left };
}
export function gradeLanding({ sink, speed, centre, wind }) {
  let score = 100 - Math.abs(sink) * 9 - Math.max(0, speed - 78) * 0.9
    - Math.abs(centre) * 1.6 - Math.max(0, wind - 14) * 0.8;
  score = Math.max(0, Math.round(score));
  const grade = score >= 92 ? "S" : score >= 80 ? "A" : score >= 64 ? "B" : score >= 45 ? "C" : "F";
  return { score, grade };
}
export function newFlight(sortieId = 23, aircraftId = 3) {
  const sortie = SORTIES[sortieId - 1], plane = AIRCRAFT[aircraftId];
  return {
    screen: "fly", sortie, plane, aircraftId,
    alt: 1450, speed: 118, heading: 274, pitch: -2, bank: 6, throttle: 0.62,
    fuel: 68, cold: 94, clock: 62, dist: 2.4, centre: 4,
    damage: { engine: 18, wing: 34, gear: 8, tail: 12, tanks: 22, radio: 46 },
    divertPrompt: true, message: "", landed: null, earned: [],
    wind: sortie.wind, gust: 9,
  };
}
export function stepFlight(s, input, dt) {
  if (s.landed) return s;
  const p = s.plane;
  s.throttle = clamp(s.throttle + (input.throttle || 0) * dt * 0.5, 0, 1);
  s.pitch = clamp(s.pitch + (input.pitch || 0) * dt * 14, -16, 14);
  s.bank = clamp(s.bank + ((input.roll || 0) * 46 - s.bank * 0.7) * dt, -52, 52);
  const targetSpeed = 42 + s.throttle * (p.speed + 38) - s.pitch * 2.1;
  s.speed += (targetSpeed - s.speed) * Math.min(1, dt * 0.7);
  s.heading = (s.heading + s.bank * dt * 0.55 + 360) % 360;
  const sink = (s.pitch * 1.55 - (s.speed - p.stall) * 0.045 + 1.2);
  s.alt = Math.max(0, s.alt + sink * dt * 14);
  s.centre = clamp(s.centre + (s.wind * 0.16 - s.bank * 0.10) * dt, -40, 40);
  s.dist = Math.max(0, s.dist - s.speed * dt / 3600 * 6);
  s.fuel = Math.max(0, s.fuel - dt * (0.35 + s.throttle * 0.8));
  if (s.sortie.kind === "COLD-CHAIN") s.cold = Math.max(0, s.cold - dt * 0.55);
  s.clock += dt * 0.9; // front time runs fast: a field an hour, felt in minutes
  s.gust = 7 + Math.sin(s.clock * 1.7) * 5;
  // Lightning near the wall: the closer the field is to closing, the
  // likelier a strike fries radio/wing. Deterministic on the front clock.
  const minsLeft = s.sortie.closesIn - (s.clock - 62);
  s.strike = minsLeft < 30 && Math.sin(s.clock * 12.9898) > 0.995;
  if (s.strike) {
    s.damage.radio = Math.min(100, s.damage.radio + 9);
    s.damage.wing = Math.min(100, s.damage.wing + 5);
    s.message = "LIGHTNING STRIKE — radio fried, wing scorched!";
  }
  else if (s.speed < p.stall && Math.abs(s.bank) > 18) { s.message = "STALL — wing dropping! Nose down, wings level."; s.alt = Math.max(0, s.alt - dt * 160); }
  else if (s.fuel < 12) s.message = "FUEL LOW — divert field lit to the east.";
  else s.message = "";
  if (s.alt <= 2 && s.dist < 0.35) {
    const g = gradeLanding({ sink, speed: s.speed, centre: s.centre, wind: s.wind });
    s.landed = { ...g, sink: sink.toFixed(1), speed: Math.round(s.speed) };
    if (g.grade !== "F") s.earned.push("Beat the Wall");
  }
  return s;
}
export function divert(s) {
  const open = FIELDS.map(f => ({ f, st: fieldState(f, s.clock) })).filter(x => x.st.state === "OPEN");
  const next = open[0] ? open[0].f : FIELDS[FIELDS.length - 1];
  s.sortie = { ...s.sortie, field: next.name, title: `DIVERTED — ${s.sortie.kind} to ${next.name}` };
  s.dist = 3.1; s.divertPrompt = false; s.alt = Math.max(s.alt, 900);
  s.message = `Diverting to ${next.name} — ${open.length} fields still open.`;
  return s;
}
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export function selfTest() {
  const out = [];
  const ok = (name, cond) => out.push({ name, pass: !!cond });
  ok("48 sorties", SORTIES.length === 48);
  ok("12 fields", FIELDS.length === 12);
  ok("6 aircraft distinct speed", new Set(AIRCRAFT.map(a => a.speed)).size === 6);
  ok("front closes fields", fieldState(FIELDS[0], 999).state === "CLOSED" && fieldState(FIELDS[11], 0).state === "OPEN");
  ok("S grade exists", gradeLanding({ sink: 0.4, speed: 72, centre: 1, wind: 10 }).grade === "S");
  ok("F grade exists", gradeLanding({ sink: 7, speed: 130, centre: 30, wind: 30 }).grade === "F");
  const s = newFlight(23, 3); stepFlight(s, { pitch: -0.2 }, 0.5);
  ok("flight steps", s.speed > 0 && s.clock > 62);
  ok("vaccine sortie is 23", SORTIES[22].title.includes("VACCINE"));
  ok("4 contract kinds", new Set(SORTIES.map(x => x.kind)).size === 4);
  return out;
}
