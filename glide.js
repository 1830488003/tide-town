export function glide(u, aim, wind, wing) {
  u = Math.min(1, Math.max(0, Number(u)));
  const a = Math.min(2, Math.max(-2, Math.round(Number(aim))));
  const w = Number(wind);
  const wide = wing ? 1 : 0;
  const side = wide ? 0.8 : 0.4;
  const z = 14 * u;
  const x = a * 0.8 * u + w * side * u * u;
  const peak = wide ? 3.0 : 2.4;
  const u0 = 0.36;
  const y0 = 1.48, y1 = 0.07;
  const rise = peak - y0, fall = y1 - peak;
  const s = u - u0;
  const y = s <= 0
    ? peak - rise * (1 - Math.cos(Math.PI * s / u0)) / 2
    : peak + fall * (1 - Math.cos(Math.PI * s / (1 - u0))) / 2;
  const dz = 14;
  const dx = a * 0.8 + 2 * w * side * u;
  const K = Math.PI / u0, L = Math.PI / (1 - u0);
  const dy = s <= 0 ? -rise * K * Math.sin(K * s) / 2 : fall * L * Math.sin(L * s) / 2;
  const yaw = Math.atan2(dx, dz);
  const pitch = Math.atan2(dy, Math.hypot(dx, dz));
  const lean = 0.38;
  const roll = lean * Math.sin(Math.PI * u) * (w < 0 ? -1 : w > 0 ? 1 : 0) * Math.min(1, Math.abs(w) / 2) * (wide ? 1 : 0.75);
  return { x, y, z, yaw, pitch, roll };
}
