// Chi passa in corridoio: bambini, il bidello con un bambino per mano, una classe
// in fila, una palla inseguita e, ogni tanto, un alieno verde. Solo decorazione.
// Le figure sono viste dall'alto come il resto della pianta e camminano verso il basso;
// per salire il gruppo viene girato di 180°.

const NS = 'http://www.w3.org/2000/svg';
const HAIR = ['#3b2a1a', '#6b4423', '#d9a441', '#1f1f1f', '#a0522d', '#c0c0c0'];
const SHIRTS = ['#e5484d', '#3e7bfa', '#30a46c', '#f76b15', '#8e4ec6', '#f5c518', '#ec5d9e', '#12a594'];
const SKIN = '#f1c27d';

function el(tag, attrs, parent) {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (parent) parent.appendChild(e);
  return e;
}

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

// Una persona vista dall'alto: piedi davanti, spalle, testa (capelli).
function person(parent, { x = 0, y = 0, s = 1, shirt = pick(SHIRTS), hair = pick(HAIR), stepMs = 500 }) {
  const g = el('g', { transform: `translate(${x} ${y}) scale(${s})` }, parent);
  for (const side of ['l', 'r']) {
    const f = el('ellipse', { class: `foot ${side}`, cx: side === 'l' ? -4 : 4, cy: 5, rx: 2.6, ry: 4 }, g);
    f.style.animationDuration = `${stepMs}ms`;
    if (side === 'r') f.style.animationDelay = `-${stepMs}ms`;
  }
  el('ellipse', { cx: 0, cy: 0, rx: 9, ry: 5, fill: shirt }, g);
  el('circle', { cx: 0, cy: 0.5, r: 4.6, fill: hair }, g);
  return g;
}

export const KINDS = [
  { w: 28, make: oneKid },
  { w: 18, make: twoKids },
  { w: 20, make: janitorWithKid },
  { w: 10, make: ballChase },
  { w: 8, make: classInLine },
  { w: 9, make: alien },
];

function oneKid(g) {
  person(g, { stepMs: 420 });
  return { speed: 0.045, length: 14 };
}

function twoKids(g) {
  person(g, { x: -9, stepMs: 450 });
  person(g, { x: 10, y: -4, stepMs: 470 });
  return { speed: 0.04, length: 20 };
}

function janitorWithKid(g) {
  // la mano: un braccio che unisce i due
  el('line', { x1: -3, y1: 1, x2: 12, y2: 2, stroke: SKIN, 'stroke-width': 2.5, 'stroke-linecap': 'round' }, g);
  person(g, { x: -12, s: 1.3, shirt: '#4a6fa5', hair: '#9a9a9a', stepMs: 600 });
  person(g, { x: 14, y: 1, s: 0.85, stepMs: 380 });
  return { speed: 0.03, length: 20 };
}

function ballChase(g) {
  const ball = el('g', { class: 'ball' }, el('g', { transform: 'translate(0 34)' }, g));
  el('circle', { cx: 0, cy: 0, r: 6, fill: '#fff', stroke: '#333', 'stroke-width': 1 }, ball);
  el('path', { d: 'M -6 0 Q 0 -4 6 0 M 0 -6 Q 3 0 0 6', stroke: '#e5484d', 'stroke-width': 1.3, fill: 'none' }, ball);
  person(g, { stepMs: 260 });
  return { speed: 0.09, length: 50 };
}

function classInLine(g) {
  person(g, { s: 1.25, shirt: '#8e4ec6', hair: '#3b2a1a', stepMs: 560 }); // la maestra davanti
  const n = 4 + Math.floor(Math.random() * 3);
  for (let i = 1; i <= n; i++) person(g, { x: (i % 2 ? -3 : 3), y: -i * 17, s: 0.85, stepMs: 400 + Math.random() * 80 });
  return { speed: 0.032, length: 20 + n * 17 };
}

function alien(g) {
  const a = el('g', { class: 'alien' }, g);
  for (const sx of [-1, 1]) {
    el('line', { x1: 0, y1: 0, x2: sx * 12, y2: -9, stroke: '#3f9f3f', 'stroke-width': 1.5 }, a);
    el('circle', { cx: sx * 12, cy: -9, r: 2.4, fill: '#d4ff4f' }, a);
  }
  el('ellipse', { cx: 0, cy: -2, rx: 8, ry: 6, fill: '#4fc94f' }, a);
  el('circle', { cx: 0, cy: 2, r: 7.5, fill: '#7ee07e' }, a);
  el('ellipse', { cx: -3, cy: 5, rx: 2.4, ry: 3.2, fill: '#111' }, a);
  el('ellipse', { cx: 3, cy: 5, rx: 2.4, ry: 3.2, fill: '#111' }, a);
  return { speed: 0.05, length: 16, sway: 10 };
}

export class Corridor {
  constructor({ xMin, xMax, height }) {
    this.xMin = xMin;
    this.xMax = xMax;
    this.height = height;
    this.layer = document.createElementNS(NS, 'g');
    this.layer.setAttribute('class', 'walkers');
    this.walkers = [];
    this.last = 0;
    this.timer = null;
    this.visible = true; // se il corridoio non si vede, non fa passare nessuno
  }

  start() {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    this.spawn();
    requestAnimationFrame((t) => this.tick(t));
  }

  spawn() {
    if (this.visible && this.walkers.length < 3 && !document.hidden) {
      const tot = KINDS.reduce((a, k) => a + k.w, 0);
      let r = Math.random() * tot;
      const kind = KINDS.find((k) => (r -= k.w) <= 0) ?? KINDS[0];
      const g = el('g', { class: 'walker' }, this.layer);
      const inner = el('g', { transform: 'scale(1.6)' }, g);
      const info = kind.make(inner);
      const dir = Math.random() < 0.5 ? 1 : -1;
      const x = this.xMin + 30 + Math.random() * (this.xMax - this.xMin - 60);
      info.length *= 1.6;
      const y = dir > 0 ? -info.length - 20 : this.height + info.length + 20;
      this.walkers.push({ g, x, y, dir, t: Math.random() * 1000, ...info });
    }
    this.timer = setTimeout(() => this.spawn(), 2500 + Math.random() * 5000);
  }

  tick(now) {
    const dt = Math.min(now - (this.last || now), 50);
    this.last = now;
    for (const w of this.walkers) {
      w.y += w.dir * w.speed * dt;
      w.t += dt;
      const x = w.x + (w.sway ? Math.sin(w.t / 300) * w.sway * 1.6 : 0);
      w.g.setAttribute('transform', `translate(${x} ${w.y}) rotate(${w.dir > 0 ? 0 : 180})`);
    }
    this.walkers = this.walkers.filter((w) => {
      const gone = w.dir > 0 ? w.y > this.height + w.length + 30 : w.y < -w.length - 30;
      if (gone) w.g.remove();
      return !gone;
    });
    requestAnimationFrame((t) => this.tick(t));
  }
}
