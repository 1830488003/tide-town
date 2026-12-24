const TAU = Math.PI * 2;
const PERIOD = 30;

export function drift(time, j) {
  const phase = TAU * (time / PERIOD + j / 5);
  const a = 2.42, b = 0.52;
  const x = 2.5 + a * Math.cos(phase);
  const z = b * Math.sin(phase);
  const dx = -a * Math.sin(phase);
  const dz = b * Math.cos(phase);
  const yaw = Math.atan2(dz, dx);
  const y = 0.045 * Math.sin(phase * 3 + j * 1.3);
  const roll = 0.11 * Math.sin(phase * 2 + j * 0.9);
  return { x, z, y, yaw, roll };
}
