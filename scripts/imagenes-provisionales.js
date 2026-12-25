// Genera las imágenes provisionales de RifaFácil (sin texto): degradados de la marca y figuras vectoriales.
// Uso: node imagenes.js <carpeta assets/images>
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const SALIDA = process.argv[2];
const C = {
  marca: [225, 29, 72], primario: [244, 63, 94], profundo: [159, 18, 57], claro: [254, 205, 211], crema: [255, 241, 242],
  oscuro: [76, 5, 25], dorado: [245, 158, 11], doradoClaro: [253, 230, 138], blanco: [255, 255, 255], verde: [22, 163, 74], verdeClaro: [187, 247, 208], ambar: [251, 191, 36],
};

// ---------- PNG ----------
const crcTabla = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = (b) => { let c = 0xffffffff; for (const x of b) c = crcTabla[(c ^ x) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function trozo(tipo, datos) {
  const t = Buffer.from(tipo); const l = Buffer.alloc(4); l.writeUInt32BE(datos.length);
  const c = Buffer.alloc(4); c.writeUInt32BE(crc(Buffer.concat([t, datos]))); return Buffer.concat([l, t, datos, c]);
}
function png(lienzo) {
  const { w, h, px } = lienzo; const filas = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) { filas[y * (w * 4 + 1)] = 0; for (let x = 0; x < w * 4; x++) filas[y * (w * 4 + 1) + 1 + x] = Math.round(Math.max(0, Math.min(255, px[y * w * 4 + x]))); }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), trozo('IHDR', ihdr), trozo('IDAT', zlib.deflateSync(filas, { level: 9 })), trozo('IEND', Buffer.alloc(0))]);
}

// ---------- Lienzo y figuras (campos de distancia con antialias) ----------
const lienzo = (w, h) => ({ w, h, px: new Float32Array(w * h * 4) });
function pintar(L, caja, dist, color, alfa = 1) {
  const [x0, y0, x1, y1] = caja.map((v, i) => Math.max(0, Math.min(i % 2 ? L.h : L.w, Math.round(v))));
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const d = dist(x + 0.5, y + 0.5); const cob = Math.max(0, Math.min(1, 0.5 - d)) * alfa; if (cob <= 0) continue;
    const i = (y * L.w + x) * 4; const a0 = L.px[i + 3] / 255; const a = cob + a0 * (1 - cob);
    const col = typeof color === 'function' ? color(x, y) : color;
    for (let k = 0; k < 3; k++) L.px[i + k] = a ? (col[k] * cob + L.px[i + k] * a0 * (1 - cob)) / a : 0;
    L.px[i + 3] = a * 255;
  }
}
const mezcla = (a, b, t) => a.map((v, i) => v + (b[i] - v) * Math.max(0, Math.min(1, t)));
const degradado = (L, c1, c2, c3) => { for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) { const t = (x / L.w + y / L.h) / 2; const c = t < 0.5 ? mezcla(c1, c2, t * 2) : mezcla(c2, c3, (t - 0.5) * 2); const i = (y * L.w + x) * 4; L.px.set([...c, 255], i); } };
const circulo = (L, cx, cy, r, color, alfa) => pintar(L, [cx - r - 2, cy - r - 2, cx + r + 2, cy + r + 2], (x, y) => Math.hypot(x - cx, y - cy) - r, color, alfa);
const dRect = (cx, cy, w, h, r) => (x, y) => { const qx = Math.abs(x - cx) - w / 2 + r; const qy = Math.abs(y - cy) - h / 2 + r; return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r; };
const rect = (L, cx, cy, w, h, r, color, alfa) => pintar(L, [cx - w / 2 - 2, cy - h / 2 - 2, cx + w / 2 + 2, cy + h / 2 + 2], dRect(cx, cy, w, h, r), color, alfa);
function dPoligono(p) {
  return (x, y) => { let d = Infinity; let dentro = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [ax, ay] = p[j]; const [bx, by] = p[i]; const ex = bx - ax, ey = by - ay;
      const t = Math.max(0, Math.min(1, ((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey))); d = Math.min(d, Math.hypot(x - ax - ex * t, y - ay - ey * t));
      if ((ay > y) !== (by > y) && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) dentro = !dentro; }
    return dentro ? -d : d; };
}
const poligono = (L, p, color, alfa) => { const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]); pintar(L, [Math.min(...xs) - 2, Math.min(...ys) - 2, Math.max(...xs) + 2, Math.max(...ys) + 2], dPoligono(p), color, alfa); };
const estrella = (cx, cy, r, ri = r * 0.45, n = 5, giro = -Math.PI / 2) => Array.from({ length: n * 2 }, (_, i) => { const a = giro + (i * Math.PI) / n; const rr = i % 2 ? ri : r; return [cx + rr * Math.cos(a), cy + rr * Math.sin(a)]; });

// Boleto: rectángulo redondeado con dos muescas laterales.
function boleto(L, cx, cy, w, h, color, muesca, alfa = 1) {
  const base = dRect(cx, cy, w, h, h * 0.16); const r = h * 0.16;
  pintar(L, [cx - w / 2 - 2, cy - h / 2 - 2, cx + w / 2 + 2, cy + h / 2 + 2], (x, y) => Math.max(base(x, y), -(Math.hypot(x - (cx - w / 2), y - cy) - r), -(Math.hypot(x - (cx + w / 2), y - cy) - r)), color, alfa);
  for (let i = -2; i <= 2; i++) circulo(L, cx - w * 0.18, cy + i * h * 0.17, h * 0.035, muesca, alfa);
  rect(L, cx + w * 0.12, cy - h * 0.12, w * 0.34, h * 0.12, h * 0.06, muesca, 0.85 * alfa);
  rect(L, cx + w * 0.06, cy + h * 0.14, w * 0.22, h * 0.1, h * 0.05, muesca, 0.6 * alfa);
}
function grilla(L, x0, y0, cols, filas, lado, sep, estados) {
  for (let f = 0; f < filas; f++) for (let c = 0; c < cols; c++) { const e = estados[(f * cols + c) % estados.length]; const col = e === 'p' ? C.verde : e === 'r' ? C.ambar : C.blanco; const borde = e === 'l' ? C.claro : col;
    rect(L, x0 + c * (lado + sep) + lado / 2, y0 + f * (lado + sep) + lado / 2, lado, lado, lado * 0.26, borde); rect(L, x0 + c * (lado + sep) + lado / 2, y0 + f * (lado + sep) + lado / 2, lado - lado * 0.14, lado - lado * 0.14, lado * 0.22, col); }
}
function trofeo(L, cx, cy, s) {
  rect(L, cx, cy + s * 0.62, s * 0.7, s * 0.16, s * 0.05, C.profundo); rect(L, cx, cy + s * 0.44, s * 0.16, s * 0.3, s * 0.04, C.dorado);
  pintar(L, [cx - s, cy - s, cx + s, cy + s], (x, y) => Math.max(Math.hypot(x - cx, y - (cy - s * 0.25)) - s * 0.5, -(y - (cy - s * 0.25)) - s * 0.35), C.dorado);
  for (const lado of [-1, 1]) pintar(L, [cx - s, cy - s, cx + s, cy + s], (x, y) => Math.abs(Math.hypot(x - (cx + lado * s * 0.5), y - (cy - s * 0.25)) - s * 0.2) - s * 0.05, C.dorado);
  poligono(L, estrella(cx, cy - s * 0.2, s * 0.16), C.doradoClaro);
}
function plato(L, cx, cy, s) {
  circulo(L, cx, cy, s, C.blanco); circulo(L, cx, cy, s * 0.8, C.crema); circulo(L, cx - s * 0.15, cy - s * 0.05, s * 0.36, [217, 119, 6]); circulo(L, cx - s * 0.2, cy - s * 0.12, s * 0.2, C.ambar);
  rect(L, cx + s * 0.3, cy + s * 0.2, s * 0.4, s * 0.16, s * 0.08, C.doradoClaro); rect(L, cx + s * 0.25, cy - s * 0.25, s * 0.3, s * 0.14, s * 0.07, C.verdeClaro);
}
function recibo(L, cx, cy, w, h) {
  const zig = []; const n = 8; zig.push([cx - w / 2, cy - h / 2], [cx + w / 2, cy - h / 2]);
  for (let i = 0; i <= n * 2; i++) zig.push([cx + w / 2 - (i * w) / (n * 2), cy + h / 2 - (i % 2 ? h * 0.05 : 0)]);
  poligono(L, zig, C.blanco); for (let i = 0; i < 4; i++) rect(L, cx - w * 0.08, cy - h * 0.28 + i * h * 0.15, w * 0.6, h * 0.05, h * 0.025, i === 0 ? C.marca : C.claro);
  circulo(L, cx + w * 0.3, cy + h * 0.22, w * 0.13, C.verde); poligono(L, [[cx + w * 0.24, cy + h * 0.22], [cx + w * 0.29, cy + h * 0.27], [cx + w * 0.37, cy + h * 0.17], [cx + w * 0.35, cy + h * 0.15], [cx + w * 0.29, cy + h * 0.23], [cx + w * 0.26, cy + h * 0.2]], C.blanco);
}
function confeti(L, semilla, n, escala) {
  let s = semilla; const az = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const cols = [C.dorado, C.primario, C.claro, C.doradoClaro, C.marca];
  for (let i = 0; i < n; i++) { const x = az() * L.w, y = az() * L.h; const c = cols[i % cols.length]; if (i % 3 === 0) poligono(L, estrella(x, y, 10 * escala), c, 0.9); else circulo(L, x, y, (4 + az() * 6) * escala, c, 0.8); }
}
const fondoSuave = (L, color = C.claro, alfa = 0.55) => circulo(L, L.w / 2, L.h / 2, Math.min(L.w, L.h) * 0.42, color, alfa);

// ---------- Escenas ----------
const motivos = {
  talonario: (L, s) => { rect(L, L.w / 2, L.h / 2, s * 1.5, s * 1.1, s * 0.12, C.blanco); grilla(L, L.w / 2 - s * 0.62, L.h / 2 - s * 0.42, 6, 4, s * 0.17, s * 0.04, 'pplrlpplrrlplpllprpl'); },
  sorteo: (L, s) => { circulo(L, L.w / 2, L.h / 2, s * 0.62, C.marca); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; poligono(L, [[L.w / 2, L.h / 2], [L.w / 2 + s * 0.58 * Math.cos(a), L.h / 2 + s * 0.58 * Math.sin(a)], [L.w / 2 + s * 0.58 * Math.cos(a + Math.PI / 4), L.h / 2 + s * 0.58 * Math.sin(a + Math.PI / 4)]], i % 2 ? C.primario : C.claro); } circulo(L, L.w / 2, L.h / 2, s * 0.12, C.dorado); poligono(L, [[L.w / 2 - s * 0.08, L.h / 2 - s * 0.72], [L.w / 2 + s * 0.08, L.h / 2 - s * 0.72], [L.w / 2, L.h / 2 - s * 0.52]], C.oscuro); },
  pollada: (L, s) => plato(L, L.w / 2, L.h / 2, s * 0.6),
  premio: (L, s) => trofeo(L, L.w / 2, L.h / 2 - s * 0.08, s * 0.7),
  comprobante: (L, s) => recibo(L, L.w / 2, L.h / 2, s * 0.9, s * 1.2),
  liquidacion: (L, s) => { rect(L, L.w / 2, L.h / 2 + s * 0.1, s * 1.2, s * 0.75, s * 0.12, C.profundo); rect(L, L.w / 2, L.h / 2 - s * 0.2, s * 1.1, s * 0.35, s * 0.1, C.marca); rect(L, L.w / 2 + s * 0.45, L.h / 2 + s * 0.1, s * 0.34, s * 0.22, s * 0.11, C.dorado); for (let i = 0; i < 3; i++) circulo(L, L.w / 2 - s * 0.9 + i * s * 0.14, L.h / 2 + s * 0.5 - i * s * 0.05, s * 0.16, C.dorado); },
  respaldo: (L, s) => { const cx = L.w / 2, cy = L.h / 2; circulo(L, cx - s * 0.3, cy, s * 0.32, C.blanco); circulo(L, cx + s * 0.1, cy - s * 0.18, s * 0.42, C.blanco); circulo(L, cx + s * 0.45, cy + s * 0.05, s * 0.28, C.blanco); rect(L, cx + s * 0.05, cy + s * 0.18, s * 1.2, s * 0.3, s * 0.15, C.blanco); rect(L, cx + s * 0.05, cy + s * 0.05, s * 0.12, s * 0.4, s * 0.05, C.marca); poligono(L, [[cx - s * 0.18, cy - s * 0.1], [cx + s * 0.28, cy - s * 0.1], [cx + s * 0.05, cy - s * 0.36]], C.marca); },
  bienvenida: (L, s) => { boleto(L, L.w / 2 - s * 0.2, L.h / 2 + s * 0.1, s * 1.3, s * 0.6, C.marca, C.crema); boleto(L, L.w / 2 + s * 0.25, L.h / 2 - s * 0.2, s * 1.1, s * 0.5, C.dorado, C.crema, 0.95); },
  buscar: (L, s) => { const cx = L.w / 2 - s * 0.1, cy = L.h / 2 - s * 0.1; pintar(L, [0, 0, L.w, L.h], (x, y) => Math.abs(Math.hypot(x - cx, y - cy) - s * 0.38) - s * 0.08, C.marca); circulo(L, cx, cy, s * 0.3, C.blanco, 0.9); const a = Math.PI / 4; const p = (r, o) => [cx + r * Math.cos(a) + o * Math.cos(a + Math.PI / 2), cy + r * Math.sin(a) + o * Math.sin(a + Math.PI / 2)]; poligono(L, [p(s * 0.45, -s * 0.09), p(s * 0.95, -s * 0.11), p(s * 0.95, s * 0.11), p(s * 0.45, s * 0.09)], C.profundo); },
  campana: (L, s) => { const cx = L.w / 2, cy = L.h / 2; pintar(L, [0, 0, L.w, L.h], (x, y) => Math.max(Math.hypot(x - cx, y - (cy - s * 0.05)) - s * 0.45, y - (cy + s * 0.35)), C.dorado); rect(L, cx, cy + s * 0.38, s * 1.1, s * 0.12, s * 0.06, C.dorado); circulo(L, cx, cy + s * 0.55, s * 0.12, C.profundo); circulo(L, cx + s * 0.4, cy - s * 0.4, s * 0.16, C.marca); },
  estrella: (L, s) => poligono(L, estrella(L.w / 2, L.h / 2 + s * 0.05, s * 0.6), C.dorado),
  ayuda: (L, s) => { const cx = L.w / 2, cy = L.h / 2; rect(L, cx, cy - s * 0.05, s * 1.1, s * 0.8, s * 0.3, C.marca); poligono(L, [[cx - s * 0.25, cy + s * 0.3], [cx - s * 0.45, cy + s * 0.6], [cx + s * 0.05, cy + s * 0.32]], C.marca); for (let i = -1; i <= 1; i++) circulo(L, cx + i * s * 0.28, cy - s * 0.05, s * 0.09, C.blanco); },
  personas: (L, s) => { for (const [dx, col] of [[-0.38, C.primario], [0.38, C.profundo], [0, C.marca]]) { const cx = L.w / 2 + dx * s, cy = L.h / 2; circulo(L, cx, cy - s * 0.25, s * 0.2, col); pintar(L, [0, 0, L.w, L.h], (x, y) => Math.max(Math.hypot(x - cx, y - (cy + s * 0.42)) - s * 0.36, y - (cy + s * 0.45)), col); } },
  billetes: (L, s) => { for (let i = 0; i < 3; i++) rect(L, L.w / 2 + i * s * 0.08, L.h / 2 - i * s * 0.12, s * 1.1, s * 0.55, s * 0.08, i === 2 ? C.verde : C.verdeClaro); circulo(L, L.w / 2 + s * 0.16, L.h / 2 - s * 0.24, s * 0.14, C.verdeClaro); },
  casa: (L, s, techo = C.marca, cruz = false) => { const cx = L.w / 2, cy = L.h / 2; rect(L, cx, cy + s * 0.2, s * 0.9, s * 0.7, s * 0.06, C.blanco); poligono(L, [[cx - s * 0.6, cy - s * 0.1], [cx, cy - s * 0.6], [cx + s * 0.6, cy - s * 0.1]], techo); rect(L, cx, cy + s * 0.35, s * 0.24, s * 0.4, s * 0.08, C.profundo); if (cruz) { rect(L, cx, cy - s * 0.75, s * 0.06, s * 0.3, s * 0.02, C.dorado); rect(L, cx, cy - s * 0.78, s * 0.2, s * 0.06, s * 0.02, C.dorado); } },
  balon: (L, s) => { const cx = L.w / 2, cy = L.h / 2; circulo(L, cx, cy, s * 0.6, C.blanco); poligono(L, Array.from({ length: 5 }, (_, i) => [cx + s * 0.22 * Math.cos(-Math.PI / 2 + (i * 2 * Math.PI) / 5), cy + s * 0.22 * Math.sin(-Math.PI / 2 + (i * 2 * Math.PI) / 5)]), C.oscuro); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5; circulo(L, cx + s * 0.5 * Math.cos(a), cy + s * 0.5 * Math.sin(a), s * 0.1, C.oscuro); } },
  libro: (L, s) => { const cx = L.w / 2, cy = L.h / 2; poligono(L, [[cx, cy - s * 0.3], [cx - s * 0.65, cy - s * 0.4], [cx - s * 0.65, cy + s * 0.35], [cx, cy + s * 0.45]], C.marca); poligono(L, [[cx, cy - s * 0.3], [cx + s * 0.65, cy - s * 0.4], [cx + s * 0.65, cy + s * 0.35], [cx, cy + s * 0.45]], C.primario); for (let i = 0; i < 3; i++) rect(L, cx + s * 0.33, cy - s * 0.15 + i * s * 0.16, s * 0.4, s * 0.05, s * 0.02, C.crema); },
  corazon: (L, s, color = C.marca) => { const cx = L.w / 2, cy = L.h / 2; circulo(L, cx - s * 0.25, cy - s * 0.15, s * 0.3, color); circulo(L, cx + s * 0.25, cy - s * 0.15, s * 0.3, color); poligono(L, [[cx - s * 0.53, cy - s * 0.05], [cx + s * 0.53, cy - s * 0.05], [cx, cy + s * 0.55]], color); },
};

function escena(ruta, w, h, motivo, opciones = {}) {
  const L = lienzo(w, h); fondoSuave(L, opciones.fondo ?? C.claro, 0.6); circulo(L, w * 0.2, h * 0.25, Math.min(w, h) * 0.06, C.crema, 0.9);
  motivos[motivo](L, Math.min(w, h) * (opciones.escala ?? 0.55), ...(opciones.args ?? [])); if (opciones.confeti !== false) confeti(L, opciones.semilla ?? w + h, 10, Math.min(w, h) / 500);
  guardar(ruta, L);
}
function guardar(ruta, L) { const f = path.join(SALIDA, ruta); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, png(L)); console.log(ruta, fs.statSync(f).size); }

// ---------- Marca ----------
function logo(L, cx, cy, s, fondo) {
  if (fondo) rect(L, cx, cy, s * 1.6, s * 1.6, s * 0.36, (x, y) => mezcla(C.profundo, C.primario, ((x - cx + s) + (y - cy + s)) / (4 * s)));
  boleto(L, cx, cy, s * 1.1, s * 0.62, C.blanco, C.marca); poligono(L, estrella(cx + s * 0.42, cy - s * 0.36, s * 0.22), C.dorado);
}
{ const L = lienzo(1024, 1024); degradado(L, C.profundo, C.marca, C.primario); circulo(L, 820, 180, 220, C.blanco, 0.08); circulo(L, 140, 900, 260, C.blanco, 0.06); logo(L, 512, 512, 380, false); guardar('marca/icon.png', L); }
{ const L = lienzo(1024, 1024); logo(L, 512, 512, 300, false); guardar('marca/adaptive-icon.png', L); }
{ const L = lienzo(1284, 2778); degradado(L, C.profundo, C.marca, C.primario); circulo(L, 1100, 400, 380, C.blanco, 0.07); circulo(L, 150, 2400, 460, C.blanco, 0.06); logo(L, 642, 1389, 300, true); guardar('marca/splash.png', L); }
{ const L = lienzo(48, 48); rect(L, 24, 24, 48, 48, 11, (x, y) => mezcla(C.profundo, C.primario, (x + y) / 96)); boleto(L, 24, 24, 34, 20, C.blanco, C.marca); guardar('marca/favicon.png', L); }

// ---------- Cabeceras (opacas). La del login es clara a la izquierda: ahí va el nombre en oscuro. ----------
{ const L = lienzo(1536, 977); degradado(L, C.crema, C.crema, C.claro); circulo(L, 1250, 430, 420, C.claro, 0.9); circulo(L, 1250, 430, 300, C.primario, 0.25);
  boleto(L, 1120, 520, 520, 280, C.marca, C.crema); boleto(L, 1300, 330, 420, 230, C.dorado, C.crema, 0.95); poligono(L, estrella(1440, 640, 60), C.dorado); confeti(L, 7, 26, 2.4); guardar('cabeceras/cabecera-login.png', L); }
{ const L = lienzo(1536, 466); degradado(L, C.crema, C.claro, C.claro); for (let i = 0; i < 9; i++) boleto(L, 120 + i * 170, 330 + (i % 2) * 40, 150, 84, i % 3 ? C.primario : C.dorado, C.crema, 0.55); confeti(L, 3, 20, 2); guardar('cabeceras/pie-login.png', L); }
{ const L = lienzo(1536, 685); degradado(L, C.profundo, C.marca, C.primario); circulo(L, 1300, 120, 360, C.blanco, 0.08); circulo(L, 200, 640, 300, C.blanco, 0.06);
  for (let fi = 0; fi < 4; fi++) for (let co = 0; co < 6; co++) rect(L, 1100 + co * 70, 330 + fi * 70, 56, 56, 15, (fi * 6 + co) % 5 === 1 ? C.dorado : C.blanco, (fi * 6 + co) % 5 === 1 ? 0.55 : 0.14); boleto(L, 420, 380, 360, 190, C.blanco, C.marca, 0.18); confeti(L, 11, 24, 2.2); guardar('cabeceras/cabecera-inicio.png', L); }
{ const L = lienzo(1000, 400); pintar(L, [0, 0, 1000, 400], (x, y) => Math.hypot(x - 1000, y) - 330, C.claro, 0.5); pintar(L, [0, 0, 1000, 400], (x, y) => Math.abs(Math.hypot(x - 1000, y) - 400) - 10, C.primario, 0.25); for (let i = 0; i < 6; i++) circulo(L, 760 + i * 40, 360 - i * 50, 6, C.dorado, 0.7); guardar('decor/card-curve.png', L); }

// ---------- Ilustraciones 800x500 ----------
for (const [n, m] of [['talonario', 'talonario'], ['sorteo', 'sorteo'], ['pollada', 'pollada'], ['premio', 'premio'], ['comprobante', 'comprobante'], ['liquidacion', 'liquidacion'], ['respaldo', 'respaldo'], ['bienvenida', 'bienvenida'], ['onboarding-1', 'talonario'], ['onboarding-2', 'billetes'], ['onboarding-3', 'premio']]) escena(`ilustraciones/${n}.png`, 800, 500, m, { semilla: n.length * 97 });
// ---------- Estados vacíos 600x600 ----------
for (const [n, m] of [['rifas', 'bienvenida'], ['vendedores', 'personas'], ['cobros', 'billetes'], ['busqueda', 'buscar'], ['entregas', 'pollada'], ['historial', 'comprobante'], ['sorteo', 'sorteo'], ['notificaciones', 'campana'], ['favoritos', 'estrella'], ['ayuda', 'ayuda']]) escena(`vacios/vacio-${n}.png`, 600, 600, m, { escala: 0.5, semilla: n.length * 31 });
// ---------- Categorías 400x400 ----------
for (const [n, m, args] of [['club', 'balon'], ['parroquia', 'casa', [C.profundo, true]], ['colegio', 'libro'], ['barrio', 'casa', [C.marca, false]], ['solidaria', 'corazon'], ['familia', 'personas']]) escena(`categorias/${n}.png`, 400, 400, m, { escala: 0.55, args, confeti: false });
