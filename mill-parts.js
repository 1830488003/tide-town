// Pure ES module: water wheel component placements around the world X axis.

export function wheelParts(angle, emit) {
  const N = 16;
  const PI2 = Math.PI * 2;
  const R = 2.45; // outer rim radius
  const half = 0.61; // lateral offset of each side

  for (let i = 0; i < N; i++) {
    const theta = angle + (PI2 * i) / N;
    const thetaNext = angle + (PI2 * (i + 1)) / N;

    // Rim: chord between adjacent polygon vertices, on both lateral sides.
    const y1 = R * Math.cos(theta);
    const z1 = R * Math.sin(theta);
    const y2 = R * Math.cos(thetaNext);
    const z2 = R * Math.sin(thetaNext);
    const dy = y2 - y1;
    const dz = z2 - z1;
    const chord = Math.sqrt(dy * dy + dz * dz);
    // Rim local +Z (d) lies along the chord. After rotation by rx about X,
    // local +Z maps to (y,z)=(-sin(rx),cos(rx)); positive angle goes +Y to +Z.
    // Solve -sin(rx)=chordDir.y, cos(rx)=chordDir.z.
    const chordRx = Math.atan2(-dy, dz);
    const my = (y1 + y2) / 2;
    const mz = (z1 + z2) / 2;
    emit(-half, my, mz, 0.15, 0.16, chord + 0.03, chordRx, "rim");
    emit(half, my, mz, 0.15, 0.16, chord + 0.03, chordRx, "rim");

    // Spokes: every two vertices, radial from 0.23 to 2.45, along h, on both sides.
    if (i % 2 === 0) {
      const r0 = 0.23;
      const r1 = R;
      const rm = (r0 + r1) / 2;
      const len = r1 - r0;
      const sy = rm * Math.cos(theta);
      const sz = rm * Math.sin(theta);
      // Radial direction aligns with local +Y (h axis) rotated by theta.
      const spokeRx = theta;
      emit(-half, sy, sz, 0.12, len, 0.11, spokeRx, "spoke");
      emit(half, sy, sz, 0.12, len, 0.11, spokeRx, "spoke");
    }

    // Paddle: at every vertex, spanning both sides, centered at radius 2.53.
    const pr = 2.53;
    const py = pr * Math.cos(theta);
    const pz = pr * Math.sin(theta);
    emit(0, py, pz, 1.44, 0.48, 0.115, theta, "paddle");
  }
}
