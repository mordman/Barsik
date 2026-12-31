// План виллы героя — большого дома «под людей» с 8 комнатами.
// Формат совместим с домами из neighborhood.js: MapModel и Neighborhood
// обрабатывают его тем же кодом. Интерактивная мебель (миски, лежанка, диван,
// когтеточка, лоток, клубок, лампа) — в FURNITURE/FURN_BLOCK (config/map.js).

export const HERO_HOUSE = {
  id: 'hero', x: 4, y: 1, w: 23, h: 19,
  pal: { wall: '#f2e6c8', wall2: '#f6eccf', trim: '#7d5a3c', roof: '#c96a55' },

  // внешняя дверь — южная стена, выход на улицу
  doors: [
    { x: 14, y: 19, dir: 's' },
    { x: 15, y: 19, dir: 's' },
  ],

  windows: { n: [7, 13, 20, 23], w: [5, 10, 16] },

  rooms: [
    { x0: 5,  y0: 2,  x1: 10, y1: 7,  type: 'kitchen' },   // кухня
    { x0: 12, y0: 2,  x1: 16, y1: 7,  type: 'hall' },       // прихожая
    { x0: 18, y0: 2,  x1: 25, y1: 8,  type: 'bedroom' },   // спальня
    { x0: 5,  y0: 9,  x1: 10, y1: 12, type: 'bath' },      // ванная
    { x0: 12, y0: 9,  x1: 16, y1: 18, type: 'living' },    // гостиная
    { x0: 18, y0: 10, x1: 25, y1: 13, type: 'library' },   // библиотека
    { x0: 5,  y0: 14, x1: 10, y1: 18, type: 'study' },     // кабинет
    { x0: 18, y0: 15, x1: 25, y1: 18, type: 'play' },      // игровая
  ],

  // внутренние стены (тайл стены блокирован)
  dividers: (() => {
    const d = [];
    // западное крыло | центр: колонка x=11
    for (let y = 2; y <= 18; y++) if (![4,5,9,10,15,16].includes(y)) d.push({ x: 11, y, vert: true });
    // центр | восточное крыло: колонка x=17
    for (let y = 2; y <= 18; y++) if (![4,5,10,11,15,16].includes(y)) d.push({ x: 17, y, vert: true });
    // кухня/ванная: ряд y=8 (запад)
    for (let x = 5; x <= 11; x++) if (![7,8].includes(x)) d.push({ x, y: 8, vert: false });
    // ванная/кабинет: ряд y=13 (запад)
    for (let x = 5; x <= 11; x++) if (![8,9].includes(x)) d.push({ x, y: 13, vert: false });
    // прихожая/гостиная: ряд y=8 (центр)
    for (let x = 12; x <= 16; x++) if (![14,15].includes(x)) d.push({ x, y: 8, vert: false });
    // спальня/библиотека: ряд y=9 (восток)
    for (let x = 18; x <= 25; x++) if (![21,22].includes(x)) d.push({ x, y: 9, vert: false });
    // библиотека/игровая: ряд y=14 (восток)
    for (let x = 18; x <= 25; x++) if (![19,20].includes(x)) d.push({ x, y: 14, vert: false });
    return d;
  })(),

  // проёмы между комнатами (держим свободными)
  gaps: [
    { x: 11, y: 4 }, { x: 11, y: 5 },      // кухня ↔ прихожая
    { x: 11, y: 9 }, { x: 11, y: 10 },     // ванная ↔ гостиная
    { x: 11, y: 15 }, { x: 11, y: 16 },    // кабинет ↔ гостиная
    { x: 17, y: 4 }, { x: 17, y: 5 },      // прихожая ↔ спальня
    { x: 17, y: 10 }, { x: 17, y: 11 },    // гостиная ↔ библиотека
    { x: 17, y: 15 }, { x: 17, y: 16 },    // гостиная ↔ игровая
    { x: 7, y: 8 }, { x: 8, y: 8 },        // кухня ↔ ванная
    { x: 8, y: 13 }, { x: 9, y: 13 },      // ванная ↔ кабинет
    { x: 14, y: 8 }, { x: 15, y: 8 },      // прихожая ↔ гостиная
    { x: 21, y: 9 }, { x: 22, y: 9 },      // спальня ↔ библиотека
    { x: 19, y: 14 }, { x: 20, y: 14 },    // библиотека ↔ игровая
  ],

  // мебель-наполнение (интерактивная — отдельно в map.js)
  furn: [
    { kind: 'counter',  x: 5,  y: 2,  w: 3, h: 1, blk: [[5,2],[6,2],[7,2]] },
    { kind: 'counter',  x: 9,  y: 2,  w: 2, h: 1, blk: [[9,2],[10,2]] },
    { kind: 'table',    x: 7,  y: 4,  w: 2, h: 2, blk: [[7,4],[8,4],[7,5],[8,5]] },
    { kind: 'bathtub',  x: 5,  y: 9,  w: 2, h: 1, blk: [[5,9],[6,9]] },
    { kind: 'sink',     x: 10, y: 9,  w: 1, h: 1, blk: [[10,9]] },
    { kind: 'washer',   x: 7,  y: 12, w: 1, h: 1, blk: [[7,12]] },
    { kind: 'bookshelf',x: 5,  y: 14, w: 1, h: 3, blk: [[5,14],[5,15],[5,16]] },
    { kind: 'desk',     x: 7,  y: 16, w: 2, h: 1, blk: [[7,16],[8,16]] },
    { kind: 'coatrack', x: 12, y: 2,  w: 1, h: 1, blk: [[12,2]] },
    { kind: 'plant',    x: 16, y: 2,  w: 1, h: 1, blk: [[16,2]] },
    { kind: 'tv',       x: 13, y: 9,  w: 1, h: 1, blk: [[13,9]] },
    { kind: 'armchair', x: 12, y: 14, w: 1, h: 1, blk: [[12,14]] },
    { kind: 'wardrobe', x: 24, y: 2,  w: 1, h: 1, blk: [[24,2]] },
    { kind: 'wardrobe', x: 25, y: 2,  w: 1, h: 1, blk: [[25,2]] },
    { kind: 'bookshelf',x: 19, y: 11, w: 1, h: 1, blk: [[19,11]] },
    { kind: 'bookshelf',x: 20, y: 11, w: 1, h: 1, blk: [[20,11]] },
    { kind: 'bookshelf',x: 22, y: 11, w: 1, h: 1, blk: [[22,11]] },
    { kind: 'desk',     x: 21, y: 13, w: 2, h: 1, blk: [[21,13],[22,13]] },
    { kind: 'plant',    x: 25, y: 10, w: 1, h: 1, blk: [[25,10]] },
    { kind: 'toyshelf', x: 24, y: 15, w: 1, h: 1, blk: [[24,15]] },
    { kind: 'toyshelf', x: 25, y: 15, w: 1, h: 1, blk: [[25,15]] },
  ],
};

// обо всех тайлах виллы — тип комнаты для полов и HUD
export const heroRoomAt = (() => {
  const lut = new Map();
  for (let y = HERO_HOUSE.y; y < HERO_HOUSE.y + HERO_HOUSE.h; y++)
    for (let x = HERO_HOUSE.x; x < HERO_HOUSE.x + HERO_HOUSE.w; x++) {
      const r = HERO_HOUSE.rooms.find(r => x >= r.x0 && x <= r.x1 && y >= r.y0 && y <= r.y1);
      lut.set(`${x},${y}`, { type: r ? r.type : 'living', house: 'hero' });
    }
  return (x, y) => lut.get(`${x},${y}`) || null;
})();
