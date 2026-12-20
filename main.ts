import fs from 'node:fs';

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const name = fs.readdirSync(inDir)[0];
const buf = fs.readFileSync(inDir + '/' + name);
const len = buf.length;

const val = new Int8Array(256).fill(-1);
const up = new Uint8Array(256);
val[32] = -2;
val[10] = -3;
for (let c = 48; c <= 57; c++) val[c] = c - 48;
for (let c = 65; c <= 90; c++) { val[c] = c - 55; up[c] = c; }
for (let c = 97; c <= 122; c++) { val[c] = c - 87; up[c] = c - 32; }

let cap = len > 1048576 ? len : 1048576;
let out = Buffer.allocUnsafe(cap);
let pos = 0;

function writeAnswer(c1, c2, valid) {
  if (pos + 16 > cap) {
    let ncap = cap * 2;
    while (pos + 16 > ncap) ncap *= 2;
    const nout = Buffer.allocUnsafe(ncap);
    out.copy(nout, 0, 0, pos);
    out = nout;
    cap = ncap;
  }
  out[pos++] = c1;
  out[pos++] = c2;
  out[pos++] = 32;
  if (valid) {
    out[pos++] = 86; out[pos++] = 65; out[pos++] = 76;
    out[pos++] = 73; out[pos++] = 68; out[pos++] = 10;
  } else {
    out[pos++] = 73; out[pos++] = 78; out[pos++] = 86; out[pos++] = 65;
    out[pos++] = 76; out[pos++] = 73; out[pos++] = 68; out[pos++] = 10;
  }
}

let n = 0;
let cc1 = 88;
let cc2 = 88;
let A = 0;
let B = 0;
let dirty = false;

function endLine() {
  if (n < 2) {
    writeAnswer(88, 88, false);
  } else if (n < 15) {
    writeAnswer(cc1, cc2, false);
  } else {
    writeAnswer(cc1, cc2, ((B % 97) * 27 + A) % 97 === 1);
  }
  n = 0; cc1 = 88; cc2 = 88; A = 0; B = 0; dirty = false;
}

for (let i = 0; i < len; i++) {
  const byte = buf[i];
  const v = val[byte];
  if (v === -3) {
    endLine();
    continue;
  }
  dirty = true;
  if (v === -2) continue;
  n++;
  let bad = 0;
  if (n > 4) {
    if (n > 34 || v < 0) {
      bad = 2;
    } else {
      B = v < 10 ? B * 10 + v : B * 100 + v;
      if (B > 1e13) B %= 97;
    }
  } else if (n === 1) {
    if (v < 10) bad = 1;
    else { cc1 = up[byte]; A = v; }
  } else if (n === 2) {
    if (v < 10) bad = 1;
    else { cc2 = up[byte]; A = A * 100 + v; }
  } else if (v < 0 || v > 9) {
    bad = 2;
  } else {
    A = A * 10 + v;
  }
  if (bad !== 0) {
    if (bad === 1) writeAnswer(88, 88, false);
    else writeAnswer(cc1, cc2, false);
    n = 0; cc1 = 88; cc2 = 88; A = 0; B = 0; dirty = false;
    const nl = buf.indexOf(10, i);
    if (nl === -1) { i = len; break; }
    i = nl;
  }
}
if (dirty) endLine();

const outName = name.endsWith('.in') ? name.slice(0, -3) + '.out' : name + '.out';
fs.writeFileSync(outDir + '/' + outName, out.subarray(0, pos));
