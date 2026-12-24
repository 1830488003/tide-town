function shuttlePhase(seconds) {
  const t = ((seconds % 24) + 24) % 24;

  if (t <= 3) return { x: -26, stop: -1, remaining: 3 - t };

  if (t < 11) {
    const u = (t - 3) / 8;
    const x = -26 + 52 * (u * u * (3 - 2 * u));
    const stop = 0;
    return { x, stop, remaining: 11 - t };
  }

  if (t <= 15) return { x: 26, stop: 1, remaining: 15 - t };

  if (t < 23) {
    const u = (t - 15) / 8;
    const x = 26 - 52 * (u * u * (3 - 2 * u));
    const stop = 0;
    return { x, stop, remaining: 23 - t };
  }

  return { x: -26, stop: -1, remaining: 27 - t };
}

export {shuttlePhase};
// Time to the next arrival at the opposite terminal, including any wait.
export function journey(seconds,side){
 const offset=((seconds-(side<0?3:15))%24+24)%24;
 const wait=offset===0?0:24-offset;
 return {depart:seconds+wait,arrive:seconds+wait+8};
}
