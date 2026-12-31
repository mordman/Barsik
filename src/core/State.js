import { NBRH } from '../config/neighborhood.js';

export function createState() {
  return {
    meta:  { started: true, paused: false, catName: 'Мурзик' },
    time:  { t: 0, minutes: 540 },
    needs: { food: 82, energy: 92, toilet: 76, fun: 72, social: 64 },
    cat:   { x: 13.5, y: 5.5, face: 'down', pose: 'stand', state: 'idle',
             action: null, actionT: 0, path: null, pathTarget: null, pathStall: 0, pending: null, locked: false,
             bubble: null, phase: 0, petT: 0, moving: false, idleT: 0, idleSitT: 0, zzzT: 0 },
    world: { bowlFood: 1, refillT: 0, postWob: 0, yarnWob: 0 },
    npc:   { x: 14.5, y: 12.5, face: 'left', bubble: null, talkT: 8 },
    npcs:  NBRH.cats.map(c => ({ ...c, path: null, wanderT: 1 + Math.random() * 4,
      pose: 'sit', phase: 0, bubble: null, talkT: 5 + Math.random() * 8 })),
    bird:  { x: 29, tx: 29, flying: 0, y: 16.5 },
    butterflies: [],
    stats: { catches: 0, sniffs: 0 },
    interact: null,   // key ближайшего интеракта (для Prompt)
  };
}
