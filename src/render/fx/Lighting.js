import { iso } from '../../world/Iso.js';
import { hsh } from '../../core/utils.js';

export function drawLights(g, state, nl) {
  if (nl <= 0.02) return;
  const t = state.time.t;
  g.save();
  g.globalCompositeOperation = 'lighter';

  // тёплый свет из окон виллы (кухня и спальня)
  for (const [wx, wy] of [[7, 3], [20, 3.5]]) {
    const win = iso(wx, wy);
    const gr = g.createRadialGradient(win.x, win.y - 46, 4, win.x, win.y - 46, 80);
    gr.addColorStop(0, `rgba(255,190,110,${.3 * nl})`); gr.addColorStop(1, 'rgba(255,190,110,0)');
    g.fillStyle = gr; g.fillRect(win.x - 90, win.y - 120, 180, 160);
  }

  // лампа в гостиной
  const lp = iso(16.5, 9.5);
  let gr = g.createRadialGradient(lp.x, lp.y - 58, 4, lp.x, lp.y - 58, 76);
  gr.addColorStop(0, `rgba(255,205,120,${.4 * nl})`); gr.addColorStop(1, 'rgba(255,205,120,0)');
  g.fillStyle = gr; g.fillRect(lp.x - 80, lp.y - 130, 160, 150);

  // общий тёплый свет виллы
  const hc = iso(14, 10);
  gr = g.createRadialGradient(hc.x, hc.y, 10, hc.x, hc.y, 240);
  gr.addColorStop(0, `rgba(255,170,90,${.13 * nl})`); gr.addColorStop(1, 'rgba(255,170,90,0)');
  g.fillStyle = gr; g.fillRect(hc.x - 250, hc.y - 250, 500, 500);

  // светлячки в парке перед виллой
  if (nl > 0.35) {
    for (let i = 0; i < 12; i++) {
      const fx = 28 + hsh(i, 11) * 28, fy = 2 + hsh(11, i) * 16;
      const px = Math.sin(t * .5 + i * 2.4) * .8, py = Math.cos(t * .4 + i * 1.7) * .6;
      const s = iso(fx + px, fy + py);
      const tw = (Math.sin(t * 3 + i * 2) + 1) / 2;
      gr = g.createRadialGradient(s.x, s.y - 8, 0, s.x, s.y - 8, 7);
      gr.addColorStop(0, `rgba(255,233,163,${.5 * nl * tw})`); gr.addColorStop(1, 'rgba(255,233,163,0)');
      g.fillStyle = gr; g.fillRect(s.x - 8, s.y - 16, 16, 16);
    }
  }
  g.restore();
}
