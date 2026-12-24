export function encounter(a, b, place, minute) {
  const names = [a.name, b.name];
  const order = names[0].localeCompare(names[1]) <= 0 ? [a, b] : [b, a];
  const [x, y] = order;
  const hour = ((Math.floor(minute / 60) % 24) + 24) % 24;
  const part = hour < 6 ? "夜深" : hour < 12 ? "上午" : hour < 18 ? "午后" : "傍晚";
  const src = `${x.name}|${y.name}|${place}|${part}`;
  let h = 2166136261;
  for (let i = 0; i < src.length; i++) {
    h ^= src.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const idx = (h >>> 0) % 8;
  const events = [
    `${x.name}与${y.name}在${place}迎面错身。`,
    `${x.name}在${place}驻足，${y.name}从旁走过。`,
    `${x.name}与${y.name}在${place}同时停步。`,
    `${x.name}与${y.name}在${place}并肩缓行。`,
    `${x.name}在${place}抬手，${y.name}点头。`,
    `${x.name}与${y.name}在${place}各走各的，互不相看。`,
    `${x.name}在${place}稍作停顿，${y.name}也停下。`,
    `${x.name}与${y.name}在${place}隔了几步，彼此望了一眼。`
  ];
  return events[idx];
}