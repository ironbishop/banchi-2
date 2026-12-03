import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  LEVELS, getLayout, blindSlots, findTalkers, canPlace, generateLevel,
  reachable, buildWorld, slide, findSnap,
} from '../js/core.js';

// Pianta a file: posto = fila * 10 + colonna
const F = (r, c) => r * 10 + c;
const lvl = (obstacles = [], layout = 'file') => ({ layout, blind: [], obstacles });
const desk = (id, slot, group) => ({ id, slot, group, name: `b${id}` });
const center = (layout, slot) => {
  const s = getLayout(layout).slots[slot];
  return { x: s.cx, y: s.cy };
};
const same = (a, b) => Math.abs(a.x - b.x) < 0.5 && Math.abs(a.y - b.y) < 0.5;

// ---------- regole ----------

test('stessa fila, adiacenti, stesso colore: chiacchierano', () => {
  assert.equal(findTalkers(lvl(), [desk(0, F(0, 0), 0), desk(1, F(0, 1), 0)]).length, 1);
});

test('spazio vuoto in mezzo non basta', () => {
  assert.equal(findTalkers(lvl(), [desk(0, F(0, 0), 0), desk(1, F(0, 5), 0)]).length, 1);
});

test('un banco in mezzo li separa', () => {
  assert.equal(findTalkers(lvl(), [desk(0, F(0, 0), 0), desk(2, F(0, 3), null), desk(1, F(0, 5), 0)]).length, 0);
});

test('un banco di un altro colore in mezzo li separa', () => {
  assert.equal(findTalkers(lvl(), [desk(0, F(0, 0), 0), desk(2, F(0, 1), 1), desk(1, F(0, 2), 0)]).length, 0);
});

test('file diverse (anche in verticale o diagonale) non chiacchierano', () => {
  assert.equal(findTalkers(lvl(), [desk(0, F(0, 3), 0), desk(1, F(1, 3), 0), desk(2, F(2, 4), 0)]).length, 0);
});

test('i tranquilli non chiacchierano tra loro', () => {
  assert.equal(findTalkers(lvl(), [desk(0, F(0, 0), null), desk(1, F(0, 1), null)]).length, 0);
});

test('un ostacolo li separa', () => {
  const l = lvl([{ slot: F(0, 2), type: 'pilastro' }]);
  assert.equal(findTalkers(l, [desk(0, F(0, 0), 0), desk(1, F(0, 4), 0)]).length, 0);
});

test('canPlace: occupato, ostacoli, posti senza LIM, fuori pianta', () => {
  const l = { layout: 'file', blind: [F(0, 0)], obstacles: [{ slot: F(1, 1), type: 'armadio' }] };
  const ds = [desk(0, F(2, 2), null), desk(1, F(2, 3), null)];
  assert.equal(canPlace(l, ds, 0, F(2, 3)), false); // occupato
  assert.equal(canPlace(l, ds, 0, F(2, 2)), true); // sé stesso
  assert.equal(canPlace(l, ds, 0, F(1, 1)), false); // ostacolo
  assert.equal(canPlace(l, ds, 0, F(0, 0)), false); // LIM non visibile
  assert.equal(canPlace(l, ds, 0, 99), false); // fuori
  assert.equal(canPlace(l, ds, 0, F(0, 5)), true);
});

test('posti senza LIM: solo gli angoli della prima fila', () => {
  assert.deepEqual(blindSlots(getLayout('file')), [F(0, 0), F(0, 9)]);
  assert.deepEqual(blindSlots(getLayout('ferro')), []);
  assert.deepEqual(blindSlots(getLayout('doppio')), []);
});

test('ferro di cavallo: una linea che gira negli angoli, chi è di fronte non chiacchiera', () => {
  const L = getLayout('ferro');
  assert.equal(L.lines.length, 1);
  const line = L.lines[0];
  const l = lvl([], 'ferro');
  // ultimo del lato sinistro e primo del fondo: si toccano nell'angolo
  assert.equal(findTalkers(l, [desk(0, line[4], 0), desk(1, line[5], 0)]).length, 1);
  // di fronte, attraverso la U: primo a sinistra e primo a destra (in alto), con altri in mezzo
  const mid = line.slice(1, -1).map((s, i) => desk(10 + i, s, null));
  assert.equal(findTalkers(l, [desk(0, line[0], 0), desk(1, line[line.length - 1], 0), ...mid]).length, 0);
  // orientamenti: i lati guardano verso il centro
  assert.equal(L.slots[line[0]].orient, 'right');
  assert.equal(L.slots[line[5]].orient, 'up');
  assert.equal(L.slots[line[line.length - 1]].orient, 'left');
});

test('doppio ferro di cavallo: due linee separate', () => {
  const L = getLayout('doppio');
  assert.equal(L.lines.length, 2);
  assert.equal(L.slots.length, 28);
});

// ---------- fisica ----------

test('un banco circondato non può scivolare via', () => {
  const l = lvl();
  const ds = [desk(0, F(1, 4), 0), desk(1, F(1, 3), null), desk(2, F(1, 5), null), desk(3, F(0, 4), null), desk(4, F(2, 4), null)];
  assert.equal(reachable(l, ds, 0).length, 0);
  const world = buildWorld(l, ds, 0);
  const end = slide(world, center('file', F(1, 4)), { x: 330, y: 700 });
  assert.ok(end.y < center('file', F(2, 4)).y - 50, 'non deve attraversare il banco sotto');
  assert.equal(findSnap(l, ds, 0, end), F(1, 4));
});

test('i banchi non passano nel corridoio tra le file', () => {
  const l = lvl();
  const ds = [desk(0, F(1, 9), 0)];
  for (let c = 1; c < 9; c++) ds.push(desk(100 + c, F(1, c), null));
  for (let c = 0; c < 10; c++) ds.push(desk(200 + c, F(0, c), null), desk(300 + c, F(2, c), null));
  assert.equal(reachable(l, ds, 0).length, 0);
  const world = buildWorld(l, ds, 0);
  const end = slide(world, center('file', F(1, 9)), { x: 90, y: 245 });
  assert.ok(end.x > 540, `è passato nel corridoio: ${JSON.stringify(end)}`);
});

test('la cattedra chiude la corsia davanti alle ultime colonne', () => {
  const L = getLayout('file');
  const front = L.edges.filter(([, b]) => b === 'F').map(([a]) => a);
  assert.deepEqual(front, [0, 1, 2, 3, 4, 5, 6, 7]);
});

// La fisica continua e il modello a posti devono dire la stessa cosa:
// ogni posto raggiungibile si raggiunge davvero scivolando, e nessun altro.
function checkPhysics(level, desks) {
  const L = getLayout(level.layout);
  const vias = Object.values(L.portals).flat();
  let checked = 0;
  for (const d of desks) {
    const world = buildWorld(level, desks, d.id);
    const start = center(level.layout, d.slot);
    const targets = reachable(level, desks, d.id);
    for (const t of targets) {
      let pos = start;
      for (const p of t.path) pos = slide(world, pos, p);
      assert.ok(same(pos, center(level.layout, t.slot)), `${level.layout}: banco ${d.id} (${d.slot}) -> ${t.slot} non ci arriva: ${JSON.stringify(pos)}`);
      checked++;
    }
    const ok = new Set(targets.map((t) => t.slot));
    for (const s of L.slots) {
      if (ok.has(s.id) || s.id === d.slot || !canPlace(level, desks, d.id, s.id)) continue;
      const goal = { x: s.cx, y: s.cy };
      for (const via of [goal, ...vias]) {
        let pos = slide(world, start, via);
        pos = slide(world, pos, goal);
        assert.ok(!same(pos, goal), `${level.layout}: banco ${d.id} (${d.slot}) è arrivato a ${s.id} senza passaggio (via ${JSON.stringify(via)})`);
      }
    }
  }
  return checked;
}

test('fisica coerente con il modello: classi generate', () => {
  let checked = 0;
  for (let n = 1; n <= LEVELS.length; n++)
    for (let seed = 1; seed <= 3; seed++) {
      const { level, desks } = generateLevel(n, seed * 104729);
      checked += checkPhysics(level, desks);
    }
  assert.ok(checked > 100);
});

test('fisica coerente con il modello: U con pochi banchi (passaggi aperti)', () => {
  for (const layout of ['ferro', 'doppio']) {
    const L = getLayout(layout);
    for (const s of L.slots) {
      const others = L.slots.filter((o) => o.id !== s.id && (o.id * 7 + s.id) % 3 === 0).map((o, i) => desk(100 + i, o.id, null));
      checkPhysics({ layout, blind: [], obstacles: [] }, [desk(0, s.id, 0), ...others]);
    }
  }
});

// ---------- generazione ----------

for (let n = 1; n <= LEVELS.length; n++) {
  test(`livello ${n}: 40 classi valide e risolvibili con mosse lecite`, () => {
    const p = LEVELS[n - 1];
    const L = getLayout(p.layout);
    for (let seed = 1; seed <= 40; seed++) {
      const { level, desks, moves, path } = generateLevel(n, seed * 7919);
      assert.equal(level.layout, p.layout);
      const blocked = new Set([...level.blind, ...level.obstacles.map((o) => o.slot)]);
      const seen = new Set();
      for (const d of desks) {
        assert.ok(L.slots[d.slot], 'posto inesistente');
        assert.ok(!blocked.has(d.slot), 'banco su posto bloccato');
        assert.ok(!seen.has(d.slot), 'due banchi sullo stesso posto');
        seen.add(d.slot);
      }
      assert.equal(level.obstacles.length, p.obstacles);
      assert.equal(L.slots.length - level.blind.length - level.obstacles.length - desks.length, p.free);
      for (const [g, k] of p.groups.entries()) assert.equal(desks.filter((d) => d.group === g).length, k);
      assert.ok(findTalkers(level, desks).length >= 2, 'la classe iniziale deve avere chiacchiere');
      assert.ok(level.par <= moves.length);
      // la soluzione dell'obiettivo è fatta di mosse lecite e funziona
      const ps = desks.map((d) => ({ ...d }));
      assert.equal(path.length, level.par);
      for (const m of path) {
        const d = ps.find((x) => x.id === m.id);
        assert.equal(d.slot, m.from);
        assert.ok(reachable(level, ps, d.id).some((t) => t.slot === m.to), 'mossa obiettivo non lecita');
        d.slot = m.to;
      }
      assert.equal(findTalkers(level, ps).length, 0);
    }
  });
}

test('stesso seed, stessa classe', () => {
  assert.deepEqual(generateLevel(4, 123), generateLevel(4, 123));
});

test('al massimo una sedia di sostegno per classe, girata di lato', () => {
  let seen = 0;
  for (let n = 5; n <= LEVELS.length; n++)
    for (let seed = 1; seed <= 200; seed++) {
      const { level } = generateLevel(n, seed);
      const s = level.obstacles.filter((o) => o.type === 'sostegno');
      assert.ok(s.length <= 1);
      for (const o of s) assert.ok(o.facing === 'left' || o.facing === 'right');
      seen += s.length;
    }
  assert.ok(seen > 50, 'la sedia di sostegno deve comparire');
});
