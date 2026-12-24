function shoreDuty(person, minute, results) {
  if (!person || typeof person !== 'object' || Array.isArray(person)) return null;
  if (results === null || typeof results !== 'object' || Array.isArray(results)) return null;
  if (minute === null || minute === undefined || typeof minute !== 'number' || !Number.isFinite(minute)) return null;
  if (person.date !== undefined && person.date !== null) return null;
  if (person.errand !== undefined && person.errand !== null) return null;
  if (Array.isArray(person.sites) && person.sites.length > 0) return null;
  if (person.homeCity === 2 && ['内圈 +1','中圈 +1','外圈 +1'].includes(results[2]) && minute >= 420 && minute < 1380) return 'gate';
  if (person.homeCity === 3 && results[3] === '切到高轨' && minute >= 360 && minute < 1320) return 'rail';
  if (person.homeCity === 1 && results[1] === '长' && minute >= 360 && minute < 1080) return 'relay';
  if (person.homeCity === 7 && results[7] === '中铃' && minute >= 300 && minute < 1140) return 'wind';
  if (person.homeCity === 6) {
    var station = results[6];
    if (station === '净水站' && minute >= 480 && minute < 720) return 'water';
    if (station === '急救诊所' && minute >= 480 && minute < 720) return 'clinic';
    if (station === '关卡照明' && minute >= 1080 && minute < 1320) return 'watch';
    return null;
  }
  if (person.homeCity === 8 && results[8] === '收网' && minute >= 360 && minute < 690) return 'fish';
  return null;
}

function shoreJob(code) {
  if(code==='gate')return '登记旅人';
  if(code==='rail')return '调度列车';
  if(code==='relay')return '等候驿信';
  if(code==='wind')return '照看风阵';
  if (code === 'water') return '看管净水';
  if (code === 'clinic') return '协助急救';
  if (code === 'watch') return '值守照明';
  if (code === 'fish') return '帮忙收网';
  return '';
}

export {shoreDuty,shoreJob};

