// Рендер домов (вилла героя + район): стены ПОТАЙЛАМИ — каждый тайл стены
// рисуется отдельным drawable со своей глубиной (d = x + y), поэтому объекты
// за стеной (деревья) корректно перекрываются. Окна светятся ночью.
// Город: уличные фонари на перекрёстках, скамейки в парке.
import { HOUSES, BUSHES, BENCHES } from '../config/map.js';
import { ROAD_V, ROAD_H } from '../config/neighborhood.js';
import { WALL_H, LOW_H } from '../core/constants.js';
import { iso } from '../world/Iso.js';
import { iell, rr, wallQuad } from './helpers.js';

// --- стены: один тайл --------------------------------------------------------
const DOOR_H = 52;                       // дверь «под людей» (кот ~20px)
function wallTileN(g, x, y, pal) {       // тайл северной высокой стены
  const A = iso(x, y), B = iso(x + 1, y);
  g.fillStyle = (x % 2) ? pal.wall2 : pal.wall;
  g.beginPath(); g.moveTo(A.x, A.y); g.lineTo(B.x, B.y);
  g.lineTo(B.x, B.y - WALL_H); g.lineTo(A.x, A.y - WALL_H); g.closePath(); g.fill();
  g.fillStyle = pal.wall2;               // карниз
  g.beginPath(); g.moveTo(A.x, A.y - WALL_H); g.lineTo(B.x, B.y - WALL_H);
  g.lineTo(B.x, B.y - WALL_H - 5); g.lineTo(A.x, A.y - WALL_H - 5); g.closePath(); g.fill();
  g.fillStyle = 'rgba(90,60,30,.25)';    // тень у основания
  g.beginPath(); g.moveTo(A.x, A.y); g.lineTo(B.x, B.y);
  g.lineTo(B.x, B.y - 4); g.lineTo(A.x, A.y - 4); g.closePath(); g.fill();
}
function wallTileV(g, x, y, pal) {      // тайл западной высокой стены
  const A = iso(x, y), B = iso(x, y + 1);
  g.fillStyle = (y % 2) ? pal.wall : pal.wall2;
  g.beginPath(); g.moveTo(A.x, A.y); g.lineTo(B.x, B.y);
  g.lineTo(B.x, B.y - WALL_H); g.lineTo(A.x, A.y - WALL_H); g.closePath(); g.fill();
  g.fillStyle = pal.wall2;
  g.beginPath(); g.moveTo(A.x, A.y - WALL_H); g.lineTo(B.x, B.y - WALL_H);
  g.lineTo(B.x, B.y - WALL_H - 5); g.lineTo(A.x, A.y - WALL_H - 5); g.closePath(); g.fill();
}
function stubTileH(g, x, y, pal) {      // тайл южной низкой стенки
  const A = iso(x, y), B = iso(x + 1, y);
  g.fillStyle = (x % 2) ? pal.wall : pal.wall2;
  g.beginPath(); g.moveTo(A.x, A.y); g.lineTo(B.x, B.y);
  g.lineTo(B.x, B.y - LOW_H); g.lineTo(A.x, A.y - LOW_H); g.closePath(); g.fill();
  g.fillStyle = pal.wall2;
  g.beginPath(); g.moveTo(A.x, A.y - LOW_H); g.lineTo(B.x, B.y - LOW_H);
  g.lineTo(B.x, B.y - LOW_H - 3); g.lineTo(A.x, A.y - LOW_H - 3); g.closePath(); g.fill();
}
function stubTileV(g, x, y, pal) {      // тайл восточной низкой стенки
  const A = iso(x, y), B = iso(x, y + 1);
  g.fillStyle = (y % 2) ? pal.wall : pal.wall2;
  g.beginPath(); g.moveTo(A.x, A.y); g.lineTo(B.x, B.y);
  g.lineTo(B.x, B.y - LOW_H); g.lineTo(A.x, A.y - LOW_H); g.closePath(); g.fill();
  g.fillStyle = pal.wall2;
  g.beginPath(); g.moveTo(A.x, A.y - LOW_H); g.lineTo(B.x, B.y - LOW_H);
  g.lineTo(B.x, B.y - LOW_H - 3); g.lineTo(A.x, A.y - LOW_H - 3); g.closePath(); g.fill();
}
// окно (тайл стены) — рама + стекло; ночью тёплое свечение
function windowN(g, wx, y, pal, night) {
  const A = iso(wx, y), ux = 32, uy = 16;
  wallQuad(g, A.x, A.y, ux, uy, .3, 20, 1.4, DOOR_H + 6, pal.trim);
  wallQuad(g, A.x, A.y, ux, uy, .42, 26, 1.16, DOOR_H - 8, night > .5 ? '#22345e' : '#bfe2f7');
  if (night > .5) wallQuad(g, A.x, A.y, ux, uy, .8, 32, .3, .2, '#f4ead7');
  else wallQuad(g, A.x, A.y, ux, uy, .55, 46, .34, .12, 'rgba(255,255,255,.85)');
  wallQuad(g, A.x, A.y, ux, uy, .97, 26, .06, DOOR_H - 4, pal.trim);
}
function windowW(g, x, wy, pal, night) {
  const A = iso(x, wy), ux = -32, uy = 16;
  wallQuad(g, A.x, A.y, ux, uy, .3, 20, 1.4, DOOR_H + 6, pal.trim);
  wallQuad(g, A.x, A.y, ux, uy, .42, 26, 1.16, DOOR_H - 8, night > .5 ? '#22345e' : '#cde8f8');
  if (night > .5) wallQuad(g, A.x, A.y, ux, uy, .8, 32, .3, .2, '#f4ead7');
  wallQuad(g, A.x, A.y, ux, uy, .97, 26, .06, DOOR_H - 4, pal.trim);
}
// дверные стойки (юг): высота под людей
function doorPosts(g, x, y) {
  const s = iso(x, y), s2 = iso(x + 1, y);
  g.fillStyle = '#8a6644';
  g.beginPath(); g.rect(s.x - 4, s.y - DOOR_H, 8, DOOR_H); g.fill();
  g.beginPath(); g.rect(s2.x - 4, s2.y - DOOR_H, 8, DOOR_H); g.fill();
  g.fillStyle = '#a87c4f';
  g.beginPath(); g.moveTo(s.x - 6, s.y - DOOR_H - 2); g.lineTo(s2.x + 6, s2.y - DOOR_H - 2);
  g.lineTo(s2.x + 6, s2.y - DOOR_H + 6); g.lineTo(s.x - 6, s.y - DOOR_H + 6); g.closePath(); g.fill();
}
function roomDivider(g, x, y, vert) {  // перегородка между комнатами
  const a = iso(x, y), b = vert ? iso(x, y + 1) : iso(x + 1, y);
  g.fillStyle = '#b79a70';
  g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y);
  g.lineTo(b.x, b.y - 14); g.lineTo(a.x, a.y - 14); g.closePath(); g.fill();
  g.fillStyle = '#e4c995';
  g.fillRect((a.x + b.x) / 2 - 2, (a.y + b.y) / 2 - 17, 4, 3);
}

// --- мебель -------------------------------------------------------------------
function P(x, y, z) { const s = iso(x, y); return { x: s.x, y: s.y - (z || 0) }; }
function box(g, p, w, h, top, side) {
  g.fillStyle = 'rgba(0,0,0,.18)'; iell(g, p.x, p.y + 1, w * .55, w * .24);
  g.fillStyle = side; g.beginPath();
  g.moveTo(p.x - w / 2, p.y); g.lineTo(p.x + w / 2, p.y);
  g.lineTo(p.x + w / 2, p.y - h); g.lineTo(p.x - w / 2, p.y - h); g.closePath(); g.fill();
  g.fillStyle = top; g.beginPath(); g.ellipse(p.x, p.y - h, w / 2, w / 4, 0, 0, 7); g.fill();
}
const FURN = {
  counter(g, f) {
    const p = P(f.x + f.w / 2, f.y + f.h / 2);
    box(g, p, 22 * f.w, 20, '#d9c49a', '#a8875f');
    g.fillStyle = '#6b4b33'; g.fillRect(p.x - 22 * f.w / 2 + 3, p.y - 22, 22 * f.w - 6, 2);
    g.fillStyle = '#c96a55'; iell(g, p.x - 22 * f.w / 4, p.y - 24, 6, 2.6);
    g.fillStyle = '#7fa596'; iell(g, p.x + 22 * f.w / 4, p.y - 24, 6, 2.6);
  },
  table(g, f) {
    const p = P(f.x + f.w / 2, f.y + f.h / 2);
    g.fillStyle = '#a87c4f'; g.fillRect(p.x - 16, p.y - 20, 5, 20); g.fillRect(p.x + 11, p.y - 20, 5, 20);
    g.fillStyle = '#caa06a'; iell(g, p.x, p.y - 21, 32, 14);
    g.fillStyle = '#e8d8a8'; iell(g, p.x - 6, p.y - 24, 9, 3.4);
    g.fillStyle = '#e0664d'; iell(g, p.x - 6, p.y - 26, 4, 2);
  },
  sofa2(g, f) {
    const c = P(f.x + f.w / 2, f.y + .5);
    g.fillStyle = 'rgba(0,0,0,.18)'; iell(g, c.x, c.y + 2, 30 * f.w / 3, 11);
    for (let i = 0; i < f.w; i++) {
      const q = P(f.x + i + .5, f.y + .5);
      g.fillStyle = '#e8875f'; g.beginPath(); g.ellipse(q.x, q.y - 14, 16, 11, 0, 0, 7); g.fill();
    }
    g.fillStyle = '#c25a41';
    g.beginPath(); g.moveTo(c.x - 17 * f.w, c.y + 2); g.lineTo(c.x + 17 * f.w, c.y + 2);
    g.lineTo(c.x + 15 * f.w, c.y - 12); g.lineTo(c.x - 15 * f.w, c.y - 12); g.closePath(); g.fill();
    g.fillStyle = '#f09a70';
    g.beginPath(); g.moveTo(c.x - 15 * f.w, c.y - 12); g.lineTo(c.x + 15 * f.w, c.y - 12);
    g.lineTo(c.x + 13 * f.w, c.y - 20); g.lineTo(c.x - 13 * f.w, c.y - 20); g.closePath(); g.fill();
    const q = P(f.x + f.w / 2, f.y + .5, 26);
    g.fillStyle = '#ffd166'; rr(g, q.x - 9, q.y - 6, 18, 12, 4); g.fill();
  },
  tv(g, f) {
    const p = P(f.x + .5, f.y + .5);
    g.fillStyle = '#6b4b33'; g.fillRect(p.x - 5, p.y - 12, 10, 12);
    g.fillStyle = '#2b2b2b'; rr(g, p.x - 15, p.y - 40, 30, 26, 2); g.fill();
    g.fillStyle = '#3f6d8a'; rr(g, p.x - 12, p.y - 37, 24, 20, 2); g.fill();
    g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(p.x - 11, p.y - 36, 8, 6);
  },
  lamp2(g, f) {
    const p = P(f.x + .5, f.y + .5);
    g.strokeStyle = '#5c4430'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x, p.y - 48); g.stroke();
    g.fillStyle = '#ffd98a';
    g.beginPath(); g.moveTo(p.x - 11, p.y - 48); g.lineTo(p.x + 11, p.y - 48);
    g.lineTo(p.x + 7, p.y - 61); g.lineTo(p.x - 7, p.y - 61); g.closePath(); g.fill();
  },
  rug2(g, f) {
    const p = P(f.x + f.w / 2, f.y + f.h / 2);
    g.save(); g.translate(p.x, p.y); g.scale(1, .5);
    g.fillStyle = '#c98a3f'; g.beginPath(); g.arc(0, 0, 34, 0, 7); g.fill();
    g.fillStyle = '#f1d9ae'; g.beginPath(); g.arc(0, 0, 24, 0, 7); g.fill();
    g.fillStyle = '#b05c3f'; g.beginPath(); g.arc(0, 0, 13, 0, 7); g.fill();
    g.restore();
  },
  litter2(g, f) {
    const p = P(f.x + .5, f.y + .5);
    box(g, p, 26, 12, '#cfe3da', '#7fa596');
    g.fillStyle = '#e8d8a8'; iell(g, p.x, p.y - 12, 9, 3.6);
  },
  sink(g, f) {
    const p = P(f.x + .5, f.y + .5);
    box(g, p, 24, 16, '#dfeef2', '#9fc4cc');
    g.fillStyle = '#7fb6c9'; iell(g, p.x, p.y - 16, 8, 3.4);
    g.fillStyle = '#c9e8f2'; iell(g, p.x, p.y - 17, 5, 2);
  },
  bed2(g, f) {
    const a = P(f.x + .1, f.y + .5), b = P(f.x + f.w - .1, f.y + .5);
    g.fillStyle = '#a84a3e';
    g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y);
    g.lineTo(b.x, b.y - 12); g.lineTo(a.x, a.y - 12); g.closePath(); g.fill();
    g.fillStyle = '#c65b4e';
    g.beginPath(); g.moveTo(a.x, a.y - 12); g.lineTo(b.x, b.y - 12);
    g.lineTo(b.x, b.y - 19); g.lineTo(a.x, a.y - 19); g.closePath(); g.fill();
    const h = P(f.x + .35, f.y + .5);
    g.fillStyle = '#f2ddb0'; iell(g, h.x, h.y - 22, 11, 5);
  },
  wardrobe(g, f) {
    const p = P(f.x + .5, f.y + .5);
    g.fillStyle = '#6b4b33';
    g.beginPath(); g.moveTo(p.x - 13, p.y); g.lineTo(p.x + 13, p.y);
    g.lineTo(p.x + 13, p.y - 46); g.lineTo(p.x - 13, p.y - 46); g.closePath(); g.fill();
    g.fillStyle = '#8a6644'; g.fillRect(p.x - 1, p.y - 44, 2, 40);
    g.fillStyle = '#ffd166'; g.fillRect(p.x - 4, p.y - 28, 2.6, 7); g.fillRect(p.x + 2, p.y - 28, 2.6, 7);
  },
  bowl2(g, f) {
    const p = P(f.x + .5, f.y + .5);
    g.fillStyle = '#b34f3d'; iell(g, p.x, p.y - 1, 7, 2.8);
    g.fillStyle = '#e0664d'; iell(g, p.x, p.y - 4, 7, 2.8);
    g.fillStyle = '#9c6b33'; iell(g, p.x, p.y - 4.5, 4.6, 1.8);
  },
  bathtub(g, f) {
    const p = P(f.x + f.w / 2, f.y + .5);
    box(g, p, 22 * f.w, 18, '#f4fbfd', '#9fc4cc');
    g.fillStyle = '#8fd0f0'; iell(g, p.x, p.y - 18, 22 * f.w / 2 - 4, 6);
    g.fillStyle = '#c9e8f2'; iell(g, p.x - 22 * f.w / 4, p.y - 19, 5, 2);
  },
  washer(g, f) {
    const p = P(f.x + .5, f.y + .5);
    box(g, p, 24, 30, '#eef2f4', '#b8c4c9');
    g.fillStyle = '#7fa596'; g.beginPath(); g.arc(p.x, p.y - 22, 8, 0, 7); g.fill();
    g.fillStyle = '#c9e8f2'; g.beginPath(); g.arc(p.x, p.y - 22, 5, 0, 7); g.fill();
  },
  bookshelf(g, f) {
    const p = P(f.x + .5, f.y + f.h / 2);
    g.fillStyle = '#6b4b33';
    g.beginPath(); g.moveTo(p.x - 12, p.y); g.lineTo(p.x + 12, p.y);
    g.lineTo(p.x + 12, p.y - 40); g.lineTo(p.x - 12, p.y - 40); g.closePath(); g.fill();
    const cols = ['#c96a55', '#7d6a8a', '#6d8a5f', '#b58a52', '#48657d'];
    for (let s = 0; s < Math.max(1, f.h); s++) {
      for (let i = 0; i < 5; i++) {
        g.fillStyle = cols[(i + s) % 5];
        g.fillRect(p.x - 10 + i * 4.2, p.y - 8 - (s + 1) * (34 / Math.max(1, f.h)) + 2, 3.4, 30 / Math.max(1, f.h) - 2);
      }
    }
  },
  desk(g, f) {
    const p = P(f.x + f.w / 2, f.y + .5);
    g.fillStyle = '#8a6644'; g.fillRect(p.x - 14 * f.w / 2, p.y - 22, 5, 22); g.fillRect(p.x + 14 * f.w / 2 - 5, p.y - 22, 5, 22);
    g.fillStyle = '#caa06a'; iell(g, p.x, p.y - 23, 16 * f.w, 8);
    g.fillStyle = '#f4ead7'; rr(g, p.x - 7, p.y - 28, 14, 9, 2); g.fill();  // книга
    g.fillStyle = '#c96a55'; g.fillRect(p.x - 6, p.y - 27, 12, 2);
  },
  coatrack(g, f) {
    const p = P(f.x + .5, f.y + .5);
    g.strokeStyle = '#5c4430'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x, p.y - 42); g.stroke();
    g.beginPath(); g.moveTo(p.x - 8, p.y - 40); g.lineTo(p.x + 8, p.y - 40); g.stroke();
    g.fillStyle = '#7d6a8a'; iell(g, p.x - 8, p.y - 26, 5, 12);              // пальто
  },
  plant(g, f) {
    const p = P(f.x + .5, f.y + .5);
    g.fillStyle = '#a87c4f'; iell(g, p.x, p.y - 10, 9, 6);
    g.fillStyle = '#8a6644'; iell(g, p.x, p.y - 4, 7, 4);
    g.fillStyle = '#579a52';
    g.beginPath(); g.arc(p.x - 6, p.y - 24, 8, 0, 7); g.fill();
    g.beginPath(); g.arc(p.x + 6, p.y - 26, 9, 0, 7); g.fill();
    g.fillStyle = '#6fb468'; g.beginPath(); g.arc(p.x, p.y - 34, 10, 0, 7); g.fill();
  },
  toyshelf(g, f) {
    const p = P(f.x + .5, f.y + .5);
    g.fillStyle = '#8a6644';
    g.beginPath(); g.moveTo(p.x - 12, p.y); g.lineTo(p.x + 12, p.y);
    g.lineTo(p.x + 12, p.y - 30); g.lineTo(p.x - 12, p.y - 30); g.closePath(); g.fill();
    g.fillStyle = '#e0556e'; g.beginPath(); g.arc(p.x - 5, p.y - 24, 4, 0, 7); g.fill();
    g.fillStyle = '#ffd166'; g.beginPath(); g.arc(p.x + 4, p.y - 24, 4, 0, 7); g.fill();
    g.fillStyle = '#9ad0ff'; g.fillRect(p.x - 2, p.y - 14, 8, 6);
  },
  armchair(g, f) {
    const p = P(f.x + .5, f.y + .5);
    g.fillStyle = 'rgba(0,0,0,.18)'; iell(g, p.x, p.y + 1, 16, 6);
    g.fillStyle = '#7d6a8a'; rr(g, p.x - 12, p.y - 26, 24, 22, 5); g.fill();
    g.fillStyle = '#9b86ab'; rr(g, p.x - 9, p.y - 34, 18, 12, 4); g.fill();
    g.fillStyle = '#6a5a7a'; rr(g, p.x - 12, p.y - 8, 24, 5, 2); g.fill();
  },
};

// --- уличные фонари и скамейки -----------------------------------------------
function drawStreetlight(g, x, y, night, glow) {
  const s = iso(x, y);
  g.fillStyle = 'rgba(0,0,0,.2)'; iell(g, s.x, s.y + 1, 6, 2.6);
  g.strokeStyle = '#4a4f57'; g.lineWidth = 4;
  g.beginPath(); g.moveTo(s.x, s.y); g.lineTo(s.x, s.y - 64); g.stroke();
  g.beginPath(); g.moveTo(s.x, s.y - 64); g.quadraticCurveTo(s.x + 12, s.y - 66, s.x + 16, s.y - 56); g.stroke();
  g.fillStyle = night > .25 ? '#ffe9a8' : '#d8dde2';
  g.beginPath(); g.ellipse(s.x + 16, s.y - 54, 7, 4.5, 0, 0, 7); g.fill();
  if (night > .25 && glow) g.drawImage(glow, s.x + 16 - 48, s.y - 54 - 48, 96, 96);
}
function drawBench(g, b) {
  const s = iso(b.x, b.y);
  g.fillStyle = 'rgba(0,0,0,.2)'; iell(g, s.x, s.y + 1, 15, 6);
  g.fillStyle = '#8a6644';
  g.fillRect(s.x - 13, s.y - 12, 4, 12); g.fillRect(s.x + 9, s.y - 12, 4, 12);
  g.fillStyle = '#a87c4f'; g.fillRect(s.x - 15, s.y - 15, 30, 4);
  g.fillStyle = '#a87c4f'; g.fillRect(s.x - 15, s.y - 28, 30, 4);   // спинка
  g.fillStyle = '#8a6644'; g.fillRect(s.x - 15, s.y - 28, 3, 14); g.fillRect(s.x + 12, s.y - 28, 3, 14);
}
function drawBush(g, b, t) {
  const s = iso(b.x, b.y), sw = Math.sin(t * .6 + b.x) * 1.2 * b.s;
  g.fillStyle = 'rgba(0,0,0,.18)'; iell(g, s.x, s.y + 1, 13 * b.s, 5 * b.s);
  g.fillStyle = '#3f7d44';
  g.beginPath(); g.arc(s.x - 7 * b.s + sw * .4, s.y - 7 * b.s, 8 * b.s, 0, 7); g.fill();
  g.beginPath(); g.arc(s.x + 7 * b.s + sw * .4, s.y - 7 * b.s, 8 * b.s, 0, 7); g.fill();
  g.fillStyle = '#579a52';
  g.beginPath(); g.arc(s.x + sw * .6, s.y - 11 * b.s, 9 * b.s, 0, 7); g.fill();
  g.fillStyle = '#e86fa0';
  g.beginPath(); g.arc(s.x - 5 + sw, s.y - 13 * b.s, 1.6, 0, 7); g.fill();
  g.beginPath(); g.arc(s.x + 6 + sw, s.y - 10 * b.s, 1.6, 0, 7); g.fill();
}

let glowSprite = null;
function makeGlow() {                    // спрайт свечения (один раз)
  if (glowSprite || typeof document === 'undefined') return glowSprite;
  const c = document.createElement('canvas');
  c.width = c.height = 96;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(48, 48, 4, 48, 48, 46);
  gr.addColorStop(0, 'rgba(255,225,150,.55)');
  gr.addColorStop(1, 'rgba(255,225,150,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 96, 96);
  glowSprite = c;
  return c;
}

// --- сборка drawables --------------------------------------------------------
export function collectNeighborhoodDrawables(g, state, night, vis) {
  const D = [];
  const glow = night > .25 ? makeGlow() : null;
  const inVis = (x, y) => x >= vis.x0 - 3 && x <= vis.x1 + 3 && y >= vis.y0 - 3 && y <= vis.y1 + 3;

  for (const h of HOUSES) {
    if (!inVis(h.x + h.w / 2, h.y + h.h / 2) &&
        (h.x > vis.x1 + 2 || h.x + h.w < vis.x0 - 2 || h.y > vis.y1 + 2 || h.y + h.h < vis.y0 - 2)) continue;
    const pal = h.pal;
    const yS = h.y + h.h - 1;                       // ряд южной стены
    const southGaps = h.doors.filter(d => d.dir === 's').map(d => d.x);
    const westGaps = h.doors.filter(d => d.dir === 'w').map(d => d.y);

    // тень фундамента
    const a = iso(h.x, h.y), b = iso(h.x + h.w, h.y), c = iso(h.x + h.w, h.y + h.h), d2 = iso(h.x, h.y + h.h);
    D.push({ d: h.x + h.y + .2, f: () => {
      g.fillStyle = 'rgba(35,25,20,.22)';
      g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y);
      g.lineTo(c.x, c.y); g.lineTo(d2.x, d2.y); g.closePath(); g.fill();
    }});

    // стены ПОТАЙЛАМ: честная глубина — дерево за стеной перекрывается корректно
    for (let x = h.x; x < h.x + h.w; x++) {
      const wx = x, isWin = h.windows.n.includes(x);
      if (!inVis(x, h.y)) continue;
      D.push({ d: x + h.y + .3, f: () => {
        wallTileN(g, x, h.y, pal);
        if (isWin) windowN(g, wx, h.y, pal, night);
      }});
    }
    for (let y = h.y; y < h.y + h.h; y++) {
      const isWin = h.windows.w.includes(y), gap = westGaps.includes(y);
      if (gap || !inVis(h.x, y)) continue;
      D.push({ d: h.x + y + .4, f: () => {
        wallTileV(g, h.x, y, pal);
        if (isWin) windowW(g, h.x, y, pal, night);
      }});
    }
    for (let x = h.x; x < h.x + h.w; x++) {
      if (southGaps.includes(x) || !inVis(x, yS)) continue;
      D.push({ d: x + yS + .95, f: () => stubTileH(g, x, yS, pal) });
    }
    for (let y = h.y + 1; y < yS; y++) {
      if (!inVis(h.x + h.w - 1, y)) continue;
      D.push({ d: h.x + h.w - 1 + y + .45, f: () => stubTileV(g, h.x + h.w - 1, y, pal) });
    }
    // дверные стойки
    for (let i = 0; i < southGaps.length; i += 2) {
      const gx = southGaps[i];
      D.push({ d: gx + yS + .96, f: () => doorPosts(g, gx, yS) });
    }
    // перегородки комнат
    for (const dv of h.dividers) {
      if (!inVis(dv.x, dv.y)) continue;
      D.push({ d: dv.x + dv.y + .05, f: () => roomDivider(g, dv.x, dv.y, dv.vert) });
    }
    // мебель
    for (const f of h.furn) {
      const draw = FURN[f.kind];
      if (!draw || !inVis(f.x, f.y)) continue;
      D.push({ d: f.x + f.y + (f.kind === 'rug2' ? .1 : .5), f: () => draw(g, f) });
    }
  }

  // уличные фонари на перекрёстках
  for (const v of ROAD_V) {
    if (v === 10) continue;
    for (const hy of ROAD_H) {
      const lx = v + 1.8, ly = hy + 1.8;
      if (!inVis(lx, ly)) continue;
      D.push({ d: lx + ly + .6, f: () => drawStreetlight(g, lx, ly, night, glow) });
    }
  }
  // скамейки
  for (const b of BENCHES) {
    if (!inVis(b.x, b.y)) continue;
    D.push({ d: b.x + b.y + .4, f: () => drawBench(g, b) });
  }
  // кусты
  for (const b of BUSHES) {
    if (!inVis(b.x, b.y)) continue;
    D.push({ d: b.x + b.y + .4, f: () => drawBush(g, b, state.time.t) });
  }
  return D;
}
