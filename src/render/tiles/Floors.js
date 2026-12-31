import { IN, W, H } from '../../core/constants.js';
import { PATH_TILES, ROADS, CROSSWALK, roomAt } from '../../config/map.js';
import { ROAD_V, ROAD_H } from '../../config/neighborhood.js';
import { iso } from '../../world/Iso.js';
import { hsh, lerp } from '../../core/utils.js';
import { tileDiamond } from '../helpers.js';

// стиль пола по типу комнаты
const ROOM_FLOOR = {
  kitchen: (g, x, y, h1) => {                   // клетчатая плитка
    g.fillStyle = (x + y) % 2 ? `hsl(200,14%,${74 + h1 * 5}%)` : `hsl(205,16%,${60 + h1 * 5}%)`;
    g.fill();
    g.strokeStyle = 'rgba(60,70,80,.25)'; g.lineWidth = 1; g.stroke();
  },
  living: (g, x, y, h1) => {                    // тёплый паркет
    g.fillStyle = `hsl(30,38%,${50 + h1 * 6}%)`;
    g.fill();
    g.strokeStyle = 'rgba(90,58,30,.3)'; g.lineWidth = 1;
    const p = iso(x, y), c = iso(x + 1, y), l = iso(x, y + 1), b = iso(x + 1, y + 1);
    g.beginPath();
    g.moveTo(lerp(p.x, c.x, .5), lerp(p.y, c.y, .5));
    g.lineTo(lerp(l.x, b.x, .5), lerp(l.y, b.y, .5));
    g.stroke();
  },
  bath: (g, x, y, h1) => {                      // голубая плитка
    g.fillStyle = (x + y) % 2 ? `hsl(194,28%,${80 + h1 * 4}%)` : `hsl(196,30%,${68 + h1 * 4}%)`;
    g.fill();
    g.strokeStyle = 'rgba(70,100,110,.3)'; g.lineWidth = 1; g.stroke();
  },
  bedroom: (g, x, y, h1) => {                   // тёплый ковролин
    g.fillStyle = `hsl(12,26%,${58 + h1 * 5}%)`;
    g.fill();
  },
  hall: (g, x, y, h1) => {                      // прихожая — плитка
    g.fillStyle = `hsl(38,22%,${62 + h1 * 5}%)`;
    g.fill();
    g.strokeStyle = 'rgba(90,70,40,.22)'; g.lineWidth = 1; g.stroke();
  },
  library: (g, x, y, h1) => {                   // тёмный паркет
    g.fillStyle = `hsl(24,36%,${42 + h1 * 5}%)`;
    g.fill();
  },
  study: (g, x, y, h1) => {                     // кабинет — ламинат
    g.fillStyle = `hsl(32,30%,${54 + h1 * 5}%)`;
    g.fill();
  },
  play: (g, x, y, h1) => {                     // игровая — яркий ковёр
    g.fillStyle = (x + y) % 2 ? `hsl(160,20%,${62 + h1 * 4}%)` : `hsl(150,22%,${72 + h1 * 4}%)`;
    g.fill();
  },
};

const isRoad = (x, y) => ROADS.has(`${x},${y}`);

export function drawFloors(g, state, vis) {
  const x0 = Math.max(0, vis.x0 - 1), x1 = Math.min(W - 1, vis.x1 + 1);
  const y0 = Math.max(0, vis.y0 - 1), y1 = Math.min(H - 1, vis.y1 + 1);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const h1 = hsh(x, y);
    const room = roomAt(x, y);
    tileDiamond(g, x, y);
    if (room) {
      const fn = ROOM_FLOOR[room.type];
      if (fn) fn(g, x, y, h1); else g.fill();
    } else if (isRoad(x, y)) {
      g.fillStyle = '#8d8068'; g.fill();
      g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 1.5; g.stroke();
      if (CROSSWALK.has(`${x},${y}`)) {        // «зебра»
        g.fillStyle = 'rgba(244,240,230,.75)';
        const p = iso(x + .5, y + .5);
        for (let i = 0; i < 3; i++) {
          g.save(); g.translate(p.x - 10 + i * 10, p.y); g.scale(1, .5);
          g.beginPath(); g.arc(0, 0, 3.4, 0, 7); g.fill(); g.restore();
        }
      }
    } else if (PATH_TILES.has(`${x},${y}`)) {
      g.fillStyle = `hsl(90,8%,${48 + h1 * 8}%)`; g.fill();
      g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 1.5; g.stroke();
    } else if ((x > 1 && y > 1 && x < W - 2 && y < H - 2) &&
               (isRoad(x - 1, y) || isRoad(x + 1, y) || isRoad(x, y - 1) || isRoad(x, y + 1))) {
      g.fillStyle = `hsl(42,12%,${66 + h1 * 4}%)`;   // тротуар
      g.fill();
      g.strokeStyle = 'rgba(80,70,60,.25)'; g.lineWidth = 1; g.stroke();
    } else {
      g.fillStyle = `hsl(${100 + h1 * 16},38%,${26 + h1 * 7}%)`; g.fill();
      if (h1 > .45) {
        const p = iso(x + .5, y + .5);
        g.strokeStyle = h1 > .72 ? 'rgba(210,235,170,.35)' : 'rgba(20,50,20,.4)';
        g.lineWidth = 1.2;
        for (let i = 0; i < 3; i++) {
          const ox = (hsh(x * 3 + i, y) - .5) * 26, oy = (hsh(x, y * 5 + i) - .5) * 12;
          g.beginPath(); g.moveTo(p.x + ox, p.y + oy); g.lineTo(p.x + ox + 2, p.y + oy - 4); g.stroke();
        }
      }
    }
  }

  // осевые линии улиц (пунктир)
  g.save();
  g.strokeStyle = 'rgba(250,245,230,.5)'; g.lineWidth = 2.5;
  g.setLineDash([16, 22]);
  for (const v of ROAD_V) {
    const y0 = v === 10 ? 23 : 2;
    const a = iso(v + .5, y0), b = iso(v + .5, H - 1);
    g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
  }
  for (const hy of ROAD_H) {
    const a = iso(1, hy + .5), b = iso(W - 1, hy + .5);
    g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
  }
  g.restore();

  // коврик у входа в виллу
  const dm = iso(14.5, 18.5);
  g.save(); g.translate(dm.x, dm.y); g.scale(1, .5);
  g.fillStyle = '#8c4a3a'; g.beginPath(); g.arc(0, 0, 22, 0, 7); g.fill();
  g.fillStyle = '#c9752f'; g.beginPath(); g.arc(0, 0, 14, 0, 7); g.fill();
  g.restore();
}
