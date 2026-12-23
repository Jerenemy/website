// The same drawing calls as gl.js on a 2D canvas, for browsers without WebGL 2: no bloom or
// shockwaves, but the whole game.
export function createCanvas2D(canvas) {
  const ctx = canvas.getContext('2d', { alpha: false });
  let W = 1, H = 1, shapes = [], lines = [], hudFrom = -1;
  const css = (c, a) => `rgba(${c.map(v => Math.round(Math.min(1, v) * 255)).join()},${Math.min(1, a)})`;
  const stroke = l => {
    const [x0, y0, x1, y1, width, , c, a] = l;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1 + 0.01, y1);
    ctx.strokeStyle = css(c, a * 0.18); ctx.lineWidth = width * 3.5; ctx.stroke();
    ctx.strokeStyle = css(c, a); ctx.lineWidth = width; ctx.stroke();
  };
  return {
    kind: '2d',
    resize(w, h, worldW, worldH) { canvas.width = w; canvas.height = h; W = worldW; H = worldH; },
    begin() { shapes = []; lines = []; hudFrom = -1; },
    line(...l) { lines.push(l); },
    shape(cx, cy, pts, inner, outer, a) { shapes.push([pts, outer, a]); },
    hud() { hudFrom = lines.length; },
    end(o) {
      const k = canvas.height / H, n = hudFrom < 0 ? lines.length : hudFrom;
      ctx.setTransform(k, 0, 0, k, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = '#05060a'; ctx.fillRect(0, 0, W, H);
      ctx.lineCap = 'round';
      ctx.setTransform(k * o.zoom, 0, 0, k * o.zoom, o.shake[0] * k, o.shake[1] * k);
      for (const [pts, c, a] of shapes) {
        ctx.beginPath();
        for (let i = 0; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
        ctx.fillStyle = css(c, a); ctx.fill();
      }
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < n; i++) stroke(lines[i]);
      ctx.setTransform(k, 0, 0, k, 0, 0);
      for (let i = n; i < lines.length; i++) stroke(lines[i]);
      if (o.dim < 1) { ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = `rgba(0,0,0,${1 - o.dim})`; ctx.fillRect(0, 0, W, H); }
    },
  };
}
