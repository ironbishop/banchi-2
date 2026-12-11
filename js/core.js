// Logica del gioco, senza DOM: piante dell'aula, regole, fisica, livelli, generazione.
// Viene usata sia dalla pagina sia dai test (node --test).
//
// Una pianta è fatta di POSTI (slot): ognuno ha un centro, un orientamento
// (verso dove guarda il bambino) e appartiene a una LINEA di banchi affiancati.
// Due bambini dello stesso colore chiacchierano se sono vicini sulla stessa linea.

export const GEOM = {
  width: 720,
  height: 500,
  wall: 20, // spessore muri
  cellW: 60, // banchi affiancati: larghezza banco
  deskH: 40,
  lim: { x: 360, y: 30, w: 200 }, // LIM appesa al muro in alto
  limMaxAngle: 58, // oltre questo angolo (gradi) la LIM non si vede
  // cattedra + sedia della maestra: davanti a destra, vicino alle finestre, fuori dalla vista della LIM
  cattedra: { x: 570, y: 40, w: 120, h: 70 },
  outside: 100, // spazio fuori dal muro sinistro, per il corridoio e la porta che si apre verso l'esterno
  inner: { x0: 20, y0: 20, x1: 700, y1: 480 }, // pavimento (dentro i muri)
};

// Orientamento del posto = verso dove guarda il bambino. Il banco "su" ha la sedia sotto.
export const ANGLE = { up: 0, right: 90, left: -90 };

// Ingombro di banco + sedia, centrato sul posto. Girato di lato si scambiano i lati.
export function footDims(orient) {
  return orient === 'up' ? { w: 56, h: 60 } : { w: 60, h: 56 };
}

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

// layout: pianta dell'aula; groups: dimensione di ogni gruppo di chiacchieroni (stesso colore)
// obstacles: ostacoli al posto di banchi; free: posti liberi rimasti
// scramble/talk/minPar: quanto mescolare, quante chiacchiere all'inizio, mosse minime dell'obiettivo
export const LEVELS = [
  { title: 'Primo giorno', layout: 'ferro', groups: [3, 2], obstacles: 0, free: 3, scramble: 6, talk: 0.5, minPar: 2 },
  { title: 'Assemblea di classe', layout: 'doppio', groups: [3, 3], obstacles: 0, free: 4, scramble: 8, talk: 0.5, minPar: 3 },
  { title: 'Si torna in file', layout: 'file', groups: [3], obstacles: 0, free: 8, scramble: 6, talk: 0.5, minPar: 2 },
  { title: 'Lunedì mattina', layout: 'file', groups: [3, 2], obstacles: 0, free: 7, scramble: 8, talk: 0.5, minPar: 2 },
  { title: 'Dopo la ricreazione', layout: 'file', groups: [3, 3], obstacles: 1, free: 6, scramble: 10, talk: 0.5, minPar: 3 },
  { title: 'Giorno di pioggia', layout: 'file', groups: [4, 3], obstacles: 1, free: 5, scramble: 12, talk: 0.55, minPar: 3 },
  { title: 'Prima delle vacanze', layout: 'file', groups: [3, 3, 2], obstacles: 2, free: 4, scramble: 14, talk: 0.55, minPar: 4 },
  { title: 'Il giorno dopo la gita', layout: 'file', groups: [4, 3, 3], obstacles: 2, free: 4, scramble: 16, talk: 0.6, minPar: 4 },
  { title: 'Carnevale', layout: 'file', groups: [4, 4, 3, 2], obstacles: 3, free: 3, scramble: 18, talk: 0.6, minPar: 5 },
  { title: 'Campioni del mondo', layout: 'file', groups: [5, 4, 3, 3, 2], obstacles: 3, free: 3, scramble: 20, talk: 0.6, minPar: 5 },
];

// nomi inventati (in italiano: le altre lingue li sostituiscono, vedi i18n.js)
export const NAMES = [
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

// ---------- piante dell'aula ----------
//
// Ogni pianta ha:
//  slots   [{ id, cx, cy, orient }]
//  lines   [[id...]] banchi affiancati, nell'ordine (chi è vicino può chiacchierare)
//  edges   [[a, b]] passaggi: tra due posti (se entrambi liberi) o tra un posto e una zona aperta
//  portals { 'posto|zona': [punti] } come scivola il banco dal posto fino al cuore (convesso) della zona
//
// Il modello a posti è verificato dai test contro la fisica continua (slide).

const LAYOUTS = {};

function addLine(L, specs) {
  const ids = [];
  for (const s of specs) {
    const id = L.slots.length;
    L.slots.push({ id, ...s });
    ids.push(id);
  }
  L.lines.push(ids);
  return ids;
}

function chain(L, ids) {
  for (let i = 1; i < ids.length; i++) L.edges.push([ids[i - 1], ids[i]]);
}

function portal(L, slot, zone, pts) {
  L.edges.push([slot, zone]);
  L.portals[`${slot}|${zone}`] = pts;
}

// Tre file orizzontali da 10 banchi rivolti verso la LIM; davanti alla prima fila una corsia.
const FRONT_CY = 128;
function buildFile() {
  const L = { name: 'file', slots: [], lines: [], edges: [], portals: {} };
  const rows = [];
  for (let r = 0; r < 3; r++) rows.push(addLine(L, Array.from({ length: 10 }, (_, c) => ({ cx: 90 + 60 * c, cy: 190 + 110 * r, orient: 'up' }))));
  for (const row of rows) chain(L, row);
  for (let r = 1; r < 3; r++) for (let c = 0; c < 10; c++) L.edges.push([rows[r - 1][c], rows[r][c]]);
  // corsia davanti: solo dove la cattedra non la chiude
  const ct = GEOM.cattedra;
  for (const id of rows[0]) {
    const { cx } = L.slots[id];
    if (cx + 28 <= ct.x) portal(L, id, 'F', [{ x: cx, y: FRONT_CY }]);
  }
  return L;
}

// Ferro di cavallo aperto verso la LIM: i bambini guardano verso il centro, le sedie stanno fuori.
// È una sola linea che gira negli angoli: lato sinistro (dall'alto), fondo, lato destro (dal basso).
const ARM_CY = [140, 200, 260, 320, 380];
const BOTTOM_CX = [140, 200, 260, 320, 380, 440, 500, 560];
function outerU(L) {
  const left = ARM_CY.map((cy) => ({ cx: 80, cy, orient: 'right' }));
  const bottom = BOTTOM_CX.map((cx) => ({ cx, cy: 440, orient: 'up' }));
  const right = ARM_CY.slice().reverse().map((cy) => ({ cx: 640, cy, orient: 'left' }));
  const ids = addLine(L, [...left, ...bottom, ...right]);
  chain(L, ids);
  return { left: ids.slice(0, 5), bottom: ids.slice(5, 13), right: ids.slice(13).reverse() };
}

function buildFerro() {
  const L = { name: 'ferro', slots: [], lines: [], edges: [], portals: {} };
  const U = outerU(L);
  // il centro della U (con lo spazio davanti) è una sola zona aperta 'C'
  U.left.forEach((id, i) => portal(L, id, 'C', [{ x: 150, y: ARM_CY[i] }]));
  U.bottom.forEach((id, i) => {
    const cx = BOTTOM_CX[i];
    portal(L, id, 'C', cx <= 530 ? [{ x: cx, y: 370 }] : [{ x: cx, y: 370 }, { x: 530, y: 370 }]);
  });
  U.right.forEach((id, i) => portal(L, id, 'C', [{ x: 570, y: ARM_CY[i] }, { x: 530, y: ARM_CY[i] }]));
  return L;
}

// Doppio ferro di cavallo: dentro la U grande una U più piccola. Tra le due c'è solo lo spazio
// delle sedie: un banco della U esterna passa solo dal posto libero della U interna che ha davanti,
// oppure dalle due "tasche" negli angoli in fondo.
const IN_ARM_CY = [140, 200, 260];
const IN_BOTTOM_CX = [260, 320, 380, 440];
function buildDoppio() {
  const L = { name: 'doppio', slots: [], lines: [], edges: [], portals: {} };
  const U = outerU(L);
  const inLeft = IN_ARM_CY.map((cy) => ({ cx: 170, cy, orient: 'right' }));
  const inBottom = IN_BOTTOM_CX.map((cx) => ({ cx, cy: 350, orient: 'up' }));
  const inRight = IN_ARM_CY.slice().reverse().map((cy) => ({ cx: 550, cy, orient: 'left' }));
  const ids = addLine(L, [...inLeft, ...inBottom, ...inRight]);
  chain(L, ids);
  const I = { left: ids.slice(0, 3), bottom: ids.slice(3, 7), right: ids.slice(7).reverse() };

  // U esterna <-> U interna, posti allineati
  IN_ARM_CY.forEach((_, i) => {
    L.edges.push([U.left[i], I.left[i]]);
    L.edges.push([U.right[i], I.right[i]]);
  });
  IN_BOTTOM_CX.forEach((cx, i) => L.edges.push([U.bottom[BOTTOM_CX.indexOf(cx)], I.bottom[i]]));

  // centro della U interna + spazio davanti: zona 'C'
  I.left.forEach((id, i) => portal(L, id, 'C', [{ x: 240, y: IN_ARM_CY[i] }]));
  I.bottom.forEach((id, i) => portal(L, id, 'C', [{ x: IN_BOTTOM_CX[i], y: 280 }]));
  I.right.forEach((id, i) => portal(L, id, 'C', [{ x: 480, y: IN_ARM_CY[i] }]));
  portal(L, U.left[0], 'C', [{ x: 80, y: 70 }, { x: 230, y: 70 }]); // dal primo posto a sinistra si esce davanti

  // tasca in fondo a sinistra 'P' e a destra 'Q'
  portal(L, U.left[3], 'P', [{ x: 150, y: 320 }]);
  portal(L, U.left[4], 'P', [{ x: 150, y: 380 }]);
  portal(L, U.bottom[0], 'P', [{ x: 140, y: 370 }]);
  portal(L, U.bottom[1], 'P', [{ x: 200, y: 370 }]);
  portal(L, I.left[2], 'P', [{ x: 170, y: 330 }]);
  portal(L, I.bottom[0], 'P', [{ x: 195, y: 350 }]);
  portal(L, U.right[3], 'Q', [{ x: 570, y: 320 }]);
  portal(L, U.right[4], 'Q', [{ x: 570, y: 380 }]);
  portal(L, U.bottom[6], 'Q', [{ x: 500, y: 370 }]);
  portal(L, U.bottom[7], 'Q', [{ x: 560, y: 370 }]);
  portal(L, I.right[2], 'Q', [{ x: 550, y: 330 }]);
  portal(L, I.bottom[3], 'Q', [{ x: 525, y: 350 }]);
  return L;
}

export function getLayout(name) {
  if (!LAYOUTS[name]) {
    const L = name === 'ferro' ? buildFerro() : name === 'doppio' ? buildDoppio() : buildFile();
    L.adj = new Map();
    const link = (a, b) => {
      if (!L.adj.has(a)) L.adj.set(a, []);
      L.adj.get(a).push(b);
    };
    for (const [a, b] of L.edges) link(a, b), link(b, a);
    const pts = Object.values(L.portals).flat();
    L.lanesX = [...new Set([...L.slots.map((s) => s.cx), ...pts.map((p) => p.x)])];
    L.lanesY = [...new Set([...L.slots.map((s) => s.cy), ...pts.map((p) => p.y)])];
    LAYOUTS[name] = L;
  }
  return LAYOUTS[name];
}

// Posti rivolti verso la LIM ma troppo di sbieco: lì non si può mettere un banco.
export function blindSlots(layout) {
  const out = [];
  for (const s of layout.slots) {
    if (s.orient !== 'up') continue;
    const dx = s.cx - GEOM.lim.x;
    const dy = s.cy - 10 - GEOM.lim.y;
    if ((Math.atan2(Math.abs(dx), dy) * 180) / Math.PI > GEOM.limMaxAngle) out.push(s.id);
  }
  return out;
}

// ---------- regole ----------

function occupancy(level, desks) {
  const occ = new Map();
  for (const o of level.obstacles) occ.set(o.slot, { kind: 'obstacle', obstacle: o });
  for (const d of desks) occ.set(d.slot, { kind: 'desk', desk: d });
  return occ;
}

// Due bambini dello stesso colore chiacchierano se sono sulla stessa linea e tra loro
// non c'è un altro banco (i posti vuoti non bastano). Un ostacolo li separa.
export function findTalkers(level, desks) {
  const L = getLayout(level.layout);
  const occ = occupancy(level, desks);
  const pairs = [];
  for (const line of L.lines) {
    let prev = null;
    for (const id of line) {
      const cell = occ.get(id);
      if (!cell) continue;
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

export function canPlace(level, desks, deskId, slot) {
  const L = getLayout(level.layout);
  if (!L.slots[slot] || level.blind.includes(slot)) return false;
  const cell = occupancy(level, desks).get(slot);
  return !cell || (cell.kind === 'desk' && cell.desk.id === deskId);
}

// ---------- fisica: i banchi scivolano, non volano ----------

function overlap(a, b) {
  return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
}

function footRect(cx, cy, dims) {
  return { x: cx - dims.w / 2, y: cy - dims.h / 2, w: dims.w, h: dims.h };
}

// Tutto ciò contro cui può urtare il banco deskId (che mantiene il suo orientamento mentre scivola).
export function buildWorld(level, desks, deskId) {
  const L = getLayout(level.layout);
  const rects = [GEOM.cattedra];
  for (const o of level.obstacles) {
    const s = L.slots[o.slot];
    rects.push(footRect(s.cx, s.cy, footDims(s.orient)));
  }
  let dims = footDims('up');
  for (const d of desks) {
    const s = L.slots[d.slot];
    if (d.id === deskId) dims = footDims(s.orient);
    else rects.push(footRect(s.cx, s.cy, footDims(s.orient)));
  }
  return { rects, dims, lanesX: L.lanesX, lanesY: L.lanesY };
}

export function isFree(world, x, y) {
  const f = footRect(x, y, world.dims);
  const b = GEOM.inner;
  if (f.x < b.x0 || f.y < b.y0 || f.x + f.w > b.x1 || f.y + f.h > b.y1) return false;
  return !world.rects.some((r) => overlap(f, r));
}

const STEP = 2;

// Se il banco è bloccato, prova ad allinearlo al varco più vicino (aiuto alla mira).
function nudge(world, x, y, axis, amount) {
  const cur = axis === 'x' ? x : y;
  const lanes = axis === 'x' ? world.lanesX : world.lanesY;
  let best = null;
  for (const l of lanes) if (best === null || Math.abs(l - cur) < Math.abs(best - cur)) best = l;
  const d = best - cur;
  if (Math.abs(d) < 0.01 || Math.abs(d) > 30) return null;
  const s = Math.sign(d) * Math.min(Math.abs(d), amount);
  const nx = axis === 'x' ? x + s : x;
  const ny = axis === 'y' ? y + s : y;
  return isFree(world, nx, ny) ? { x: nx, y: ny } : null;
}

// Fa scivolare il banco (centro in pos) verso target fermandosi agli ostacoli.
export function slide(world, pos, target) {
  let { x, y } = pos;
  for (let i = 0; i < 4000; i++) {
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

// Posto in cui il banco "cade" se lo lasci in pos: il più vicino raggiungibile in scivolata.
export function findSnap(level, desks, deskId, pos, maxDist = 75) {
  const L = getLayout(level.layout);
  const world = buildWorld(level, desks, deskId);
  const cands = L.slots
    .filter((s) => canPlace(level, desks, deskId, s.id))
    .map((s) => ({ s, dist: Math.hypot(s.cx - pos.x, s.cy - pos.y) }))
    .filter((c) => c.dist <= maxDist)
    .sort((a, b) => a.dist - b.dist);
  for (const { s } of cands) {
    const t = { x: s.cx, y: s.cy };
    const end = slide(world, pos, t);
    if (Math.abs(end.x - t.x) < 0.5 && Math.abs(end.y - t.y) < 0.5) return s.id;
  }
  return null;
}

// ---------- modello a posti (per generatore, evidenziazione e test) ----------

// Posti liberi in cui il banco può arrivare scivolando, ognuno con il percorso da seguire.
export function reachable(level, desks, deskId) {
  const L = getLayout(level.layout);
  const occ = occupancy(level, desks);
  const blind = new Set(level.blind);
  const me = desks.find((d) => d.id === deskId);
  const passable = (n) => typeof n === 'string' || !occ.has(n);
  const prev = new Map([[me.slot, null]]);
  const queue = [me.slot];
  while (queue.length) {
    const n = queue.shift();
    for (const m of L.adj.get(n) || []) {
      if (prev.has(m) || !passable(m)) continue;
      prev.set(m, n);
      queue.push(m);
    }
  }
  const out = [];
  for (const n of prev.keys()) {
    if (typeof n === 'string' || n === me.slot || blind.has(n)) continue;
    const path = [];
    for (let p = n; p !== null; p = prev.get(p)) path.unshift(p);
    out.push({ slot: n, path: pathPoints(L, path) });
  }
  return out;
}

// Trasforma un percorso di posti/zone in punti da seguire scivolando (centri dei banchi).
function pathPoints(L, nodes) {
  const pts = [];
  nodes.forEach((n, i) => {
    if (typeof n === 'string') {
      pts.push(...L.portals[`${nodes[i - 1]}|${n}`]);
      pts.push(...L.portals[`${nodes[i + 1]}|${n}`].slice().reverse());
    } else pts.push({ x: L.slots[n].cx, y: L.slots[n].cy });
  });
  return pts;
}

// ---------- generazione ----------

export function levelParams(levelNum) {
  const i = Math.min(Math.max(levelNum, 1), LEVELS.length) - 1;
  return LEVELS[i];
}

// Cerca una disposizione senza chiacchiere: serve a garantire che il livello sia risolvibile.
export function solveArrangement(rng, layout, avail, obstacles, counts, calm, tries = 400) {
  const n = counts.reduce((a, b) => a + b, 0) + calm;
  if (n > avail.length) return null;
  const obst = new Set(obstacles.map((o) => o.slot));
  for (let t = 0; t < tries; t++) {
    const occupied = new Set(shuffle(avail.slice(), rng).slice(0, n));
    const left = counts.slice();
    let calmLeft = calm;
    const placement = [];
    let ok = true;
    for (const line of layout.lines) {
      let prev = null;
      for (const id of line) {
        if (obst.has(id)) {
          prev = null;
          continue;
        }
        if (!occupied.has(id)) continue;
        // peso: i gruppi con più bambini rimasti vanno piazzati prima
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
        placement.push({ slot: id, group: pick.g });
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
        const from = d.slot;
        d.slot = t.slot;
        const after = findTalkers(level, desks).length;
        d.slot = from;
        options.push({ id: d.id, from, to: t.slot, gain: after - talk });
      }
    }
    if (!options.length) break;
    let pick;
    if (rng() < 0.75) {
      const best = Math.max(...options.map((o) => o.gain));
      const top = options.filter((o) => o.gain === best);
      pick = top[Math.floor(rng() * top.length)];
    } else pick = options[Math.floor(rng() * options.length)];
    desks.find((x) => x.id === pick.id).slot = pick.to;
    talk += pick.gain;
    moves.push(pick);
  }
  return moves;
}

function stateKey(desks) {
  return desks
    .map((d) => `${d.slot}:${d.group === null ? 'o' : d.group}`)
    .sort()
    .join(',');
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
          const nd = node.desks.map((x) => (x.id === d.id ? { ...x, slot: t.slot } : x));
          const key = stateKey(nd);
          if (seen.has(key)) continue;
          seen.add(key);
          const moves = [...node.moves, { id: d.id, from: d.slot, to: t.slot }];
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
  const L = getLayout(p.layout);
  const rng = mulberry32(seed);
  const blind = blindSlots(L);
  const open = L.slots.map((s) => s.id).filter((id) => !blind.includes(id));
  let hardest = null;
  let tries = 0;
  for (let attempt = 0; attempt < 400; attempt++) {
    const obstacles = [];
    for (const slot of shuffle(open.slice(), rng).slice(0, p.obstacles)) {
      const used = obstacles.some((o) => o.type === 'sostegno');
      const pool = OBSTACLE_TYPES.filter((t) => !(used && t.type === 'sostegno'));
      const type = pool[Math.floor(rng() * pool.length)].type;
      obstacles.push(type === 'sostegno' ? { slot, type, facing: rng() < 0.5 ? 'left' : 'right' } : { slot, type });
    }
    const avail = open.filter((id) => !obstacles.some((o) => o.slot === id));
    const n = avail.length - p.free;
    const counts = p.groups.slice();
    const calm = n - counts.reduce((a, b) => a + b, 0);
    if (calm < 0) continue;
    const level = { num: levelNum, seed, title: p.title, layout: p.layout, blind, obstacles };

    const solution = solveArrangement(rng, L, avail, obstacles, counts, calm);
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
