import {
  ROWS, COLS, GEOM, GROUPS, LEVELS, OBSTACLE_TYPES,
  cellX, cellY, findTalkers, generateLevel, randomSeed,
  buildWorld, slide, findSnap, reachable,
} from './core.js';
import { Corridor } from './corridor.js';

const SVG_NS = 'http://www.w3.org/2000/svg';
const $ = (id) => document.getElementById(id);
const svg = $('room');

const state = {
  level: null, // { num, seed, title, blind, obstacles }
  start: [], // banchi all'inizio (per "Ricomincia")
  desks: [],
  history: [], // { id, from: {r,c}, to: {r,c} }
  won: false,
};

// ---------- utilità SVG ----------

function el(tag, attrs = {}, parent) {
  const e = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (parent) parent.appendChild(e);
  return e;
}

function text(str, attrs, parent) {
  const t = el('text', attrs, parent);
  t.textContent = str;
  return t;
}

function title(str, parent) {
  const t = el('title', {}, parent);
  t.textContent = str;
}

function svgPoint(evt) {
  const pt = svg.createSVGPoint();
  pt.x = evt.clientX;
  pt.y = evt.clientY;
  return pt.matrixTransform(svg.getScreenCTM().inverse());
}

// ---------- salvataggi ----------

const bestKey = (lv) => `banchi2:best:${lv.num}:${lv.seed}`;
const doneKey = (num) => `banchi2:done:${num}`;
function store(key, val) {
  try {
    if (val === undefined) return localStorage.getItem(key);
    localStorage.setItem(key, String(val));
  } catch {
    return null;
  }
  return null;
}

// ---------- disegno della stanza (parte fissa) ----------

let layers = {};
const corridor = new Corridor({ xMin: -GEOM.outside + 14, xMax: -12, height: GEOM.height });

function drawRoom() {
  svg.replaceChildren();
  svg.setAttribute('viewBox', `${-GEOM.outside} 0 ${GEOM.width + GEOM.outside} ${GEOM.height}`);
  const W = GEOM.width, H = GEOM.height, w = GEOM.wall;

  const defs = el('defs', {}, svg);
  const hatch = el('pattern', { id: 'hatch', width: 8, height: 8, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, defs);
  el('rect', { width: 8, height: 8, fill: '#e6d7bf' }, hatch);
  el('line', { x1: 0, y1: 0, x2: 0, y2: 8, stroke: '#c9b38f', 'stroke-width': 3 }, hatch);

  // corridoio fuori dall'aula, con chi passa
  const out = GEOM.outside;
  el('rect', { class: 'corridor-floor', x: -out, y: 0, width: out, height: H }, svg);
  el('rect', { class: 'corridor-wall', x: -out, y: 0, width: 4, height: H }, svg);
  text('Corridoio', { class: 'label corridor', x: -out + 14, y: 300, transform: `rotate(-90 ${-out + 14} 300)` }, svg);
  svg.appendChild(corridor.layer);

  el('rect', { class: 'wall', x: 0, y: 0, width: W, height: H, rx: 6 }, svg);
  el('rect', { class: 'floor', x: w, y: w, width: W - 2 * w, height: H - 2 * w }, svg);

  // LIM appesa al muro (non è un ostacolo)
  const lim = GEOM.lim;
  el('rect', { class: 'lim', x: lim.x - lim.w / 2, y: 8, width: lim.w, height: 16, rx: 3 }, svg);
  el('rect', { class: 'lim-screen', x: lim.x - lim.w / 2 + 6, y: 11, width: lim.w - 12, height: 10, rx: 2 }, svg);
  text('LIM', { class: 'label', x: lim.x, y: 40 }, svg);

  // cattedra (con la sedia della maestra verso il muro), davanti a destra vicino alle finestre
  const ct = GEOM.cattedra;
  el('rect', { class: 'desk-chair', x: ct.x + ct.w / 2 - 15, y: ct.y, width: 30, height: 16, rx: 4, fill: '#6d6a66' }, svg);
  el('rect', { class: 'cattedra', x: ct.x, y: ct.y + 22, width: ct.w, height: ct.h - 22, rx: 4 }, svg);
  text('Cattedra', { class: 'label light', x: ct.x + ct.w / 2, y: ct.y + 51 }, svg);

  // porta sul muro sinistro: si apre verso il corridoio, fuori dall'aula
  const dy0 = 55, dh = 60;
  el('rect', { class: 'door', x: 0, y: dy0, width: w, height: dh }, svg);
  el('line', { class: 'door-leaf', x1: 0, y1: dy0, x2: -dh, y2: dy0 }, svg);
  el('path', { class: 'door-swing', d: `M 0 ${dy0 + dh} A ${dh} ${dh} 0 0 1 ${-dh} ${dy0}` }, svg);
  text('Porta', { class: 'label', x: -32, y: dy0 + dh + 18 }, svg);

  // finestre sul muro destro
  for (const y of [70, 190, 300, 410]) el('rect', { class: 'window', x: W - w + 4, y, width: w - 8, height: 60 }, svg);
  text('Finestre', { class: 'label', x: W - 48, y: 142 }, svg);

  // celle
  const cells = el('g', {}, svg);
  const blind = new Set(state.level.blind.map((b) => b.r * COLS + b.c));
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const attrs = { x: cellX(c) + 1, y: cellY(r) + 1, width: GEOM.cellW - 2, height: GEOM.deskH - 2, rx: 4 };
      if (blind.has(r * COLS + c)) {
        const b = el('rect', { ...attrs, class: 'blind' }, cells);
        title('Da qui non si vede la LIM', b);
      } else el('rect', { ...attrs, class: 'cell' }, cells);
    }
  }

  // ostacoli
  const obst = el('g', {}, svg);
  for (const o of state.level.obstacles) drawObstacle(o, obst);

  layers = {
    reach: el('g', {}, svg),
    lines: el('g', {}, svg),
    desks: el('g', {}, svg),
    bubbles: el('g', {}, svg),
    target: el('g', {}, svg),
    drag: el('g', {}, svg),
  };
}

function drawObstacle(o, parent) {
  const x = cellX(o.c), y = cellY(o.r);
  const cx = x + GEOM.cellW / 2, cy = y + GEOM.deskH / 2;
  const g = el('g', {}, parent);
  const label = OBSTACLE_TYPES.find((t) => t.type === o.type)?.label ?? 'Ostacolo';
  title(label, g);
  const cls = `obstacle-${o.type}`;
  switch (o.type) {
    case 'pilastro':
      el('rect', { class: cls, x: cx - 24, y: cy - 24, width: 48, height: 48 }, g);
      break;
    case 'armadio':
      el('rect', { class: cls, x: x + 2, y: y - 4, width: GEOM.cellW - 4, height: GEOM.deskH + 8, rx: 2 }, g);
      el('line', { x1: cx, y1: y - 2, x2: cx, y2: y + GEOM.deskH + 2, stroke: '#5d3d20' }, g);
      break;
    case 'cestino':
      el('circle', { class: cls, cx, cy, r: 15 }, g);
      el('circle', { cx, cy, r: 10, fill: '#5a7449' }, g);
      break;
    case 'sostegno': {
      // sedia girata di lato: lo schienale è sul fianco, non dietro come per gli alunni
      const sy = y + 30;
      const back = o.facing === 'left' ? cx + 12 : cx - 17;
      el('rect', { class: cls, x: cx - 13, y: sy - 13, width: 26, height: 26, rx: 5 }, g);
      el('rect', { class: 'obstacle-sostegno-back', x: back, y: sy - 15, width: 5, height: 30, rx: 2 }, g);
      text('Sostegno', { class: 'label', x: cx, y: y + GEOM.deskH + 34 }, g);
      return;
    }
    default:
      el('circle', { cx, cy, r: 16, fill: '#a0643a' }, g);
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        el('ellipse', { class: cls, cx: cx + Math.cos(a) * 12, cy: cy + Math.sin(a) * 12, rx: 10, ry: 6, transform: `rotate(${(a * 180) / Math.PI} ${cx + Math.cos(a) * 12} ${cy + Math.sin(a) * 12})` }, g);
      }
  }
  text(label, { class: 'label', x: cx, y: y + GEOM.deskH + 22 }, g);
}

// ---------- banchi ----------

function deskNode(d) {
  const g = el('g', { class: 'desk' + (d.group === null ? ' calm' : ''), 'data-id': d.id });
  const fill = d.group === null ? '#dcc19a' : GROUPS[d.group].fill;
  el('rect', { class: 'chair', x: 16, y: GEOM.deskH + 4, width: 28, height: 16, rx: 5 }, g);
  el('rect', { class: 'chair-back', x: 15, y: GEOM.deskH + 17, width: 30, height: 4, rx: 2 }, g);
  el('rect', { class: 'top', x: 2, y: 0, width: GEOM.cellW - 4, height: GEOM.deskH, rx: 4, fill }, g);
  if (d.group !== null) text(GROUPS[d.group].symbol, { class: 'sym', x: GEOM.cellW / 2, y: 14 }, g);
  text(d.name, { class: 'name', x: GEOM.cellW / 2, y: d.group === null ? 25 : 32 }, g);
  title(d.group === null ? `${d.name} (tranquillo)` : `${d.name} (gruppo ${GROUPS[d.group].name})`, g);
  g.setAttribute('transform', `translate(${cellX(d.c)} ${cellY(d.r)})`);
  g.addEventListener('pointerdown', (e) => startDrag(e, d, g));
  return g;
}

function render() {
  layers.desks.replaceChildren();
  layers.lines.replaceChildren();
  layers.bubbles.replaceChildren();
  layers.target.replaceChildren();
  layers.drag.replaceChildren();

  const talkers = findTalkers(state.level, state.desks);
  const talking = new Set(talkers.flat());
  for (const d of state.desks) {
    const n = deskNode(d);
    if (talking.has(d.id)) n.classList.add('talking');
    layers.desks.appendChild(n);
  }
  const byId = new Map(state.desks.map((d) => [d.id, d]));
  for (const [a, b] of talkers) {
    const da = byId.get(a), db = byId.get(b);
    const y = cellY(da.r) - 4;
    const xa = cellX(da.c) + GEOM.cellW / 2, xb = cellX(db.c) + GEOM.cellW / 2;
    el('path', { class: 'talk-line', d: `M ${xa} ${y} Q ${(xa + xb) / 2} ${y - 22} ${xb} ${y}` }, layers.lines);
    const mx = (xa + xb) / 2;
    const bubble = el('g', { class: 'bubble' }, layers.bubbles);
    el('rect', { x: mx - 22, y: y - 34, width: 44, height: 18, rx: 9 }, bubble);
    text('bla bla', { x: mx, y: y - 21 }, bubble);
  }
  updateHud(talkers.length);
}

function updateHud(talks) {
  $('moves').textContent = state.history.length;
  const t = $('talks');
  t.textContent = talks;
  t.className = 'stat-value ' + (talks ? 'bad' : 'good');
  $('best').textContent = store(bestKey(state.level)) ?? '–';
  $('par').textContent = state.level.par;
  $('btn-undo').disabled = state.history.length === 0 || state.won;
}

function drawLegend() {
  const leg = $('legend');
  leg.replaceChildren();
  const groups = new Map();
  for (const d of state.desks) if (d.group !== null) groups.set(d.group, (groups.get(d.group) || 0) + 1);
  for (const [g, n] of [...groups].sort((a, b) => a[0] - b[0])) {
    const s = document.createElement('span');
    s.innerHTML = `<i class="swatch" style="background:${GROUPS[g].fill}">${GROUPS[g].symbol}</i> ${n} ${GROUPS[g].name}`;
    leg.appendChild(s);
  }
  const calm = state.desks.filter((d) => d.group === null).length;
  const s = document.createElement('span');
  s.innerHTML = `<i class="swatch" style="background:#dcc19a"></i> ${calm} tranquilli`;
  leg.appendChild(s);
}

// ---------- trascinamento (mouse e touch tramite Pointer Events) ----------

let drag = null;
let animating = false;

function placeNode(g, pos) {
  g.setAttribute('transform', `translate(${pos.x} ${pos.y})`);
}

// Anima il banco lungo una serie di punti (già liberi), poi chiama done.
function animate(g, points, done) {
  animating = true;
  const speed = 1.4; // unità SVG al millisecondo
  let i = 0;
  let from = points[0];
  let t0 = performance.now();
  function frame(now) {
    while (i < points.length - 1) {
      const to = points[i + 1];
      const len = Math.hypot(to.x - from.x, to.y - from.y);
      const k = len ? ((now - t0) * speed) / len : 1;
      if (k < 1) {
        placeNode(g, { x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k });
        requestAnimationFrame(frame);
        return;
      }
      t0 += len / speed;
      from = to;
      i++;
    }
    placeNode(g, points[points.length - 1]);
    animating = false;
    done();
  }
  requestAnimationFrame(frame);
}

function cellRect(r, c, cls, parent) {
  return el('rect', { class: cls, x: cellX(c) + 1, y: cellY(r) + 1, width: GEOM.cellW - 2, height: GEOM.deskH - 2, rx: 4 }, parent);
}

function startDrag(e, d, g) {
  if (state.won || drag || animating) return;
  e.preventDefault();
  const p = svgPoint(e);
  const home = { x: cellX(d.c), y: cellY(d.r) };
  drag = {
    d, g, pointerId: e.pointerId,
    dx: p.x - home.x, dy: p.y - home.y,
    pos: home, trail: [home],
    world: buildWorld(state.level, state.desks, d.id),
    snap: { r: d.r, c: d.c },
  };
  g.classList.add('dragging');
  layers.drag.appendChild(g); // sopra a tutto
  // mostra dove può arrivare scivolando
  layers.reach.replaceChildren();
  for (const t of reachable(state.level, state.desks, d.id)) cellRect(t.r, t.c, 'reach', layers.reach);
  window.addEventListener('pointermove', onDragMove);
  window.addEventListener('pointerup', onDragEnd);
  window.addEventListener('pointercancel', onDragEnd);
}

function onDragMove(e) {
  if (!drag || e.pointerId !== drag.pointerId) return;
  const p = svgPoint(e);
  const want = { x: p.x - drag.dx, y: p.y - drag.dy };
  drag.pos = slide(drag.world, drag.pos, want);
  placeNode(drag.g, drag.pos);
  const last = drag.trail[drag.trail.length - 1];
  if (Math.hypot(drag.pos.x - last.x, drag.pos.y - last.y) > 3) drag.trail.push(drag.pos);

  drag.snap = findSnap(state.level, state.desks, drag.d.id, drag.pos);
  layers.target.replaceChildren();
  if (drag.snap) cellRect(drag.snap.r, drag.snap.c, 'target ok', layers.target);
}

function onDragEnd(e) {
  if (!drag || e.pointerId !== drag.pointerId) return;
  const { d, g, pos, trail, snap } = drag;
  window.removeEventListener('pointermove', onDragMove);
  window.removeEventListener('pointerup', onDragEnd);
  window.removeEventListener('pointercancel', onDragEnd);
  drag = null;
  layers.target.replaceChildren();
  layers.reach.replaceChildren();
  if (snap) {
    animate(g, [pos, { x: cellX(snap.c), y: cellY(snap.r) }], () => {
      if (snap.r !== d.r || snap.c !== d.c) {
        state.history.push({ id: d.id, from: { r: d.r, c: d.c }, to: snap });
        d.r = snap.r;
        d.c = snap.c;
      }
      render();
      checkWin();
    });
  } else {
    // nessun posto libero qui: il banco torna indietro per la stessa strada
    animate(g, [pos, ...trail.slice().reverse()], render);
  }
}

// ---------- partita ----------

function checkWin() {
  if (findTalkers(state.level, state.desks).length) return;
  state.won = true;
  const moves = state.history.length;
  const prev = Number(store(bestKey(state.level)));
  const record = !prev || moves < prev;
  if (record) store(bestKey(state.level), moves);
  store(doneKey(state.level.num), 1);
  fillLevelSelect();
  updateHud(0);
  $('win-text').textContent =
    `Hai separato tutti i chiacchieroni in ${moves} ${moves === 1 ? 'mossa' : 'mosse'}` +
    (moves < state.level.par ? `, meglio dell'obiettivo (${state.level.par})! ⭐` :
      moves === state.level.par ? ', proprio come l\'obiettivo! ⭐' : ` (obiettivo: ${state.level.par}).`) +
    (record && prev ? ' Nuovo record per questa classe!' : '');
  $('btn-next').hidden = state.level.num >= LEVELS.length;
  setTimeout(() => $('win').showModal(), 450);
}

function startLevel(num, seed) {
  const { level, desks } = generateLevel(num, seed);
  state.level = level;
  state.start = desks.map((d) => ({ ...d }));
  state.desks = desks.map((d) => ({ ...d }));
  state.history = [];
  state.won = false;
  const url = new URL(location.href);
  url.searchParams.set('livello', num);
  url.searchParams.set('classe', seed);
  history.replaceState(null, '', url);
  $('level-select').value = String(num);
  drawRoom();
  drawLegend();
  render();
}

function fillLevelSelect() {
  const sel = $('level-select');
  const cur = sel.value;
  sel.replaceChildren();
  LEVELS.forEach((lv, i) => {
    const o = document.createElement('option');
    o.value = String(i + 1);
    o.textContent = `${i + 1}. ${lv.title}${store(doneKey(i + 1)) ? ' ✓' : ''}`;
    sel.appendChild(o);
  });
  if (cur) sel.value = cur;
}

function undo() {
  if (state.won || animating || drag) return;
  const m = state.history[state.history.length - 1];
  if (!m) return;
  const d = state.desks.find((x) => x.id === m.id);
  const way = reachable(state.level, state.desks, d.id).find((t) => t.r === m.from.r && t.c === m.from.c);
  state.history.pop();
  const g = layers.desks.querySelector(`[data-id="${d.id}"]`);
  const finish = () => {
    d.r = m.from.r;
    d.c = m.from.c;
    render();
  };
  if (way && g) {
    layers.drag.appendChild(g);
    animate(g, [{ x: cellX(d.c), y: cellY(d.r) }, ...way.path], finish);
  } else finish();
}

function reset() {
  if (animating || drag) return;
  state.desks = state.start.map((d) => ({ ...d }));
  state.history = [];
  state.won = false;
  render();
}

// ---------- avvio ----------

fillLevelSelect();
$('level-select').addEventListener('change', (e) => startLevel(Number(e.target.value), randomSeed()));
$('btn-undo').addEventListener('click', undo);
$('btn-reset').addEventListener('click', reset);
$('btn-new').addEventListener('click', () => startLevel(state.level.num, randomSeed()));
$('btn-help').addEventListener('click', () => $('help').showModal());
$('win').addEventListener('close', () => {
  const v = $('win').returnValue;
  if (v === 'next') startLevel(Math.min(state.level.num + 1, LEVELS.length), randomSeed());
  else if (v === 'again') startLevel(state.level.num, randomSeed());
});
document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
    e.preventDefault();
    undo();
  }
});

corridor.start();

const params = new URLSearchParams(location.search);
const startNum = Math.min(Math.max(parseInt(params.get('livello'), 10) || 1, 1), LEVELS.length);
const startSeed = parseInt(params.get('classe'), 10);
startLevel(startNum, Number.isFinite(startSeed) ? startSeed : randomSeed());
if (!store('banchi2:seen-help')) {
  store('banchi2:seen-help', 1);
  $('help').showModal();
}
