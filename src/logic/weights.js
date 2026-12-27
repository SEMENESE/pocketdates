export const INITIAL = 100;
export const KNOWN_FACTOR = 0.5;
export const UNKNOWN_FACTOR = 2.0;
export const MIN_WEIGHT = 5;
export const MAX_WEIGHT = 1600;

export function pickWeighted(weights, pool) {
  if (!pool.length) return -1;
  let total = 0;
  for (const i of pool) total += weights[i];
  if (total <= 0) return pool[Math.floor(Math.random() * pool.length)];
  let r = Math.random() * total;
  for (const i of pool) {
    r -= weights[i];
    if (r <= 0) return i;
  }
  return pool[pool.length - 1];
}

export function applyAnswer(weights, known, index, isKnown) {
  const before = weights[index] ?? 0;
  if (isKnown) {
    weights[index] = Math.max(MIN_WEIGHT, before * KNOWN_FACTOR);
    known[index] = true;
  } else {
    weights[index] = Math.min(MAX_WEIGHT, before * UNKNOWN_FACTOR);
    known[index] = false;
  }
  return { before, after: weights[index] };
}

export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function pickNearbyDistractors(allItems, pool, correctIdx, count, windowYears = 30) {
  const cy = parseInt(String(allItems[correctIdx].year).match(/\d{3,4}/)?.[0] || '0', 10);
  const ranked = pool
    .filter(i => i !== correctIdx)
    .map(i => {
      const iy = parseInt(String(allItems[i].year).match(/\d{3,4}/)?.[0] || '0', 10);
      return { idx: i, diff: Math.abs(iy - cy) };
    })
    .sort((a, b) => a.diff - b.diff);
  let inWindow = ranked.filter(x => x.diff <= windowYears).map(x => x.idx);
  if (inWindow.length < count) inWindow = ranked.slice(0, count).map(x => x.idx);
  return shuffle(inWindow).slice(0, count);
}