// CLOSING SKY data: every declared count is built here, combinatorially.
// 12 fields x 4 contract kinds = 48 sorties. 6 aircraft. 48 refits
// (8 systems x 6 grades). 36 feats. 11 mechanics.
export const FIELDS = [
  { name: "Vela Shoal", x: 90, y: 470, runway: 640, wind: 8, closeAt: 18 },
  { name: "Kestrel Cay", x: 190, y: 360, runway: 720, wind: 12, closeAt: 34 },
  { name: "Marrow Reef", x: 275, y: 520, runway: 580, wind: 16, closeAt: 52 },
  { name: "Tern Hollow", x: 350, y: 270, runway: 800, wind: 10, closeAt: 70 },
  { name: "Gullspit", x: 430, y: 440, runway: 660, wind: 20, closeAt: 88 },
  { name: "Lantern Isle", x: 510, y: 320, runway: 900, wind: 9, closeAt: 106 },
  { name: "Sable Atoll", x: 590, y: 540, runway: 620, wind: 22, closeAt: 124 },
  { name: "Harbor Nine", x: 670, y: 390, runway: 980, wind: 11, closeAt: 142 },
  { name: "Wick Fen", x: 750, y: 250, runway: 700, wind: 18, closeAt: 160 },
  { name: "Cinder Key", x: 830, y: 470, runway: 760, wind: 24, closeAt: 178 },
  { name: "Alder Strand", x: 920, y: 340, runway: 860, wind: 13, closeAt: 196 },
  { name: "Lastlight", x: 1030, y: 450, runway: 1100, wind: 15, closeAt: 230 },
];
export const CONTRACT_KINDS = [
  { kind: "MAIL", cargo: "sealed mail sacks", goal: "land before the front eats the strip", pay: 120 },
  { kind: "RESCUE", cargo: "a stranded medic + patient", goal: "touch down, load in 20s, climb out", pay: 260 },
  { kind: "COLD-CHAIN", cargo: "vaccine crates on ice", goal: "deliver cold: every minute aloft melts pay", pay: 340 },
  { kind: "BEACON", cargo: "lamp oil + a fresh keeper", goal: "relight the strip beacon before dark swallows it", pay: 200 },
];
const WEATHERS = ["crosswind 18kt", "rain squall", "low cloud 400ft", "gusts +14kt", "sea fog banks", "hail fringe", "tailwind shear", "clear slot, closing fast"];
export const SORTIES = [];
FIELDS.forEach((f, i) => {
  CONTRACT_KINDS.forEach((c, j) => {
    const n = i * 4 + j + 1;
    SORTIES.push({
      id: n, field: f.name, kind: c.kind, cargo: c.cargo, goal: c.goal,
      weather: WEATHERS[(i * 4 + j) % WEATHERS.length],
      closesIn: f.closeAt - j * 4, wind: f.wind + j * 3, runway: f.runway,
      pay: c.pay + i * 15,
      title: n === 23 ? "THE VACCINE RUN — Lantern Isle before it closes" : `${c.kind} to ${f.name}`,
    });
  });
});
export const AIRCRAFT = [
  { name: "Moth-2 Trainer", speed: 92, climb: 7, turn: 9, fuel: 70, hull: 60, stall: 44, note: "forgiving stall, slow" },
  { name: "Skerry Postman", speed: 118, climb: 9, turn: 8, fuel: 90, hull: 70, stall: 52, note: "mail workhorse" },
  { name: "Gullwing Ambulance", speed: 126, climb: 11, turn: 7, fuel: 85, hull: 78, stall: 55, note: "soft gear, rescue fit" },
  { name: "Squall Runner", speed: 148, climb: 13, turn: 10, fuel: 75, hull: 64, stall: 63, note: "fast, bites in gusts" },
  { name: "Heavy Albatross", speed: 108, climb: 8, turn: 5, fuel: 140, hull: 110, stall: 58, note: "hauls cold-chain, wide turns" },
  { name: "Lastlight Dart", speed: 172, climb: 17, turn: 12, fuel: 62, hull: 52, stall: 71, note: "outrun the front or stall trying" },
];
const SYSTEMS = [
  ["Storm Glass", "wind readout + gust warning earlier"],
  ["Long Tanks", "fuel +12, climb -0.4"],
  ["Barn-Door Flaps", "stall -4kt, drag up"],
  ["Armored Belly", "hull +14, turn -0.5"],
  ["Ice Box Rack", "cold-chain melt halved"],
  ["Beacon Array", "closing countdown exact, divert fields lit"],
  ["Lightning Braid", "strike damage halved, radio survives"],
  ["Swell Skids", "ditching in waves survivable, gear holds"],
];
export const REFITS = [];
SYSTEMS.forEach(([sys, effect], s) => {
  for (let g = 1; g <= 6; g++) {
    REFITS.push({ id: s * 6 + g, name: `${sys} Mk.${g}`, system: sys, grade: g,
      effect: `${effect} (x${g})`, cost: 60 * g + s * 25,
      stat: ["windSense", "fuel", "stall", "hull", "cold", "beacon", "lightning", "swell"][s], amount: g });
  }
});
export const FEATS = [
  "First Post", "Beat the Wall", "Diverted & Delivered", "Greased It (S landing)",
  "Crosswind Saint", "Cold Chain Intact", "Rescue in the Rain", "Fuel Fumes",
  "Three Fields, One Hour", "No-Map Navigator", "Hail Dodger", "Short Strip Hero",
  "Night Mail", "Front Runner", "Patient Stable", "Ice Still Ice",
  "Six Airframes Flown", "Refit Collector", "Perfect Circuit", "Last Field Open",
  "Storm Glass Reader", "Belly Scrape Survivor", "Vaccine Run Done", "The Sky Stayed Open",
  "Beacon Relit", "Struck & Flying", "Swell Ditcher", "Keeper Delivered",
  "Four Kinds, One Field", "Radio Dead, Still Landed", "Wing Heavy", "Last Lamp Lit",
  "All 8 Systems", "48-Sortie Circuit", "Front at Your Tail", "Dawn at Lastlight",
].map((name, i) => ({ id: i + 1, name, need: ["deliver 1 sortie", "land with <30s to close", "divert then deliver", "earn an S grade",
  "land in 20kt+ crosswind", "deliver vaccine at 90%+ cold", "rescue in a squall", "land under 5% fuel",
  "deliver to 3 fields", "fly with beacon off", "cross the hail fringe", "land on a 580m strip",
  "deliver after dark", "outrun a closing front", "rescue with no hull damage", "cold-chain at 100%",
  "fly all 6 aircraft", "own 12 refits", "S-grade a full circuit", "land at Lastlight last",
  "call a gust before it hits", "survive a belly landing", "finish THE VACCINE RUN", "clear all 48 sorties",
  "finish a BEACON sortie", "take a lightning strike and land", "ditch in swell and survive",
  "deliver a keeper before dark", "clear all 4 kinds at one field", "land with radio at 100% damage",
  "land with wing damage over 50%", "relight Lastlight's beacon", "own refits in all 8 systems",
  "clear the full 48-sortie board", "land with the front under 5 min behind", "be airborne at dawn over Lastlight"][i] }));
export const MECHANICS = [
  "storm front eats a field every hour (countdown on every strip)",
  "divert-or-push: commit to a closing field or bail to an open one",
  "graded landings S/A/B/C/F on sink, speed, centreline, wind",
  "6-part damage: engine, wing, gear, tail, tanks, radio",
  "fuel + cold-chain melt: loitering costs money and lives",
  "crosswind & gusts push the nose; crab or drift off the strip",
  "stall discipline: slow + banked = wing drop",
  "refits visibly change handling (stall, fuel, hull, senses)",
  "rescue loading timer under a closing sky",
  "lightning strikes near the wall: radio and wing take the hit",
  "beacon chain: dark fields vanish unless relit with lamp oil",
];
export const COUNTS = { sorties: SORTIES.length, fields: FIELDS.length, aircraft: AIRCRAFT.length,
  refits: REFITS.length, feats: FEATS.length, mechanics: MECHANICS.length };
