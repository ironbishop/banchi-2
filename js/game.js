import {
  GEOM, GROUPS, LEVELS, ANGLE, NAMES,
  getLayout, findTalkers, generateLevel, randomSeed,
  buildWorld, slide, findSnap, reachable,
} from './core.js';
import { Corridor } from './corridor.js';
import { tr, kidName, applyStatic, lang, LANGS, LANG_NAMES, switchLang } from './i18n.js';

const SVG_NS = 'http://www.w3.org/2000/svg';
const $ = (id) => document.getElementById(id);
const svg = $('room');

const state = {
  level: null, // { num, seed, title, layout, blind, obstacles, par }
  start: [], // banchi all'inizio (per "Ricomincia")
  desks: [], // { id, name, group, slot }
  history: [], // { id, from, to } (posti)
  won: false,
};

const layout = () => getLayout(state.level.layout);
const slotOf = (id) => layout().slots[id];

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

// Gruppo con l'origine al centro del posto, ruotato come il posto.
// Dentro, il banco si disegna "dritto" con l'angolo in alto a sinistra in (-30, -30).
function slotFrame(s, parent, cls) {
  return el('g', { class: cls || '', transform: `translate(${s.cx} ${s.cy}) rotate(${ANGLE[s.orient]})` }, parent);
}

// Verso dove guarda il bambino seduto nel posto.
const FRONT = { up: { x: 0, y: -1 }, right: { x: 1, y: 0 }, left: { x: -1, y: 0 } };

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

// Sugli schermi piccoli (telefono) il corridoio resta fuori dall'inquadratura, per dare più
// spazio ai banchi; ma non quando la pianta è limitata dall'altezza (telefono in orizzontale):
// lì ai lati c'è posto e il corridoio non toglie niente.
const smallScreen = window.matchMedia('(max-width: 640px), (max-height: 480px)');
const portrait = window.matchMedia('(max-aspect-ratio: 1/1)');
function corridorFits() {
  // solo a barra ridotta in orizzontale l'altezza della pianta non dipende dal suo contenuto
  if (!document.documentElement.classList.contains('compact') || portrait.matches) return false;
  const main = svg.parentElement;
  return main.clientHeight > 0 && main.clientWidth / main.clientHeight >= (GEOM.width + GEOM.outside) / GEOM.height;
}
function updateViewBox() {
  const out = !smallScreen.matches || corridorFits() ? GEOM.outside : 0;
  svg.setAttribute('viewBox', `${-out} 0 ${GEOM.width + out} ${GEOM.height}`);
  // nascosto davvero: con la pianta centrata, ai lati resterebbe visibile
  svg.querySelector('.outside')?.setAttribute('display', out > 0 ? 'inline' : 'none');
  corridor.visible = out > 0;
}
smallScreen.addEventListener('change', updateViewBox);
window.addEventListener('resize', updateViewBox);

function drawRoom() {
  svg.replaceChildren();
  updateViewBox();
  const W = GEOM.width, H = GEOM.height, w = GEOM.wall;

  const defs = el('defs', {}, svg);
  const hatch = el('pattern', { id: 'hatch', width: 8, height: 8, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, defs);
  el('rect', { width: 8, height: 8, fill: '#e6d7bf' }, hatch);
  el('line', { x1: 0, y1: 0, x2: 0, y2: 8, stroke: '#c9b38f', 'stroke-width': 3 }, hatch);

  // corridoio fuori dall'aula, con chi passa
  const out = GEOM.outside;
  const outside = el('g', { class: 'outside' }, svg); // tutto ciò che sta fuori dall'aula
  el('rect', { class: 'corridor-floor', x: -out, y: 0, width: out, height: H }, outside);
  el('rect', { class: 'corridor-wall', x: -out, y: 0, width: 4, height: H }, outside);
  text(tr.corridor, { class: 'label corridor', x: -out + 14, y: 300, transform: `rotate(-90 ${-out + 14} 300)` }, outside);
  outside.appendChild(corridor.layer);

  el('rect', { class: 'wall', x: 0, y: 0, width: W, height: H, rx: 6 }, svg);
  el('rect', { class: 'floor', x: w, y: w, width: W - 2 * w, height: H - 2 * w }, svg);

  // LIM appesa al muro (non è un ostacolo)
  const lim = GEOM.lim;
  el('rect', { class: 'lim', x: lim.x - lim.w / 2, y: 8, width: lim.w, height: 16, rx: 3 }, svg);
  el('rect', { class: 'lim-screen', x: lim.x - lim.w / 2 + 6, y: 11, width: lim.w - 12, height: 10, rx: 2 }, svg);
  text(tr.lim, { class: 'label', x: lim.x, y: 40 }, svg);

  // cattedra (con la sedia della maestra verso il muro), davanti a destra vicino alle finestre
  const ct = GEOM.cattedra;
  el('rect', { class: 'desk-chair', x: ct.x + ct.w / 2 - 15, y: ct.y, width: 30, height: 16, rx: 4, fill: '#6d6a66' }, svg);
  el('rect', { class: 'cattedra', x: ct.x, y: ct.y + 22, width: ct.w, height: ct.h - 22, rx: 4 }, svg);
  text(tr.cattedra, { class: 'label light', x: ct.x + ct.w / 2, y: ct.y + 51 }, svg);

  // porta sul muro sinistro: si apre verso il corridoio, fuori dall'aula
  const dy0 = 55, dh = 60;
  el('rect', { class: 'door', x: 0, y: dy0, width: w, height: dh }, svg);
  el('line', { class: 'door-leaf', x1: 0, y1: dy0, x2: -dh, y2: dy0 }, outside);
  el('path', { class: 'door-swing', d: `M 0 ${dy0 + dh} A ${dh} ${dh} 0 0 1 ${-dh} ${dy0}` }, outside);
  text(tr.door, { class: 'label', x: -32, y: dy0 + dh + 18 }, outside);

  // finestre sul muro destro
  for (const y of [70, 190, 300, 410]) el('rect', { class: 'window', x: W - w + 4, y, width: w - 8, height: 60 }, svg);
  text(tr.windows, { class: 'label light', x: W - 7, y: 160, transform: `rotate(90 ${W - 7} 160)` }, svg);

  // posti
  const cells = el('g', {}, svg);
  const blind = new Set(state.level.blind);
  for (const s of layout().slots) {
    const f = slotFrame(s, cells);
    const r = el('rect', { x: -29, y: -29, width: 58, height: 38, rx: 4, class: blind.has(s.id) ? 'blind' : 'cell' }, f);
    if (blind.has(s.id)) title(tr.blind, r);
  }

  // ostacoli
  const obst = el('g', {}, svg);
  for (const o of state.level.obstacles) drawObstacle(o, obst);

  updateViewBox();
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
  const s = slotOf(o.slot);
  const label = tr.obstacles[o.type] ?? o.type;
  const g = el('g', {}, parent);
  title(label, g);
  const f = slotFrame(s, g);
  const cls = `obstacle-${o.type}`;
  // coordinate locali: (0, -10) è il centro del banco, (0, 0) il centro del posto
  switch (o.type) {
    case 'pilastro':
      el('rect', { class: cls, x: -24, y: -34, width: 48, height: 48 }, f);
      break;
    case 'armadio':
      el('rect', { class: cls, x: -28, y: -34, width: 56, height: 48, rx: 2 }, f);
      el('line', { x1: 0, y1: -32, x2: 0, y2: 12, stroke: '#5d3d20' }, f);
      break;
    case 'cestino':
      el('circle', { class: cls, cx: 0, cy: -10, r: 15 }, f);
      el('circle', { cx: 0, cy: -10, r: 10, fill: '#5a7449' }, f);
      break;
    case 'sostegno': {
      // sedia girata di lato: lo schienale è sul fianco, non dietro come per gli alunni
      const back = o.facing === 'left' ? 12 : -17;
      el('rect', { class: cls, x: -13, y: -13, width: 26, height: 26, rx: 5 }, f);
      el('rect', { class: 'obstacle-sostegno-back', x: back, y: -15, width: 5, height: 30, rx: 2 }, f);
      break;
    }
    default:
      el('circle', { cx: 0, cy: -10, r: 16, fill: '#a0643a' }, f);
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        const ex = Math.cos(a) * 12, ey = -10 + Math.sin(a) * 12;
        el('ellipse', { class: cls, cx: ex, cy: ey, rx: 10, ry: 6, transform: `rotate(${(a * 180) / Math.PI} ${ex} ${ey})` }, f);
      }
  }
  if (s.orient === 'up') text(o.type === 'sostegno' ? tr.sostegnoShort : label, { class: 'label', x: s.cx, y: s.cy + 44 }, g);
}

// ---------- banchi ----------

function deskNode(d) {
  const s = slotOf(d.slot);
  const g = el('g', { class: 'desk' + (d.group === null ? ' calm' : ''), 'data-id': d.id });
  const rot = el('g', { class: 'rot' }, g);
  const body = el('g', { transform: 'translate(-30 -30)' }, rot);
  const fill = d.group === null ? '#dcc19a' : GROUPS[d.group].fill;
  el('rect', { class: 'chair', x: 16, y: GEOM.deskH + 4, width: 28, height: 16, rx: 5 }, body);
  el('rect', { class: 'chair-back', x: 15, y: GEOM.deskH + 17, width: 30, height: 4, rx: 2 }, body);
  el('rect', { class: 'top', x: 2, y: 0, width: GEOM.cellW - 4, height: GEOM.deskH, rx: 4, fill }, body);
  // scritte sempre dritte, sopra il piano del banco
  const labels = el('g', { class: 'labels' }, g);
  if (d.group !== null) text(GROUPS[d.group].symbol, { class: 'sym' }, labels);
  const name = kidName(d.name, NAMES);
  text(name, { class: 'name' }, labels);
  title(`${name} (${d.group === null ? tr.calmTag : tr.chattyTag})`, g);
  placeNode(g, { x: s.cx, y: s.cy }, ANGLE[s.orient]);
  g.addEventListener('pointerdown', (e) => startDrag(e, d, g));
  // non tutti i browser rispettano touch-action sugli elementi SVG: il tocco su un banco
  // non deve mai scorrere o ingrandire la pagina
  g.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
  return g;
}

// Sposta e ruota il banco; le scritte restano orizzontali sul piano del banco.
function placeNode(g, pos, angle) {
  g.setAttribute('transform', `translate(${pos.x} ${pos.y})`);
  g.querySelector('.rot').setAttribute('transform', `rotate(${angle})`);
  const a = (angle * Math.PI) / 180;
  const ox = 10 * Math.sin(a), oy = -10 * Math.cos(a); // centro del piano del banco
  const side = Math.abs(Math.sin(a)) > 0.5;
  const sym = g.querySelector('.sym');
  const name = g.querySelector('.name');
  if (sym) {
    sym.setAttribute('x', ox);
    sym.setAttribute('y', oy + (side ? -9 : -6));
  }
  name.setAttribute('x', ox);
  name.setAttribute('y', oy + (sym ? (side ? 9 : 12) : 4));
  name.classList.toggle('side', side);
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
    const sa = slotOf(byId.get(a).slot), sb = slotOf(byId.get(b).slot);
    const fa = FRONT[sa.orient], fb = FRONT[sb.orient];
    const pa = { x: sa.cx + fa.x * 34, y: sa.cy + fa.y * 34 };
    const pb = { x: sb.cx + fb.x * 34, y: sb.cy + fb.y * 34 };
    let fx = fa.x + fb.x, fy = fa.y + fb.y;
    const fl = Math.hypot(fx, fy) || 1;
    fx /= fl;
    fy /= fl;
    const mx = (pa.x + pb.x) / 2, my = (pa.y + pb.y) / 2;
    el('path', { class: 'talk-line', d: `M ${pa.x} ${pa.y} Q ${mx + fx * 22} ${my + fy * 22} ${pb.x} ${pb.y}` }, layers.lines);
    const bx = mx + fx * 26, by = my + fy * 26;
    const bubble = el('g', { class: 'bubble' }, layers.bubbles);
    const r = el('rect', { x: bx - 22, y: by - 9, width: 44, height: 18, rx: 9 }, bubble);
    const t = text(tr.bla, { x: bx, y: by + 4 }, bubble);
    // la nuvoletta si adatta alla scritta (in alcune lingue è più lunga)
    const w = Math.max(44, (t.getComputedTextLength?.() || 0) + 14);
    r.setAttribute('x', bx - w / 2);
    r.setAttribute('width', w);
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
    s.innerHTML = `<i class="swatch" style="background:${GROUPS[g].fill}">${GROUPS[g].symbol}</i> ${tr.count(n, tr.groups[g])}`;
    leg.appendChild(s);
  }
  const calm = state.desks.filter((d) => d.group === null).length;
  const s = document.createElement('span');
  s.innerHTML = `<i class="swatch" style="background:#dcc19a"></i> ${tr.count(calm, tr.calm)}`;
  leg.appendChild(s);
}

// ---------- trascinamento (mouse e touch tramite Pointer Events) ----------

let drag = null;
let animating = false;

// Anima il banco lungo una serie di punti (già liberi), ruotandolo da a0 ad a1, poi chiama done.
function animate(g, points, a0, a1, done) {
  animating = true;
  const speed = 1.4; // unità SVG al millisecondo
  const lens = points.slice(1).map((p, i) => Math.hypot(p.x - points[i].x, p.y - points[i].y));
  const total = lens.reduce((a, b) => a + b, 0) || 1;
  const t0 = performance.now();
  function frame(now) {
    let dist = Math.min((now - t0) * speed, total);
    const k = dist / total;
    let i = 0;
    while (i < lens.length - 1 && dist > lens[i]) dist -= lens[i++];
    const from = points[i], to = points[i + 1] || from;
    const f = lens[i] ? Math.min(dist / lens[i], 1) : 1;
    placeNode(g, { x: from.x + (to.x - from.x) * f, y: from.y + (to.y - from.y) * f }, a0 + (a1 - a0) * k);
    if (k < 1) requestAnimationFrame(frame);
    else {
      animating = false;
      done();
    }
  }
  requestAnimationFrame(frame);
}

function slotRect(slot, cls, parent) {
  const f = slotFrame(slotOf(slot), parent);
  return el('rect', { class: cls, x: -29, y: -29, width: 58, height: 38, rx: 4 }, f);
}

function startDrag(e, d, g) {
  if (state.won || drag || animating) return;
  e.preventDefault();
  const p = svgPoint(e);
  const s = slotOf(d.slot);
  const home = { x: s.cx, y: s.cy };
  drag = {
    d, g, pointerId: e.pointerId,
    dx: p.x - home.x, dy: p.y - home.y,
    pos: home, trail: [home],
    world: buildWorld(state.level, state.desks, d.id),
    snap: d.slot,
  };
  g.classList.add('dragging');
  layers.drag.appendChild(g); // sopra a tutto
  // mostra dove può arrivare scivolando
  layers.reach.replaceChildren();
  for (const t of reachable(state.level, state.desks, d.id)) slotRect(t.slot, 'reach', layers.reach);
  window.addEventListener('pointermove', onDragMove);
  window.addEventListener('pointerup', onDragEnd);
  window.addEventListener('pointercancel', onDragEnd);
}

function onDragMove(e) {
  if (!drag || e.pointerId !== drag.pointerId) return;
  const p = svgPoint(e);
  const want = { x: p.x - drag.dx, y: p.y - drag.dy };
  drag.pos = slide(drag.world, drag.pos, want);
  placeNode(drag.g, drag.pos, ANGLE[slotOf(drag.d.slot).orient]);
  const last = drag.trail[drag.trail.length - 1];
  if (Math.hypot(drag.pos.x - last.x, drag.pos.y - last.y) > 3) drag.trail.push(drag.pos);

  drag.snap = findSnap(state.level, state.desks, drag.d.id, drag.pos);
  layers.target.replaceChildren();
  if (drag.snap !== null) slotRect(drag.snap, 'target ok', layers.target);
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
  const a0 = ANGLE[slotOf(d.slot).orient];
  if (snap !== null) {
    const t = slotOf(snap);
    // entrando in un posto girato, il banco si gira da solo
    animate(g, [pos, { x: t.cx, y: t.cy }], a0, ANGLE[t.orient], () => {
      if (snap !== d.slot) {
        state.history.push({ id: d.id, from: d.slot, to: snap });
        d.slot = snap;
      }
      render();
      checkWin();
    });
  } else {
    // nessun posto libero qui: il banco torna indietro per la stessa strada
    animate(g, [pos, ...trail.slice().reverse()], a0, a0, render);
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
  $('win-text').textContent = tr.win(moves, state.level.par, Boolean(record && prev));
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
    o.textContent = `${i + 1}. ${tr.levels[i] ?? lv.title}${store(doneKey(i + 1)) ? ' ✓' : ''}`;
    sel.appendChild(o);
  });
  if (cur) sel.value = cur;
}

function undo() {
  if (state.won || animating || drag) return;
  const m = state.history[state.history.length - 1];
  if (!m) return;
  const d = state.desks.find((x) => x.id === m.id);
  const way = reachable(state.level, state.desks, d.id).find((t) => t.slot === m.from);
  state.history.pop();
  const g = layers.desks.querySelector(`[data-id="${d.id}"]`);
  const finish = () => {
    d.slot = m.from;
    render();
  };
  if (way && g) {
    const s = slotOf(d.slot);
    layers.drag.appendChild(g);
    animate(g, [{ x: s.cx, y: s.cy }, ...way.path], ANGLE[s.orient], ANGLE[slotOf(m.from).orient], finish);
  } else finish();
}

function reset() {
  if (animating || drag) return;
  state.desks = state.start.map((d) => ({ ...d }));
  state.history = [];
  state.won = false;
  render();
}

// ---------- barra ridotta ----------

function setCompact(on) {
  document.documentElement.classList.toggle('compact', on);
  const b = $('btn-compact');
  b.title = on ? tr.expandTitle : tr.reduceTitle;
  b.setAttribute('aria-pressed', String(on));
  updateViewBox();
}

// Senza una scelta salvata, la barra parte ridotta sugli schermi bassi (es. TV).
const savedCompact = store('banchi2:compact');
setCompact(savedCompact === null ? window.innerHeight < 700 : savedCompact === '1');
$('btn-compact').addEventListener('click', () => {
  const on = !document.documentElement.classList.contains('compact');
  setCompact(on);
  store('banchi2:compact', on ? 1 : 0);
});

// ---------- schermo intero ----------

const fsElement = () => document.fullscreenElement || document.webkitFullscreenElement;
const fsEnabled = document.fullscreenEnabled || document.webkitFullscreenEnabled;

async function toggleFullscreen() {
  const root = document.documentElement;
  try {
    if (fsElement()) {
      await (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      return;
    }
    await (root.requestFullscreen || root.webkitRequestFullscreen).call(root);
    // su telefono e tablet prova a tenere lo schermo in orizzontale (la pianta è larga)
    if (window.matchMedia('(pointer: coarse)').matches) await screen.orientation?.lock?.('landscape').catch(() => {});
  } catch {
    // il browser ha rifiutato: si resta come prima
  }
}

function updateFullscreenButton() {
  const b = $('btn-full');
  const on = Boolean(fsElement());
  b.title = on ? tr.exitFullscreen : tr.fullscreen;
  b.setAttribute('aria-label', b.title);
  $('full-text').textContent = b.title;
  b.classList.toggle('active', on);
}

// Su iPhone Safari lo schermo intero per le pagine non esiste: il pulsante resta nascosto.
if (fsEnabled) {
  $('btn-full').hidden = false;
  $('btn-full').addEventListener('click', toggleFullscreen);
  updateFullscreenButton();
  document.addEventListener('fullscreenchange', updateFullscreenButton);
  document.addEventListener('webkitfullscreenchange', updateFullscreenButton);
}

// ---------- app installabile ----------

// Il service worker serve a installare il gioco come app e a giocare anche senza rete.
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}

// ---------- aiuto ----------

// Il dialogo darebbe il fuoco al pulsante "Ho capito", in fondo, e scorrerebbe fin lì:
// il fuoco va invece al testo (autofocus) e la lettura parte dall'inizio.
function openHelp() {
  const d = $('help');
  d.showModal();
  $('help-body').focus({ preventScroll: true });
  d.scrollTop = 0;
}

// ---------- avvio ----------

applyStatic();
fillLevelSelect();

// selettore della lingua: ogni lingua col suo nome nella lingua stessa
for (const code of LANGS) {
  const o = document.createElement('option');
  o.value = code;
  o.textContent = `${code.toUpperCase()} · ${LANG_NAMES[code]}`; // a barra stretta si vede solo la sigla
  o.lang = code;
  $('lang-select').appendChild(o);
}
$('lang-select').value = lang;
$('lang-select').addEventListener('change', (e) => switchLang(e.target.value));
$('level-select').addEventListener('change', (e) => startLevel(Number(e.target.value), randomSeed()));
$('btn-undo').addEventListener('click', undo);
$('btn-reset').addEventListener('click', reset);
$('btn-new').addEventListener('click', () => startLevel(state.level.num, randomSeed()));
$('btn-help').addEventListener('click', openHelp);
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
  openHelp();
}
