// Builds the app icon: Jabfy metaball logo (black) on a white rounded square.
// Usage: node scripts/gen-icon-from-svg.cjs  → writes app-icon.png (1024x1024)
// Then:  npx tauri icon app-icon.png
const fs = require('fs')
const sharp = require('sharp')

const SIZE = 1024
const RADIUS = 288
// Logo inner content spans 600x543 units; scale to ~93% of the canvas width
const SCALE = 1.58
const LOGO_W = 600 * SCALE
const LOGO_H = 543 * SCALE
const TX = Math.round((SIZE - LOGO_W) / 2 - 25)
const TY = Math.round((SIZE - LOGO_H) / 2 + 15)

const logoPaths = `<path d="M3471 4879 c-353 -43 -660 -261 -811 -574 -153 -320 -126 -694 70
-986 56 -82 177 -203 259 -259 79 -53 207 -113 286 -134 33 -9 115 -23 181
-31 198 -24 314 -77 438 -200 130 -129 174 -240 186 -470 10 -188 24 -247 87
-375 39 -80 60 -108 137 -185 102 -101 182 -153 301 -192 71 -24 95 -27 220
-27 124 0 149 3 217 26 380 127 599 511 503 883 -21 84 -85 209 -142 280 -92
114 -215 193 -410 266 -207 77 -366 244 -428 449 -25 84 -29 210 -12 320 33
202 31 333 -8 484 -56 216 -207 430 -390 553 -203 137 -456 201 -684 172z"/>
<path d="M1385 4541 c-236 -59 -425 -236 -501 -467 -26 -80 -29 -102 -28 -219
1 -111 4 -141 26 -208 141 -424 616 -614 1012 -404 150 80 274 230 332 402 22
67 27 99 28 200 0 73 -4 142 -13 175 -16 65 -68 182 -105 236 -65 96 -192 201
-299 249 -126 55 -315 70 -452 36z"/>
<path d="M2545 2761 c-546 -90 -938 -604 -877 -1151 29 -262 128 -467 308
-641 216 -208 455 -299 751 -286 268 11 482 105 674 297 167 166 251 326 295
558 13 67 15 120 11 232 -7 179 -33 282 -106 429 -131 264 -381 467 -668 542
-87 22 -303 34 -388 20z"/>`

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${SIZE}" viewBox="0 0 ${SIZE} ${SIZE}">
  <rect x="0" y="0" width="${SIZE}" height="${SIZE}" rx="${RADIUS}" fill="#ffffff"/>
  <g transform="translate(${TX} ${TY}) scale(${SCALE})">
    <g transform="translate(0,543) scale(0.1,-0.1)" fill="#000000" stroke="none">
      ${logoPaths}
    </g>
  </g>
</svg>`

sharp(Buffer.from(svg))
  .png()
  .toFile('app-icon.png')
  .then((info) => console.log('app-icon.png written:', info.width, 'x', info.height))
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
