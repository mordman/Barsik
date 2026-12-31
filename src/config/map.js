import { W, H } from '../core/constants.js';
import { NBRH, roomAt as nbrhRoomAt } from './neighborhood.js';
import { HERO_HOUSE, heroRoomAt } from './heroHouse.js';

export const DOOR = { x: 14, y: 19 };   // вход в виллу (южная стена)

// интерактивная мебель виллы и её «физические» тайлы
export const FURNITURE = [
  { id: 'food',    x: 5.5,  y: 3.5 },   // кухня
  { id: 'water',   x: 6.5,  y: 3.5 },
  { id: 'bed',     x: 20,   y: 3.55 },  // спальня
  { id: 'sofa',    x: 14.2, y: 17.4 },  // гостиная
  { id: 'scratch', x: 18.5, y: 17.5 },  // игровая
  { id: 'lamp',    x: 16.5, y: 9.5 },
  { id: 'yarn',    x: 21.5, y: 16.5 },
  { id: 'litter',  x: 10.5, y: 11.5 },  // ванная
];
export const FURN_BLOCK = [
  [5,3],[6,3],            // миски (кухня)
  [19,3],[20,3],          // лежанка (спальня)
  [13,17],[14,17],[15,17],// диван (гостиная)
  [16,9],                 // лампа (гостиная)
  [18,17],                // когтеточка (игровая)
  [21,16],                // клубок (игровая)
  [10,11],                // лоток (ванная)
];

// сад виллы + парк перед домом
export const TREES = [
  [2,2],[2,9],[2,17],[28,2],
  [33,4],[41,9],[50,5],[36,14],[47,15],[55,10],[44,17],[58,16],
  ...NBRH.flora.trees,
];
export const BUSHES = [
  { x: 30.5, y: 6,  s: 1 },
  { x: 39.5, y: 11, s: .9 },
  { x: 48.5, y: 7,  s: 1.1 },
  { x: 43.5, y: 16, s: .8 },
  { x: 52.5, y: 12, s: 1 },
  ...NBRH.flora.bushes,
];
export const FLOWERS = [
  { x: 2.5, y: 6,   c: '#ff8a5c' }, { x: 2.6, y: 12.5, c: '#ffd166' },
  { x: 2.4, y: 16,  c: '#e86fa0' }, { x: 27.5, y: 3.5, c: '#9ad0ff' },
  { x: 28,   y: 17.5, c: '#ff8a5c' },
  { x: 34, y: 6,  c: '#ffd166' }, { x: 42, y: 11, c: '#e86fa0' },
  { x: 51, y: 7,  c: '#ff8a5c' }, { x: 38, y: 16, c: '#9ad0ff' },
  { x: 49, y: 13, c: '#ffd166' }, { x: 54, y: 12, c: '#e86fa0' },
  { x: 31, y: 11, c: '#9ad0ff' }, { x: 46, y: 18, c: '#ffd166' },
  ...NBRH.flora.flowers,
];

// скамейки в парке (тайл — блокиратор)
export const BENCHES = [
  { x: 31.5, y: 8 }, { x: 38.5, y: 12 }, { x: 49.5, y: 8 }, { x: 44.5, y: 6 },
];
export const BENCH_BLOCK = [[31,8],[38,12],[49,8],[44,6]];

// «зебры» у входа в виллу и у парка
export const CROSSWALK = new Set((() => {
  const s = [];
  for (let x = 12; x <= 17; x++) s.push(`${x},21`);
  for (let x = 30; x <= 35; x++) s.push(`${x},21`);
  return s;
})());

export const PATH_TILES = new Set();

// улицы и дома района; вилла героя — первым элементом
export const ROADS = NBRH.roads;
export const HOUSES = [HERO_HOUSE, ...NBRH.houses];

// тип комнаты в любой точке (вилла + дома района)
export const roomAt = (x, y) => heroRoomAt(x, y) || nbrhRoomAt(x, y);
