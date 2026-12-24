function lampStep(mask, i) {
  if (!Number.isInteger(mask) || mask < 0 || mask > 15) return -1;
  if (!Number.isInteger(i) || i < 0 || i > 3) return -1;
  var flip = 1 << i;
  if (i > 0) flip |= 1 << (i - 1);
  if (i < 3) flip |= 1 << (i + 1);
  return mask ^ flip;
}

function lampPath(mask) {
  if (!Number.isInteger(mask) || mask < 0 || mask > 15) return null;
  var queue = [mask];
  var prev = [];
  var via = [];
  prev[mask] = -1;
  for (var head = 0; head < queue.length; head++) {
    var cur = queue[head];
    if (cur === 15) {
      var path = [];
      var node = cur;
      while (prev[node] !== -1) {
        path.push(via[node]);
        node = prev[node];
      }
      path.reverse();
      return path;
    }
    for (var i = 0; i < 4; i++) {
      var next = lampStep(cur, i);
      if (prev[next] === undefined) {
        prev[next] = cur;
        via[next] = i;
        queue.push(next);
      }
    }
  }
  return null;
}
export {lampStep,lampPath};
