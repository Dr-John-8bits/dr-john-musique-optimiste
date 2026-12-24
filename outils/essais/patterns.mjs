// Un set d'essai pour la fausse TR-6S qui parle comme la vraie (VraieTR6S), une banque par morceau. Un chiffre : la voix sonne tant de fois sur dix.
export const NOIRES = 'x...x...x...x...', LA = 85, RE = 67, MI = 72, SI = 90, tons = (...l) => Array.from({ length: 16 }, (_, k) => l[k] ?? l[0]);
export const PATTERNS = {
  '1-01': { bpm: 67, BD: NOIRES, LT: '..............7.', BD808: tons(RE, RE, RE, RE, LA, LA, LA, LA, RE, RE, RE, RE, LA, LA, LA, LA) },
  '2-01': { bpm: 122, BD: NOIRES, HC: '....x.......x...', CH: 'x.x.x.x.x.x.x.x.', OH: '..x...x...x...x.' }, '2-16': { bpm: 122 },
  '3-01': { bpm: 164, BD: 'x.x.......xx....', SD: '....x..x.x..x..x', CH: 'xxxxxxxxxxxxxxxx' }, '3-02': { bpm: 166, BD: 'x.........xx....', SD: '....x..x.x..x...', CH: 'x.xxx.xxx.xxx.xx' },
  '3-03': { bpm: 168, BD: 'x.x.......x..x..', SD: '....x.......x...', CH: 'xxxxxxxxxxxxxxxx' }, '3-04': { bpm: 170, BD: 'x..x......x.....', SD: '....x..x.x..x.xx', CH: 'x.x.x.x.x.x.x.x.' },
  '3-05': { bpm: 171, BD: 'x.x.......xx....', SD: '....x..x....x..x' }, '3-06': { bpm: 171, BD: 'x.........x.....', SD: '....x..x.x..x...' }, '3-07': { bpm: 174, BD: 'x.x.x.....x.....', SD: '....x..x.x..x..x' }, '3-08': { bpm: 178, BD: 'x.x...x...x.x...', SD: 'x...x..x.x..xxxx' },
  '3-15': { bpm: 164, BD: '.x.x.......x.x.x' }, '3-16': { bpm: 164 },
  '4-01': { bpm: 126, BD: NOIRES, SD: '....x.......x...', CH: '..x...x...x...x.' }, '4-02': { bpm: 126, BD: 'x...x...x...x..x', SD: '....x.......x...' }, '4-03': { bpm: 126, BD: NOIRES, HC: '....x.......x...' }, '4-04': { bpm: 126, BD: 'x...x...x...x.x.', SD: '....x.......x.x.' },
  '4-05': { bpm: 126, BD: NOIRES }, '4-16': { bpm: 126 },
  ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8].map(n => [`5-0${n}`, { bpm: 125, BD: NOIRES, SD: '....x.......x...', ...(n < 7 && { LT: '.x.....x...x....', LT808: tons(LA, LA, LA, LA, LA, LA, LA, n === 5 ? MI : n === 6 ? RE : LA, LA, LA, LA, n === 3 ? SI : n < 5 ? MI : LA) }) }])),
  '6-01': { bpm: 118, BD: NOIRES, CH: '..x...x...x...x.' }, '6-16': { bpm: 118 },
  '7-01': { bpm: 150, BD: 'x.....x.x.......', SD: '....x.......x...', LT: 'x..x..x.x.x.x...' }, '7-02': { bpm: 150, BD: 'x.....x.x..x....', SD: '....x.......x...', LT: 'x..x..x.x.x.x...' },
  '7-03': { bpm: 150, BD: 'x.x...x.x.......', SD: '....x.......x...' }, '7-04': { bpm: 150, BD: 'x...x...x...x...', SD: '....x.......x.x.' }, '7-16': { bpm: 150 },
};
export const KITS = Object.fromEntries(Object.keys(PATTERNS).map(n => [n, 10 * +n[0] + (+n.slice(2) > 14 ? 1 : 0)]));
