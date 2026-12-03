import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ROWS, COLS, LEVELS, FRONT_COLS, findTalkers, canPlace, generateLevel, blindCells,
  reachable, buildWorld, slide, findSnap, cellX, cellY,
} from '../js/core.js';

const lvl = (obstacles = []) => ({ blind: [], obstacles });
const desk = (id, r, c, group) => ({ id, r, c, group, name: `b${id}` });

test('stessa fila, adiacenti, stesso colore: chiacchierano', () => {
  assert.equal(findTalkers(lvl(), [desk(0, 0, 0, 0), desk(1, 0, 1, 0)]).length, 1);
});

test('spazio vuoto in mezzo non basta', () => {
  assert.equal(findTalkers(lvl(), [desk(0, 0, 0, 0), desk(1, 0, 5, 0)]).length, 1);
});

test('un banco in mezzo li separa', () => {
  assert.equal(findTalkers(lvl(), [desk(0, 0, 0, 0), desk(2, 0, 3, null), desk(1, 0, 5, 0)]).length, 0);
});

test('un banco di un altro colore in mezzo li separa', () => {
  assert.equal(findTalkers(lvl(), [desk(0, 0, 0, 0), desk(2, 0, 1, 1), desk(1, 0, 2, 0)]).length, 0);
});

test('file diverse (anche in verticale o diagonale) non chiacchierano', () => {
  assert.equal(findTalkers(lvl(), [desk(0, 0, 3, 0), desk(1, 1, 3, 0), desk(2, 2, 4, 0)]).length, 0);
});

test('i tranquilli non chiacchierano tra loro', () => {
  assert.equal(findTalkers(lvl(), [desk(0, 0, 0, null), desk(1, 0, 1, null)]).length, 0);
});

test('un ostacolo li separa', () => {
  const l = lvl([{ r: 0, c: 2, type: 'pilastro' }]);
  assert.equal(findTalkers(l, [desk(0, 0, 0, 0), desk(1, 0, 4, 0)]).length, 0);
});

test('canPlace: collisioni, ostacoli, celle cieche, bordi', () => {
  const l = { blind: [{ r: 0, c: 0 }], obstacles: [{ r: 1, c: 1, type: 'armadio' }] };
  const ds = [desk(0, 2, 2, null), desk(1, 2, 3, null)];
  assert.equal(canPlace(l, ds, 0, 2, 3), false); // occupata
  assert.equal(canPlace(l, ds, 0, 2, 2), true); // sé stesso
  assert.equal(canPlace(l, ds, 0, 1, 1), false); // ostacolo
  assert.equal(canPlace(l, ds, 0, 0, 0), false); // LIM non visibile
  assert.equal(canPlace(l, ds, 0, 3, 0), false); // fuori
  assert.equal(canPlace(l, ds, 0, 0, 5), true);
});

test('celle cieche: solo gli angoli della prima fila', () => {
  const b = blindCells();
  assert.deepEqual(b, [{ r: 0, c: 0 }, { r: 0, c: COLS - 1 }]);
});

const at = (d) => ({ x: cellX(d.c), y: cellY(d.r) });
const same = (a, b) => Math.abs(a.x - b.x) < 0.5 && Math.abs(a.y - b.y) < 0.5;

test('la cattedra (davanti a destra) chiude la corsia sulle ultime colonne', () => {
  assert.deepEqual(FRONT_COLS, [0, 1, 2, 3, 4, 5, 6, 7]);
});

test('un banco circondato non può scivolare via', () => {
  const l = lvl();
  // banco 0 in (1,4) chiuso da tutti i lati; (2,9) libera ma irraggiungibile
  const ds = [desk(0, 1, 4, 0), desk(1, 1, 3, null), desk(2, 1, 5, null), desk(3, 0, 4, null), desk(4, 2, 4, null)];
  assert.equal(reachable(l, ds, 0).length, 0);
  const world = buildWorld(l, ds, 0);
  const end = slide(world, at(ds[0]), { x: cellX(4), y: cellY(2) + 200 });
  assert.ok(same(end, at(ds[0])) || Math.abs(end.y - cellY(1)) < 60, 'non deve attraversare il banco sotto');
  assert.equal(findSnap(l, ds, 0, end).r, 1);
});

test('i banchi non passano nel corridoio tra le file', () => {
  const l = lvl();
  // (1,0) libera, ma per arrivarci da (1,9) servirebbe passare in mezzo agli altri
  const ds = [desk(0, 1, 9, 0)];
  for (let c = 1; c < 9; c++) ds.push(desk(100 + c, 1, c, null));
  for (let c = 0; c < 10; c++) ds.push(desk(200 + c, 0, c, null), desk(300 + c, 2, c, null));
  assert.equal(reachable(l, ds, 0).length, 0);
  const world = buildWorld(l, ds, 0);
  const end = slide(world, at(ds[0]), { x: cellX(0), y: cellY(1) - 55 });
  assert.ok(end.x > cellX(8), `è passato nel corridoio: ${JSON.stringify(end)}`);
});

for (let n = 1; n <= LEVELS.length; n++) {
  test(`livello ${n}: 60 classi valide e risolvibili con mosse lecite`, () => {
    const p = LEVELS[n - 1];
    for (let seed = 1; seed <= 60; seed++) {
      const { level, desks, moves, path } = generateLevel(n, seed * 7919);
      const blocked = new Set([...level.blind, ...level.obstacles].map((x) => x.r * COLS + x.c));
      const seen = new Set();
      for (const d of desks) {
        const k = d.r * COLS + d.c;
        assert.ok(d.r >= 0 && d.r < ROWS && d.c >= 0 && d.c < COLS);
        assert.ok(!blocked.has(k), 'banco su cella bloccata');
        assert.ok(!seen.has(k), 'due banchi sulla stessa cella');
        seen.add(k);
      }
      assert.equal(level.obstacles.length, p.obstacles);
      assert.equal(ROWS * COLS - level.blind.length - level.obstacles.length - desks.length, p.free);
      for (const [g, k] of p.groups.entries())
        assert.equal(desks.filter((d) => d.group === g).length, k);
      assert.ok(findTalkers(level, desks).length >= 2, 'la classe iniziale deve avere chiacchiere');
      assert.ok(level.par <= moves.length);
      // la soluzione dell'obiettivo è fatta di mosse lecite e funziona
      const ps = desks.map((d) => ({ ...d }));
      assert.equal(path.length, level.par);
      for (const m of path) {
        const d = ps.find((x) => x.id === m.id);
        assert.deepEqual({ r: d.r, c: d.c }, m.from);
        assert.ok(reachable(level, ps, d.id).some((t) => t.r === m.to.r && t.c === m.to.c), 'mossa obiettivo non lecita');
        d.r = m.to.r;
        d.c = m.to.c;
      }
      assert.equal(findTalkers(level, ps).length, 0);
      // risolvi ripercorrendo il mescolamento al contrario, solo con mosse lecite
      const ds = desks.map((d) => ({ ...d }));
      for (const m of moves.slice().reverse()) {
        const d = ds.find((x) => x.id === m.id);
        assert.deepEqual({ r: d.r, c: d.c }, m.to);
        assert.ok(reachable(level, ds, d.id).some((t) => t.r === m.from.r && t.c === m.from.c), 'mossa non lecita');
        d.r = m.from.r;
        d.c = m.from.c;
      }
      assert.equal(findTalkers(level, ds).length, 0);
    }
  });
}

test('fisica coerente con il modello a caselle', () => {
  let checked = 0;
  for (let n = 1; n <= LEVELS.length; n++) {
    for (let seed = 1; seed <= 6; seed++) {
      const { level, desks } = generateLevel(n, seed * 104729);
      for (const d of desks) {
        const world = buildWorld(level, desks, d.id);
        const targets = reachable(level, desks, d.id);
        // ogni casella raggiungibile si raggiunge davvero scivolando lungo il percorso
        for (const t of targets) {
          let pos = at(d);
          for (const p of t.path) pos = slide(world, pos, p);
          assert.ok(same(pos, { x: cellX(t.c), y: cellY(t.r) }), `livello ${n} banco ${d.id} -> ${t.r},${t.c}`);
          checked++;
        }
        // e le caselle libere non raggiungibili non si raggiungono, comunque si tiri
        const ok = new Set(targets.map((t) => t.r * COLS + t.c));
        for (let r = 0; r < ROWS; r++)
          for (let c = 0; c < COLS; c++) {
            if (ok.has(r * COLS + c) || !canPlace(level, desks, d.id, r, c) || (r === d.r && c === d.c)) continue;
            const goal = { x: cellX(c), y: cellY(r) };
            for (const via of [goal, { x: cellX(c), y: 40 }, { x: cellX(d.c), y: 40 }]) {
              let pos = slide(world, at(d), via);
              pos = slide(world, pos, goal);
              assert.ok(!same(pos, goal), `livello ${n}: banco ${d.id} è arrivato a ${r},${c} senza passaggio`);
            }
          }
      }
    }
  }
  assert.ok(checked > 100);
});

test('stesso seed, stessa classe', () => {
  assert.deepEqual(generateLevel(4, 123), generateLevel(4, 123));
});

test('al massimo una sedia di sostegno per classe, girata di lato', () => {
  let seen = 0;
  for (let n = 3; n <= LEVELS.length; n++)
    for (let seed = 1; seed <= 300; seed++) {
      const { level } = generateLevel(n, seed);
      const s = level.obstacles.filter((o) => o.type === 'sostegno');
      assert.ok(s.length <= 1);
      for (const o of s) assert.ok(o.facing === 'left' || o.facing === 'right');
      seen += s.length;
    }
  assert.ok(seen > 100, 'la sedia di sostegno deve comparire');
});
