import { W, H } from '../core/constants.js';
import { FURN_BLOCK, TREES, HOUSES, BENCH_BLOCK } from '../config/map.js';
import { TK } from '../core/utils.js';

export class MapModel {
  constructor() {
    this.blocked = new Set();

    // --- все дома (вилла героя + дома района): общий код ---
    for (const h of HOUSES) {
      for (let x = h.x; x < h.x + h.w; x++) {
        this.blocked.add(TK(x, h.y));                 // север
        this.blocked.add(TK(x, h.y + h.h - 1));       // юг
      }
      for (let y = h.y + 1; y < h.y + h.h - 1; y++) {
        this.blocked.add(TK(h.x, y));                 // запад
        this.blocked.add(TK(h.x + h.w - 1, y));       // восток
      }
      for (const d of h.doors) this.blocked.delete(TK(d.x, d.y));
      for (const dv of h.dividers) this.blocked.add(TK(dv.x, dv.y));
      for (const f of h.furn) for (const b of f.blk) this.blocked.add(TK(b[0], b[1]));
    }

    // интерактивная мебель виллы (миски, лежанка, диван, когтеточка, лоток, клубок, лампа)
    for (const [x, y] of FURN_BLOCK) this.blocked.add(TK(x, y));

    // деревья и скамейки
    for (const [x, y] of TREES) this.blocked.add(TK(x, y));
    for (const [x, y] of BENCH_BLOCK) this.blocked.add(TK(x, y));
  }
  addBlocked(x, y) { this.blocked.add(TK(x, y)); }   // например, под НПС
  walkable(tx, ty) {
    if (tx < 0 || ty < 0 || tx >= W || ty >= H) return false;
    if (tx === 0 || ty === 0 || tx === W - 1 || ty === H - 1) return false; // забор
    return !this.blocked.has(TK(tx, ty));
  }
  walkTile(x, y) { return this.walkable(Math.floor(x), Math.floor(y)); }
  canStand(x, y) {
    const r = 0.3;
    return this.walkTile(x - r, y - r) && this.walkTile(x + r, y - r)
        && this.walkTile(x - r, y + r) && this.walkTile(x + r, y + r);
  }
}
