import { W } from '../core/constants.js';

// A* с бинарной кучей и опциональными границами поиска (bounds).
// bounds {x0,y0,x1,y1} ограничивает область поиска — для ИИ-котов внутри дома.
export function findPath(map, sx, sy, gx, gy, bounds) {
  if (!map.walkable(gx, gy)) return null;
  if (bounds && (gx < bounds.x0 || gx > bounds.x1 || gy < bounds.y0 || gy > bounds.y1)) return null;
  const K = (x, y) => x + y * W;
  const h = (x, y) => Math.abs(gx - x) + Math.abs(gy - y);
  const inB = (x, y) => !bounds || (x >= bounds.x0 && x <= bounds.x1 && y >= bounds.y0 && y <= bounds.y1);

  const gScore = new Map([[K(sx, sy), 0]]);
  const prev = new Map();
  const closed = new Set();
  // бинарная куча по f
  const heap = [{ x: sx, y: sy, f: h(sx, sy) }];
  const push = (n) => {
    heap.push(n);
    let i = heap.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (heap[p].f <= heap[i].f) break;
      [heap[p], heap[i]] = [heap[i], heap[p]];
      i = p;
    }
  };
  const pop = () => {
    const top = heap[0], last = heap.pop();
    if (heap.length) {
      heap[0] = last;
      let i = 0;
      for (;;) {
        const l = i * 2 + 1, r = l + 1;
        let m = i;
        if (l < heap.length && heap[l].f < heap[m].f) m = l;
        if (r < heap.length && heap[r].f < heap[m].f) m = r;
        if (m === i) break;
        [heap[m], heap[i]] = [heap[i], heap[m]];
        i = m;
      }
    }
    return top;
  };

  let expanded = 0;
  while (heap.length) {
    const cur = pop();
    if (cur.x === gx && cur.y === gy) {
      const pts = []; let k = K(gx, gy);
      while (k !== K(sx, sy)) { pts.push({ x: (k % W) + .5, y: Math.floor(k / W) + .5 }); k = prev.get(k); }
      return pts.reverse();
    }
    const ck = K(cur.x, cur.y);
    if (closed.has(ck)) continue;
    closed.add(ck);
    if (++expanded > 60000) return null;          // страховка от патологий
    for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const nx = cur.x + dx, ny = cur.y + dy, nk = K(nx, ny);
      if (!inB(nx, ny) || !map.walkable(nx, ny) || closed.has(nk)) continue;
      const g = gScore.get(ck) + 1;
      if (g < (gScore.get(nk) ?? 1e9)) {
        gScore.set(nk, g); prev.set(nk, ck);
        push({ x: nx, y: ny, f: g + h(nx, ny) });
      }
    }
  }
  return null;
}
