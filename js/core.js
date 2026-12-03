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
  // cattedra + sedia della maestra: davanti a destra, vicino alle finestre, fuori dalla vista della LIM
  cattedra: { x: 570, y: 40, w: 120, h: 70 },
  outside: 100, // spazio fuori dal muro sinistro, per il corridoio e la porta che si apre verso l'esterno
  inner: { x0: 20, y0: 20, x1: 700, y1: 480 }, // pavimento (dentro i muri)
};

// Ingombro di un banco con la sua sedia, relativo all'angolo della cella.
// Il corridoio tra le file (rowPitch - h = 50) è più stretto di un banco con sedia:
// per cambiare fila serve la casella libera sopra o sotto.
export const FOOT = { dx: 2, w: 56, h: 60 };
// Corsia davanti alla prima fila, dove un banco può scivolare di lato.
export const FRONT_Y = GEOM.originY - FOOT.h - 2;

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
  // una sola per classe: occupa il posto di un banco, girata di lato rispetto alle sedie degli alunni
  { type: 'sostegno', label: 'Sedia di sostegno' },
];

// groups: dimensione di ogni gruppo di chiacchieroni (stesso colore)
// obstacles: ostacoli dentro le file; free: celle libere rimaste
export const LEVELS = [
  { title: 'Primo giorno', groups: [3], obstacles: 0, free: 8, scramble: 6, talk: 0.5, minPar: 2 },
  { title: 'Lunedì mattina', groups: [3, 2], obstacles: 0, free: 7, scramble: 8, talk: 0.5, minPar: 2 },
  { title: 'Dopo la ricreazione', groups: [3, 3], obstacles: 1, free: 6, scramble: 10, talk: 0.5, minPar: 3 },
  { title: 'Giorno di pioggia', groups: [4, 3], obstacles: 1, free: 5, scramble: 12, talk: 0.55, minPar: 3 },
  { title: 'Prima delle vacanze', groups: [3, 3, 2], obstacles: 2, free: 4, scramble: 14, talk: 0.55, minPar: 4 },
  { title: 'Il giorno dopo la gita', groups: [4, 3, 3], obstacles: 2, free: 4, scramble: 16, talk: 0.6, minPar: 4 },
  { title: 'Carnevale', groups: [4, 4, 3, 2], obstacles: 3, free: 3, scramble: 18, talk: 0.6, minPar: 5 },
  { title: 'Ultimo giorno di scuola', groups: [5, 4, 3, 3, 2], obstacles: 3, free: 3, scramble: 20, talk: 0.6, minPar: 5 },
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

// ---------- fisica: i banchi scivolano, non volano ----------

function overlap(a, b) {
  return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
}

function footRect(x, y) {
  return { x: x + FOOT.dx, y, w: FOOT.w, h: FOOT.h };
}

// Tutto ciò contro cui un banco può urtare (tranne sé stesso).
export function buildWorld(level, desks, excludeId) {
  const rects = [GEOM.cattedra];
  for (const o of level.obstacles) rects.push({ x: cellX(o.c), y: cellY(o.r), w: GEOM.cellW, h: FOOT.h });
  for (const d of desks) if (d.id !== excludeId) rects.push(footRect(cellX(d.c), cellY(d.r)));
  return { rects };
}

export function isFree(world, x, y) {
  const f = footRect(x, y);
  const b = GEOM.inner;
  if (f.x < b.x0 || f.y < b.y0 || f.x + f.w > b.x1 || f.y + f.h > b.y1) return false;
  return !world.rects.some((r) => overlap(f, r));
}

const STEP = 2;
const LANES_X = Array.from({ length: COLS }, (_, c) => cellX(c));
const LANES_Y = [FRONT_Y, ...Array.from({ length: ROWS }, (_, r) => cellY(r))];

// Se il banco è bloccato, prova ad allinearlo al varco più vicino (aiuto alla mira).
function nudge(world, x, y, axis, amount) {
  const cur = axis === 'x' ? x : y;
  const lanes = axis === 'x' ? LANES_X : LANES_Y;
  let best = null;
  for (const l of lanes) if (best === null || Math.abs(l - cur) < Math.abs(best - cur)) best = l;
  const d = best - cur;
  if (Math.abs(d) < 0.01 || Math.abs(d) > 30) return null;
  const s = Math.sign(d) * Math.min(Math.abs(d), amount);
  const nx = axis === 'x' ? x + s : x;
  const ny = axis === 'y' ? y + s : y;
  return isFree(world, nx, ny) ? { x: nx, y: ny } : null;
}

// Fa scivolare il banco da pos verso target fermandosi agli ostacoli.
export function slide(world, pos, target) {
  let { x, y } = pos;
  for (let i = 0; i < 3000; i++) {
    const dx = target.x - x;
    const dy = target.y - y;
    const len = Math.hypot(dx, dy);
    if (len < 0.01) return { x: target.x, y: target.y };
    const s = Math.min(STEP, len);
    const sx = (dx / len) * s;
    const sy = (dy / len) * s;
    let moved = false;
    if (Math.abs(sx) > 1e-6) {
      if (isFree(world, x + sx, y)) {
        x += sx;
        moved = true;
      } else {
        const n = nudge(world, x, y, 'y', Math.abs(sx));
        if (n) {
          ({ x, y } = n);
          moved = true;
        }
      }
    }
    if (Math.abs(sy) > 1e-6) {
      if (isFree(world, x, y + sy)) {
        y += sy;
        moved = true;
      } else {
        const n = nudge(world, x, y, 'x', Math.abs(sy));
        if (n) {
          ({ x, y } = n);
          moved = true;
        }
      }
    }
    if (!moved) break;
  }
  return { x, y };
}

// Casella in cui il banco "cade" se lo lasci in pos: la più vicina raggiungibile in scivolata.
export function findSnap(level, desks, deskId, pos, maxDist = 75) {
  const world = buildWorld(level, desks, deskId);
  const cands = [];
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++) {
      if (!canPlace(level, desks, deskId, r, c)) continue;
      const dist = Math.hypot(cellX(c) - pos.x, cellY(r) - pos.y);
      if (dist <= maxDist) cands.push({ r, c, dist });
    }
  cands.sort((a, b) => a.dist - b.dist);
  for (const cand of cands) {
    const t = { x: cellX(cand.c), y: cellY(cand.r) };
    const end = slide(world, pos, t);
    if (Math.abs(end.x - t.x) < 0.5 && Math.abs(end.y - t.y) < 0.5) return { r: cand.r, c: cand.c };
  }
  return null;
}

// ---------- modello a caselle equivalente (per generatore e test) ----------

// Colonne della prima fila da cui un banco può uscire nella corsia davanti (la cattedra chiude le altre).
export const FRONT_COLS = LANES_X.map((x, c) => (isFree({ rects: [GEOM.cattedra] }, x, FRONT_Y) ? c : -1)).filter((c) => c >= 0);

// Caselle libere in cui il banco può arrivare scivolando, con il percorso.
export function reachable(level, desks, deskId) {
  const blocked = new Set(level.obstacles.map((o) => o.r * COLS + o.c));
  const occupied = new Map(desks.filter((d) => d.id !== deskId).map((d) => [d.r * COLS + d.c, d]));
  const blind = new Set(level.blind.map((b) => b.r * COLS + b.c));
  const me = desks.find((d) => d.id === deskId);
  const FRONT = -1;
  const start = me.r * COLS + me.c;
  const prev = new Map([[start, null]]);
  const queue = [start];
  const passable = (k) => !blocked.has(k) && !occupied.has(k);
  while (queue.length) {
    const k = queue.shift();
    const next = [];
    if (k === FRONT) for (const c of FRONT_COLS) next.push(c);
    else {
      const r = Math.floor(k / COLS), c = k % COLS;
      if (c > 0) next.push(k - 1);
      if (c < COLS - 1) next.push(k + 1);
      if (r > 0) next.push(k - COLS);
      if (r < ROWS - 1) next.push(k + COLS);
      if (r === 0 && FRONT_COLS.includes(c)) next.push(FRONT);
    }
    for (const n of next) {
      if (prev.has(n) || (n !== FRONT && !passable(n))) continue;
      prev.set(n, k);
      queue.push(n);
    }
  }
  const out = [];
  for (const k of prev.keys()) {
    if (k === FRONT || k === start || blind.has(k)) continue;
    const path = [];
    for (let p = k; p !== null; p = prev.get(p)) path.unshift(p);
    out.push({ r: Math.floor(k / COLS), c: k % COLS, path: pathPoints(path) });
  }
  return out;
}

// Trasforma un percorso di caselle in punti (coordinate SVG) da seguire scivolando.
function pathPoints(keys) {
  const pts = [];
  keys.forEach((k, i) => {
    if (k === -1) {
      const a = keys[i - 1] % COLS, b = keys[i + 1] % COLS;
      pts.push({ x: cellX(a), y: FRONT_Y }, { x: cellX(b), y: FRONT_Y });
    } else pts.push({ x: cellX(k % COLS), y: cellY(Math.floor(k / COLS)) });
  });
  return pts;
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

// Mescola una classe già sistemata con mosse lecite (scivolate), preferendo
// le mosse che fanno sedere vicini i chiacchieroni. Ogni mossa è reversibile,
// quindi la classe mescolata è sempre risolvibile in al massimo moves.length mosse.
function scramble(rng, level, desks, steps, minTalk) {
  const moves = [];
  let talk = findTalkers(level, desks).length;
  for (let i = 0; i < steps * 2 && (moves.length < steps || talk < minTalk); i++) {
    const last = moves[moves.length - 1];
    const options = [];
    for (const d of desks) {
      if (last && last.id === d.id) continue; // due mosse dello stesso banco = una sola
      for (const t of reachable(level, desks, d.id)) {
        const from = { r: d.r, c: d.c };
        d.r = t.r;
        d.c = t.c;
        const after = findTalkers(level, desks).length;
        d.r = from.r;
        d.c = from.c;
        options.push({ id: d.id, from, to: { r: t.r, c: t.c }, gain: after - talk });
      }
    }
    if (!options.length) break;
    let pick;
    if (rng() < 0.75) {
      const best = Math.max(...options.map((o) => o.gain));
      const top = options.filter((o) => o.gain === best);
      pick = top[Math.floor(rng() * top.length)];
    } else pick = options[Math.floor(rng() * options.length)];
    const d = desks.find((x) => x.id === pick.id);
    d.r = pick.to.r;
    d.c = pick.to.c;
    talk += pick.gain;
    moves.push(pick);
  }
  return moves;
}

function stateKey(desks) {
  const cells = Array(ROWS * COLS).fill('.');
  for (const d of desks) cells[d.r * COLS + d.c] = d.group === null ? 'o' : String(d.group);
  return cells.join('');
}

// Cerca una soluzione corta (ricerca a fascio, livello per livello): la prima trovata
// è la più corta tra quelle esplorate. Restituisce le mosse o null.
export function solveBeam(level, desks, maxDepth = 14, width = 60) {
  const start = desks.map((d) => ({ ...d }));
  if (findTalkers(level, start).length === 0) return [];
  let beam = [{ desks: start, moves: [] }];
  const seen = new Set([stateKey(start)]);
  for (let depth = 0; depth < maxDepth; depth++) {
    const next = [];
    for (const node of beam) {
      for (const d of node.desks) {
        for (const t of reachable(level, node.desks, d.id)) {
          const nd = node.desks.map((x) => (x.id === d.id ? { ...x, r: t.r, c: t.c } : x));
          const key = stateKey(nd);
          if (seen.has(key)) continue;
          seen.add(key);
          const moves = [...node.moves, { id: d.id, from: { r: d.r, c: d.c }, to: { r: t.r, c: t.c } }];
          const h = findTalkers(level, nd).length;
          if (h === 0) return moves;
          next.push({ desks: nd, moves, h });
        }
      }
    }
    if (!next.length) return null;
    next.sort((a, b) => a.h - b.h);
    beam = next.slice(0, width);
  }
  return null;
}

export function generateLevel(levelNum, seed) {
  const p = levelParams(levelNum);
  const rng = mulberry32(seed);
  const blind = blindCells();
  let hardest = null;
  let tries = 0;
  for (let attempt = 0; attempt < 400; attempt++) {
    const candidates = shuffle(availableCells(blind, []), rng);
    const obstacles = [];
    for (const x of candidates.slice(0, p.obstacles)) {
      const used = obstacles.some((o) => o.type === 'sostegno');
      const pool = OBSTACLE_TYPES.filter((t) => !(used && t.type === 'sostegno'));
      const type = pool[Math.floor(rng() * pool.length)].type;
      obstacles.push(type === 'sostegno' ? { ...x, type, facing: rng() < 0.5 ? 'left' : 'right' } : { ...x, type });
    }
    const avail = availableCells(blind, obstacles);
    const n = avail.length - p.free;
    const counts = p.groups.slice();
    const calm = n - counts.reduce((a, b) => a + b, 0);
    if (calm < 0) continue;
    const level = { num: levelNum, seed, title: p.title, blind, obstacles };

    const solution = solveArrangement(rng, avail, obstacles, counts, calm);
    if (!solution) continue;

    const names = shuffle(NAMES.slice(), rng);
    const desks = solution.map((s, i) => ({ id: i, name: names[i % names.length], ...s }));
    // più chiacchiere iniziali = classe più difficile da sistemare
    const maxTalk = counts.reduce((a, k) => a + k - 1, 0);
    const minTalk = Math.max(2, Math.ceil(maxTalk * p.talk));
    const moves = scramble(rng, level, desks, p.scramble, minTalk);
    if (findTalkers(level, desks).length < minTalk) continue;

    const best = solveBeam(level, desks, moves.length);
    const path = best && best.length < moves.length ? best : moves.slice().reverse().map((m) => ({ id: m.id, from: m.to, to: m.from }));
    level.par = path.length;
    const result = { level, desks, solution, moves, path };
    // classe troppo facile per il livello? riprova (tenendo la più difficile trovata)
    if (!hardest || level.par > hardest.level.par) hardest = result;
    if (level.par >= p.minPar || ++tries >= 12) return hardest;
  }
  if (hardest) return hardest;
  throw new Error(`Impossibile generare il livello ${levelNum} (seed ${seed})`);
}
