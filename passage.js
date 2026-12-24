function passage(seconds, reverse) {
  var t = Number.isFinite(seconds) ? Math.min(6, Math.max(0, seconds)) : 0;
  var x = t / 6;
  var e = x * x * (3 - 2 * x);
  var u = reverse ? 1 - e : e;
  var speed = 4 * x * (1 - x);
  return { u: u, speed: speed };
}
export {passage};
