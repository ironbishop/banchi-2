import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LANGS, LANG_NAMES, STRINGS, detectLang } from '../js/i18n.js';
import { LEVELS, NAMES, GROUPS, OBSTACLE_TYPES } from '../js/core.js';

test('ogni lingua ha tutti i testi', () => {
  const keys = Object.keys(STRINGS.en);
  for (const l of LANGS) {
    const t = STRINGS[l];
    for (const k of keys) {
      if (l === 'it' && ['ai', 'helpHtml', 'names'].includes(k)) continue; // l'italiano è l'originale
      assert.ok(t[k] !== undefined && t[k] !== null && t[k] !== '', `${l}: manca ${k}`);
    }
    assert.equal(t.levels.length, LEVELS.length, `${l}: livelli`);
    assert.equal(t.groups.length, GROUPS.length, `${l}: gruppi`);
    for (const o of OBSTACLE_TYPES) assert.ok(t.obstacles[o.type], `${l}: ostacolo ${o.type}`);
    assert.match(t.win(3, 4, true), /3/);
    assert.match(t.count(5, 'x'), /5/);
  }
});

test('ogni lingua ha il suo nome nel selettore', () => {
  for (const l of LANGS) assert.ok(LANG_NAMES[l], l);
});

test('nomi dei bambini: stessa quantità e tutti diversi', () => {
  for (const l of LANGS) {
    const names = STRINGS[l].names ?? NAMES;
    assert.equal(names.length, NAMES.length, `${l}: quantità nomi`);
    assert.equal(new Set(names).size, names.length, `${l}: nomi ripetuti`);
  }
});

test('le lingue tradotte dicono che la traduzione è fatta con l\'IA, in testa all\'aiuto', () => {
  for (const l of LANGS.filter((x) => x !== 'it')) {
    assert.ok(STRINGS[l].ai, `${l}: nota IA`);
    assert.match(STRINGS[l].helpHtml.trim(), /^<h2>/, `${l}: l'aiuto deve iniziare dal titolo`);
  }
});

test('la lingua segue le preferenze del browser', () => {
  assert.equal(detectLang('', ['fr-FR', 'en']), 'fr');
  assert.equal(detectLang('', ['de-DE', 'pt-BR']), 'pt');
  assert.equal(detectLang('', ['zh-CN']), 'zh');
  assert.equal(detectLang('', ['it-IT']), 'it');
  assert.equal(detectLang('', ['de-DE', 'ja']), 'en'); // nessuna corrispondenza: inglese
  assert.equal(detectLang('?livello=2&lang=ar', ['it-IT']), 'ar'); // forzata nell'indirizzo
  assert.equal(detectLang('?lang=xx', ['es']), 'es');
  // la lingua scelta col selettore vince sul browser, ma non sull'indirizzo
  assert.equal(detectLang('', ['it-IT'], 'zh'), 'zh');
  assert.equal(detectLang('?lang=fr', ['it-IT'], 'zh'), 'fr');
  assert.equal(detectLang('', ['it-IT'], 'xx'), 'it');
});
