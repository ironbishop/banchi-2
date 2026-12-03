import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ROWS, COLS, LEVELS, findTalkers, canPlace, generateLevel, blindCells,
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

for (let n = 1; n <= LEVELS.length; n++) {
  test(`livello ${n}: generazione valida e risolvibile su 200 classi`, () => {
    const p = LEVELS[n - 1];
    for (let seed = 1; seed <= 200; seed++) {
      const { level, desks, solution } = generateLevel(n, seed * 7919);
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
      // la soluzione ha gli stessi bambini (per colore) e nessuna chiacchiera
      const sol = solution.map((s, i) => ({ id: i, ...s }));
      assert.equal(sol.length, desks.length);
      assert.equal(findTalkers(level, sol).length, 0);
      for (const s of sol) assert.ok(!blocked.has(s.r * COLS + s.c));
    }
  });
}

test('stesso seed, stessa classe', () => {
  assert.deepEqual(generateLevel(4, 123), generateLevel(4, 123));
});
