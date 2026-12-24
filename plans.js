export function dayPlan(p, i, time, shops) {
  var lotCount = shops ? shops.length : 0;
  if (!lotCount) return { lot: 0, what: '在家休息', phase: 'rest' };

  function hash(str, seed) {
    var h = (seed || 0) + 2166136261;
    str = String(str);
    for (var k = 0; k < str.length; k++) {
      h ^= str.charCodeAt(k);
      h = Math.imul(h, 16777619);
    }
    h ^= h >>> 13;
    h = Math.imul(h, 0x5bd1e995);
    h ^= h >>> 15;
    return h >>> 0;
  }

  function pick(key, n) {
    return hash(key, i) % n;
  }

  var name = p && p.name ? p.name : '';
  var job = p && p.job ? String(p.job) : '';
  var sites = p && p.sites ? p.sites.filter(function (s) {
    return s && Number.isInteger(s.lot) && s.lot >= 0 && s.lot < lotCount;
  }) : [];

  const homeBlock=sites.length?Math.floor(sites[0].lot/18):p.homeCity??pick(name+'|block', Math.ceil(lotCount/18));
  function localLot(kind, key, except=-1){
    const all=[], nearby=[];
    for(let lot=0;lot<lotCount;lot++)if(shops[lot].kind===kind&&lot!==except){
       all.push(lot);
       if(Math.floor(lot/18)===homeBlock)nearby.push(lot);
    }
    const pool=nearby.length||p.homeCity!=null?nearby:all;
    return pool.length?pool[pick(name+key,pool.length)]:Math.min(lotCount-1,homeBlock*18+pick(key,18));
  }
  const home=localLot(5,'home');
  var seed = hash(name + '|' + job, i);
  var morningShift = seed % 3 === 0;
  var eveningShift = seed % 7 === 0;
  var nightShift = /夜班|守夜|夜巡/.test(job)||(!sites.length&&seed%11===0);
  var social = seed % 5 === 0;

  var wake = morningShift ? 360 : 420 + (seed >>> 3) % 60;
  var sleep = eveningShift ? 1380 : 1320 + (seed >>> 5) % 60;
  if (nightShift) { wake = 660; sleep = 1440 + 420; }

  var kindForJob = 4;
  if (/书|作者|编辑|教师/.test(job)) kindForJob = 0;
  else if (/茶|咖啡|咖啡师|侍者/.test(job)) kindForJob = 1;
  else if (/花|园丁|农/.test(job)) kindForJob = 2;
  else if (/烘|面包/.test(job)) kindForJob = 3;
  else if (/工|匠|修|建/.test(job)) kindForJob = 4;
  else if (/商|贩|售/.test(job)) kindForJob = 4;
  else if (/旅馆|酒店|员/.test(job)) kindForJob = 6;
  else if (/餐|厨|饭|服务/.test(job)) kindForJob = 7;

  const work=sites[0]?.lot??localLot(kindForJob,'work',home);
  const nearBy=kind=>localLot(kind,'social'+kind,home);
  var shopKind = [1,3,7][pick(name + "|shop", 3)];
  var shop = nearBy(shopKind);
  var socialSpot = nearBy(1 + (seed % 2));
  var leisureSpot = nearBy(2 + (seed % 3));

  function phaseOf(t) {
    if(nightShift)return t<360||t>=1320?'day':t<700?'rest':'evening';
    if (t < wake) return 'rest';
    if (t < wake + 90) return 'morning';
    if (t < sleep - 180) return 'day';
    if (t < sleep) return 'evening';
    return 'rest';
  }

  function choose(t) {
    if (nightShift) {
      if (t < 360) return [work, '上夜班'];
      if (t < 420) return [home, '夜班后回家'];
      if (t < 600) return [shop, '买早餐'];
      if (t < 700) return [home, '白天在家补觉'];
      if (t < 1100) return [leisureSpot, '午后散步'];
      if (t < 1320) return [home, '晚间休息'];
      return [work, '准备夜班'];
    }
    if (t < wake) return [home, '在家休息'];
    if (t < wake + 60) return [home, '吃早餐'];
    if (t < wake + 90) return [shop, '去附近买东西'];
    if (t < 720) return [work, '前往工作'];
    if (t < 780) return [social ? socialSpot : shop, '午间小聚'];
    if (t < 1020) return [work, '继续工作'];
    if (t < 1080) return [social ? socialSpot : leisureSpot, '邻里走动'];
    if (t < 1140) return [shop, '采购日用品'];
    if (t < 1260) return [home, '回家做饭'];
    if (t < sleep) return [eveningShift ? shop : home, eveningShift ? '晚班前休息' : '晚间休息'];
    return [home, '在家休息'];
  }

  const offset=seed%41-20;
  var chosen = choose(time+offset);
  if (sites.length && !nightShift && time >= wake + 90 && time < 1020 && (time<700||time>800)) chosen = [sites[Math.floor(time/750)%sites.length].lot,'在熟悉的地点活动'];
  if(chosen[0]===work&&/工作/.test(chosen[1])&&!sites.length)
    chosen[1]=['整理书目','调配饮品','照料花草','准备面团','整理工具','接待来访','整理客房','准备餐点'][shops[work].kind];
  return { lot: chosen[0], what: chosen[1], phase: phaseOf(time) };
}