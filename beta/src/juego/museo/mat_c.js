/* Materiales de la zona C del sótano del Prado (S1 a S7): suelos, techos, vidrio, cristal de roca, piedras duras y tapa pintada.
   Las texturas son claras y neutras salvo las pintadas: el tono lo pone el color de cada pieza. */
import { M, canvasTex, gfx, seeded, std } from '../../motor/gfx.js';

const mcCache = {};
const mcTex = (id, w, h, f) => mcCache[id] || (mcCache[id] = canvasTex(w, h, f));

// motas claras y oscuras de 1 a 4 px; van juntas en ocho tandas, que pintarlas una a una tardaba demasiado
function mcGrano(g, w, h, r, n, a) {
  const T = Array.from({ length: 8 }, () => []);
  for (let i = 0; i < n / 2; i++) T[(r() * 8) | 0].push(r() * w, r() * h, 1 + r() * 3, 1 + r() * 3);
  T.forEach((t, k) => { g.fillStyle = `rgba(${k % 2 ? '30,24,18' : '255,250,240'},${a * (.55 + (k >> 1) * .23)})`; g.beginPath(); for (let i = 0; i < t.length; i += 4) g.rect(t[i], t[i + 1], t[i + 2], t[i + 3]); g.fill(); });
}
function mcNubes(g, w, h, r, n, a) {
  for (let i = 0; i < n; i++) {
    const x = r() * w, y = r() * h, q = w * (.05 + r() * .18), c = r() < .5 ? '255,250,240' : '40,28,18';
    const d = g.createRadialGradient(x, y, 0, x, y, q); d.addColorStop(0, `rgba(${c},${a})`); d.addColorStop(1, `rgba(${c},0)`);
    g.fillStyle = d; g.fillRect(x - q, y - q, q * 2, q * 2);
  }
}
const mcRaya = (g, c, a, ...p) => { g.strokeStyle = c; g.lineWidth = a; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };

// losas grandes de arenisca, desiguales y con junta
const texLosa = () => mcTex('losa', 512, 512, (g, w) => {
  const r = seeded(901); g.fillStyle = '#4a3c2a'; g.fillRect(0, 0, w, w);
  for (let f = 0; f < 4; f++) {
    let x = -(f * 71 % 90);
    while (x < w) { const a = 110 + r() * 90; g.fillStyle = ['#b39a74', '#a78d68', '#bca580', '#9f8763'][(r() * 4) | 0]; g.fillRect(x + 2, f * 128 + 2, a - 4, 124); if (x < 0) g.fillRect(x + w + 2, f * 128 + 2, a - 4, 124); x += a; }
  }
  mcNubes(g, w, w, r, 60, .12); mcGrano(g, w, w, r, 2600, .12);
});
// cielo de tumba: azul hondo con estrellas de cinco puntas en oro
const texCielo = () => mcTex('cielo', 512, 512, (g, w) => {
  const r = seeded(902); g.fillStyle = '#1d3560'; g.fillRect(0, 0, w, w); mcNubes(g, w, w, r, 30, .1);
  g.fillStyle = '#e0b752';
  for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) {
    const x = i * w / 6 + (j % 2) * 42 + 20, y = j * w / 6 + 40; g.beginPath();
    for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? 4.5 : 15; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
    g.fill();
  }
  mcGrano(g, w, w, r, 1500, .12);
});
// friso policromado: cenefa de colores y columnas de signos, se repite a lo largo
const texFriso = () => mcTex('friso', 512, 128, (g, w, h) => {
  const r = seeded(903); g.fillStyle = '#d9c293'; g.fillRect(0, 0, w, h);
  const C = ['#a2402a', '#1f5c78', '#c9962e', '#2f6a4a'];
  for (let x = 0; x < w; x += 16) { g.fillStyle = C[(x / 16) % 4]; g.fillRect(x, 0, 14, 14); g.fillRect(x, h - 14, 14, 14); }
  g.fillStyle = '#4a3218'; g.fillRect(0, 16, w, 3); g.fillRect(0, h - 19, w, 3);
  for (let i = 0; i < 8; i++) {
    const x = i * 64 + 32, c = C[i % 4]; g.fillStyle = g.strokeStyle = c; g.lineWidth = 5; g.beginPath();
    if (i % 4 === 0) { g.ellipse(x, 40, 9, 12, 0, 0, 7); g.moveTo(x, 52); g.lineTo(x, 100); g.moveTo(x - 18, 62); g.lineTo(x + 18, 62); g.stroke(); }
    else if (i % 4 === 1) { g.ellipse(x, 58, 22, 11, 0, 0, 7); g.stroke(); g.beginPath(); g.arc(x, 58, 6, 0, 7); g.fill(); mcRaya(g, c, 4, [x - 20, 74], [x - 6, 98], [x + 22, 92]); }
    else if (i % 4 === 2) { g.arc(x, 46, 14, 0, 7); g.fill(); for (let k = 0; k < 3; k++) mcRaya(g, c, 4, [x - 22, 72 + k * 12], [x - 11, 66 + k * 12], [x, 72 + k * 12], [x + 11, 66 + k * 12], [x + 22, 72 + k * 12]); }
    else { g.ellipse(x, 64, 14, 22, -.5, 0, 7); g.fill(); g.beginPath(); g.arc(x + 10, 38, 9, 0, 7); g.fill(); mcRaya(g, c, 4, [x - 4, 82], [x - 8, 102], [x + 10, 102]); mcRaya(g, c, 5, [x + 16, 38], [x + 28, 44]); }
  }
  mcNubes(g, w, h, r, 40, .16);
});
// mármol oscuro en rombos con filete de latón
const texDamero = () => mcTex('damero', 512, 512, (g, w) => {
  const r = seeded(904); g.fillStyle = '#3a404b'; g.fillRect(0, 0, w, w);
  g.fillStyle = '#5c4c54'; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w, w / 2); g.lineTo(w / 2, w); g.lineTo(0, w / 2); g.fill();
  for (let i = 0; i < 50; i++) { const x = r() * w, y = r() * w; mcRaya(g, `rgba(210,215,225,${.05 + r() * .12})`, .6 + r() * 1.6, [x, y], [x + 30 - r() * 60, y + 20 + r() * 30], [x + 50 - r() * 90, y + 60 + r() * 30]); }
  mcRaya(g, '#a98a45', 4, [w / 2, 0], [w, w / 2], [w / 2, w], [0, w / 2], [w / 2, 0]);
});
// artesón: casetón con molduras, neutro para teñirlo
const texArteson = () => mcTex('arteson', 256, 256, (g, w) => {
  const r = seeded(905); g.fillStyle = '#d8d0c4'; g.fillRect(0, 0, w, w);
  for (const [m, c] of [[14, '#8e867c'], [24, '#f2ebe0'], [42, '#9a9288'], [50, '#cbc3b7']]) { g.fillStyle = c; g.fillRect(m, m, w - m * 2, w - m * 2); }
  g.fillStyle = '#f4ead6'; g.beginPath(); for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, q = k % 2 ? 14 : 34; g.lineTo(w / 2 + Math.cos(a) * q, w / 2 + Math.sin(a) * q); } g.fill();
  mcGrano(g, w, w, r, 800, .1);
});
// moqueta en losetas de 50 cm, a contrapelo
const texMoqueta = () => mcTex('moqueta', 512, 512, (g, w) => {
  const r = seeded(906);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    g.fillStyle = (i + j) % 2 ? '#c4c4c6' : '#d6d6d8'; g.fillRect(i * 128, j * 128, 128, 128);
    for (let k = 0; k < 64; k += 2) { g.fillStyle = 'rgba(40,44,52,.13)'; if ((i + j) % 2) g.fillRect(i * 128 + k * 2, j * 128, 2, 128); else g.fillRect(i * 128, j * 128 + k * 2, 128, 2); }
    g.strokeStyle = 'rgba(20,20,26,.35)'; g.lineWidth = 2; g.strokeRect(i * 128, j * 128, 128, 128);
  }
  mcGrano(g, w, w, r, 7000, .2);
});
// placa de falso techo de 60 cm, con sus perfiles y agujeritos
const texPlaca = () => mcTex('placa', 256, 256, (g, w) => {
  const r = seeded(907); g.fillStyle = '#e2e2de'; g.fillRect(0, 0, w, w);
  for (let i = 0; i < 700; i++) { g.fillStyle = 'rgba(70,70,66,.35)'; g.fillRect(8 + r() * 238, 8 + r() * 238, 2, 2); }
  g.fillStyle = '#9da0a0'; g.fillRect(0, 0, w, 6); g.fillRect(0, 0, 6, w); g.fillStyle = '#fbfbf8'; g.fillRect(6, 6, w, 2); g.fillRect(6, 6, 2, w);
});
// hormigón y linóleo: manchas, rozaduras y grano, neutro
const texCemento = () => mcTex('cemento', 512, 512, (g, w) => {
  const r = seeded(908); g.fillStyle = '#cfccc6'; g.fillRect(0, 0, w, w); mcNubes(g, w, w, r, 90, .085); mcGrano(g, w, w, r, 5000, .18);
  for (let i = 0; i < 24; i++) { const x = r() * w, y = r() * w; mcRaya(g, 'rgba(40,36,30,.22)', .8, [x, y], [x + r() * 50 - 25, y + r() * 20 - 10]); }
});
// resina del cuartel: se pinta entera, con el desgaste fino en las zonas de paso (x 6.15..17.85, z -5.85..4.85)
const texResina = () => mcTex('resina', 512, 512, (g, w, h) => {
  const r = seeded(913), X = x => (x - 6.15) / 11.7 * w, Z = z => (z + 5.85) / 10.7 * h;
  g.fillStyle = '#7f8d80'; g.fillRect(0, 0, w, h); mcGrano(g, w, h, r, 3600, .09);
  for (const p of [[6.3, -1, 9.6, -1, 10, -2.2, 12, -2.4, 12, -5.6], [9.6, -1, 9.8, 1.6, 12, 2.2, 15.4, 3.4], [12, -2.4, 15, -2.4, 16, -1.4], [9.8, 1.6, 9.4, 3.6]]) {
    for (const [a, c] of [[44, .035], [28, .04], [14, .045]]) { g.lineJoin = g.lineCap = 'round'; mcRaya(g, `rgba(214,220,204,${c})`, a, ...Array.from({ length: p.length / 2 }, (_, i) => [X(p[i * 2]), Z(p[i * 2 + 1])])); }
    for (let i = 0; i + 3 < p.length; i += 2) for (let k = 0; k < 40; k++) { const t = r(), x = X(p[i] + (p[i + 2] - p[i]) * t) + r() * 34 - 17, y = Z(p[i + 1] + (p[i + 3] - p[i + 1]) * t) + r() * 34 - 17, d = Math.atan2(Z(p[i + 3]) - Z(p[i + 1]), X(p[i + 2]) - X(p[i])) + r() * .5 - .25, L = 3 + r() * 9; mcRaya(g, r() < .6 ? 'rgba(225,230,218,.17)' : 'rgba(34,38,32,.16)', .7, [x, y], [x + Math.cos(d) * L, y + Math.sin(d) * L]); }
  }
});
// pintura plástica limpia: casi lisa, con su grano de rodillo
const texPintura = () => mcTex('pintura', 256, 256, (g, w) => { const r = seeded(914); g.fillStyle = '#e6e6e2'; g.fillRect(0, 0, w, w); mcGrano(g, w, w, r, 2600, .05); });
// panel acústico: tela gris acanalada entre juntas
const texAcustico = () => mcTex('acustico', 256, 512, (g, w, h) => {
  const r = seeded(915); g.fillStyle = '#b9bec4'; g.fillRect(0, 0, w, h); mcGrano(g, w, h, r, 3000, .16);
  for (let x = 16; x < w; x += 21) { g.fillStyle = 'rgba(30,34,40,.28)'; g.fillRect(x, 14, 4, h - 28); g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(x + 4, 14, 2, h - 28); }
  g.fillStyle = '#5a6068'; g.fillRect(0, 0, 5, h); g.fillRect(w - 3, 0, 3, h); g.fillRect(0, 0, w, 6); g.fillRect(0, h * .5 - 3, w, 6);
});
// losetas de suelo técnico con tornillos
const texTecnico = () => mcTex('tecnico', 256, 256, (g, w) => {
  const r = seeded(909); g.fillStyle = '#c3c7ca'; g.fillRect(0, 0, w, w); mcGrano(g, w, w, r, 1800, .2);
  g.strokeStyle = '#41474d'; g.lineWidth = 5; g.strokeRect(1, 1, w - 2, w - 2); g.fillStyle = '#50565c';
  for (const x of [18, w - 18]) for (const y of [18, w - 18]) { g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); }
});
// piedra veteada (jaspe, ágata, lapislázuli): clara, con vetas y motas
const texVeta = () => mcTex('veta', 256, 256, (g, w) => {
  const r = seeded(910); g.fillStyle = '#e4ded6'; g.fillRect(0, 0, w, w); mcNubes(g, w, w, r, 70, .4);
  for (let i = 0; i < 26; i++) { const p = []; let x = r() * w, y = r() * w; for (let k = 0; k < 8; k++) { p.push([x, y]); x += 24; y += r() * 26 - 13; } mcRaya(g, r() < .5 ? 'rgba(255,255,255,.7)' : 'rgba(40,18,10,.45)', .8 + r() * 3, ...p); }
  g.fillStyle = 'rgba(255,224,140,.9)'; for (let i = 0; i < 130; i++) g.fillRect(r() * w, r() * w, 2, 2);
});
// alfombra anudada de palacio: cenefas, medallón y esquinas
const texAlfombra = () => mcTex('alfombra', 512, 384, (g, w, h) => {
  const r = seeded(911), R = (c, m) => { g.fillStyle = c; g.fillRect(m, m, w - m * 2, h - m * 2); };
  R('#d8c79c', 0); R('#5c1420', 6); R('#c39a4a', 22); R('#152a44', 28); R('#c39a4a', 60); R('#7a1c28', 66);
  const rombo = (x, y, a, b, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x - a, y); g.lineTo(x, y - b); g.lineTo(x + a, y); g.lineTo(x, y + b); g.fill(); };
  for (let x = 44; x < w - 30; x += 30) for (const y of [44, h - 44]) { rombo(x, y, 11, 11, '#c9683f'); rombo(x, y, 4, 4, '#e8d9a8'); }
  for (let y = 74; y < h - 60; y += 30) for (const x of [44, w - 44]) { rombo(x, y, 11, 11, '#c9683f'); rombo(x, y, 4, 4, '#e8d9a8'); }
  for (let x = 90; x < w - 70; x += 34) for (let y = 90; y < h - 70; y += 34) rombo(x, y, 6, 6, '#a5402f');
  for (const [a, b, c] of [[130, 96, '#c39a4a'], [122, 89, '#152a44'], [96, 68, '#d8c79c'], [80, 56, '#5c1420'], [52, 36, '#2f5d50'], [28, 20, '#e8d9a8'], [12, 9, '#7a1c28']]) rombo(w / 2, h / 2, a, b, c);
  for (const x of [66, w - 66]) for (const y of [66, h - 66]) { g.fillStyle = '#152a44'; g.beginPath(); g.moveTo(x, y); g.arc(x, y, 58, 0, 7); g.save(); g.clip(); g.fillRect(x < w / 2 ? x : x - 58, y < h / 2 ? y : y - 58, 58, 58); rombo(x, y, 34, 34, '#c39a4a'); g.restore(); }
  mcGrano(g, w, h, r, 9000, .2);
});
/* tapa pintada del sarcófago: a lo ancho, de un costado al otro (el centro es la cresta); de arriba abajo, de la cabeza a los pies */
const texTapa = () => mcTex('tapa', 256, 1024, (g, w, h) => {
  const r = seeded(912), oro = '#d9a93c', azul = '#173f7a', rojo = '#9c3524', verde = '#236a55', m = w / 2;
  g.fillStyle = oro; g.fillRect(0, 0, w, h);
  for (let y = 0; y < 180; y += 16) { g.fillStyle = azul; g.fillRect(0, y, w, 9); }
  // collar ancho de cuentas
  for (let k = 7; k >= 0; k--) { g.fillStyle = [azul, verde, oro, rojo][k % 4]; g.beginPath(); g.ellipse(m, 190, 40 + k * 13, 20 + k * 14, 0, 0, Math.PI); g.fill(); g.fillStyle = '#f0e0b0'; for (let a = .12; a < 3.05; a += .16) g.fillRect(m + Math.cos(a) * (36 + k * 13) - 2, 190 + Math.sin(a) * (16 + k * 14) - 2, 4, 4); }
  // diosa alada sobre el pecho
  for (const s of [-1, 1]) for (let k = 0; k < 13; k++) { g.fillStyle = [azul, verde, rojo][k % 3]; g.beginPath(); g.moveTo(m, 340 + k * 3); g.quadraticCurveTo(m + s * (50 + k * 4), 322 + k * 7, m + s * (124 - k * 2), 300 + k * 13); g.lineTo(m + s * (118 - k * 3), 312 + k * 13); g.quadraticCurveTo(m + s * 50, 340 + k * 8, m, 352 + k * 3); g.fill(); }
  g.fillStyle = rojo; g.beginPath(); g.arc(m, 328, 18, 0, 7); g.fill(); g.fillStyle = azul; g.fillRect(m - 9, 346, 18, 56);
  // columna central de texto y registros laterales
  g.fillStyle = '#f0ddaa'; g.fillRect(m - 26, 420, 52, 530);
  for (const x of [m - 30, m + 26]) { g.fillStyle = azul; g.fillRect(x, 420, 4, 530); }
  g.fillStyle = g.strokeStyle = '#3a2410'; g.lineWidth = 3;
  for (let y = 434; y < 940; y += 26) for (let x = m - 18; x < m + 14; x += 17) { const t = (r() * 5) | 0; g.beginPath(); if (t === 0) { g.arc(x + 6, y + 8, 6, 0, 7); g.stroke(); } else if (t === 1) g.fillRect(x, y + 2, 12, 5); else if (t === 2) { g.moveTo(x, y + 14); g.lineTo(x + 6, y); g.lineTo(x + 12, y + 14); g.fill(); } else if (t === 3) { g.ellipse(x + 6, y + 8, 7, 3, 0, 0, 7); g.fill(); g.fillRect(x + 5, y + 8, 2, 10); } else mcRaya(g, '#3a2410', 3, [x, y + 6], [x + 4, y], [x + 8, y + 8], [x + 12, y + 2]); }
  for (let y = 440; y < 930; y += 82) for (const x of [8, 152]) {
    g.fillStyle = [rojo, azul, verde][((y - 440) / 82) % 3]; g.fillRect(x, y, 96, 66); g.fillStyle = '#efd9a0';
    const c = x + 48; g.beginPath(); g.arc(c - 6, y + 17, 9, 0, 7); g.fill(); g.fillRect(c - 14, y + 26, 16, 24); g.fillRect(c - 14, y + 48, 7, 14); g.fillRect(c - 4, y + 48, 7, 14); mcRaya(g, '#efd9a0', 4, [c, y + 32], [c + 22, y + 24], [c + 24, y + 6]);
    g.fillStyle = oro; g.fillRect(x - 8, y + 68, 112, 10); g.fillStyle = azul; for (let k = x; k < x + 96; k += 14) g.fillRect(k, y + 68, 6, 10);
  }
  for (let y = 952; y < h; y += 18) { g.fillStyle = [azul, rojo, verde][(y / 18 | 0) % 3]; g.fillRect(0, y, w, 10); }
  mcNubes(g, w, h, r, 40, .12); mcGrano(g, w, h, r, 2500, .18);
});

function creaMaterialesBajo(mats) {
  if (mats.mc_losa) return mats;
  const l = p => new THREE.MeshLambertMaterial(Object.assign({ vertexColors: true }, p));
  const pul = (p, r, e = .7, m = 0) => M(std(Object.assign({ vertexColors: true, roughness: r, metalness: m }, p), e));
  // los techos brillan un poco por sí mismos: desde abajo apenas les llega luz
  const techo = (map, k) => l({ map, emissive: new THREE.Color(k, k, k), emissiveMap: map });
  Object.assign(mats, {
    mc_losa: pul({ map: texLosa() }, .55, .5),
    mc_cielo: techo(texCielo(), .42),
    mc_friso: l({ map: texFriso(), emissive: new THREE.Color(.1, .08, .05) }),
    mc_damero: pul({ map: texDamero() }, .16, 1),
    mc_arteson: techo(texArteson(), .2),
    mc_moqueta: l({ map: texMoqueta() }),
    mc_placa: techo(texPlaca(), .26),
    mc_cemento: pul({ map: texCemento() }, .5, .45),
    mc_obra: techo(texCemento(), .17),
    mc_tecnico: pul({ map: texTecnico() }, .4, .6, .2),
    mc_resina: pul({ map: texResina() }, .34, .5),
    mc_pintura: l({ map: texPintura() }),
    mc_acustico: l({ map: texAcustico(), emissive: new THREE.Color(.035, .04, .05) }),
    mc_veta: pul({ map: texVeta() }, .12, 1.3, .15),
    mc_alfombra: l({ map: texAlfombra() }),
    mc_tapa: pul({ map: texTapa(), emissive: new THREE.Color(.05, .035, .01) }, .32, 1, .2),
    mc_oro: pul({ emissive: new THREE.Color(.09, .06, .012) }, .2, 1.4, .65),
    // vidrio de vitrina: casi invisible, solo reflejos
    mc_vidrio: new THREE.MeshPhongMaterial({ vertexColors: true, transparent: true, opacity: .1, shininess: 140, specular: 0xffffff, depthWrite: false }),
    // cristal de roca: transparente pero con cuerpo y brillos duros
    mc_roca: new THREE.MeshPhongMaterial({ vertexColors: true, transparent: true, opacity: .55, shininess: 220, specular: 0xffffff, emissive: new THREE.Color(.14, .18, .2), depthWrite: false, side: THREE.DoubleSide }),
  });
  if (gfx.low) { mats.mc_oro.metalness = .3; mats.mc_tapa.metalness = 0; }
  return mats;
}

export { creaMaterialesBajo };
