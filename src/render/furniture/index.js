import { FURNITURE } from '../../config/map.js';
import { iso } from '../../world/Iso.js';
import { iell, rr } from '../helpers.js';

const pos = id => FURNITURE.find(f => f.id === id);

function bowlFood(g, s, state) {
  const p = iso(s.x, s.y), lvl = state.world.bowlFood;
  g.fillStyle = 'rgba(0,0,0,.2)'; iell(g, p.x, p.y, 12, 5);
  g.fillStyle = '#b34f3d'; iell(g, p.x, p.y - 1, 11, 4.5);
  g.fillStyle = '#e0664d'; iell(g, p.x, p.y - 5, 11, 4.5);
  g.fillStyle = '#8c3a2c'; iell(g, p.x, p.y - 5, 7.5, 3);
  if (lvl > 0) {
    g.fillStyle = '#9c6b33';
    iell(g, p.x, p.y - 5.5, 6.5 * Math.max(.35, lvl), 2.6 * Math.max(.35, lvl));
    g.fillStyle = '#7a4f22';
    for (let i = 0; i < 4 * lvl; i++) {
      const a = ((i * 2654435761) % 100) / 100 * 6.28;
      g.beginPath(); g.arc(p.x + Math.cos(a) * 4 * lvl, p.y - 6 + Math.sin(a) * 1.6, 1.2, 0, 7); g.fill();
    }
  }
}
function bowlWater(g, s, state) {
  const p = iso(s.x, s.y), t = state.time.t;
  g.fillStyle = 'rgba(0,0,0,.2)'; iell(g, p.x, p.y, 11, 4.5);
  g.fillStyle = '#3c78a8'; iell(g, p.x, p.y - 1, 10, 4);
  g.fillStyle = '#4f97c7'; iell(g, p.x, p.y - 4.5, 10, 4);
  g.fillStyle = '#8fd0f0'; iell(g, p.x, p.y - 4.5, 7, 2.8);
  g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1.2;
  g.beginPath(); g.arc(p.x - 2, p.y - 5, 3, Math.PI * 1.1 + t, Math.PI * 1.6 + t); g.stroke();
}
function bed(g, s) {
  const p = iso(s.x, s.y);
  g.fillStyle = 'rgba(0,0,0,.22)'; iell(g, p.x, p.y + 1, 30, 12);
  g.fillStyle = '#a84a3e'; iell(g, p.x, p.y - 2, 29, 12);
  g.fillStyle = '#c65b4e'; iell(g, p.x, p.y - 8, 29, 12);
  g.fillStyle = '#f2ddb0'; iell(g, p.x, p.y - 7.5, 18, 7.5);
}
function sofa(g, s) {
  // диван: s.x — центр, занимает 3 тайла по x на тайле s.y
  const P = (x, y, z) => { const q = iso(x, y); return { x: q.x, y: q.y - z }; };
  const x0 = s.x - 1.7, x1 = s.x + 1.7, y = s.y, bh = 34, h = 16;
  const bD = P(x0, y, bh), bC = P(x1, y, bh);
  g.fillStyle = '#f09a70';                                     // передняя юбка
  g.beginPath(); g.moveTo(bD.x, bD.y); g.lineTo(bC.x, bC.y);
  g.lineTo(P(x1, y, 0).x, P(x1, y, 0).y); g.lineTo(P(x0, y, 0).x, P(x0, y, 0).y); g.closePath(); g.fill();
  g.fillStyle = '#f4a984';                                     // верх сиденья
  const tA = P(x0, y, bh), tB = P(x1, y, bh), tC = P(x1, y + .8, bh), tD = P(x0, y + .8, bh);
  g.beginPath(); g.moveTo(tA.x, tA.y); g.lineTo(tB.x, tB.y); g.lineTo(tC.x, tC.y); g.lineTo(tD.x, tD.y); g.closePath(); g.fill();
  g.fillStyle = '#d96a4f';                                     // спинка
  g.beginPath(); g.moveTo(tD.x, tD.y); g.lineTo(tC.x, tC.y);
  g.lineTo(P(x1, y + .8, 0).x, P(x1, y + .8, 0).y); g.lineTo(P(x0, y + .8, 0).x, P(x0, y + .8, 0).y); g.closePath(); g.fill();
  g.fillStyle = '#b34f3d';
  g.beginPath(); g.moveTo(tB.x, tB.y); g.lineTo(tC.x, tC.y);
  g.lineTo(P(x1, y + .8, 0).x, P(x1, y + .8, 0).y); g.lineTo(P(x1, y, 0).x, P(x1, y, 0).y); g.closePath(); g.fill();
  g.fillStyle = '#e8875f';                                     // подлокотники
  for (const [ax0, ax1] of [[x0, x0 + .3], [x1 - .3, x1]]) {
    const aA = P(ax0, y, h + 26), aB = P(ax1, y, h + 26), aC = P(ax1, y + .8, h + 26), aD = P(ax0, y + .8, h + 26);
    g.beginPath(); g.moveTo(aA.x, aA.y); g.lineTo(aB.x, aB.y); g.lineTo(aC.x, aC.y); g.lineTo(aD.x, aD.y); g.closePath(); g.fill();
    g.fillStyle = '#c25a41';
    g.beginPath(); g.moveTo(aD.x, aD.y); g.lineTo(aC.x, aC.y);
    g.lineTo(P(ax1, y + .8, 0).x, P(ax1, y + .8, 0).y); g.lineTo(P(ax0, y + .8, 0).x, P(ax0, y + .8, 0).y); g.closePath(); g.fill();
    g.fillStyle = '#e8875f';
  }
  const q = P(s.x, y + .4, bh + 5);                            // подушка
  g.fillStyle = '#ffd166'; rr(g, q.x - 10, q.y - 8, 20, 16, 5); g.fill();
}
function scratch(g, s, state) {
  const p = iso(s.x, s.y);
  g.save(); g.translate(p.x, p.y);
  g.rotate(Math.sin(state.time.t * 22) * state.world.postWob * .05);
  g.fillStyle = 'rgba(0,0,0,.22)'; iell(g, 0, 1, 15, 6);
  g.fillStyle = '#a87c4f'; iell(g, 0, -1, 14, 6);
  g.fillStyle = '#caa06a'; rr(g, -6, -48, 12, 48, 3); g.fill();
  g.strokeStyle = '#a37c48'; g.lineWidth = 1.6;
  for (let yy = -44; yy < -4; yy += 5) { g.beginPath(); g.moveTo(-6, yy); g.lineTo(6, yy + 2); g.stroke(); }
  g.fillStyle = '#d9b06a'; iell(g, 0, -49, 9, 4);
  g.restore();
}
function lamp(g, s) {
  const p = iso(s.x, s.y);
  g.fillStyle = 'rgba(0,0,0,.2)'; iell(g, p.x, p.y, 9, 4);
  g.strokeStyle = '#5c4430'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x, p.y - 52); g.stroke();
  g.fillStyle = '#ffd98a';
  g.beginPath(); g.moveTo(p.x - 12, p.y - 52); g.lineTo(p.x + 12, p.y - 52);
  g.lineTo(p.x + 8, p.y - 65); g.lineTo(p.x - 8, p.y - 65); g.closePath(); g.fill();
  g.fillStyle = '#e8b45e'; g.fillRect(p.x - 12, p.y - 52, 24, 2);
}
function yarn(g, s, state) {
  const p = iso(s.x, s.y);
  g.fillStyle = 'rgba(0,0,0,.2)'; iell(g, p.x, p.y, 10, 4);
  g.save(); g.translate(p.x, p.y - 6);
  g.rotate(Math.sin(state.time.t * 14) * state.world.yarnWob * .2);
  g.fillStyle = '#e0556e'; g.beginPath(); g.arc(0, 0, 8.5, 0, 7); g.fill();
  g.strokeStyle = '#b23a52'; g.lineWidth = 1.4;
  for (const r of [.35, .75]) { g.beginPath(); g.arc(0, 0, 8.5 * r, -.6, 2.6); g.stroke(); }
  g.beginPath(); g.arc(0, 0, 8.5, 2.5, 5); g.stroke();
  g.restore();
  g.strokeStyle = '#e0556e'; g.lineWidth = 1.6;
  g.beginPath(); g.moveTo(p.x + 7, p.y - 3); g.quadraticCurveTo(p.x + 16, p.y + 2, p.x + 22, p.y - 2); g.stroke();
}
function litterBase(g, s) {
  const tx = Math.floor(s.x), ty = Math.floor(s.y);
  const ins = .16, x0 = tx + ins, x1 = tx + 1 - ins, y0 = ty + ins, y1 = ty + 1 - ins, z = 12;
  const A = iso(x0, y0), B = iso(x1, y0), C = iso(x1, y1), D = iso(x0, y1);
  g.fillStyle = 'rgba(0,0,0,.2)'; iell(g, (C.x + A.x) / 2, C.y + 2, 26, 9);
  g.fillStyle = '#93b5a7';
  g.beginPath(); g.moveTo(B.x, B.y - z); g.lineTo(C.x, C.y - z); g.lineTo(C.x, C.y); g.lineTo(B.x, B.y); g.closePath(); g.fill();
  g.fillStyle = '#a8c9bb';
  g.beginPath(); g.moveTo(D.x, D.y - z); g.lineTo(C.x, C.y - z); g.lineTo(C.x, C.y); g.lineTo(D.x, D.y); g.closePath(); g.fill();
  g.fillStyle = '#cfe3da';
  g.beginPath(); g.moveTo(A.x, A.y - z); g.lineTo(B.x, B.y - z); g.lineTo(C.x, C.y - z); g.lineTo(D.x, D.y - z); g.closePath(); g.fill();
  const ins2 = .3, a2 = iso(tx + ins2, ty + ins2), c2 = iso(tx + 1 - ins2, ty + 1 - ins2);
  g.fillStyle = '#e8d8a8';
  const b2 = iso(tx + 1 - ins2, ty + ins2), d2 = iso(tx + ins2, ty + 1 - ins2);
  g.beginPath(); g.moveTo(a2.x, a2.y - z); g.lineTo(b2.x, b2.y - z); g.lineTo(c2.x, c2.y - z); g.lineTo(d2.x, d2.y - z); g.closePath(); g.fill();
}
function litterFront(g, s) {
  const tx = Math.floor(s.x), ty = Math.floor(s.y);
  const ins = .13, x1 = tx + 1 - ins, y1 = ty + 1 - ins, x0 = tx + ins, y0 = ty + ins, z = 13;
  const B = iso(x1, y0), C = iso(x1, y1), D = iso(x0, y1);
  g.fillStyle = '#7fa596';
  g.beginPath(); g.moveTo(B.x, B.y - z); g.lineTo(C.x, C.y - z); g.lineTo(C.x, C.y + 1); g.lineTo(B.x, B.y + 1); g.closePath(); g.fill();
  g.fillStyle = '#93bfae';
  g.beginPath(); g.moveTo(D.x, D.y - z); g.lineTo(C.x, C.y - z); g.lineTo(C.x, C.y + 1); g.lineTo(D.x, D.y + 1); g.closePath(); g.fill();
}

export function collectFurnitureDrawables(g, state) {
  return [
    { d: pos('food').x + pos('food').y,     f: () => bowlFood(g, pos('food'), state) },
    { d: pos('water').x + pos('water').y,   f: () => bowlWater(g, pos('water'), state) },
    { d: pos('bed').x + pos('bed').y,       f: () => bed(g, pos('bed')) },
    { d: pos('sofa').x + pos('sofa').y,     f: () => sofa(g, pos('sofa')) },
    { d: pos('scratch').x + pos('scratch').y, f: () => scratch(g, pos('scratch'), state) },
    { d: pos('lamp').x + pos('lamp').y,     f: () => lamp(g, pos('lamp')) },
    { d: pos('yarn').x + pos('yarn').y,     f: () => yarn(g, pos('yarn'), state) },
    { d: pos('litter').x + pos('litter').y,   f: () => litterBase(g, pos('litter')) },
    { d: pos('litter').x + pos('litter').y + 1, f: () => litterFront(g, pos('litter')) },
  ];
}
