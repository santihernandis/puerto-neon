/* La puerta redonda de la Bóveda Cero: 3 m, 16 toneladas, tres escalones, siete pernos radiales, volante, tren de engranajes,
   bisagra de grúa y junta de goma, dentro de un paso de 2,3 m de muro.
   mueveBoveda(k): 0 cerrada → .3 pernos dentro → .6 volante girado → 1 abierta.   rearmaBoveda(): se cierra de golpe, en rojo. */
import { clamp } from '../../nucleo/utiles.js';
import { P } from '../../nucleo/estado.js';
import { canvasTex, gfx, lin } from '../../motor/gfx.js';
import { Snd } from '../../motor/audio.js';
import { OX_S } from './sotano_plano.js';
import { animaD, loteD, luzMD, partesD } from './mat_d.js';

const PCB = { p: null, k: 0, manda: null, alerta: false, m: null };
const CY_PC = 1.36, R_PC = 1.36, GZ_PC = -1.64, GX_PC = -1.47;    // centro, radio del hueco y eje de la bisagra
const ANG_PC = [0, 45, 90, 135, 180, 225, 315].map(a => a * Math.PI / 180);
const sPC = (k, a, b) => { const t = clamp((k - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// anillo o disco a lo largo del eje x: perfil [[r, x], …]
function giraPC(perfil, seg) {
  const g = new THREE.LatheGeometry(perfil.map(p => new THREE.Vector2(p[0], p[1])), gfx.low ? seg * .3 | 0 : seg * .65 | 0);
  g.rotateZ(-Math.PI / 2); return g;
}
// plancha cuadrada con hueco redondo, de x0 a x0 + e
function marcoPC(x0, e, medio, alto, r) {
  const s = new THREE.Shape(); s.moveTo(-medio, 0); s.lineTo(medio, 0); s.lineTo(medio, alto); s.lineTo(-medio, alto); s.closePath();
  const h = new THREE.Path(); h.absarc(0, CY_PC, r, 0, Math.PI * 2, true); s.holes.push(h);
  const g = new THREE.ExtrudeGeometry(s, { depth: e, bevelEnabled: false, curveSegments: gfx.low ? 9 : 28 });
  g.rotateY(Math.PI / 2); g.translate(x0, 0, 0); return g;
}
function ruedaDentadaPC(r, n, h) {
  const s = new THREE.Shape(), d = r * .13;
  if (gfx.low) n = Math.max(8, n * .6 | 0);
  for (let i = 0; i < n; i++) for (const [q, e] of [[0, 0], [.22, 1], [.5, 1], [.72, 0]]) { const a = (i + q) / n * Math.PI * 2, R = r + e * d; s[i || q ? 'lineTo' : 'moveTo'](Math.cos(a) * R, Math.sin(a) * R); }
  for (let i = 0; i < (gfx.low ? 0 : 5); i++) { const a = i / 5 * Math.PI * 2, c = new THREE.Path(); c.absarc(Math.cos(a) * r * .56, Math.sin(a) * r * .56, r * .22, 0, Math.PI * 2, true); s.holes.push(c); }
  const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: gfx.low ? 2 : 4 });
  g.rotateY(-Math.PI / 2); return g;
}
function placaPC(w, h, pinta, pw = 512, ph = 128) {
  const t = canvasTex(pw, ph, pinta);
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: t, transparent: true }));
}
const rotuloPC = (g, w, h) => {
  g.fillStyle = '#c8a552'; g.fillRect(0, 0, w, h); g.strokeStyle = '#3a2b10'; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16);
  g.fillStyle = '#241a08'; g.textAlign = 'center'; g.font = '700 56px Georgia, serif'; g.fillText('BÓVEDA CERO', w / 2, 68);
  g.font = '600 24px Georgia, serif'; g.fillText('FORJAS ALCARAZ · MADRID · 1951 · 16.400 kg', w / 2, 106);
  for (const x of [26, w - 26]) for (const y of [26, h - 26]) { g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); }
};

/* ---------- el paso: forro escalonado, marco, junta y cerraderos ---------- */
function pasoPC(G, OBS) {
  const L = loteD(null), acero = '#8b939a', oscuro = '#4c545b', laton = '#b8934a';
  // forro del túnel con escalones (normales hacia dentro)
  L.add('md_acero', giraPC([[R_PC, 1.2], [R_PC, .72], [1.44, .7], [1.44, .2], [R_PC + .02, .18], [R_PC + .02, -.45], [1.4, -.46], [1.4, -.92], [R_PC, -.93], [R_PC, -1.2]], 48).translate(0, CY_PC, 0), oscuro);
  for (const x of [-.45, .45]) L.toro('metal', x, CY_PC, 0, R_PC - .01, .022, laton, 'x', Math.PI * 2, 48);
  // tiras de luz dentro del paso y pasarela de chapa en el suelo
  for (const a of [.55, 2.6]) L.caja('luz', 0, CY_PC + Math.sin(a) * 1.33, Math.cos(a) * 1.33, 1.6, .025, .06, '#ffd9a0', 0, 0, a);
  L.caja('md_placa', 0, .03, 0, 2.5, .06, 1.5, '#8d959c');
  for (const z of [-.79, .79]) L.caja('metal', 0, .05, z, 2.5, .1, .08, '#c8a233');
  for (const [x, e] of [[-1.27, .12], [1.15, .12]]) L.add('md_acero', marcoPC(x, e, 1.78, 3.36, R_PC), acero);
  // moldura escalonada y junta de goma en las dos caras
  for (const [x, s] of [[-1.3, -1], [1.3, 1]]) {
    L.toro('metal', x, CY_PC, 0, R_PC + .07, .06, '#6a737b', 'x', Math.PI * 2, 48);
    for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2 + .15, R = 1.71, y = CY_PC + Math.sin(a) * R, z = Math.cos(a) * R; if (y > .12 && y < 3.3 && Math.abs(z) < 1.72) L.cil('metal', x + s * .01, y, z, .045, .032, .06, '#c4cacf', 8, 'x'); }
    for (const z of [-1.74, 1.74]) L.caja('metal', x, 1.68, z, .1, 3.36, .08, '#5a6268');
    L.caja('metal', x, 3.4, 0, .12, .1, 3.56, '#5a6268');
  }
  L.toro('liso', -1.29, CY_PC, 0, 1.3, .045, '#0d0e10', 'x', Math.PI * 2, 56);
  L.toro('metal', 1.29, CY_PC, 0, 1.56, .035, laton, 'x', Math.PI * 2, 56).toro('liso', 1.29, CY_PC, 0, 1.33, .035, '#0d0e10', 'x', Math.PI * 2, 56);
  // cerraderos de los pernos
  for (const a of ANG_PC) {
    const y = CY_PC + Math.sin(a) * 1.66, z = Math.cos(a) * 1.66; if (y < .05) continue;
    L.caja('metal', -1.36, y, z, .2, .2, .2, '#3f474e', 0, 0, 0, -a); L.toro('metal', -1.36, y - Math.sin(a) * .1, z - Math.cos(a) * .1, .065, .018, laton, 'y', Math.PI * 2, 12);
  }
  // columnas fijas de la bisagra: dos cartelas al muro y el eje de acero
  for (const y of [.42, 2.3]) {
    L.caja('metal', -1.36, y, GZ_PC - .04, .24, .34, .2, oscuro);
    for (const d of [-.1, .1]) L.cil('metal', -1.25, y + d, GZ_PC - .11, .03, .03, .05, '#c4cacf', 8, 'x');
  }
  L.cil('metal', GX_PC, 1.36, GZ_PC, .085, .085, 2.36, '#aab2b8', 16);
  for (const y of [.14, 2.58]) { L.cil('metal', GX_PC, y, GZ_PC, .14, .12, .1, laton, 16); L.bola('metal', GX_PC, y + (y > 1 ? .07 : -.07), GZ_PC, .07, .05, .07, laton, 1); }
  L.mete(G, OBS.mats);
}

/* ---------- la hoja: tres escalones, pernos, engranajes, volante y brazos de bisagra ---------- */
function hojaPC(G, OBS) {
  const bis = new THREE.Group(); bis.position.set(GX_PC, 0, GZ_PC); G.add(bis);
  const h = new THREE.Group(); h.position.set(-GX_PC, 0, -GZ_PC); bis.add(h);   // h: coordenadas del paso
  const L = loteD(null), acero = '#a4abb1', claro = '#b4bbc0', oscuro = '#434b52', laton = '#c49b48';
  // cuerpo: brida delantera, escalón medio y tapón
  L.add('md_acero', giraPC([[0, -1.46], [1.42, -1.46], [1.52, -1.42], [1.52, -1.31], [1.33, -1.29], [1.3, -1.13], [1.23, -1.11], [1.21, -.93], [1.15, -.9], [0, -.9]], 56).translate(0, CY_PC, 0), acero);
  for (const [R, x, c] of [[1.45, -1.465, laton], [1.02, -1.47, oscuro], [.98, -.895, oscuro], [.55, -.895, laton]]) L.toro('metal', x, CY_PC, 0, R, .022, c, 'x', Math.PI * 2, 56);
  for (let i = 0; i < (gfx.low ? 8 : 28); i++) { const a = i / (gfx.low ? 8 : 28) * Math.PI * 2; L.cil('metal', -1.475, CY_PC + Math.sin(a) * 1.38, Math.cos(a) * 1.38, .027, .02, .035, claro, 8, 'x'); }
  // plato del mecanismo y guías de los pernos
  L.cil('metal', -1.47, CY_PC, 0, .72, .72, .025, '#2c3339', 40, 'x');
  for (const a of ANG_PC) {
    const c = Math.cos(a), s = Math.sin(a);
    for (const r of [.93, 1.3]) { L.caja('metal', -1.525, CY_PC + s * r, c * r, .13, .12, .17, oscuro, 0, 0, 0, -a); for (const d of [-.062, .062]) L.cil('metal', -1.595, CY_PC + s * r + c * d, c * r - s * d, .015, .015, .02, claro, 6, 'x'); }
  }
  // puerta vista desde dentro: caja del mecanismo tras cristal
  L.cil('metal', -.89, CY_PC, 0, .5, .5, .03, '#20262b', 32, 'x');
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; L.caja('metal', -.86, CY_PC + Math.sin(a) * .25, Math.cos(a) * .25, .03, .05, .46, i % 2 ? claro : laton, 0, 0, 0, -a); }
  L.cil('metal', -.85, CY_PC, 0, .11, .11, .06, laton, 16, 'x');
  for (const [a, R, c] of [[.5, .15, laton], [2.6, .2, claro], [4.4, .13, laton]]) L.add('metal', ruedaDentadaPC(R, Math.round(R * 80), .03).translate(-.855, CY_PC + Math.sin(a) * .68, Math.cos(a) * .68), c);
  for (const y of [-.82, .82]) L.caja('metal', -.87, CY_PC + y, 0, .03, .07, .7, '#59626a');
  for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; L.cil('metal', -.885, CY_PC + Math.sin(a) * 1.07, Math.cos(a) * 1.07, .035, .035, .03, claro, 8, 'x'); }
  // brazos de la bisagra, de los nudillos al centro de la hoja
  for (const y of [.72, 2.0]) {
    L.cil('metal', GX_PC, y, GZ_PC, .15, .15, .36, '#59626a', 18); for (const d of [-.19, .19]) L.cil('metal', GX_PC, y + d, GZ_PC, .165, .165, .03, laton, 18);
    L.caja('metal', -1.62, y, -1.05, .1, .2, 1.22, '#59626a'); L.caja('metal', -1.66, y, -1.05, .03, .09, 1.1, laton);
    for (const z of [-.5, -.95]) { L.cil('metal', -1.69, y, z, .035, .035, .04, claro, 8, 'x'); L.caja('metal', -1.54, y, z, .12, .16, .1, oscuro); }
  }
  L.mete(h, OBS.mats);
  // lo que se mueve en el frente (siete pernos y cinco engranajes) va en una sola malla
  const B = loteD(null), pernos = [], ruedas = [];
  for (const a of ANG_PC) {
    const c = Math.cos(a), s = Math.sin(a), p = (r, x = -1.525) => [x, CY_PC + s * r, c * r], de = B.cuenta('metal');
    const barra = (r0, r1, rad, col, x) => B.add('metal', new THREE.CylinderGeometry(rad, rad, r1 - r0, gfx.low ? 5 : 10).rotateX(Math.PI / 2).rotateX(-a).translate(...p((r0 + r1) / 2, x)), col);
    barra(.86, 1.62, .052, claro); barra(1.6, 1.68, .058, laton); barra(1.04, 1.12, .072, laton); barra(.6, .9, .022, '#8e969c', -1.51);
    B.bola('metal', ...p(.6, -1.51), .045, .045, .045, laton, 1); pernos.push([de, B.cuenta('metal')]);
  }
  const rueda = (R, n, y, z, col, v) => {
    const de = B.cuenta('metal');
    B.add('metal', ruedaDentadaPC(R, n, .035).translate(-1.5, CY_PC + y, z), col); B.cil('metal', -1.55, CY_PC + y, z, R * .2, R * .2, .05, claro, 10, 'x'); B.caja('metal', -1.575, CY_PC + y, z, .012, R * .26, .025, '#20252a');
    ruedas.push({ de, a: B.cuenta('metal'), y: CY_PC + y, z, v });
  };
  rueda(.36, 28, 0, 0, laton, 1);
  for (const [a, col] of [[.62, claro], [2.52, laton], [3.9, claro], [5.5, laton]]) rueda(.17, 13, Math.sin(a) * .56, Math.cos(a) * .56, col, -28 / 13);
  const movil = B.mete(h, OBS.mats).metal, mueve = partesD(movil);
  // volante de ocho radios
  const vol = new THREE.Group(); vol.position.set(-1.68, CY_PC, 0); h.add(vol); const V = loteD(null);
  V.toro('metal', 0, 0, 0, .46, .034, claro, 'x', Math.PI * 2, 48); V.toro('metal', .02, 0, 0, .2, .022, laton, 'x', Math.PI * 2, 24);
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, c = Math.cos(a), s = Math.sin(a); V.add('metal', new THREE.CylinderGeometry(.017, .024, .46, 8).rotateX(Math.PI / 2).rotateX(-a).translate(0, s * .23, c * .23), claro); V.bola('metal', -.01, s * .52, c * .52, .045, .045, .045, '#15171a', 1); V.add('metal', new THREE.CylinderGeometry(.014, .014, .1, 8).rotateX(Math.PI / 2).rotateX(-a).translate(0, s * .5, c * .5), claro); }
  V.cil('metal', .03, 0, 0, .1, .1, .14, laton, 20, 'x'); V.cil('metal', -.06, 0, 0, .045, .07, .06, claro, 16, 'x'); V.mete(vol, OBS.mats);
  const rot = placaPC(.92, .23, rotuloPC); rot.rotation.y = -Math.PI / 2; rot.position.set(-1.49, CY_PC - .84, 0); h.add(rot);
  // dos relojes combinadores
  for (const z of [-.64, .64]) {
    const d = placaPC(.22, .22, (g, w) => { g.fillStyle = '#c8a552'; g.beginPath(); g.arc(w / 2, w / 2, 62, 0, 7); g.fill(); g.fillStyle = '#14100a'; g.beginPath(); g.arc(w / 2, w / 2, 52, 0, 7); g.fill(); g.fillStyle = '#f0e8d0'; g.font = '700 11px system-ui'; g.textAlign = 'center'; for (let i = 0; i < 20; i++) { const a = i / 20 * 6.283; g.fillText(i * 5, w / 2 + Math.sin(a) * 40, w / 2 - Math.cos(a) * 40 + 4); g.fillRect(w / 2 + Math.sin(a) * 24, w / 2 - Math.cos(a) * 24, 3, 3); } g.fillStyle = '#d63a2a'; g.fillRect(w / 2 - 2, 14, 4, 16); }, 128, 128);
    d.rotation.y = -Math.PI / 2; d.position.set(-1.49, CY_PC - .66, z); h.add(d);
  }
  return { bis, pernos, ruedas, mueve, vol };
}

const mPC = new THREE.Matrix4(), nPC = new THREE.Matrix4(), oPC = new THREE.Matrix4();
function ponPC(k) {
  const m = PCB.m; if (!m) return; const igual = m.puesto === k; PCB.k = m.puesto = k;
  const pin = sPC(k, 0, .3), gir = sPC(k, .2, .6), sale = sPC(k, .6, .7), abre = sPC(k, .66, 1);
  if (!igual) m.pernos.forEach(([de, a_], i) => { const d = -.34 * sPC(pin, i * .06, i * .06 + .6), a = ANG_PC[i]; m.mueve(de, a_, mPC.makeTranslation(0, Math.sin(a) * d, Math.cos(a) * d)); });
  m.vol.rotation.x = gir * Math.PI * 4 + pin * .5;
  if (!igual) for (const r of m.ruedas) m.mueve(r.de, r.a, mPC.makeTranslation(0, r.y, r.z).multiply(nPC.makeRotationX((gir * 2.4 + pin) * r.v)).multiply(oPC.makeTranslation(0, -r.y, -r.z)));
  m.bis.position.x = GX_PC - sale * .1; m.bis.rotation.y = -abre * 1.72;
  const verde = k > .98;
  m.lamp.color.copy(lin(verde ? '#43e07a' : PCB.alerta ? '#ff1c24' : k > 0 ? '#ffb020' : '#c4282c'));
}

// para la misión: k de 0 (cerrada) a 1 (abierta del todo); la colisión la sigue
function mueveBoveda(fase) {
  const k = clamp(fase, 0, 1); PCB.manda = k; if (k > 0) PCB.alerta = false;
  if (PCB.p) { PCB.p.abierta = k >= .98; PCB.p.k = k; }
  ponPC(k);
}
function rearmaBoveda() {
  mueveBoveda(0); PCB.manda = null; PCB.alerta = true; ponPC(0);
  // a quien pille dentro del paso se le echa al lado en el que esté
  if (PCB.p && Math.abs(P.x - OX_S - PCB.p.x) < PCB.p.hondo && Math.abs(P.z - PCB.p.z) < 1.55) { P.x = OX_S + PCB.p.x + (P.x - OX_S < PCB.p.x ? -1 : 1) * (PCB.p.hondo + .05); P.mx = undefined; }
  Snd.metro('cierra'); Snd.alarm();
}

function montaPuertaBoveda(OBS, p, q) {
  const G = new THREE.Group(); G.rotation.y = -q.rotation.y; q.add(G);
  pasoPC(G, OBS);
  Object.assign(PCB, { p, k: 0, manda: null, alerta: false, m: hojaPC(G, OBS) });
  p.eje3 = new THREE.Object3D(); p.volante = new THREE.Object3D();    // sotano.js escribe aquí; el dibujo lo lleva este archivo
  // baliza sobre la puerta, cerco de estado y, en alarma, resplandor en el marco
  const lamp = PCB.m.lamp = luzMD('#c4282c'), halo = lamp.clone(); halo.transparent = true; halo.opacity = .12; halo.blending = THREE.AdditiveBlending; halo.depthWrite = false;
  const bal = new THREE.Mesh(new THREE.CylinderGeometry(.12, .15, .18, 14), lamp); bal.position.set(-1.38, 3.55, 0); G.add(bal);
  const cerco = new THREE.Mesh(new THREE.TorusGeometry(1.53, .024, gfx.low ? 3 : 5, gfx.low ? 24 : 44).rotateY(Math.PI / 2), lamp); cerco.position.set(-1.34, CY_PC, 0); G.add(cerco);
  const aura = new THREE.Mesh(new THREE.RingGeometry(1.5, 1.74, gfx.low ? 32 : 56), halo); aura.rotation.y = -Math.PI / 2; aura.position.set(-1.33, CY_PC, 0); G.add(aura);
  animaD(bal, (t, dt) => {
    if (PCB.manda !== null && p.abierta && PCB.manda < .98) PCB.manda = null;    // la han abierto a mano tras moverla la misión
    const meta = PCB.manda !== null ? PCB.manda : p.k;
    if (PCB.manda === null && PCB.k !== meta) { const antes = PCB.k; ponPC(meta > PCB.k ? Math.min(meta, PCB.k + dt * .5) : Math.max(meta, PCB.k - dt * .5)); if (antes < .6 && PCB.k >= .6 || antes < .25 && PCB.k >= .25) Snd.metro('rueda', 1); }
    else ponPC(PCB.k);
    if (PCB.alerta) lamp.color.copy(lin(t * 3 % 1 < .6 ? '#ff1c24' : '#4a0a0c'));
    halo.color.copy(lamp.color); halo.opacity = .45 + .25 * Math.sin(t * 6); aura.visible = PCB.alerta;
  });
  aura.visible = false; ponPC(0);
}

export { montaPuertaBoveda, mueveBoveda, rearmaBoveda };
