var RIDGE_POINTS = [[-44, 7], [-40, 5], [-38, 5], [-34, 2.6], [-32, 2.6], [-26.2, 0]];

function ridgeLevel(z) {
  if (z <= RIDGE_POINTS[0][0]) return RIDGE_POINTS[0][1];
  var last = RIDGE_POINTS[RIDGE_POINTS.length - 1];
  if (z >= last[0]) return last[1];
  for (var i = 0; i < RIDGE_POINTS.length - 1; i++) {
    var a = RIDGE_POINTS[i];
    var b = RIDGE_POINTS[i + 1];
    if (z <= b[0]) {
      var t = (z - a[0]) / (b[0] - a[0]);
      return a[1] + (b[1] - a[1]) * t;
    }
  }
  return last[1];
}

function ridgeStrips(rects) {
  var cuts = [];
  var i, j;
  for (i = 0; i < rects.length; i++) {
    cuts.push(rects[i][2], rects[i][3]);
  }
  for (i = 0; i < RIDGE_POINTS.length; i++) {
    cuts.push(RIDGE_POINTS[i][0]);
  }
  cuts.sort(function (a, b) { return a - b; });
  var uniq = [];
  for (i = 0; i < cuts.length; i++) {
    if (i === 0 || cuts[i] !== cuts[i - 1]) uniq.push(cuts[i]);
  }

  var out = [];
  for (i = 0; i < uniq.length - 1; i++) {
    var n = uniq[i];
    var s = uniq[i + 1];
    if (n === s) continue;
    var mid = (n + s) / 2;
    var spans = [];
    for (j = 0; j < rects.length; j++) {
      var rc = rects[j];
      if (rc[2] <= mid && mid <= rc[3]) {
        spans.push([rc[0], rc[1]]);
      }
    }
    if (!spans.length) continue;
    spans.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
    var merged = [];
    for (j = 0; j < spans.length; j++) {
      var sp = spans[j];
      if (!merged.length || sp[0] > merged[merged.length - 1][1]) {
        merged.push([sp[0], sp[1]]);
      } else if (sp[1] > merged[merged.length - 1][1]) {
        merged[merged.length - 1][1] = sp[1];
      }
    }
    var yN = ridgeLevel(n);
    var yS = ridgeLevel(s);
    var dy = yN - yS;
    var dz = s - n;
    var len = Math.sqrt(dz * dz + dy * dy);
    var rx = Math.atan2(dy, dz);
    var y = ridgeLevel(mid);
    for (j = 0; j < merged.length; j++) {
      var l = merged[j][0];
      var r = merged[j][1];
      if (r > l) {
        out.push({ l: l, r: r, n: n, s: s, y: y, length: len, rx: rx });
      }
    }
  }
  out.sort(function (a, b) { return a.n - b.n || a.l - b.l; });
  return out;
}

export {ridgeLevel,ridgeStrips};
