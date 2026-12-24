const EAST_X = 104.05;
const WEST_X = 92.8;
const GROUND_Z = -6.65;
const PEAK_Y = 5.46;
const GUEST_Z = -9.88;
const BASE_Z = -9.08;

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (t) => t * t * (3 - 2 * t);
const step = (t, a, b) => smooth(clamp01((t - a) / (b - a)));

export function skyPose(u, side, guest = false) {
  const t = clamp01(Number(u));
  const dx = guest ? 0.88 : 0;
  const zDeep = guest ? GUEST_Z : BASE_Z;
  const x0 = (side === 1 ? EAST_X : WEST_X) + dx;
  const x1 = (side === 1 ? WEST_X : EAST_X) + dx;
  const midAngle = (side === 1 ? -1 : 1) * Math.PI / 2;

  if (t < 0.2) return { x: x0, y: PEAK_Y * step(t, 0, 0.2), z: GROUND_Z, walking: false, angle: Math.PI };
  if (t < 0.3) return { x: x0, y: PEAK_Y, z: GROUND_Z + (zDeep - GROUND_Z) * step(t, 0.2, 0.3), walking: true, angle: Math.PI };
  if (t < 0.7) return { x: x0 + (x1 - x0) * step(t, 0.3, 0.7), y: PEAK_Y, z: zDeep, walking: true, angle: midAngle };
  if (t < 0.8) return { x: x1, y: PEAK_Y, z: zDeep + (GROUND_Z - zDeep) * step(t, 0.7, 0.8), walking: true, angle: 0 };
  return { x: x1, y: PEAK_Y * (1 - step(t, 0.8, 1)), z: GROUND_Z, walking: false, angle: 0 };
}
