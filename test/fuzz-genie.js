// Deterministic structural mutations of Genie captures. Run: node test/fuzz-genie.js [seed] [cases]
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { genieToParts } = require('../genie-to-xray');
let seed = Number(process.argv[2] || 12345) >>> 0;
const initialSeed = seed;
const cases = Number(process.argv[3] || 1000);
function rand(n) { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed % n; }
const dir = path.join(__dirname, 'fixtures', 'genie-iosxe', 'q21', 'r1');
const original = {};
for (const f of fs.readdirSync(dir).filter(f => /^genie_.*\.json$/.test(f))) original[f.slice(6, -5)] = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8').trim() || 'null');
const bad = [null, false, 42, '', [], {}, 'x'.repeat(65536)];
for (let i = 0; i < cases; i++) {
  const input = JSON.parse(JSON.stringify(original));
  let obj = input;
  for (let depth = 0; depth < 8; depth++) {
    const keys = Object.keys(obj).filter(k => obj[k] && typeof obj[k] === 'object');
    if (!keys.length) break;
    const key = keys[rand(keys.length)];
    if (depth > 0 && rand(3) === 0) { obj[key] = bad[rand(bad.length)]; break; }
    obj = obj[key];
  }
  try { genieToParts(input); }
  catch (e) { console.error('seed=' + initialSeed + ' case=' + i); throw e; }
}
console.log('Genie mutations passed: ' + cases + ', seed=' + initialSeed);
