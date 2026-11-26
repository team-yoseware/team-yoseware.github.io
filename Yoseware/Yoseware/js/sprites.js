/*
 * Team Yoseware - a raposa kitsune em pixel art (único elemento 8bit do site) e o padrão yosegi.
 * O desenho é gerado por formas simples (elipses, polígonos, curvas) convertidas em pixels,
 * com contorno automático. Para mudar o número de caudas, edite TAILS.
 * Elaborado com auxílio de inteligência artificial (Claude, da Anthropic).
 */
(() => {
  const W0 = 44; // largura do desenho da raposa
  const OX = 8; // folga lateral para as caudas
  const OY = 4;
  const W = 60;
  const H = 44;
  const mx = x => W0 - x; // espelha uma coordenada horizontal (no desenho local)

  // Caudas: ângulo (graus a partir da vertical), comprimento e espessura. Adicione/remova linhas.
  const TAILS = [
    { deg: -98, len: 22, w: 4.6 }, { deg: 98, len: 22, w: 4.6 },
    { deg: -72, len: 26, w: 4.8 }, { deg: 72, len: 26, w: 4.8 },
    { deg: -47, len: 27, w: 4.8 }, { deg: 47, len: 27, w: 4.8 }
  ];

  const id = (x, y) => y * W + x;
  const ell = (cx, cy, rx, ry) => (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
  const poly = pts => (x, y) => {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [xi, yi] = pts[i];
      const [xj, yj] = pts[j];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  };
  const any = (...tests) => (x, y) => tests.some(test => test(x, y));
  const mirror = pts => pts.map(([x, y]) => [mx(x), y]);

  function raster(test) {
    const set = new Set();
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (test(x + 0.5 - OX, y + 0.5 - OY)) set.add(id(x, y));
    return set;
  }

  function tail({ deg, len, w }) {
    const set = new Set();
    const along = new Map();
    let x = 22 + OX;
    let y = 28.5 + OY;
    const steps = len * 3;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const a = (deg * (1 - 0.5 * t) * Math.PI) / 180;
      const r = w * (0.55 + 0.45 * Math.sin(Math.PI * t)) * (1 - 0.72 * t ** 4);
      for (let cy = Math.floor(y - r); cy <= Math.ceil(y + r); cy++) {
        for (let cx = Math.floor(x - r); cx <= Math.ceil(x + r); cx++) {
          if (cx < 0 || cy < 0 || cx >= W || cy >= H) continue;
          if (Math.hypot(cx + 0.5 - x, cy + 0.5 - y) <= r) {
            set.add(id(cx, cy));
            along.set(id(cx, cy), Math.max(along.get(id(cx, cy)) ?? 0, t));
          }
        }
      }
      x += (Math.sin(a) * len) / steps;
      y -= (Math.cos(a) * len) / steps;
    }
    return { set, along };
  }

  const toRuns = list => {
    const rows = {};
    list.forEach(c => { (rows[Math.floor(c / W)] ||= []).push(c % W); });
    let d = '';
    Object.entries(rows).forEach(([y, xs]) => {
      xs.sort((a, b) => a - b);
      let start = xs[0];
      let prev = xs[0];
      for (let i = 1; i <= xs.length; i++) {
        if (xs[i] === prev + 1) { prev = xs[i]; continue; }
        d += `M${start} ${y}h${prev - start + 1}v1h${-(prev - start + 1)}z`;
        start = prev = xs[i];
      }
    });
    return d;
  };

  // Uma camada = máscara + função de cor. Gera contorno automático e um <path> por cor.
  function layer(set, colorOf) {
    const outline = new Set();
    set.forEach(c => {
      const x = c % W;
      const y = Math.floor(c / W);
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => {
        const nx = x + dx;
        const ny = y + dy;
        if (nx >= 0 && ny >= 0 && nx < W && ny < H && !set.has(id(nx, ny))) outline.add(id(nx, ny));
      });
    });
    const groups = {};
    set.forEach(c => {
      const cls = colorOf(c % W, Math.floor(c / W), c);
      (groups[cls] ||= []).push(c);
    });
    return `<path class="fo" d="${toRuns([...outline])}"/>` +
      Object.entries(groups).map(([cls, list]) => `<path class="${cls}" d="${toRuns(list)}"/>`).join('');
  }

  const cellsOf = list => list.map(([x, y]) => id(x + OX, y + OY));
  const flat = cls => () => cls;
  const rim = (set, x, y) => !set.has(id(x + 1, y)) || !set.has(id(x, y + 1));

  function build() {
    const tails = TAILS.map((spec, i) => {
      const { set, along } = tail(spec);
      const svg = layer(set, (x, y, c) => (along.get(c) >= 0.66 ? 'ft' : rim(set, x, y) ? 'fs' : 'fq'));
      return `<g class="fx-tail" style="--k:${i};--dx:${spec.deg < 0 ? -1 : 1}px">${svg}</g>`;
    }).join('');

    const body = raster(ell(22, 28.5, 7.2, 7.4));
    const belly = raster(ell(22, 30, 3.8, 5.4));
    const bodySvg = layer(body, (x, y, c) => (belly.has(c) ? (rim(belly, x, y) ? 'fcs' : 'fc') : rim(body, x, y) ? 'fs' : 'fb'));
    const pawL = raster(ell(17.5, 35, 3, 1.9));
    const pawR = raster(ell(26.5, 35, 3, 1.9));
    const pawsSvg = layer(pawL, flat('fd')) + layer(pawR, flat('fd'));

    const tuftL = [[13, 15.5], [9, 21.5], [17.5, 21]];
    const headSet = raster(any(ell(22, 15.5, 9, 7), poly(tuftL), poly(mirror(tuftL))));
    const face = raster(any(ell(22, 18.6, 7.4, 4.3), poly(tuftL), poly(mirror(tuftL))));
    const headSvg = layer(headSet, (x, y, c) => (face.has(c) ? (rim(headSet, x, y) ? 'fcs' : 'fc') : rim(headSet, x, y) ? 'fs' : 'fb'));

    const earL = [[12.5, 12], [10.2, 1], [19.8, 9.2]];
    const innerL = [[13.4, 10.2], [11.6, 4.2], [17.6, 8.6]];
    const ear = (pts, inner) => {
      const set = raster(poly(pts));
      const insideSet = raster(poly(inner));
      return layer(set, (x, y, c) => (y < 4.6 + OY ? 'fd' : insideSet.has(c) ? 'fi' : 'fb'));
    };
    const ears = `<g class="ear-l">${ear(earL, innerL)}</g><g class="ear-r">${ear(mirror(earL), mirror(innerL))}</g>`;

    const px = (list, cls) => `<path class="${cls}" d="${toRuns(cellsOf(list))}"/>`;
    const eyeCells = [];
    const eyeHi = [[17, 13], [mx(17) - 1, 13]];
    [17, 18].forEach(x => [13, 14, 15].forEach(y => { eyeCells.push([x, y], [mx(x) - 1, y]); }));
    const eyes = `<g class="fx-eyes"><g class="fx-blink">${px(eyeCells, 'fe')}${px(eyeHi, 'fh')}</g></g>`;
    const nose = px([[21, 19], [22, 19]], 'fe');
    const mouthClosed = px([[20, 20], [21, 21], [22, 21], [23, 20]], 'fe');
    const mouthOpen = px([[20, 20], [21, 20], [22, 20], [23, 20], [21, 21], [22, 21], [21, 22], [22, 22]], 'fe');
    const blush = px([[14, 17], [15, 17], [28, 17], [29, 17]], 'fp');
    const mark = px([[21, 10], [22, 10], [21, 11], [22, 11]], 'ft');
    const face2 = `${blush}${nose}<g class="mouth-c">${mouthClosed}</g><g class="mouth-o">${mouthOpen}</g>${mark}`;

    const headGroup = `<g class="fx-head">${ears}${headSvg}${face2}${eyes}</g>`;
    const paw = raster(ell(32.4, 26, 2.5, 4.4));
    const pawWave = `<g class="fx-paw">${layer(paw, (x, y) => (y < 26.5 + OY ? 'fd' : 'fq'))}</g>`;
    const shadow = `<path class="fsh" d="M17 41h26v1h-26z"/>`;
    return { tails, body: bodySvg + pawsSvg, head: headGroup, paw: pawWave, shadow, ears, headSvg, face2, eyes };
  }

  let cache = null;
  const parts = () => (cache ||= build());

  function fox() {
    const p = parts();
    return `<svg class="fox" viewBox="0 0 ${W} ${H}" shape-rendering="crispEdges" aria-hidden="true" focusable="false">` +
      `${p.shadow}<g class="fx-tails">${p.tails}</g><g class="fx-body">${p.body}</g>${p.head}${p.paw}</svg>`;
  }

  function head() {
    const p = parts();
    return `<svg class="fox fox-head" viewBox="15 4 30 24" shape-rendering="crispEdges" aria-hidden="true" focusable="false">` +
      `<g class="fx-head">${p.ears}${p.headSvg}${p.face2}${p.eyes}</g></svg>`;
  }

  function shade(hex, mixHex, amount) {
    const parse = value => [1, 3, 5].map(i => parseInt(value.slice(i, i + 2), 16));
    const a = parse(hex);
    const b = parse(mixHex);
    return '#' + a.map((n, i) => Math.round(n + (b[i] - n) * amount).toString(16).padStart(2, '0')).join('');
  }

  // Imagem independente (data URI): foto reserva quando a foto online e a local falham.
  function dataURI({ color = '#f4efe9', bg = '#151826' } = {}) {
    const p = parts();
    const v = { fb: color, fq: shade(color, '#000000', 0.12), fs: shade(color, '#000000', 0.28), fc: '#fffaf4', fcs: '#e9dfd6', ft: '#fffaf4', fi: '#fffaf4', fd: '#2a2234', fo: '#120e1a', fe: '#1a1424', fh: '#ffffff', fp: '#ffadc0' };
    const css = Object.entries(v).map(([k, fill]) => `.${k}{fill:${fill}}`).join('') + '.mouth-o{display:none}';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="12 1 36 30" shape-rendering="crispEdges">` +
      `<style>${css}</style><rect x="12" y="1" width="36" height="30" fill="${bg}"/>` +
      `<g>${p.ears}${p.headSvg}${p.face2}${p.eyes}</g></svg>`;
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }

  // Yosegi: blocos giratórios em tons da paleta do site (variáveis --yg1..--yg3).
  function yosegi(svg, { r = 24, animate = false } = {}) {
    const w = (r * Math.sqrt(3)) / 2;
    const tileW = 2 * w;
    const tileH = 3 * r;
    const gid = 'yg' + Math.random().toString(36).slice(2, 8);
    const n = v => +v.toFixed(2);
    const poly2 = (pts, fill) =>
      `<polygon points="${pts.map(p => p.map(n).join(',')).join(' ')}" style="fill:${fill};stroke:var(--bg);stroke-opacity:.55;stroke-width:1"/>`;
    const hex = (cx, cy) => {
      const T = [cx, cy - r], UR = [cx + w, cy - r / 2], LR = [cx + w, cy + r / 2];
      const B = [cx, cy + r], LL = [cx - w, cy + r / 2], UL = [cx - w, cy - r / 2], C = [cx, cy];
      return poly2([T, UR, C, UL], 'var(--yg1)') + poly2([UL, C, B, LL], 'var(--yg2)') + poly2([UR, LR, B, C], 'var(--yg3)');
    };
    let shapes = '';
    [0, 3 * r].forEach(y => [0, 2 * w].forEach(x => { shapes += hex(x, y); }));
    [-w, w, 3 * w].forEach(x => { shapes += hex(x, 1.5 * r); });
    const move = animate
      ? `<animateTransform attributeName="patternTransform" type="translate" from="0 0" to="${n(tileW)} 0" dur="22s" repeatCount="indefinite"/>`
      : '';
    svg.innerHTML = `<defs><pattern id="${gid}" patternUnits="userSpaceOnUse" width="${n(tileW)}" height="${n(tileH)}">${shapes}${move}</pattern></defs>` +
      `<rect width="100%" height="100%" fill="url(#${gid})"/>`;
  }

  function mountAll(root = document) {
    root.querySelectorAll('[data-sprite]').forEach(node => {
      if (node.dataset.mounted) return;
      node.innerHTML = node.dataset.sprite === 'head' ? head() : fox();
      node.dataset.mounted = '1';
    });
  }

  window.YoseSprites = { fox, head, dataURI, yosegi, mountAll, TAILS };
})();
