const ROMAN = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };

function romanToInt(r) {
  let res = 0, prev = 0;
  for (let i = r.length - 1; i >= 0; i--) {
    const v = ROMAN[r[i]] || 0;
    if (v < prev) res -= v; else res += v;
    prev = Math.max(prev, v);
  }
  return res;
}

export function parseYear(s) {
  s = String(s);
  const cm = s.match(/([IVXLCDM]+)\s*вв?\./i);
  if (cm) {
    const c = romanToInt(cm[1].toUpperCase());
    if (c > 0) {
      let y = (c - 1) * 100 + 50;
      if (/конец/i.test(s)) y = (c - 1) * 100 + 90;
      if (/начало/i.test(s)) y = (c - 1) * 100 + 10;
      return y;
    }
  }
  const m = s.match(/\d{3,4}/);
  return m ? parseInt(m[0], 10) : 0;
}