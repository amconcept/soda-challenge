/* ==================================================================
   SOD+A ICONS. Shared by Registering Hours (public/hours) and the SOD+A
   map (public/live), so the two pages can never draw an icon differently.
   The script (apps-script/hours/Code.gs) cannot load this file and keeps
   its own copy of the palette: change the two together.

   An icon is a 13 x 13 grid stored as 169 hex digits, one per pixel, each
   an index into PALETTE. 0 is empty. Icons saved on the earlier 12 x 12
   grid (144 digits) sit in the top-left.
   ================================================================== */
window.SODA_ICONS = (() => {
  'use strict';

  // Icon size. 13 x 13 is quick enough to finish in a few minutes, big
  // enough for a face, a letter or a small object.
  const G = 13;

  /* Risograph print inks (approximate hex values from Riso colour guides),
     chosen by Alec over the earlier palette, which read as a generic,
     AI-made default. Zine and print-studio colours suit a design challenge.
     The ORDER must not change once icons are saved: only the hex values
     can be tweaked. Fifteen is the most one hex digit can hold. */
  const PALETTE = [
    null,
    ['#1a1a1a', 'Black'], ['#ffffff', 'White'],
    ['#f15060', 'Red'], ['#ff6c2f', 'Orange'], ['#ffe800', 'Yellow'], ['#00a95c', 'Green'],
    ['#00838a', 'Teal'], ['#3d5588', 'Blue'], ['#765ba7', 'Purple'], ['#ff48b0', 'Pink'],
    ['#bb8b41', 'Gold'], ['#ffb511', 'Sunflower'], ['#82d8d5', 'Mint'], ['#5ec8e5', 'Aqua'], ['#9d7ad2', 'Violet'],
  ];

  // Stored text to pixels. Anything that isn't an icon comes back empty.
  function decode(s) {
    const px = new Uint8Array(G * G);
    if (typeof s !== 'string' || !/^[0-9a-f]+$/.test(s)) return px;
    const put = (i, ch) => {
      const v = parseInt(ch, 16);
      px[i] = v > 0 && v < PALETTE.length ? v : 0;
    };
    if (s.length === 144) {
      for (let y = 0; y < 12; y++) for (let x = 0; x < 12; x++) put(y * G + x, s[y * 12 + x]);
    } else if (s.length === G * G) {
      for (let i = 0; i < s.length; i++) put(i, s[i]);
    }
    return px;
  }
  const encode = (px) => Array.from(px, (v) => v.toString(16)).join('');
  const isBlank = (px) => px.every((v) => v === 0);

  // One tiny canvas turns any icon into a 13 x 13 PNG. CSS scales it up
  // with image-rendering: pixelated, so it stays crisp at every size.
  const tiny = document.createElement('canvas');
  tiny.width = tiny.height = G;
  const tctx = tiny.getContext('2d');
  function url(px) {
    tctx.clearRect(0, 0, G, G);
    for (let i = 0; i < px.length; i++) {
      if (!px[i]) continue;
      tctx.fillStyle = PALETTE[px[i]][0];
      tctx.fillRect(i % G, Math.floor(i / G), 1, 1);
    }
    return tiny.toDataURL('image/png');
  }
  // Boards and maps show the same icons again and again: draw each once.
  const cache = new Map();
  function cachedURL(s) {
    if (!cache.has(s)) cache.set(s, url(decode(s)));
    return cache.get(s);
  }

  return { G, PALETTE, decode, encode, isBlank, url, cachedURL };
})();
