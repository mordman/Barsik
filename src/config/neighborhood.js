// Генератор кото-района: дороги, множество домов с комнатами, флора и ИИ-коты.
// Модуль чистый (без canvas/DOM) — его же гоняет валидатор в Node (scripts/validate_map.mjs).
// ГПСЧ детерминированный: район одинаков между сессиями и в валидаторе.
import { W, H } from '../core/constants.js';

const SEED = 20261230;
function mulberry32(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rng = mulberry32(SEED);
const R = (a, b) => a + Math.floor(rng() * (b - a + 1));
const pick = (arr) => arr[R(0, arr.length - 1)];

// --- сетка дорог ------------------------------------------------------------
export const ROAD_V = [10, 61, 112, 163, 214, 265];          // вертикальные улицы (x)
export const ROAD_H = [21, 47, 73, 99, 125, 151, 177, 203];  // горизонтальные улицы (y)

const HOUSE_PALS = [
  { wall: '#e4cfa9', wall2: '#e9d5b1', trim: '#8a6644', roof: '#c96a55' },
  { wall: '#d8e0d0', wall2: '#e2ead9', trim: '#6f7a6a', roof: '#7d6a8a' },
  { wall: '#d9c8b8', wall2: '#e3d5c6', trim: '#8a7060', roof: '#a56648' },
  { wall: '#c9d4e2', wall2: '#d5deeb', trim: '#5f7385', roof: '#48657d' },
  { wall: '#e2d3bd', wall2: '#eadfc9', trim: '#937550', roof: '#b58a52' },
  { wall: '#d6cdb5', wall2: '#e0d9c3', trim: '#7d745c', roof: '#6d8a5f' },
];

const ROOM_SETS = {
  2: [['kitchen', 'living']],
  3: [['kitchen', 'living', 'bath'], ['living', 'kitchen', 'bedroom'], ['kitchen', 'bedroom', 'bath']],
  4: [['kitchen', 'living', 'bath', 'bedroom']],
};
const ROOM_LABELS = {
  kitchen: 'кухня', living: 'гостиная', bath: 'ванна', bedroom: 'спальня',
  hall: 'прихожая', library: 'библиотека', study: 'кабинет', play: 'игровая',
};

const CAT_NAMES = ['Персик', 'Сима', 'Тишка', 'Кузя', 'Луна', 'Багира', 'Пушок', 'Марго',
  'Тимка', 'Соня', 'Феликс', 'Муся', 'Бублик', 'Изюм', 'Тася', 'Ясь'];
const CAT_PALS = ['gray', 'black', 'white', 'ginger', 'brown', 'siamese'];

// --- генерация одного дома --------------------------------------------------
function genHouse(lx0, ly0, lx1, ly1, idx) {
  const lotW = lx1 - lx0 + 1, lotH = ly1 - ly0 + 1;
  const w = Math.min(R(12, 17), lotW - 6);
  const h = Math.min(R(9, 11), lotH - 4);
  if (w < 11 || h < 8) return null;
  const x = lx0 + R(2, lotW - w - 2);
  const y = ly0 + R(1, Math.max(1, lotH - h - 1));

  const ix0 = x + 1, ix1 = x + w - 2, iy0 = y + 1, iy1 = y + h - 2;   // интерьер
  const house = {
    id: idx, x, y, w, h,
    pal: HOUSE_PALS[(idx * 7 + 3) % HOUSE_PALS.length],
    doors: [],          // [{x,y,dir}] — проёмы в периметре (по 2 тайла)
    windows: { n: [], w: [] },   // тайлы под окна (север/запад)
    rooms: [],          // [{x0,y0,x1,y1,type}]
    dividers: [],       // [{x,y,vert}] — внутренние стены минус проёмы
    gaps: [],           // [{x,y}] — тайлы-проёмы перегородок (держим свободными)
    furn: [],           // [{kind,x,y,w,h,blk}]
    cat: null,
  };

  // внешняя дверь: южная стена (к улице), 2 тайла
  const ddx = x + R(2, w - 5);
  house.doors.push({ x: ddx, y: y + h - 1, dir: 's' });
  house.doors.push({ x: ddx + 1, y: y + h - 1, dir: 's' });
  // иногда вторая дверь — западная стена
  if (rng() < .3 && h >= 10) {
    const ddy = y + R(2, h - 5);
    house.doors.push({ x, y: ddy, dir: 'w' });
    house.doors.push({ x, y: ddy + 1, dir: 'w' });
  }

  // вертикальная внутренняя стена с проёмом (2 тайла по высоте)
  const dvx = x + Math.floor(w / 2);
  const gy = y + R(2, h - 5);
  for (let yy = iy0; yy <= iy1; yy++)
    if (yy !== gy && yy !== gy + 1) house.dividers.push({ x: dvx, y: yy, vert: true });
  house.gaps.push({ x: dvx, y: gy }, { x: dvx, y: gy + 1 });

  // комнаты: каждая половина при высокой комнате делится ещё раз по горизонтали.
  // ВАЖНО: ряд горизонтальной стены не должен совпадать с рядом проёма вертикальной
  // стены (gy, gy+1) — иначе в стыке «Т» проход упирается в стену.
  const rooms = [];
  const splitHalf = (rx0, ry0, rx1, ry1) => {
    if (ry1 - ry0 >= 4 && rng() < .75) {
      let dvy = ry0 + Math.floor((ry1 - ry0) / 2);
      if (dvy === gy || dvy === gy + 1)
        dvy = (dvy - 1 > ry0 && dvy - 1 !== gy && dvy - 1 !== gy + 1) ? dvy - 1 : dvy + 2;
      const gx = rx0 + R(1, Math.max(1, rx1 - rx0 - 2));
      for (let xx = rx0; xx <= rx1; xx++)
        if (xx !== gx && xx !== gx + 1) house.dividers.push({ x: xx, y: dvy, vert: false });
      house.gaps.push({ x: gx, y: dvy }, { x: gx + 1, y: dvy });
      rooms.push({ x0: rx0, y0: ry0, x1: rx1, y1: dvy - 1 });
      rooms.push({ x0: rx0, y0: dvy + 1, x1: rx1, y1: ry1 });
    } else rooms.push({ x0: rx0, y0: ry0, x1: rx1, y1: ry1 });
  };
  splitHalf(ix0, iy0, dvx - 1, iy1);
  splitHalf(dvx + 1, iy0, ix1, iy1);

  const types = pick(ROOM_SETS[rooms.length] || ROOM_SETS[2]);
  const ranked = rooms.map((r, i) => ({ i, rank: (r.x0 < dvx ? 0 : 1) * 2 + (r.y0 < y + h / 2 ? 0 : 1) }))
    .sort((a, b) => a.rank - b.rank);
  ranked.forEach((o, ti) => { rooms[o.i].type = types[Math.min(ti, types.length - 1)]; });
  house.rooms = rooms;

  // окна: северная и западная стены, не на углах и не у дверей
  const wnx = x + R(2, Math.max(2, w - 4));
  house.windows.n.push(wnx);
  if (w >= 15 && wnx < x + w - 5) house.windows.n.push(wnx + R(3, x + w - 4 - wnx));
  const wwy = y + R(2, h - 4);
  if (!house.doors.some(d => d.x === x && Math.abs(d.y - wwy) < 2)) house.windows.w.push(wwy);

  // мебель по комнатам; тайлы-блокираторы не ближе 1 к любому проёму
  const addFurn = (kind, tx, ty, bw, bh, noBlock) => {
    if (tx < ix0 || tx + bw - 1 > ix1 || ty < iy0 || ty + bh - 1 > iy1) return;
    for (const d of house.doors)                     // не запирать внешние двери
      if (Math.abs(d.x - tx) <= 1 && Math.abs(d.y - ty) <= 1) return;
    for (const g of house.gaps)                      // …и мосты между комнатами
      if (Math.abs(g.x - tx) <= 1 && Math.abs(g.y - ty) <= 1) return;
    const blk = [];
    if (!noBlock) for (let dy = 0; dy < bh; dy++) for (let dx = 0; dx < bw; dx++)
      blk.push([tx + dx, ty + dy]);
    house.furn.push({ kind, x: tx, y: ty, w: bw, h: bh, blk });
  };
  for (const r of rooms) {
    const rw = r.x1 - r.x0 + 1, rh = r.y1 - r.y0 + 1;
    if (r.type === 'kitchen') {
      addFurn('counter', r.x0, r.y0, Math.min(3, rw - 1), 1);
      if (rw >= 5) addFurn('counter', r.x1 - 1, r.y0, 2, 1);
      if (rw >= 4 && rh >= 3) addFurn('table', r.x0 + Math.floor(rw / 2) - 1, r.y0 + Math.floor(rh / 2), 2, 2);
      addFurn('bowl2', r.x0 + 1, r.y0 + 1, 1, 1, true);
    } else if (r.type === 'living') {
      if (rw >= 4) addFurn('sofa2', r.x0, r.y1 - 1, 3, 1);
      if (rw >= 3) addFurn('tv', r.x0 + Math.floor(rw / 2), r.y0, 1, 1);
      addFurn('lamp2', r.x1, r.y0, 1, 1);
      if (rw >= 3 && rh >= 3) addFurn('rug2', r.x0 + Math.floor(rw / 2) - 1, r.y0 + Math.floor(rh / 2), 2, 2, true);
    } else if (r.type === 'bath') {
      addFurn('litter2', r.x0, r.y1, 1, 1);
      if (rw >= 3) addFurn('sink', r.x1, r.y0, 1, 1);
    } else if (r.type === 'bedroom') {
      addFurn('bed2', r.x0, r.y0, 2, 1);
      if (rw >= 4) addFurn('wardrobe', r.x1, r.y0, 1, 1);
    }
  }

  // --- связность: BFS от двери; отрезанную мебелью комнату освобождаем ------
  const K = (a, b) => a + ',' + b;
  const buildBlk = () => {
    const s = new Set();
    for (let xx = x; xx < x + w; xx++) { s.add(K(xx, y)); s.add(K(xx, y + h - 1)); }
    for (let yy = y + 1; yy < y + h - 1; yy++) { s.add(K(x, yy)); s.add(K(x + w - 1, yy)); }
    for (const d of house.doors) s.delete(K(d.x, d.y));
    for (const dv of house.dividers) s.add(K(dv.x, dv.y));
    for (const f of house.furn) for (const b of f.blk) s.add(K(b[0], b[1]));
    return s;
  };
  const flood = (blk) => {
    const d0 = house.doors[0];
    const seen = new Set([K(d0.x, d0.y)]);
    const q = [d0];
    while (q.length) {
      const c = q.shift();
      for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
        const nx = c.x + dx, ny = c.y + dy, k = K(nx, ny);
        if (nx < x || ny < y || nx >= x + w || ny >= y + h) continue;
        if (seen.has(k) || blk.has(k)) continue;
        seen.add(k); q.push({ x: nx, y: ny });
      }
    }
    return seen;
  };
  for (let guard = 0; guard < 40; guard++) {
    const blk = buildBlk();
    const seen = flood(blk);
    // 1) отрезанная комната → убрать её мебель (заперла проход)
    const badRoom = house.rooms.find(r => {
      for (let yy = r.y0; yy <= r.y1; yy++) for (let xx = r.x0; xx <= r.x1; xx++)
        if (seen.has(K(xx, yy))) return false;
      return true;
    });
    if (badRoom) {
      house.furn = house.furn.filter(f => !f.blk.some(b =>
        b[0] >= badRoom.x0 && b[0] <= badRoom.x1 && b[1] >= badRoom.y0 && b[1] <= badRoom.y1));
      if (guard % 2 === 1)   // упёрлись в мебель у мостов — убрать и её
        house.furn = house.furn.filter(f => !f.blk.some(b =>
          house.gaps.some(g => Math.abs(g.x - b[0]) <= 1 && Math.abs(g.y - b[1]) <= 1)));
      continue;
    }
    // 2) «карман»: изолированный тайл внутри достижимой комнаты → убрать мебель рядом
    let pocket = null;
    outer: for (let yy = iy0; yy <= iy1; yy++) for (let xx = ix0; xx <= ix1; xx++) {
      if (!seen.has(K(xx, yy)) && !blk.has(K(xx, yy))) { pocket = { x: xx, y: yy }; break outer; }
    }
    if (!pocket) break;
    house.furn = house.furn.filter(f => !f.blk.some(b =>
      Math.abs(b[0] - pocket.x) <= 1 && Math.abs(b[1] - pocket.y) <= 1));
  }

  // жилец-кот (не во всех домах): старт на свободном тайле гостиной
  if (rng() < .55) {
    const lr = rooms.find(r => r.type === 'living') || rooms[0];
    const blk = buildBlk();
    let spot = null;
    outer: for (let yy = lr.y0; yy <= lr.y1; yy++) for (let xx = lr.x0; xx <= lr.x1; xx++)
      if (!blk.has(K(xx, yy))) { spot = { x: xx + .5, y: yy + .5 }; break outer; }
    if (spot) house.cat = {
      id: idx, name: CAT_NAMES[idx % CAT_NAMES.length],
      pal: CAT_PALS[(idx * 5 + 1) % CAT_PALS.length],
      x: spot.x, y: spot.y,
      face: 'down', bounds: { x0: ix0, y0: iy0, x1: ix1, y1: iy1 },
    };
  }
  return house;
}

// --- флора дворов -----------------------------------------------------------
function genFlora(house, lx0, ly0, lx1, ly1, flora) {
  const n = R(2, 5);
  for (let i = 0; i < n; i++) {
    const fx = lx0 + R(1, Math.max(1, lx1 - lx0 - 1)) + rng() * .6;
    const fy = house.y + house.h + R(1, Math.max(1, ly1 - house.y - house.h - 1)) + rng() * .6;
    flora.flowers.push({ x: Math.round(fx * 2) / 2, y: Math.round(fy * 2) / 2,
      c: pick(['#ff8a5c', '#ffd166', '#e86fa0', '#9ad0ff', '#b78ae0']) });
  }
  if (rng() < .8) flora.trees.push([lx0 + R(0, 1), ly0 + R(0, 1)]);
  if (rng() < .8) flora.trees.push([lx1 - R(0, 1), ly0 + R(0, 1)]);
  const bushes = R(0, 3);
  for (let i = 0; i < bushes; i++)
    flora.bushes.push({ x: lx0 + R(1, lx1 - lx0 - 1), y: house.y + house.h + 1 + rng() * .5, s: .7 + rng() * .6 });
}

// --- сборка района ----------------------------------------------------------
function generate() {
  const roads = new Set();
  for (const v of ROAD_V) {
    const y0 = v === 10 ? 23 : 2;                       // улица x=10 начинается ниже виллы героя
    for (let y = y0; y < H - 1; y++) for (let dx = -1; dx <= 1; dx++)
      if (v + dx > 0 && v + dx < W - 1) roads.add(`${v + dx},${y}`);
  }
  for (const hy of ROAD_H)
    for (let x = 1; x < W - 1; x++) for (let dy = -1; dy <= 1; dy++)
      if (hy + dy > 0 && hy + dy < H - 1) roads.add(`${x},${hy + dy}`);

  const houses = [];
  const flora = { trees: [], bushes: [], flowers: [] };
  let idx = 0;
  for (let vi = 0; vi < ROAD_V.length - 1; vi++) {
    for (let hi = 0; hi < ROAD_H.length - 1; hi++) {
      const bx0 = ROAD_V[vi] + 2, bx1 = ROAD_V[vi + 1] - 2;
      const by0 = ROAD_H[hi] + 2, by1 = ROAD_H[hi + 1] - 2;
      if (bx1 - bx0 < 14 || by1 - by0 < 10) continue;
      const lots = (bx1 - bx0 >= 40)
        ? [[bx0, by0, Math.floor((bx0 + bx1) / 2) - 1, by1], [Math.floor((bx0 + bx1) / 2) + 1, by0, bx1, by1]]
        : [[bx0, by0, bx1, by1]];
      for (const lot of lots) {
        const hse = genHouse(lot[0], lot[1], lot[2], lot[3], idx);
        if (!hse) continue;
        houses.push(hse);
        genFlora(hse, lot[0], lot[1], lot[2], lot[3], flora);
        idx++;
      }
    }
  }
  return { roads, houses, flora, cats: houses.filter(h => h.cat).map(h => h.cat) };
}

export const NBRH = generate();
export const roomAt = (() => {
  const lut = new Map();
  for (const hs of NBRH.houses)
    for (const r of hs.rooms)
      for (let y = r.y0; y <= r.y1; y++) for (let x = r.x0; x <= r.x1; x++)
        lut.set(`${x},${y}`, { type: r.type, house: hs.id });
  return (x, y) => lut.get(`${x},${y}`) || null;
})();
export { ROOM_LABELS };
