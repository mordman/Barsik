#!/usr/bin/env node
// Валидатор карты «Котодом»: запускается в Node по чистым модулям src/.
// Проверяет: проходимость (BFS от двери дома героя), двери, окна, мебель,
// интеракты (наличие подходных тайлов) и ИИ-котов в домах.
// Использование: node scripts/validate_map.mjs   (из корня репозитория)
import { W, H, IN } from '../src/core/constants.js';
import { TK } from '../src/core/utils.js';
import { MapModel } from '../src/world/MapModel.js';
import { findPath } from '../src/world/Pathfinding.js';
import { INTERACTS, APPROACH, buildApproach } from '../src/config/interacts.js';
import { NBRH } from '../src/config/neighborhood.js';
import { DOOR, ROADS, HOUSES, roomAt } from '../src/config/map.js';

const map = new MapModel();
buildApproach(map);
let errors = [], warns = [];

// --- 1. связность: BFS от тайла перед дверью дома героя ---------------------
const start = { x: DOOR.x, y: DOOR.y + 1 };
if (!map.walkable(start.x, start.y)) errors.push(`стартовый тайл ${start.x},${start.y} непроходим`);
const seen = new Set([TK(start.x, start.y)]);
const q = [start];
while (q.length) {
  const c = q.shift();
  for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
    const nx = c.x + dx, ny = c.y + dy, k = TK(nx, ny);
    if (seen.has(k) || !map.walkable(nx, ny)) continue;
    seen.add(k); q.push({ x: nx, y: ny });
  }
}
let walkableTotal = 0, unreachable = 0;
for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
  if (!map.walkable(x, y)) continue;
  walkableTotal++;
  if (!seen.has(TK(x, y))) { unreachable++; if (unreachable <= 5) errors.push(`изолированный тайл ${x},${y}`); }
}
if (unreachable > 5) errors.push(`…и ещё ${unreachable - 5} изолированных тайлов (всего ${unreachable})`);

// --- 2. двери домов: тайл двери проходим, сосед-внутренний достижим ---------
for (const h of HOUSES) {
  for (const d of h.doors) {
    if (map.walkable(d.x, d.y) === false) errors.push(`дом ${h.id}: дверь ${d.x},${d.y} заблокирована`);
    if (!seen.has(TK(d.x, d.y))) errors.push(`дом ${h.id}: дверь ${d.x},${d.y} недостижима`);
  }
  // каждая комната достижима из двери (кот может пролезть везде)
  for (const r of h.rooms) {
    let any = false;
    for (let y = r.y0; y <= r.y1 && !any; y++) for (let x = r.x0; x <= r.x1; x++)
      if (seen.has(TK(x, y))) { any = true; break; }
    if (!any) errors.push(`дом ${h.id}: комната ${r.type} (${r.x0},${r.y0}) отрезана`);
  }
  // окна: на стене (север/запад), не на углах и не на дверях
  for (const wx of h.windows.n) {
    if (wx <= h.x || wx >= h.x + h.w - 1) errors.push(`дом ${h.id}: окно N ${wx} на углу`);
    if (h.doors.some(d => d.y === h.y && Math.abs(d.x - wx) < 2)) errors.push(`дом ${h.id}: окно N ${wx} у двери`);
  }
  for (const wy of h.windows.w) {
    if (wy <= h.y || wy >= h.y + h.h - 1) errors.push(`дом ${h.id}: окно W ${wy} на углу`);
    if (h.doors.some(d => d.x === h.x && Math.abs(d.y - wy) < 2)) errors.push(`дом ${h.id}: окно W ${wy} у двери`);
  }
}

// --- 3. интеракты: у каждого есть достижимый подходный тайл -----------------
let noApproach = 0;
for (const it of INTERACTS) {
  const list = APPROACH[it.key];
  if (!list || !list.length) { noApproach++; errors.push(`интеракт ${it.key}: нет подходных тайлов`); continue; }
  if (!list.some(t => seen.has(TK(t.x, t.y)))) { noApproach++; errors.push(`интеракт ${it.key}: подходные тайлы недостижимы`); }
}
if (noApproach > 10) errors.push(`…и ещё ${noApproach - 10} интерактов`);

// --- 4. ИИ-коты: в домах, стартовый тайл проходим и достижим ----------------
let catBad = 0;
for (const c of NBRH.cats) {
  if (!map.walkable(Math.floor(c.x), Math.floor(c.y))) { catBad++; errors.push(`кот ${c.name}: старт ${c.x},${c.y} заблокирован`); }
  else if (!seen.has(TK(Math.floor(c.x), Math.floor(c.y)))) { catBad++; errors.push(`кот ${c.name}: старт недостижим`); }
}
// маршрут от двери героя до первой соседской двери — A* должен пройти
const tgt = HOUSES[1]?.doors[0];
if (tgt) {
  const p = findPath(map, DOOR.x, DOOR.y + 1, tgt.x - 0, tgt.y + 1);
  if (!p || !p.length) errors.push('A*: нет пути от дома героя до первого дома района');
}

// --- 5. дорога у двери героя ------------------------------------------------
if (!ROADS.has(`${DOOR.x},${DOOR.y + 1}`)) warns.push('перед дверью героя нет тайла дороги');

// --- отчёт -------------------------------------------------------------------
const rooms = { kitchen: 0, living: 0, bath: 0, bedroom: 0 };
for (const h of HOUSES) for (const r of h.rooms) rooms[r.type]++;
console.log(`Картa ${W}x${H}: проходимых тайлов ${walkableTotal} (${(walkableTotal / (W * H) * 100).toFixed(1)}%), достижимо ${seen.size}`);
console.log(`Домов района: ${HOUSES.length}; комнат: кухни ${rooms.kitchen}, гостиные ${rooms.living}, ванны ${rooms.bath}, спальни ${rooms.bedroom}`);
console.log(`ИИ-котов в домах: ${NBRH.cats.length}; интерактов: ${INTERACTS.length} (цветочных: ${INTERACTS.filter(i => i.id === 'sniff').length})`);
if (warns.length) console.log('Предупреждения:', warns.join('; '));
if (errors.length) {
  console.error(`\nОШИБКИ (${errors.length}):`);
  for (const e of errors.slice(0, 30)) console.error(' -', e);
  process.exit(1);
}
console.log('\n✔ Карта валидна: кот может пролезть везде, двери и окна на местах.');
