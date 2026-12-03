// Logica del gioco, senza DOM: regole, livelli, generazione casuale.
// Viene usata sia dalla pagina sia dai test (node --test).

export const ROWS = 3;
export const COLS = 10;

// Geometria della pianta (unità SVG). Un banco occupa una cella.
export const GEOM = {
  width: 720,
  height: 500,
  wall: 20, // spessore muri
  originX: 60, // x della prima colonna
  originY: 160, // y della prima fila
  cellW: 60, // banchi affiancati: larghezza cella = larghezza banco
  deskH: 40,
  rowPitch: 110, // distanza tra le file (banco + sedia + corridoio)
  lim: { x: 360, y: 30, w: 200 }, // LIM appesa al muro in alto
  limMaxAngle: 58, // oltre questo angolo (gradi) la LIM non si vede
};

export const GROUPS = [
  { name: 'rossi', fill: '#e5484d', symbol: '★' },
  { name: 'blu', fill: '#3e7bfa', symbol: '●' },
  { name: 'verdi', fill: '#30a46c', symbol: '▲' },
  { name: 'arancioni', fill: '#f76b15', symbol: '■' },
  { name: 'viola', fill: '#8e4ec6', symbol: '◆' },
];

export const OBSTACLE_TYPES = [
  { type: 'pilastro', label: 'Pilastro' },
  { type: 'armadio', label: 'Armadio' },
  { type: 'cestino', label: 'Cestino' },
  { type: 'pianta', label: 'Pianta' },
];

// groups: dimensione di ogni gruppo di chiacchieroni (stesso colore)
// obstacles: ostacoli dentro le file; free: celle libere rimaste
export const LEVELS = [
  { title: 'Primo giorno', groups: [3], obstacles: 0, free: 8 },
  { title: 'Lunedì mattina', groups: [3, 2], obstacles: 0, free: 7 },
  { title: 'Dopo la ricreazione', groups: [3, 3], obstacles: 1, free: 6 },
  { title: 'Giorno di pioggia', groups: [4, 3], obstacles: 1, free: 5 },
  { title: 'Prima delle vacanze', groups: [3, 3, 2], obstacles: 2, free: 4 },
  { title: 'Il giorno dopo la gita', groups: [4, 3, 3], obstacles: 2, free: 4 },
  { title: 'Carnevale', groups: [4, 4, 3, 2], obstacles: 3, free: 3 },
  { title: 'Ultimo giorno di scuola', groups: [5, 4, 3, 3, 2], obstacles: 3, free: 3 },
];

const NAMES = [
  'Alice', 'Andrea', 'Anna', 'Aurora', 'Beatrice', 'Bianca', 'Camilla', 'Carlo',
  'Chiara', 'Cristian', 'Davide', 'Diego', 'Elena', 'Emma', 'Enea', 'Edoardo',
  'Federico', 'Filippo', 'Francesco', 'Gabriele', 'Giada', 'Ginevra', 'Giorgia',
  'Giulia', 'Greta', 'Irene', 'Leonardo', 'Lorenzo', 'Luca', 'Ludovica', 'Marco',
  'Martina', 'Matilde', 'Matteo', 'Mattia', 'Nicolò', 'Noemi', 'Pietro', 'Rebecca',
  'Riccardo', 'Samuele', 'Sara', 'Sofia', 'Tommaso', 'Vittoria', 'Zoe',
];

// ---------- numeri casuali riproducibili ----------

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle(arr, rng) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function randomSeed() {
  return Math.floor(Math.random() * 1e9);
}

// ---------- geometria ----------

export function cellX(c) {
  return GEOM.originX + c * GEOM.cellW;
}
export function cellY(r) {
  return GEOM.originY + r * GEOM.rowPitch;
}

// Celle da cui la LIM si vede troppo di sbieco: lì non si può mettere un banco.
export function blindCells() {
  const out = [];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const dx = cellX(c) + GEOM.cellW / 2 - GEOM.lim.x;
      const dy = cellY(r) + GEOM.deskH / 2 - GEOM.lim.y;
      const angle = (Math.atan2(Math.abs(dx), dy) * 180) / Math.PI;
      if (angle > GEOM.limMaxAngle) out.push({ r, c });
    }
  }
  return out;
}

// ---------- regole ----------

// Restituisce una griglia ROWS x COLS con null | {kind:'obstacle'|'blind'} | {kind:'desk', desk}
export function buildGrid(level, desks) {
  const grid = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
  for (const b of level.blind) grid[b.r][b.c] = { kind: 'blind' };
  for (const o of level.obstacles) grid[o.r][o.c] = { kind: 'obstacle', obstacle: o };
  for (const d of desks) grid[d.r][d.c] = { kind: 'desk', desk: d };
  return grid;
}

// Due bambini dello stesso colore chiacchierano se sono nella stessa fila
// e tra loro non c'è un altro banco (le celle vuote non bastano).
// Un ostacolo (pilastro, armadio...) li separa.
export function findTalkers(level, desks) {
  const grid = buildGrid(level, desks);
  const pairs = [];
  for (let r = 0; r < ROWS; r++) {
    let prev = null;
    for (let c = 0; c < COLS; c++) {
      const cell = grid[r][c];
      if (!cell || cell.kind === 'blind') continue;
      if (cell.kind === 'obstacle') {
        prev = null;
        continue;
      }
      const d = cell.desk;
      if (prev && d.group !== null && prev.group === d.group) pairs.push([prev.id, d.id]);
      prev = d;
    }
  }
  return pairs;
}

export function canPlace(level, desks, deskId, r, c) {
  if (r < 0 || r >= ROWS || c < 0 || c >= COLS) return false;
  const cell = buildGrid(level, desks)[r][c];
  if (!cell) return true;
  return cell.kind === 'desk' && cell.desk.id === deskId;
}

// ---------- generazione ----------

export function levelParams(levelNum) {
  const i = Math.min(Math.max(levelNum, 1), LEVELS.length) - 1;
  return LEVELS[i];
}

function availableCells(blind, obstacles) {
  const taken = new Set([...blind, ...obstacles].map((x) => x.r * COLS + x.c));
  const out = [];
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++) if (!taken.has(r * COLS + c)) out.push({ r, c });
  return out;
}

// Sequenze di celle occupate in cui i vicini "si parlano" (file spezzate dagli ostacoli).
function sequences(occupied, obstacles) {
  const obst = new Set(obstacles.map((o) => o.r * COLS + o.c));
  const occ = new Set(occupied.map((x) => x.r * COLS + x.c));
  const seqs = [];
  for (let r = 0; r < ROWS; r++) {
    let cur = [];
    for (let c = 0; c < COLS; c++) {
      if (obst.has(r * COLS + c)) {
        if (cur.length) seqs.push(cur);
        cur = [];
      } else if (occ.has(r * COLS + c)) cur.push({ r, c });
    }
    if (cur.length) seqs.push(cur);
  }
  return seqs;
}

// Cerca una disposizione valida (nessuna chiacchiera). Serve a garantire che il livello sia risolvibile.
export function solveArrangement(rng, avail, obstacles, counts, calm, tries = 400) {
  const n = counts.reduce((a, b) => a + b, 0) + calm;
  if (n > avail.length) return null;
  for (let t = 0; t < tries; t++) {
    const occupied = shuffle(avail.slice(), rng).slice(0, n);
    const left = counts.slice();
    let calmLeft = calm;
    const placement = [];
    let ok = true;
    for (const seq of sequences(occupied, obstacles)) {
      let prev = null;
      for (const cell of seq) {
        // Peso: i gruppi con più bambini rimasti vanno piazzati prima.
        const options = [];
        left.forEach((k, g) => {
          if (k > 0 && g !== prev) options.push({ g, w: k * k });
        });
        if (calmLeft > 0) options.push({ g: null, w: calmLeft });
        if (!options.length) {
          ok = false;
          break;
        }
        const tot = options.reduce((a, o) => a + o.w, 0);
        let x = rng() * tot;
        let pick = options[options.length - 1];
        for (const o of options) {
          if ((x -= o.w) <= 0) {
            pick = o;
            break;
          }
        }
        if (pick.g === null) calmLeft--;
        else left[pick.g]--;
        placement.push({ ...cell, group: pick.g });
        prev = pick.g;
      }
      if (!ok) break;
    }
    if (ok) return placement;
  }
  return null;
}

// Disposizione iniziale "classica": file compatte e centrate, i chiacchieroni seduti vicini.
function initialArrangement(rng, avail, counts, calm) {
  const n = counts.reduce((a, b) => a + b, 0) + calm;
  const byRow = Array.from({ length: ROWS }, () => []);
  for (const a of avail) byRow[a.r].push(a);
  // distribuisci n banchi sulle file, in proporzione allo spazio
  const per = byRow.map(() => 0);
  for (let i = 0; i < n; i++) {
    let best = -1;
    for (let r = 0; r < ROWS; r++) {
      if (per[r] >= byRow[r].length) continue;
      if (best < 0 || byRow[r].length - per[r] > byRow[best].length - per[best]) best = r;
    }
    per[best]++;
  }
  const slots = [];
  byRow.forEach((cells, r) => {
    const start = Math.floor((cells.length - per[r]) / 2);
    slots.push(...cells.slice(start, start + per[r]));
  });
  // blocchi: ogni gruppo seduto insieme (a volte spezzato in due), i tranquilli sparsi
  const items = [];
  counts.forEach((k, g) => {
    if (k >= 4 && rng() < 0.5) {
      const h = Math.floor(k / 2);
      items.push(Array(h).fill(g), Array(k - h).fill(g));
    } else items.push(Array(k).fill(g));
  });
  for (let i = 0; i < calm; i++) items.push([null]);
  const order = shuffle(items, rng).flat();
  return slots.map((s, i) => ({ ...s, group: order[i] }));
}

export function generateLevel(levelNum, seed) {
  const p = levelParams(levelNum);
  const rng = mulberry32(seed);
  const blind = blindCells();
  for (let attempt = 0; attempt < 200; attempt++) {
    const candidates = shuffle(availableCells(blind, []), rng);
    const obstacles = candidates.slice(0, p.obstacles).map((x) => ({
      ...x,
      type: OBSTACLE_TYPES[Math.floor(rng() * OBSTACLE_TYPES.length)].type,
    }));
    const avail = availableCells(blind, obstacles);
    const n = avail.length - p.free;
    const counts = p.groups.slice();
    const calm = n - counts.reduce((a, b) => a + b, 0);
    if (calm < 0) continue;
    const level = { num: levelNum, seed, title: p.title, blind, obstacles };

    const solution = solveArrangement(rng, avail, obstacles, counts, calm);
    if (!solution) continue;

    const start = initialArrangement(rng, avail, counts, calm);
    const names = shuffle(NAMES.slice(), rng);
    const desks = start.map((s, i) => ({ id: i, name: names[i % names.length], ...s }));
    const minTalk = Math.max(2, Math.min(counts.length + 1, 4));
    if (findTalkers(level, desks).length < minTalk) continue;

    return { level, desks, solution };
  }
  throw new Error(`Impossibile generare il livello ${levelNum} (seed ${seed})`);
}
