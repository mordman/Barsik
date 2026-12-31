import { IN } from '../constants.js';
import { findPath } from '../../world/Pathfinding.js';

const LINES = ['Мяу.', 'Рыбу не видел?', 'Хвост мой.', 'Опять этот забор…', 'Мрр.'];
const NPC_LINES = ['Мяу!', 'Мррр.', 'Гуляю.', 'Тут моё место.', 'Мурзик? Ты?'];

const SPEED_NPC = 2.2;                    // тайлов в секунду

export class NpcCat {
  constructor(state, bus, map) {
    this.state = state; this.bus = bus; this.map = map;
    // мяуканье игрока слышно всем котам поблизости
    bus.on('cat:meow', () => {
      const c = this.state.cat;
      for (const n of this.state.npcs)
        if (Math.hypot(c.x - n.x, c.y - n.y) < 7 && Math.random() < .5)
          setTimeout(() => { n.bubble = { text: 'Мяу!', t: 0, dur: 1.6 }; }, 400 + Math.random() * 400);
    });
  }

  update(dt) {
    // Барсик — сосед в доме героя
    const n0 = this.state.npc;
    if (n0.bubble) { n0.bubble.t += dt; if (n0.bubble.t > n0.bubble.dur) n0.bubble = null; }
    n0.talkT = (n0.talkT ?? 8) - dt;
    if (n0.talkT <= 0) {
      n0.talkT = 12 + Math.random() * 10;
      const c = this.state.cat;
      const catOutside = !(c.x >= IN.x0 && c.x <= IN.x1 + 1 && c.y >= IN.y0 && c.y <= IN.y1 + 1);
      if (!n0.bubble && catOutside && Math.random() < .7)
        n0.bubble = { text: LINES[Math.floor(Math.random() * LINES.length)], t: 0, dur: 2 };
    }

    // коты района: блуждают по своим домам (A* ограничен границами дома — быстро)
    for (const n of this.state.npcs) {
      if (n.bubble) { n.bubble.t += dt; if (n.bubble.t > n.bubble.dur) n.bubble = null; }

      if (n.path && n.path.length) {
        const wp = n.path[0];
        const dx = wp.x - n.x, dy = wp.y - n.y, d = Math.hypot(dx, dy);
        if (d < .08) n.path.shift();
        else {
          const st = Math.min(SPEED_NPC * dt, d);
          n.x += dx / d * st; n.y += dy / d * st;
          n.face = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left')
                                               : (dy > 0 ? 'down' : 'up');
          n.phase = (n.phase || 0) + dt * 8;
          n.pose = 'walk';
        }
        continue;
      }
      if (n.path && !n.path.length) n.path = null;
      n.pose = n.pose === 'walk' ? 'sit' : (n.pose || 'sit');
      if (n.pose === 'sit') n.phase = 0;

      // таймер блуждания: цель рядом (≤ 9 тайлов), поиск — в границах дома
      n.wanderT = (n.wanderT ?? 3) - dt;
      if (n.wanderT <= 0) {
        n.wanderT = 4 + Math.random() * 8;
        const b = n.bounds;
        for (let tries = 0; tries < 6; tries++) {
          const tx = Math.max(b.x0, Math.min(b.x1, Math.floor(n.x) + Math.floor(Math.random() * 17 - 8)));
          const ty = Math.max(b.y0, Math.min(b.y1, Math.floor(n.y) + Math.floor(Math.random() * 17 - 8)));
          if (!this.map.walkable(tx, ty)) continue;
          const p = findPath(this.map, Math.floor(n.x), Math.floor(n.y), tx, ty, b);
          if (p && p.length) { n.path = p; break; }
        }
      }

      // редкие реплики, когда игрок рядом
      n.talkT = (n.talkT ?? 8) - dt;
      if (n.talkT <= 0) {
        n.talkT = 14 + Math.random() * 12;
        const c = this.state.cat;
        if (!n.bubble && Math.hypot(c.x - n.x, c.y - n.y) < 6 && Math.random() < .5)
          n.bubble = { text: NPC_LINES[Math.floor(Math.random() * NPC_LINES.length)], t: 0, dur: 2 };
      }
    }
  }
}
