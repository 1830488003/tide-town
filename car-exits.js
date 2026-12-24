export function pairExit(car, wrap, clear) {
  const cos = Math.cos(car.r), sin = Math.sin(car.r), pts = [];
  const point = (a, b) => {
    const q={x:wrap(car.x+cos*a+sin*b),z:wrap(car.z-sin*a+cos*b)};
    if(clear(q))pts.push({a,b,...q});
  };
  for (const a of [-2.1, -1.65, -1.35, 1.35, 1.65, 2.1]) for (const b of [-1.85, -1, 0, 1, 1.85]) point(a, b);
  for (const b of [-2.65, 2.65]) point(0, b);
  let best;
  for (const d of pts) for (const g of pts) {
    const da = d.a - g.a, db = d.b - g.b;
    if (da * da + db * db < 1.1025) continue;
    const side = d.a < 0 && g.a > 0 ? 0 : d.a <= 0 && g.a >= 0 ? 1 : 2;
    const key=[side, Math.hypot(d.a+1.65,d.b)+Math.hypot(g.a-1.65,g.b),Math.abs(d.b)];
    const diff=best?key.findIndex((v,i)=>v!==best.key[i]):-1;
    if(!best||diff>=0&&key[diff]<best.key[diff])best={key,d,g};
  }
  return best ? [{ x: best.d.x, z: best.d.z }, { x: best.g.x, z: best.g.z }] : null;
}