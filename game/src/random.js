// A tiny seeded random source (mulberry32) so a round and its screenshots
// are reproducible: the same seed always deals the same opening letter and
// the same hint order, while a fresh visit draws a fresh seed.
export function createRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/** Pick one item from `items` using `random`, or null when it is empty. */
export function pick(random, items) {
  if (items.length === 0) return null;
  return items[Math.floor(random() * items.length)];
}
