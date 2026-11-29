/* ==================================================================
   SOD+A CODES. Drawn here, in the page, never by an outside service:
   a student's code is the key to their row and must not leave the page.
   Used by Registering Hours for the phone QR, code cards and laser
   keytags.
     QR    QR codes, for phones and 2D scanners
     BAR   Code 128 barcodes, for 1D scanners
     FONT  5 x 7 pixel letters, for the code on a laser keytag
   Cards and keytags hold "SODA" + the code either way, so any scanner
   reads either, and the choice is made when printing.
   ================================================================== */
window.SODA_CODES = (() => {
'use strict';

/* ------------------------------------------------------------------
   QR CODES, drawn here rather than by an outside service, because the
   phone link holds a student's private id and must not leave the page.
   Byte mode, error correction M (about 15% of a scratched code can be
   lost), sizes 1 to 20, which is up to 666 characters.
   Follows the QR standard (ISO 18004) step by step:
     1 the text as bytes, with a mode and length header
     2 Reed-Solomon error correction, split into blocks and interleaved
     3 fixed patterns (finders, timing, alignment), then the data snaked in
     4 each of the 8 masks tried, the one easiest to scan kept
   ------------------------------------------------------------------ */
const QR = (() => {
  // Per version 1..20 at level M: error correction bytes per block, and blocks.
  const ECC_PER_BLOCK = [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26];
  const BLOCKS = [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16];
  const FORMAT_M = 0; // level M's two format bits

  // Modules left for data and error correction once fixed patterns are placed.
  function rawModules(ver) {
    let n = (16 * ver + 128) * ver + 64;
    if (ver >= 2) {
      const align = Math.floor(ver / 7) + 2;
      n -= (25 * align - 10) * align - 55;
      if (ver >= 7) n -= 36;
    }
    return n;
  }
  const dataBytes = (ver) => Math.floor(rawModules(ver) / 8) - ECC_PER_BLOCK[ver] * BLOCKS[ver];

  // Arithmetic in GF(256), the number system Reed-Solomon works in.
  function gfMul(x, y) {
    let z = 0;
    for (let i = 7; i >= 0; i--) {
      z = (z << 1) ^ ((z >>> 7) * 0x11d);
      z ^= ((y >>> i) & 1) * x;
    }
    return z & 0xff;
  }
  function rsDivisor(degree) {
    const r = new Array(degree).fill(0);
    r[degree - 1] = 1;
    let root = 1;
    for (let i = 0; i < degree; i++) {
      for (let j = 0; j < degree; j++) {
        r[j] = gfMul(r[j], root);
        if (j + 1 < degree) r[j] ^= r[j + 1];
      }
      root = gfMul(root, 2);
    }
    return r;
  }
  function rsRemainder(data, div) {
    const r = new Array(div.length).fill(0);
    for (const b of data) {
      const f = b ^ r.shift();
      r.push(0);
      div.forEach((c, i) => { r[i] ^= gfMul(c, f); });
    }
    return r;
  }

  function encode(text) {
    const bytes = Array.from(new TextEncoder().encode(text));
    let ver = 1;
    for (; ver <= 20; ver++) {
      const countBits = ver <= 9 ? 8 : 16;
      if (4 + countBits + bytes.length * 8 <= dataBytes(ver) * 8) break;
    }
    if (ver > 20) throw new Error('Text too long for a QR code');
    const size = ver * 4 + 17;

    // 1. Bits: mode 0100 (bytes), the length, the bytes, then padding.
    const bits = [];
    const put = (v, n) => { for (let i = n - 1; i >= 0; i--) bits.push((v >>> i) & 1); };
    put(4, 4);
    put(bytes.length, ver <= 9 ? 8 : 16);
    bytes.forEach((b) => put(b, 8));
    const cap = dataBytes(ver) * 8;
    put(0, Math.min(4, cap - bits.length));
    put(0, (8 - (bits.length % 8)) % 8);
    for (let pad = 0xec; bits.length < cap; pad ^= 0xec ^ 0x11) put(pad, 8);
    const data = [];
    for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(''), 2));

    // 2. Error correction per block, then the blocks interleaved.
    const nBlocks = BLOCKS[ver], eccLen = ECC_PER_BLOCK[ver];
    const raw = Math.floor(rawModules(ver) / 8);
    const nShort = nBlocks - (raw % nBlocks);
    const shortLen = Math.floor(raw / nBlocks);
    const div = rsDivisor(eccLen);
    const blocks = [];
    for (let i = 0, k = 0; i < nBlocks; i++) {
      const dat = data.slice(k, k + shortLen - eccLen + (i < nShort ? 0 : 1));
      k += dat.length;
      const ecc = rsRemainder(dat, div);
      if (i < nShort) dat.push(0);
      blocks.push(dat.concat(ecc));
    }
    const codewords = [];
    for (let i = 0; i < blocks[0].length; i++) {
      blocks.forEach((b, j) => { if (i !== shortLen - eccLen || j >= nShort) codewords.push(b[i]); });
    }

    // 3. Fixed patterns. fixed[] marks modules data must skip.
    const grid = Array.from({ length: size }, () => new Array(size).fill(false));
    const fixed = Array.from({ length: size }, () => new Array(size).fill(false));
    const set = (x, y, dark) => { grid[y][x] = dark; fixed[y][x] = true; };
    for (let i = 0; i < size; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    const finder = (cx, cy) => {
      for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
        const x = cx + dx, y = cy + dy, d = Math.max(Math.abs(dx), Math.abs(dy));
        if (x >= 0 && y >= 0 && x < size && y < size) set(x, y, d !== 2 && d !== 4);
      }
    };
    finder(3, 3); finder(size - 4, 3); finder(3, size - 4);
    if (ver >= 2) {
      const n = Math.floor(ver / 7) + 2;
      const step = Math.floor((ver * 8 + n * 3 + 5) / (n * 4 - 4)) * 2;
      const pos = [6];
      for (let p = size - 7; pos.length < n; p -= step) pos.splice(1, 0, p);
      pos.forEach((ay, i) => pos.forEach((ax, j) => {
        if ((i === 0 && j === 0) || (i === 0 && j === n - 1) || (i === n - 1 && j === 0)) return; // finder corners
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(ax + dx, ay + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
      }));
    }
    const drawFormat = (mask) => {
      const d = (FORMAT_M << 3) | mask;
      let rem = d;
      for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
      const f = ((d << 10) | rem) ^ 0x5412;
      const bit = (i) => ((f >>> i) & 1) === 1;
      for (let i = 0; i <= 5; i++) set(8, i, bit(i));
      set(8, 7, bit(6)); set(8, 8, bit(7)); set(7, 8, bit(8));
      for (let i = 9; i < 15; i++) set(14 - i, 8, bit(i));
      for (let i = 0; i < 8; i++) set(size - 1 - i, 8, bit(i));
      for (let i = 8; i < 15; i++) set(8, size - 15 + i, bit(i));
      set(8, size - 8, true); // the one module that is always dark
    };
    drawFormat(0); // reserves the format areas before data goes in
    if (ver >= 7) {
      let rem = ver;
      for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
      const v = (ver << 12) | rem;
      for (let i = 0; i < 18; i++) {
        const dark = ((v >>> i) & 1) === 1, a = size - 11 + (i % 3), b = Math.floor(i / 3);
        set(a, b, dark); set(b, a, dark);
      }
    }

    // Data snakes up and down in two-module columns from the bottom right.
    let i = 0;
    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5; // skip the vertical timing line
      for (let vert = 0; vert < size; vert++) {
        for (let j = 0; j < 2; j++) {
          const x = right - j;
          const y = ((right + 1) & 2) === 0 ? size - 1 - vert : vert;
          if (!fixed[y][x] && i < codewords.length * 8) {
            grid[y][x] = ((codewords[i >>> 3] >>> (7 - (i & 7))) & 1) === 1;
            i++;
          }
        }
      }
    }

    // 4. Masks. Each flips data modules in a pattern, which breaks up
    //    blocks and look-alike finder shapes. The lowest penalty wins.
    const MASKS = [
      (x, y) => (x + y) % 2 === 0, (x, y) => y % 2 === 0, (x) => x % 3 === 0, (x, y) => (x + y) % 3 === 0,
      (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0, (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
      (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0, (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
    ];
    const applyMask = (m) => {
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!fixed[y][x] && MASKS[m](x, y)) grid[y][x] = !grid[y][x];
    };
    let best = 0, bestScore = Infinity;
    for (let m = 0; m < 8; m++) {
      applyMask(m);
      drawFormat(m);
      const s = penalty(grid, size);
      if (s < bestScore) { best = m; bestScore = s; }
      applyMask(m); // undo: the same flip twice
    }
    applyMask(best);
    drawFormat(best);
    return grid;
  }

  // The standard's four scanning penalties: long runs, 2x2 blocks,
  // shapes that look like finders, and too much dark or light overall.
  function penalty(g, size) {
    let score = 0;
    const lines = [];
    for (let y = 0; y < size; y++) lines.push(g[y]);
    for (let x = 0; x < size; x++) lines.push(g.map((row) => row[x]));
    const FIND = [1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 0];
    for (const line of lines) {
      let run = 1;
      for (let i = 1; i <= size; i++) {
        if (i < size && line[i] === line[i - 1]) run++;
        else { if (run >= 5) score += run - 2; run = 1; }
      }
      // Finder look-alikes, with the edge of the code counting as light.
      for (let i = -4; i < size; i++) {
        const at = (k) => (k >= 0 && k < size && line[k] ? 1 : 0);
        let fwd = true, back = true;
        for (let k = 0; k < 11; k++) {
          if (at(i + k) !== FIND[k]) fwd = false;
          if (at(i + k) !== FIND[10 - k]) back = false;
        }
        if (fwd) score += 40;
        if (back) score += 40;
      }
    }
    let dark = 0;
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      if (g[y][x]) dark++;
      if (x < size - 1 && y < size - 1 && g[y][x] === g[y][x + 1] && g[y][x] === g[y + 1][x] && g[y][x] === g[y + 1][x + 1]) score += 3;
    }
    const total = size * size;
    score += Math.floor(Math.abs(dark * 20 - total * 10) / total) * 10;
    return score;
  }

  // Draws onto a canvas with a 4-module quiet zone, the white border
  // scanners need. Returns the canvas.
  function toCanvas(text, canvas, px = 6, ink = '#0e0d0c') {
    const g = encode(text);
    const n = g.length + 8;
    canvas.width = canvas.height = n * px;
    const c = canvas.getContext('2d');
    c.fillStyle = '#ffffff';
    c.fillRect(0, 0, n * px, n * px);
    c.fillStyle = ink;
    g.forEach((row, y) => row.forEach((dark, x) => { if (dark) c.fillRect((x + 4) * px, (y + 4) * px, px, px); }));
    return canvas;
  }
  return { encode, toCanvas };
})();

/* ------------------------------------------------------------------
   BARCODES, Code 128 (set B), for cards and keytags when a lab has a
   1D barcode scanner, which can't read QR codes. It holds the same text
   as the QR code ("SODA" + the student's code), so the page reads both
   the same way. Each character is 11 modules: three bars and three
   spaces of 1 to 4 modules each. A checksum character before the stop
   lets the scanner refuse a misread.
   ------------------------------------------------------------------ */
const BAR = (() => {
  // Widths for values 0..106, bar first. 104 starts set B, 106 stops.
  const P = ('212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 221312 231212 112232 122132 122231 113222 '
    + '123122 123221 223211 221132 221231 213212 223112 312131 311222 321122 321221 312212 322112 322211 212123 212321 232121 '
    + '111323 131123 131321 112313 132113 132311 211313 231113 231311 112133 112331 132131 113123 113321 133121 313121 211331 '
    + '231131 213113 213311 213131 311123 311321 331121 312113 312311 332111 314111 221411 431111 111224 111422 121124 121421 '
    + '141122 141221 112214 112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 111242 121142 121241 114212 '
    + '124112 124211 411212 421112 421211 212141 214121 412121 111143 111341 131141 114113 114311 411113 411311 113141 114131 '
    + '311141 411131 211412 211214 211232 2331112').split(' ');
  // The text as dark (true) and light (false) modules, without quiet zones.
  function modules(text) {
    const vals = [104];
    for (const ch of String(text)) {
      const v = ch.charCodeAt(0) - 32;
      if (v < 0 || v > 94) throw new Error('Code 128 B cannot hold ' + ch);
      vals.push(v);
    }
    let sum = 104;
    vals.slice(1).forEach((v, i) => { sum += v * (i + 1); });
    vals.push(sum % 103, 106);
    const out = [];
    for (const v of vals) [...P[v]].forEach((w, i) => { for (let k = 0; k < +w; k++) out.push(i % 2 === 0); });
    return out;
  }
  // Bars as [start, width] runs, in modules, for drawing as rectangles.
  function runs(text) {
    const m = modules(text);
    const out = [];
    for (let i = 0; i < m.length; i++) {
      if (!m[i]) continue;
      if (i && m[i - 1]) out[out.length - 1][1] += 1;
      else out.push([i, 1]);
    }
    return { runs: out, width: m.length };
  }
  // Onto a canvas, with the 10-module quiet zone scanners need either side.
  function toCanvas(text, canvas, px = 3, height = 120, ink = '#0e0d0c') {
    const { runs: r, width } = runs(text);
    canvas.width = (width + 20) * px;
    canvas.height = height;
    const c = canvas.getContext('2d');
    c.fillStyle = '#ffffff';
    c.fillRect(0, 0, canvas.width, canvas.height);
    c.fillStyle = ink;
    r.forEach(([x, w]) => c.fillRect((x + 10) * px, 0, w * px, height));
    return canvas;
  }
  return { modules, runs, toCanvas };
})();

/* ------------------------------------------------------------------
   PIXEL LETTERS, 5 x 7, for the code on laser keytags. Text on a laser
   needs outlines; letters made of squares engrave like the icon does,
   and match it. Only the characters codes use (no I, L, O, 0 or 1,
   which are easy to misread) and the dash.
   ------------------------------------------------------------------ */
const FONT = (() => {
  const G = {
    A: '01110 10001 10001 11111 10001 10001 10001', B: '11110 10001 10001 11110 10001 10001 11110',
    C: '01110 10001 10000 10000 10000 10001 01110', D: '11110 10001 10001 10001 10001 10001 11110',
    E: '11111 10000 10000 11110 10000 10000 11111', F: '11111 10000 10000 11110 10000 10000 10000',
    G: '01110 10001 10000 10111 10001 10001 01111', H: '10001 10001 10001 11111 10001 10001 10001',
    J: '00111 00010 00010 00010 00010 10010 01100', K: '10001 10010 10100 11000 10100 10010 10001',
    M: '10001 11011 10101 10101 10001 10001 10001', N: '10001 10001 11001 10101 10011 10001 10001',
    P: '11110 10001 10001 11110 10000 10000 10000', Q: '01110 10001 10001 10001 10101 10010 01101',
    R: '11110 10001 10001 11110 10100 10010 10001', S: '01111 10000 10000 01110 00001 00001 11110',
    T: '11111 00100 00100 00100 00100 00100 00100', U: '10001 10001 10001 10001 10001 10001 01110',
    V: '10001 10001 10001 10001 10001 01010 00100', W: '10001 10001 10001 10101 10101 10101 01010',
    X: '10001 10001 01010 00100 01010 10001 10001', Y: '10001 10001 01010 00100 00100 00100 00100',
    Z: '11111 00001 00010 00100 01000 10000 11111', 2: '01110 10001 00001 00010 00100 01000 11111',
    3: '11111 00010 00100 00010 00001 10001 01110', 4: '00010 00110 01010 10010 11111 00010 00010',
    5: '11111 10000 11110 00001 00001 10001 01110', 6: '00110 01000 10000 11110 10001 10001 01110',
    7: '11111 00001 00010 00100 01000 01000 01000', 8: '01110 10001 10001 01110 10001 10001 01110',
    9: '01110 10001 10001 01111 00001 00010 01100', '-': '00000 00000 00000 11111 00000 00000 00000',
  };
  // The squares of a line of text as [x, y], each letter 5 wide with a gap of 1.
  function cells(text) {
    const out = [];
    [...String(text)].forEach((ch, i) => {
      const g = G[ch];
      if (!g) return;
      g.split(' ').forEach((row, y) => [...row].forEach((b, x) => { if (b === '1') out.push([i * 6 + x, y]); }));
    });
    return { cells: out, width: Math.max(0, String(text).length * 6 - 1), height: 7 };
  }
  return { cells };
})();

return { QR, BAR, FONT };
})();
