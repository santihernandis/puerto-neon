/* Personas grabadas: 60 cuerpos y 107 animaciones de Microsoft Rocketbox (licencia MIT, en gente/LICENCIA-rocketbox.md).
   Cada cuerpo conserva su esqueleto y se mueve con animaciones hechas por actores. Los grupos de persona.js siguen ahí como «mando»:
   lo que no está grabado (armas, coches, esposas, caídas) mueve el mando, y aquí se pasa a los huesos, articulación por articulación.
   Se descargan de fondo y por turnos; mientras no hay ninguna lista, se ve el cuerpo de siempre. */
import { escucha } from '../nucleo/eventos.js';
import { T } from '../nucleo/estado.js';
import { camera } from '../motor/escena.js';
import { gfx, std } from '../motor/gfx.js';
const NH = 28, NC = 26, H_PEL = 0, H_CAB = 5, H_MAND = 26, H_PARP = 27, PADRE_H = [-1, 0, 1, 2, 3, 4, 3, 6, 7, 8, 9, 10, 3, 12, 13, 14, 15, 16, 0, 18, 19, 20, 0, 22, 23, 24, 5, 5];
const GENTE = { listo: false, clips: null, datos: null, fichas: [], cargadas: [], vivos: new Set(), espera: new Set(), cola: [], turno: 0, pide: false, sin: false };
const cupo = () => gfx.quality === 'alta' ? [26, 1024] : gfx.quality === 'media' ? [22, 512] : gfx.quality === 'baja' ? [14, 512] : [10, 256];
// quién es quién: el resto (1 a 47 y 60) es gente de la calle
const OFICIO_G = { cocinero: ['p48'], panadera: ['p48'], camarero: ['p46'], repartidor: ['p51'], agente: ['p59'], vigilante: ['p57', 'p58'], nico: ['p24'], vera: ['p12'] }, RESERVA = new Set(['p24', 'p12', 'p57', 'p58', 'p59']), OBRA = new Set(['p48', 'p49', 'p50', 'p51', 'p52', 'p53', 'p54', 'p55', 'p56']);

/* quién es cada personaje con nombre: el mismo cuerpo en la calle y en las escenas (actores.js). Salvo Nico y Vera, se cargan solo cuando hacen falta y nadie más los lleva */
const ELENCO = { nico: 'p24', vera: 'p12', chata: 'p02', cangrejo: 'p49', marques: 'p20', regina: 'p09', robles: 'p37', ines: 'p38', wifi: 'p23', maruja: 'p13', bruno: 'p29', paca: 'p07', julian: 'p21', samira: 'p17', anselmo: 'p30' };
for (const k in ELENCO) { OFICIO_G[k] = [ELENCO[k]]; RESERVA.add(ELENCO[k]); } const APARTE = new Set(Object.values(ELENCO).filter(x => x !== 'p24' && x !== 'p12').concat('p48'));

/* ---------- cuentas con giros en matrices planas: [x, y, z, w] ---------- */
const mulQ = (o, i, a, j, b, k) => { const ax = a[j], ay = a[j + 1], az = a[j + 2], aw = a[j + 3], bx = b[k], by = b[k + 1], bz = b[k + 2], bw = b[k + 3]; o[i] = aw * bx + ax * bw + ay * bz - az * by; o[i + 1] = aw * by - ax * bz + ay * bw + az * bx; o[i + 2] = aw * bz + ax * by - ay * bx + az * bw; o[i + 3] = aw * bw - ax * bx - ay * by - az * bz; };
const mezQ = (o, i, a, j, b, k, w) => { const s = a[j] * b[k] + a[j + 1] * b[k + 1] + a[j + 2] * b[k + 2] + a[j + 3] * b[k + 3] < 0 ? -w : w, r = 1 - w; let n = 0; for (let c = 0; c < 4; c++) { const v = a[j + c] * r + b[k + c] * s; o[i + c] = v; n += v * v; } n = 1 / Math.sqrt(n || 1); for (let c = 0; c < 4; c++) o[i + c] *= n; };
const invQ = (o, i, a, j) => { o[i] = -a[j]; o[i + 1] = -a[j + 1]; o[i + 2] = -a[j + 2]; o[i + 3] = a[j + 3]; };
const giraV = (q, i, x, y, z, o) => { const a = q[i], b = q[i + 1], c = q[i + 2], w = q[i + 3], tx = 2 * (b * z - c * y), ty = 2 * (c * x - a * z), tz = 2 * (a * y - b * x); o[0] = x + w * tx + b * tz - c * ty; o[1] = y + w * ty + c * tx - a * tz; o[2] = z + w * tz + a * ty - b * tx; };
const pasaQ = (o, i, q) => { o[i] = q.x; o[i + 1] = q.y; o[i + 2] = q.z; o[i + 3] = q.w; };
const suaveG = (x, a, b) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };

/* ---------- cargar ---------- */
const trae = (f, como) => fetch('gente/' + f).then(r => { if (!r.ok) throw new Error(f); return r[como](); });
function pideGente() {
  if (GENTE.pide) return; GENTE.pide = true;
  Promise.all([trae('gente.json', 'json'), trae('clips.bin', 'arrayBuffer')]).then(([j, b]) => {
    GENTE.clips = j.clips; GENTE.datos = new Int16Array(b); GENTE.fichas = j.gente; for (const n in j.clips) j.clips[n].n0 = n;
    // orden al azar, pero con hombres, mujeres y uniformes desde el principio
    const az = j.gente.filter(f => !APARTE.has(f.id)).map(f => [f, /p24|p12/.test(f.id) ? -1 : /p59|p57|p58/.test(f.id) ? 0 : Math.random()]).sort((x, y) => x[1] - y[1]).map(x => x[0]), h = az.filter(f => !f.mujer), m = az.filter(f => f.mujer); GENTE.cola = []; while (h.length || m.length) { if (h.length) GENTE.cola.push(h.shift()); if (m.length) GENTE.cola.push(m.shift()); }
    GENTE.listo = true; otraG(); otraG();
  }).catch(() => { GENTE.sin = true; });
}
const imagen = (url, lado) => new Promise((ok, no) => { const i = document.createElement('img'); i.onload = () => { const c = document.createElement('canvas'); c.width = c.height = lado; c.getContext('2d').drawImage(i, 0, 0, lado, lado); ok(c); }; i.onerror = no; i.src = url; });
const ESFERA_G = new THREE.Sphere(new THREE.Vector3(0, .95, 0), 1.5);
function geometrias(f, b) {
  let o = 0; return f.lod.map(([nv, ni]) => {
    const g = new THREE.BufferGeometry(), at = (A, n, k, norm) => { const v = new THREE.BufferAttribute(new A(b.slice(o, o + n * k * A.BYTES_PER_ELEMENT)), k, norm); o += n * k * A.BYTES_PER_ELEMENT; return v; };
    g.setAttribute('position', at(Int16Array, nv, 3, true)); const uv = at(Uint16Array, nv, 2, true); for (let i = 1; i < uv.array.length; i += 2) uv.array[i] = 65535 - uv.array[i]; g.setAttribute('uv', uv); g.setIndex(at(Uint16Array, ni, 1, false));
    g.setAttribute('normal', at(Int8Array, nv, 3, true)); g.setAttribute('skinIndex', at(Uint8Array, nv, 4, false)); g.setAttribute('skinWeight', at(Uint8Array, nv, 4, true)); if (o % 2) o++; g.boundingSphere = ESFERA_G; g.morphTargetsRelative = true; return g;
  });
}
// gestos de la cara: lo que se mueve cada punto del modelo cercano, tal como lo hizo quien modeló a cada persona (herramientas/gente/caras.py)
const GESTOS_G = ['enfado', 'miedo'];
function ponCara(c, b) {
  const n = new Uint16Array(b, 0, 1)[0], ix = new Uint16Array(b, 2, n), v = new Int16Array(b, 2 + n * 2), g = c.geo[0], nv = g.attributes.position.count;
  g.morphAttributes.position = GESTOS_G.map((_, k) => { const a = new Float32Array(nv * 3); for (let i = 0; i < n; i++) for (let e = 0; e < 3; e++) a[ix[i] * 3 + e] = v[(k * n + i) * 3 + e] / 22000; return new THREE.BufferAttribute(a, 3); });      // décimas de milésima, en la escala del modelo (2,2 m)
  c.cara = true;
}
// un personaje con nombre: se trae ya, sin esperar turno
function prisaG(id) { if (!GENTE.listo || GENTE.cargadas.some(c => c.id === id)) return; const f = GENTE.fichas.find(x => x.id === id); if (f) otraG(f); }
function otraG(ya) {
  const [n, lado] = cupo(); if (!ya && (GENTE.cargadas.filter(c => !APARTE.has(c.id)).length >= n || !GENTE.cola.length) || GENTE.sin) return; const f = ya || GENTE.cola.shift(), c = { f, id: f.id, mujer: !!f.mujer, usos: 0 }; GENTE.cargadas.push(c);
  Promise.all([trae(f.id + '.bin', 'arrayBuffer'), imagen('gente/' + f.id + '.webp', lado)]).then(([b, im]) => {
    c.geo = geometrias(f, b); const t = c.tex = new THREE.CanvasTexture(im); t.flipY = false; t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; t.onUpdate = () => { t.onUpdate = null; im.width = im.height = 1; };      // subida a la tarjeta, la copia sobra
    const o = { map: t, alphaTest: .45, side: THREE.DoubleSide }; c.mat = Object.assign(gfx.flat ? new THREE.MeshLambertMaterial(o) : std({ ...o, roughness: .82 }, .5), { skinning: true, morphTargets: true }); preparaC(c); c.lista = true; trae(f.id + '.cara', 'arrayBuffer').then(x => c.geo[0].attributes.position && ponCara(c, x)).catch(() => 0); reparteG(); if (!ya) setTimeout(() => otraG(), 60);
  }).catch(() => { GENTE.cargadas.splice(GENTE.cargadas.indexOf(c), 1); ya || setTimeout(() => otraG(), 4000); });
}
// giros que llevan el cuerpo de su postura a la del mando (brazos y piernas a plomo)
function preparaC(c) {
  const p = c.f.pos.map(v => new THREE.Vector3(...v)), ab = new THREE.Vector3(0, -1, 0), C = c.C = new Float32Array(NH * 4), q = new THREE.Quaternion(); for (let i = 0; i < NH; i++) C[i * 4 + 3] = 1; c.pos = new Float32Array(c.f.pos.flat()); c.inv = new Float32Array(NH * 4); c.f.giro.forEach((g, i) => invQ(c.inv, i * 4, g, 0));
  const tramo = (i, j, base) => { const d = p[j].clone().sub(p[i]).normalize(); if (base) d.applyQuaternion(base); return new THREE.Quaternion().setFromUnitVectors(d, ab).multiply(base || q.identity()); };
  for (const [a, b, m] of [[7, 8, 9], [13, 14, 15]]) { const A = tramo(a, b), B = tramo(b, m, A); pasaQ(C, a * 4, A); for (let k = b; k < b + 4; k++) pasaQ(C, k * 4, B); } for (const a of [18, 22]) { const A = tramo(a, a + 1); pasaQ(C, a * 4, A); pasaQ(C, a * 4 + 4, tramo(a + 1, a + 2, A)); }
  c.eje = [10, 16].map(i => new THREE.Vector3(0, 0, 1).applyQuaternion(new THREE.Quaternion(...c.f.giro[i])));      // eje con el que se cierran los dedos
}
const vivoG = g => { let o = g; while (o.parent) o = o.parent; return !!g.parent; };
// da cuerpo a quien espera; si está a la vista, solo al principio, para que nadie cambie delante de ti
function reparteG() { for (const g of [...GENTE.espera]) { if (!vivoG(g)) { GENTE.espera.delete(g); continue; } if (T < 25 || !g.visible || Math.hypot(g.position.x - camera.position.x, g.position.z - camera.position.z) > 45 || g.userData.ojo === undefined || T - g.userData.ojo > .4) ponCuerpo(g); } }
// cada cierto tiempo, quien no usa nadie deja su sitio a otra persona: así acaban pasando las 60 sin llenar la memoria
function turnoGente() {
  if (!GENTE.listo || T < GENTE.turno) return; GENTE.turno = T + 6; for (const g of GENTE.vivos) if (!vivoG(g)) { g.userData.cuerpo.c.usos--; g.userData.cuerpo.fin(); GENTE.vivos.delete(g); } if (GENTE.espera.size) reparteG();
  const [n] = cupo(); if (GENTE.cola.length && GENTE.cargadas.filter(c => !APARTE.has(c.id)).length >= n) { const visto = new Set(); for (const g of GENTE.vivos) if (T - (g.userData.ojo || 0) < 45) visto.add(g.userData.cuerpo.c); const i = GENTE.cargadas.findIndex(c => c.lista && !visto.has(c) && !RESERVA.has(c.id) && !APARTE.has(c.id)); if (i >= 0) { const c = GENTE.cargadas.splice(i, 1)[0];
    for (const g of [...GENTE.vivos]) if (g.userData.cuerpo.c === c) { const u = g.userData, o = eligeC(c.mujer, u.anon, g); if (!o) { GENTE.cargadas.push(c); return; } u.cuerpo.fin(); o.usos++; u.cuerpo = new Cuerpo(g, o); } c.geo.forEach(g => g.dispose()); c.tex.dispose(); c.mat.dispose(); const k = gfx.envMats.indexOf(c.mat); if (k >= 0) gfx.envMats.splice(k, 1); GENTE.cola.push(c.f); otraG(); } } else otraG();
}
function eligeC(woman, of, g) {
  const cerca = new Set(); const q = g && (g.position.x || g.position.z) ? g.position : camera.position; for (const o of GENTE.vivos) if (Math.hypot(o.position.x - q.x, o.position.z - q.z) < 60 || !o.position.x && !o.position.z) cerca.add(o.userData.cuerpo.c);      // que no haya dos iguales juntos
  const L = GENTE.cargadas.filter(c => c.lista && c.mujer === woman), pide = OFICIO_G[of], propios = pide && L.filter(c => pide.includes(c.id)); if (propios && propios.length) return propios.reduce((a, b) => a.usos <= b.usos ? a : b); if (pide && (RESERVA.has(pide[0]) || of === 'panadera')) { if (APARTE.has(pide[0])) prisaG(pide[0]); return null; }
  let m = null, nota = 1e9; for (const c of L) if (!RESERVA.has(c.id)) { const k = c.usos * .3 + (cerca.has(c) ? 9 : 0) + (OBRA.has(c.id) ? .9 : 0) + Math.random() * .6; if (k < nota) { nota = k; m = c; } } return m;
}
/* le pone cuerpo grabado a una persona recién hecha; devuelve si ha podido */
function ponCuerpo(g) { const u = g.userData, c = GENTE.listo && eligeC(u.woman, u.anon, g); if (!c) { if (!GENTE.sin) GENTE.espera.add(g); return false; } GENTE.espera.delete(g); c.usos++; GENTE.vivos.add(g); u.cuerpo = new Cuerpo(g, c); if (u.piel) u.piel.visible = false; if (u.head) u.head.visible = false; return true; }

/* ---------- qué animación toca ---------- */
const ANDA_G = [['walk_neutral', 'walk_neutral_01', 'walk_neutral_02', 'walk_neutral_03', 'walk_slow_01', 'walk_stroll_01', 'walk_cool_01'], ['walk_neutral', 'walk_neutral_01', 'walk_neutral_02', 'walk_neutral_03', 'walk_slow_01', 'walk_stroll_01', 'walk_self-assured']];
const QUIETO = ['idle_neutral_01', 'idle_neutral_02', 'idle_neutral_03', 'idle_breathe_01', 'idle_waiting_01'], RATO = ['idle_look_around_01', 'idle_touch_hair_01', 'idle_scratch_head_01', 'idle_shake_leg_01', 'idle_yawn_01'];
// postura del juego → animación grabada; las que no salen aquí las sigue haciendo el mando
const CLIP_DE = {
  habla: ['gestic_talk_neutral_01', 'gestic_talk_neutral_02', 'gestic_talk_relaxed_01', 'gestic_talk_excited_01'], relajado: ['gestic_listen_neutral_01', 'idle_neutral_02', 'idle_waiting_01'], jarras: ['idle_waiting_01', 'idle_neutral_03'], cruzados: ['gestic_listen_neutral_01', 'idle_neutral_01'],
  risa: ['gestic_laugh_loud'], encara: ['gestic_talk_angry_01'], molesto: ['gestic_listen_angry_01', 'idle_angry_01'], miedo: ['gestic_listen_nervous_01'], alerta: ['idle_nervous_01'], llama: ['cell_phone_talk_01'], movil: ['cell_phone_textmessage'], graba: ['take_picture'], escaparate: ['idle_look_around_01', 'idle_neutral_03'],
};
const HABLAN = /talk/, PANICO = new Set(['huye']);
class Cuerpo extends THREE.Skeleton {
  constructor(g, c) {
    super(HUESOS_G, INV_G); this.g = g; this.u = g.userData; this.c = c; this.s = c.mujer ? 'f_' : 'm_'; const r = Math.random; this.anda = ANDA_G[c.mujer ? 1 : 0][r() * 7 | 0]; this.pose = ''; this.poseT = -9; this.t0 = T; this.clip = null; this.fase = 0; this.antes = null; this.antesT = 0; this.mez = 1; this.wL = 0; this.pr = r() * 9; this.D = new Float32Array(NH * 4); this.D2 = new Float32Array(NC * 4); this.R = [0, .96, 0]; this.PO = new Float32Array(NH * 3); this.base = new Float32Array(ART_G.length * 4); this.ritmo = .93 + r() * .14;
    const m = this.malla = new THREE.SkinnedMesh(c.geo[1], c.mat); m.morphTargetInfluences = [0, 0]; m.castShadow = m.receiveShadow = true; m.updateMatrixWorld = THREE.Mesh.prototype.updateMatrixWorld; m.skeleton = this; m.bindMatrix.makeScale(2.2, 2.2, 2.2); m.bindMatrixInverse.identity(); g.add(m); g.children.unshift(g.children.pop()); this.foto(); g.userData.ojo = T;
  }
  fin() { if (this.boneTexture) { this.boneTexture.dispose(); this.boneTexture = null; } this.g.remove(this.malla); }
  // cómo ha dejado el mando la animación de siempre; lo que cambie después es intención de otro (un arma, una caída, un asiento)
  foto() { mandoG(this.u, this.base); }
  gesto(p, anda) { if (PANICO.has(p)) return true; if (anda || !CLIP_DE[p]) return false; this.pose = p; this.poseT = T; return true; }
  elige(v) {
    const K = GENTE.clips, s = this.s, a = this.clip && this.clip.n0.slice(2) || ''; let q;
    if (v > .22) { const corre = a.startsWith('run'), x = v; q = x > (corre ? 4.2 : 4.6) ? 'run_fast_01' : x > (corre ? 2.7 : 3) ? 'run_neutral' : x > (corre ? 2.05 : 2.35) ? 'run_slow_01' : x > (a === 'walk_fast_01' ? 1.6 : 1.8) ? 'walk_fast_01' : this.anda; if (this.herido) q = v > 2 ? 'run_injured' : 'walk_drunk'; }
    else if (T - this.poseT < .25 && CLIP_DE[this.pose]) { const L = CLIP_DE[this.pose]; if (L.includes(a) && !this.acaba) return; q = L[(this.pr * 7 + (this.acaba ? T : 0) | 0) % L.length]; if (q === a && L.length > 1 && this.acaba) q = L[(L.indexOf(q) + 1) % L.length]; }
    else { if (a.startsWith('idle') && !this.acaba && !/angry|nervous/.test(a)) return; q = RATO.includes(a) || !a.startsWith('idle') || Math.random() < .7 ? QUIETO[Math.random() * QUIETO.length | 0] : RATO[Math.random() * RATO.length | 0]; }
    const n = K[s + q] || K['m_' + q]; if (!n || n === this.clip && !this.acaba) return; const de = this.clip;
    if (de === n && !n.c) { this.acaba = false; return; } if (de) { this.antes = de; this.antesT = this.fase; } this.mez = de ? 0 : 1; this.dura = n.v && de && de.v ? .22 : v > .22 ? .25 : .45; this.fase = n.v && de && de.v ? ((this.fase / de.d - de.f + n.f + 2) % 1) * n.d : de || n.v ? (n.v ? n.f * n.d : 0) : Math.random() * n.d * .8; this.clip = n; this.acaba = false;
  }
  saca(k, t, D, R) {
    const A = GENTE.datos, n = k.n - 1, x = Math.max(0, Math.min(n - .001, t / k.d * n)), i = x | 0, w = (x - i) / 32767, w0 = (1 - (x - i)) / 32767, a = k.o / 2 + i * NC * 4, inv = this.c.inv; for (let b = 0; b < NC; b++) { const j = a + b * 4, e = j + NC * 4; for (let c = 0; c < 4; c++) Q0[c] = A[j + c] * w0 + A[e + c] * w; const l = 1 / Math.hypot(Q0[0], Q0[1], Q0[2], Q0[3]); for (let c = 0; c < 4; c++) Q0[c] *= l; mulQ(D, b * 4, Q0, 0, inv, b * 4); }
    const r = k.o / 2 + k.n * NC * 4 + i * 3, S = this.c.f.S / 16000; for (let c = 0; c < 3; c++) R[c] = (A[r + c] * (1 - (x - i)) + A[r + 3 + c] * (x - i)) * S;
  }
  update() {
    const u = this.u, g = this.g, dt = Math.max(0, Math.min(.1, T - this.t0)); this.t0 = u.ojo = T; const D = this.D, C = this.c.C, pos = this.c.pos, PO = this.PO;
    let v = this.wL > .5 ? 0 : (u.vel || 0) / (g.scale.y * this.c.f.S * .97); this.elige(v);
    const con = u.contacto && Math.abs(T - u.contacto.T) < .02 && !u.rag ? u.contacto : null; let k = this.clip; if (con) { this.toca(con, dt); k = this.clip; } else {
    /* 1. la animación grabada, con los pasos al ritmo de lo que avanza */
    this.fase += dt * (k.v ? Math.max(.55, Math.min(1.7, v / k.v)) : this.ritmo); if (this.fase >= k.d) { this.acaba = !k.v; if (this.acaba && k.c) { this.fase = k.d - .001; this.elige(v); k = this.clip; } else this.fase %= k.d; } this.saca(k, this.fase, D, this.R);
    if (this.mez < 1) { this.mez = Math.min(1, this.mez + dt / this.dura); const a = this.antes, w = suaveG(this.mez, 0, 1); this.antesT += dt * (a.v ? Math.max(.55, Math.min(1.7, v / a.v)) : 1); if (this.antesT > a.d) this.antesT = a.c ? a.d : this.antesT % a.d; this.saca(a, this.antesT, this.D2, R2); for (let b = 0; b < NC; b++) mezQ(D, b * 4, this.D2, b * 4, D, b * 4, w); for (let c = 0; c < 3; c++) this.R[c] = R2[c] + (this.R[c] - R2[c]) * w; }
    /* 2. lo que pide el mando: si se aparta poco, se suma; si se aparta mucho, manda */
    mandoG(u, MG); const B = this.base; for (let a = 0; a < ART_G.length; a++) { invQ(Q0, 0, B, a * 4); mulQ(DG, a * 4, MG, a * 4, Q0, 0); ANG[a] = 2 * Math.acos(Math.min(1, Math.abs(DG[a * 4 + 3]))); }
    const arma = u.hand.children.some(h => h.visible && h.userData.muz), wP = this.wL = u.rag ? 1 : suaveG(Math.max(ANG[6], ANG[7], ANG[9], ANG[10]), .3, .7); W[0] = u.apunta ? 1 : suaveG(Math.max(ANG[4], ANG[5]), .4, .9); W[1] = suaveG(Math.max(ANG[2], ANG[3]), .4, .9);      // la derecha del mando es su izquierda (+x)
    if (u.rag) { W[0] = W[1] = this.wL = 1; for (const b of [1, 2, 3, 6, 12]) for (let c = 0; c < 4; c++) D[b * 4 + c] = MG[c]; for (const b of [4, 5]) for (let c = 0; c < 4; c++) D[b * 4 + c] = MG[4 + c]; }
    else for (let b = 1; b < 18; b++) { if (b >= 7 && b <= 11 || b >= 13) continue; const a = b === 4 || b === 5 ? 1 : 0; mezQ(Q1, 0, QUNO, 0, DG, a * 4, REPARTO[b]); if (a) { mezQ(Q1, 0, DG, 0, DG, 4, b === 4 ? .45 : 1); } mulQ(D, b * 4, Q1, 0, D, b * 4); }
    for (let l = 0; l < 2; l++) { const h = l ? 13 : 7, w = W[l], aB = l ? 2 : 4, aC = aB + 1; this.miembro(h, aB, w); this.miembro(h + 1, aC, w); for (let b = h + 2; b < h + 5; b++) this.miembro(b, aC, w);
      const en = l === this.lado() ? u.hand.children.some(x => x.visible) : arma && w > .5, cie = en ? arma ? 1.15 : .8 : w * .28; if (cie > .01) for (let j = 0; j < 2; j++) { const e = this.c.eje[l], an = cie * (j ? 1.7 : .85) * .5, s = Math.sin(an); Q0[0] = e.x * s; Q0[1] = e.y * s; Q0[2] = e.z * s; Q0[3] = Math.cos(an); const f = (h + 3 + j) * 4; mulQ(D, f, D, (h + 2) * 4, Q0, 0); } }
    for (let b = 18; b < 26; b++) this.miembro(b, PIERNA_G[b - 18], wP);
    if (wP > .001) { pasaQ(Q1, 0, u.rag ? u.torso.quaternion : u.pelvis.quaternion); mezQ(D, 0, D, 0, Q1, 0, wP); const hx = (pos[54] + pos[66]) / 2 - pos[0], hy = (pos[55] + pos[67]) / 2 - pos[1], hz = (pos[56] + pos[68]) / 2 - pos[2]; giraV(D, 0, hx, hy, hz, VG3); const a = u.legL.position, b = u.legR.position; this.R[0] += ((a.x + b.x) / 2 - VG3[0] - this.R[0]) * wP; this.R[1] += ((a.y + b.y) / 2 - VG3[1] - this.R[1]) * wP; this.R[2] += ((a.z + b.z) / 2 - VG3[2] - this.R[2]) * wP; }
    }
    /* 3. boca y párpados */
    const ha = HABLAN.test(k.n0) || u.habla > T ? Math.max(0, Math.sin(T * 13 + this.pr) * .6 + Math.sin(T * 21.7 + this.pr * 3) * .5) * .13 : 0, par = (T + this.pr * 3) % 3.7 < .13 ? 1 : 0; for (const [b, an] of [[H_MAND, ha], [H_PARP, par * .55]]) { Q0[0] = Math.sin(an / 2); Q0[1] = Q0[2] = 0; Q0[3] = Math.cos(an / 2); mulQ(D, b * 4, D, H_CAB * 4, Q0, 0); }
    this.matrices();
    if (this.boneTexture) this.boneTexture.needsUpdate = true; if (u.hand.children.length) this.mano(); if (u.neck.children.length > 1) this.gorro();
    const e = this.malla.matrixWorld.elements, c = camera.matrixWorld.elements, d = Math.hypot(e[12] - c[12], e[13] + 1 - c[13], e[14] - c[14]) * Math.tan(camera.fov * .00873) / .5, L = gfx.quality === 'alta' ? [6, 24] : gfx.quality === 'media' ? [3.6, 17] : [2.2, 11], gc = this.gestoCara(dt), q = d < (gc ? Math.max(9, L[0]) : L[0]) ? 0 : d < L[1] ? 1 : 2; this.malla.geometry = this.c.geo[q];
  }
  // cada hueso en su sitio, colgando del anterior
  matrices() {
    const D = this.D, C = this.c.C, pos = this.c.pos, PO = this.PO, M = this.boneMatrices; for (let b = 0; b < NH; b++) {
      const p = PADRE_H[b], i = b * 3; if (p < 0) { PO[0] = this.R[0]; PO[1] = this.R[1]; PO[2] = this.R[2]; } else { const j = p * 3; giraV(D, p * 4, pos[i] - pos[j], pos[i + 1] - pos[j + 1], pos[i + 2] - pos[j + 2], VG3); PO[i] = PO[j] + VG3[0]; PO[i + 1] = PO[j + 1] + VG3[1]; PO[i + 2] = PO[j + 2] + VG3[2]; }
      const x = D[b * 4], y = D[b * 4 + 1], z = D[b * 4 + 2], w = D[b * 4 + 3], o = b * 16, x2 = x + x, y2 = y + y, z2 = z + z; M[o] = 1 - y * y2 - z * z2; M[o + 1] = x * y2 + w * z2; M[o + 2] = x * z2 - w * y2; M[o + 4] = x * y2 - w * z2; M[o + 5] = 1 - x * x2 - z * z2; M[o + 6] = y * z2 + w * x2; M[o + 8] = x * z2 + w * y2; M[o + 9] = y * z2 - w * x2; M[o + 10] = 1 - x * x2 - y * y2; M[o + 3] = M[o + 7] = M[o + 11] = 0; M[o + 15] = 1;
      for (let c = 0; c < 3; c++) M[o + 12 + c] = PO[i + c] - (M[o + c] * pos[i] + M[o + 4 + c] * pos[i + 1] + M[o + 8 + c] * pos[i + 2]);
    }
  }
  /* contacto (coreografia.js): el cuerpo lo pone una grabación, el tronco se inclina lo que pida el guion, y manos y pies van a su sitio
     con las medidas de este esqueleto. con: { clips: [[nombre, segundo, peso], …], tronco: 0..1, manos, pies } en el mundo */
  toca(con, dt) {
    const D = this.D, K = GENTE.clips, u = this.u, g = this.g, pos = this.c.pos, PO = this.PO; let suma = 0; this.wL = 0;
    for (const [n0, t, w] of con.clips) { const k = K[this.s + n0] || K['m_' + n0]; if (!k || w < .001) continue; const x = k.c || con.fijo ? Math.min(t, k.d) : t % k.d; if (!suma) { this.saca(k, x, D, this.R); this.deFrente(D); } else { this.saca(k, x, this.D2, R2); this.deFrente(this.D2); const q = w / (suma + w); for (let b = 0; b < NC; b++) mezQ(D, b * 4, D, b * 4, this.D2, b * 4, q); } suma += w; }
    if (!suma) this.saca(this.clip, this.fase, D, this.R);
    mandoG(u, MG); const wT = con.tronco; for (let b = 0; b < 18; b++) { if (b >= 7 && b <= 11 || b >= 13) { mezQ(Q1, 0, QUNO, 0, MG, 0, wT * .8); mulQ(D, b * 4, Q1, 0, D, b * 4); continue; } if (b === 4 || b === 5) { invQ(Q0, 0, MG, 0); mulQ(Q1, 0, MG, 4, Q0, 0); mezQ(Q1, 0, QUNO, 0, Q1, 0, b === 4 ? .45 : 1); const a = D[b * 4 + 3]; mezQ(Q0, 0, QUNO, 0, MG, 0, wT); mulQ(Q1, 0, Q1, 0, Q0, 0); } else mezQ(Q1, 0, QUNO, 0, MG, 0, wT * (b ? REPARTO[b] : .3)); mulQ(D, b * 4, Q1, 0, D, b * 4); }
    // la cadera: gira hacia el pie adelantado y cae del lado que no carga
    const pL = con.pies.L, pR = con.pies.R; if (pL && pR && pL.loc) { const dz = Math.max(-.4, Math.min(.4, pR.loc.z - pL.loc.z)), peso = Math.max(-1, Math.min(1, -(pR.loc.x + pL.loc.x) / .3)), sube = Math.max(-.25, Math.min(.25, pR.loc.y - pL.loc.y)), k = T - (this.estT || -9) > .3 ? 1 : 1 - Math.exp(-dt * 9), P = this.cadG || (this.cadG = [0, 0]); P[0] += (-dz * .5 - P[0]) * k; P[1] += (peso * .07 + sube * .4 - P[1]) * k; for (const [ang, eje] of [[P[0], 1], [P[1], 2]]) { Q0[0] = Q0[1] = Q0[2] = 0; Q0[eje] = Math.sin(ang / 2); Q0[3] = Math.cos(ang / 2); mulQ(D, 0, Q0, 0, D, 0); Q0[eje] = Math.sin(ang * .2); Q0[3] = Math.cos(ang * .2); mulQ(D, 4, Q0, 0, D, 4); } }
    giraV(D, 0, (pos[54] + pos[66]) / 2 - pos[0], (pos[55] + pos[67]) / 2 - pos[1], (pos[56] + pos[68]) / 2 - pos[2], VG3); this.R[0] = -VG3[0]; this.R[1] = .96 - VG3[1]; this.R[2] = -VG3[2];
    this.sitios(); this.inclina(con, dt); const S = this.pisadas || (this.pisadas = { L: {}, R: {} }), alto = pos[61] - .045;
    for (const [l, h] of [['R', 18], ['L', 22]]) {
      const p = con.pies[l]; if (!p) continue; const q = S[l]; VM.copy(p.loc); VM.y += alto + (T - q.T < .3 ? q.talon || 0 : 0); const z = (p.w === undefined ? 1 : p.w), f = [D[h * 4 + 8], D[h * 4 + 9], D[h * 4 + 10], D[h * 4 + 11]]; this.alcanzaG(h, h + 1, h + 2, h + 4, VM, z, .12); this.rodilla(h);
      // la planta no gira mientras pisa; en el aire vuelve a mirar hacia donde mira el cuerpo
      const rum = g.rotation.y, mueve = q.x === undefined || T - q.T > .3 ? 9 : Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z) / Math.max(dt, .001); if (mueve > 8.9) q.a = rum; let da = Math.atan2(Math.sin(rum - q.a), Math.cos(rum - q.a)); if (mueve > .15) da *= Math.max(0, 1 - dt * 12); da = Math.max(-.75, Math.min(.75, da)); q.a = rum - da; q.x = p.x; q.y = p.y; q.z = p.z; q.T = T;
      // sentado: el talón apoya y la punta sube hacia los pedales, para que el tobillo quede casi en ángulo recto
      this.sitios(); const mx = PO[h * 3 + 3] - PO[h * 3], my = PO[h * 3 + 4] - PO[h * 3 + 1], mz = PO[h * 3 + 5] - PO[h * 3 + 2], ey = PO[h * 3 + 4] - PO[h * 3 + 7], ez = PO[h * 3 + 8] - PO[h * 3 + 5], sen = suaveG(Math.atan2(Math.hypot(mx, mz), -my), .8, 1.15), pide = Math.max(0, Math.min(1.25, Math.atan2(ez, ey) - .1)) * sen;
      q.sube = T - q.ts < .3 ? q.sube + (pide - q.sube) * Math.min(1, dt * 14) : pide; q.ts = T; q.talon = .05 * Math.sin(q.sube) - .08 * (1 - Math.cos(q.sube));
      const punta = (p.punta || 0) * (1 - sen) - q.sube; Q0[0] = Math.sin(punta / 2); Q0[1] = Q0[2] = 0; Q0[3] = Math.cos(punta / 2); mulQ(Q0, 0, Q0, 0, f, 0); Q1[0] = Q1[2] = 0; Q1[1] = Math.sin(-da / 2); Q1[3] = Math.cos(da / 2); mulQ(Q0, 0, Q1, 0, Q0, 0); for (const b of [h + 2, h + 3]) mezQ(D, b * 4, D, b * 4, Q0, 0, z); this.tobillo(h);
    }
    for (const [l, h] of [['R', 7], ['L', 13]]) {
      const p = con.manos[l]; if (!p) continue; const z = p.w === undefined ? 1 : p.w; if (z < .001) continue; VM.copy(p.loc);
      if (p.palma) { const i = h * 3, dx = PO[i] - VM.x, dy = PO[i + 1] - VM.y, dz = PO[i + 2] - VM.z, n = .075 / (Math.hypot(dx, dy, dz) || 1); VM.x += dx * n; VM.y += dy * n; VM.z += dz * n; }
      // la mano nunca pasa por detrás del pecho: el brazo no se dobla hacia la espalda
      const ax = VM.x - PO[h * 3], ay = VM.y - PO[h * 3 + 1], az = VM.z - PO[h * 3 + 2]; invQ(Q0, 0, D, 12); giraV(Q0, 0, ax, ay, az, VG3); if (VG3[2] < -.06) { const [x, y] = VG3; giraV(D, 12, x, y, -.06, VG3); VM.set(PO[h * 3] + VG3[0], PO[h * 3 + 1] + VG3[1], PO[h * 3 + 2] + VG3[2]); }
      this.frenaMano(h, VM, z); this.alcanzaG(h, h + 1, h + 2, h + 5, VM, 1, 0, p.codo);
      const cie = z * (p.agarra === undefined ? .5 : p.agarra), e = this.c.eje[h === 7 ? 0 : 1]; for (let j = 0; j < 2; j++) { const an = cie * (j ? 1.7 : .85) * .62, s = Math.sin(an); Q0[0] = e.x * s; Q0[1] = e.y * s; Q0[2] = e.z * s; Q0[3] = Math.cos(an); const f = (h + 3 + j) * 4; mulQ(D, f, D, (h + 2) * 4, Q0, 0); }
    }
    if (con.mira) this.miraA(con.mira, Math.min(1, con.cuanto)); this.cuello(con.mira ? .38 : .87); this.frenaCuello(con.latigo ? 16 : 4, dt); if (this.hielo) this.funde(con.funde === undefined ? 1 : con.funde);
  }
  // guarda la postura tal como se ve ahora, en el mundo, para salir de ella sin saltos (de una caída, por ejemplo)
  congela() { const g = this.g, D = this.D, h = this.hielo = { q: new Float32Array(NC * 4), p: new THREE.Vector3(...this.R).multiply(g.scale).applyQuaternion(g.quaternion).add(g.position) }; pasaQ(Q1, 0, g.quaternion); for (let b = 0; b < NC; b++) mulQ(h.q, b * 4, Q1, 0, D, b * 4); }
  funde(k) { const h = this.hielo, g = this.g, D = this.D; if (!h) return; if (k >= 1) { this.hielo = null; return; } pasaQ(Q1, 0, g.quaternion); invQ(Q1, 0, Q1, 0); for (let b = 0; b < NC; b++) { mulQ(Q0, 0, Q1, 0, h.q, b * 4); mezQ(D, b * 4, Q0, 0, D, b * 4, k); } VM.copy(h.p).sub(g.position).applyQuaternion(QM.copy(g.quaternion).invert()).divide(g.scale); for (let c = 0; c < 3; c++) this.R[c] = VM.getComponent(c) + (this.R[c] - VM.getComponent(c)) * k; }
  // si una mano no llega, el tronco va detrás de ella
  inclina(con, dt) {
    const D = this.D, PO = this.PO, e = this.est || (this.est = [0, 0, 0]); let falta = 0, X = null, H = 0;
    for (const [l, h] of [['R', 7], ['L', 13]]) { const p = con.manos[l]; if (!p || !p.loc) continue; const d = i => Math.hypot(PO[i * 3] - PO[i * 3 + 3], PO[i * 3 + 1] - PO[i * 3 + 4], PO[i * 3 + 2] - PO[i * 3 + 5]), s = (Math.hypot(PO[h * 3] - p.loc.x, PO[h * 3 + 1] - p.loc.y, PO[h * 3 + 2] - p.loc.z) - (d(h) + d(h + 1)) * .95 - (p.palma ? .07 : 0)) * (p.w === undefined ? 1 : p.w); if (s > falta) { falta = s; X = p.loc; H = h; } }
    const q = [0, 0, 0]; if (X) { const x = X.x - PO[H * 3], y = X.y - PO[H * 3 + 1], z = X.z - PO[H * 3 + 2], ux = PO[9] - PO[0], uy = PO[10] - PO[1], uz = PO[11] - PO[2], cx = uy * z - uz * y, cy = uz * x - ux * z, cz = ux * y - uy * x, n = Math.hypot(cx, cy, cz) || 1, a = Math.min(.75, falta * 2.4); q[0] = cx / n * a; q[1] = cy / n * a; q[2] = cz / n * a; }
    const k = T - (this.estT || -9) > .3 ? 1 : 1 - Math.exp(-dt * 16); this.estT = T; for (let c = 0; c < 3; c++) e[c] += (q[c] - e[c]) * k; const a = Math.hypot(e[0], e[1], e[2]); if (a < .004) return;
    for (let b = 1; b < 18; b++) { const w = b === 1 ? .4 : b === 2 ? .7 : b === 4 ? .7 : b === 5 ? .4 : 1, s = Math.sin(a * w / 2) / a; Q0[0] = e[0] * s; Q0[1] = e[1] * s; Q0[2] = e[2] * s; Q0[3] = Math.cos(a * w / 2); mulQ(D, b * 4, Q0, 0, D, b * 4); } this.sitios();
  }
  // la grabación gira por su cuenta (al sentarse, al levantarse): aquí el rumbo lo pone el guion
  deFrente(D) { giraV(D, 0, 0, 0, 1, VG3); const a = -Math.atan2(VG3[0], VG3[2]) / 2; Q1[0] = Q1[2] = 0; Q1[1] = Math.sin(a); Q1[3] = Math.cos(a); for (let b = 0; b < NC; b++) mulQ(D, b * 4, Q1, 0, D, b * 4); }
  // dónde cae cada hueso con los giros de ahora 
  sitios() { const D = this.D, pos = this.c.pos, PO = this.PO; for (let b = 0; b < NC; b++) { const p = PADRE_H[b], i = b * 3; if (p < 0) { PO[0] = this.R[0]; PO[1] = this.R[1]; PO[2] = this.R[2]; continue; } const j = p * 3; giraV(D, p * 4, pos[i] - pos[j], pos[i + 1] - pos[j + 1], pos[i + 2] - pos[j + 2], VG3); PO[i] = PO[j] + VG3[0]; PO[i + 1] = PO[j + 1] + VG3[1]; PO[i + 2] = PO[j + 2] + VG3[2]; } }
  /* lleva la muñeca o el tobillo (m) a X con peso w, girando lo justo desde como estaba: así conserva la torsión y el lado del codo de la grabación. fin: hasta qué hueso arrastra */
  // fijo: cuánto manda un codo quieto (a CODO_FIJO); entonces la mano solo marca la dirección y todo el gesto sale del hombro
  alcanzaG(a, b, m, fin, X, w, ade, fijo) {
    const D = this.D, PO = this.PO, v = i => new THREE.Vector3(PO[i * 3], PO[i * 3 + 1], PO[i * 3 + 2]), A = v(a), B = v(b), M = v(m), L1 = A.distanceTo(B), L2 = B.distanceTo(M), dF = Math.sqrt(L1 * L1 + L2 * L2 - 2 * L1 * L2 * CODO_FIJO), t = M.clone().lerp(X, w), n = t.clone().sub(A), d0 = Math.max(Math.sqrt(L1 * L1 + L2 * L2 - 2 * L1 * L2 * PLIEGUE), Math.min((L1 + L2) * .998, n.length())), d = d0 + (dF - d0) * (fijo || 0); n.normalize();
    const po = B.clone().sub(A); po.z += ade; po.addScaledVector(n, -po.dot(n)); if (po.lengthSq() < 1e-6) po.set(0, 0, ade ? 1 : -1).addScaledVector(n, -n.z * (ade ? 1 : -1)); po.normalize(); this.sano(po, n, A, ade);
    const V = this.polos || (this.polos = {}), g = V[a] || (V[a] = { p: new THREE.Vector3(), T: -9 }), dt = T - g.T; if (dt < .2) { const k = Math.exp(-dt * 14); VS.copy(g.p).addScaledVector(n, -g.p.dot(n)); if (VS.lengthSq() > .04) { VS.normalize(); po.lerp(VS, k); po.addScaledVector(n, -po.dot(n)).normalize(); } } if (dt) { g.p.copy(po); g.T = T; }      // el codo no cambia de lado de golpe
    const x = (L1 * L1 - L2 * L2 + d * d) / (2 * d), y = Math.sqrt(Math.max(0, L1 * L1 - x * x)), E = A.clone().addScaledVector(n, x).addScaledVector(po, y), F = A.clone().addScaledVector(n, d);
    const q = new THREE.Quaternion().setFromUnitVectors(B.clone().sub(A).normalize(), E.clone().sub(A).normalize()), r = M.sub(B).applyQuaternion(q).normalize(), q2 = new THREE.Quaternion().setFromUnitVectors(r, F.clone().sub(E).normalize()).multiply(q);
    pasaQ(Q0, 0, q); mulQ(D, a * 4, Q0, 0, D, a * 4); pasaQ(Q0, 0, q2); for (let i = b; i < fin; i++) mulQ(D, i * 4, Q0, 0, D, i * 4);
  }
  // la cara apunta a un punto del mundo: la grabación trae la cabeza vuelta por su cuenta, y sumarle el giro la dejaba mirando a otro lado
  miraA(p, w) {
    const D = this.D, PO = this.PO, i = H_CAB * 3; this.sitios(); VS.copy(p).sub(this.g.position).applyQuaternion(QM.copy(this.g.quaternion).invert()).divide(this.g.scale); const x = VS.x - PO[i], y = VS.y - PO[i + 1] - .06, z = VS.z - PO[i + 2], h = Math.hypot(x, z), dt = T - (this.mirT || -9); giraV(D, 12, 0, 0, 1, VG3); const pe = Math.atan2(VG3[0], VG3[2]), cerca = Math.max(0, Math.min(1, (h - .22) / .3)), corto = a => Math.atan2(Math.sin(a), Math.cos(a));
    // con las dos cabezas casi pegadas la dirección no dice nada: manda el pecho. Y el cuello gira a la velocidad de un cuello
    giraV(D, 12, 0, 1, 0, VG3); const tope = .12 + .6 * suaveG(VG3[1], .6, .97);      // con el tronco volcado se mira con los ojos, no torciendo el cuello
    let gi = Math.max(-tope, Math.min(tope, corto(Math.atan2(x, z) - pe))) * cerca, ca = Math.max(-.6, Math.min(.7, Math.atan2(-y, Math.max(h, .3)))); if (dt < .2) { const m = dt * 2, k = 1 - Math.exp(-dt * 9), s = (a, b) => a + Math.max(-m, Math.min(m, (b - a) * k)); gi = s(this.mirG, gi); ca = s(this.mirC, ca); } if (dt) { this.mirG = gi; this.mirC = ca; this.mirT = T; }
    pasaQ(Q0, 0, QM.setFromEuler(EC.set(ca, pe + gi, 0, 'YXZ'))); mezQ(D, H_CAB * 4, D, H_CAB * 4, Q0, 0, w); mezQ(D, 16, D, 12, D, H_CAB * 4, .5);
  }
  // la cabeza respecto al pecho: gira hasta 50 grados, asiente y se ladea lo que da un cuello
  cuello(gm = .87) {
    const D = this.D; invQ(Q0, 0, D, 12); mulQ(Q1, 0, Q0, 0, D, H_CAB * 4); EC.setFromQuaternion(QM.set(Q1[0], Q1[1], Q1[2], Q1[3]), 'YXZ'); const y = Math.max(-gm, Math.min(gm, EC.y)), x = Math.max(-.6, Math.min(.65, EC.x)), z = Math.max(-.2, Math.min(.2, EC.z));
    if (y === EC.y && x === EC.x && z === EC.z) return; EC.set(x, y, z); pasaQ(Q0, 0, QM.setFromEuler(EC)); mulQ(D, H_CAB * 4, D, 12, Q0, 0); mezQ(D, 16, D, 12, D, H_CAB * 4, .5);
  }
  // ninguna mano va más deprisa que una mano: si el destino salta, llega un poco después
  // u.gesto = { n: 'enfado' | 'miedo', k: cuánto, T: última vez que se pidió }: entra y sale poco a poco, y nunca del todo quieto
  gestoCara(dt) {
    const p = this.malla.morphTargetInfluences, o = this.u.gesto, vale = o && T - o.T < .3; let hay = false; for (let i = 0; i < p.length; i++) { const q = vale && o.n === GESTOS_G[i] ? o.k * (.93 + .07 * Math.sin(T * 7 + this.pr)) : 0; p[i] += (q - p[i]) * Math.min(1, dt * (q > p[i] ? 11 : 4)); if (p[i] < .004) p[i] = 0; else hay = true; } return hay && this.c.cara;
  }
  // la cabeza no salta de un fotograma a otro: respecto al pecho gira como mucho a v radianes por segundo
  frenaCuello(v, dt) {
    const D = this.D, A = this.cabR || (this.cabR = new Float32Array(4)); invQ(Q0, 0, D, 12); mulQ(Q1, 0, Q0, 0, D, H_CAB * 4);
    if (T - (this.cabT || -9) < .2 && dt) { const c = Math.min(1, Math.abs(A[0] * Q1[0] + A[1] * Q1[1] + A[2] * Q1[2] + A[3] * Q1[3])), an = 2 * Math.acos(c), k = an > v * dt ? v * dt / an : 1; if (k < 1) { mezQ(Q1, 0, A, 0, Q1, 0, k); mulQ(D, H_CAB * 4, D, 12, Q1, 0); mezQ(D, 16, D, 12, D, H_CAB * 4, .5); } }
    for (let i = 0; i < 4; i++) A[i] = Q1[i]; this.cabT = T;
  }
  frenaMano(h, X, w) {
    const R = this.rastro || (this.rastro = {}), q = R[h] || (R[h] = { p: new THREE.Vector3(), T: -9 }), i = (h + 2) * 3; VS.set(this.PO[i], this.PO[i + 1], this.PO[i + 2]).lerp(X, w); const dt = T - q.T, d = VS.distanceTo(q.p); if (dt > 0 && dt < .2 && d > dt * 7) VS.sub(q.p).multiplyScalar(dt * 7 / d).add(q.p); if (dt) { q.p.copy(VS); q.T = T; } X.copy(q.p);
  }
  /* hacia dónde puede apuntar la articulación: la rodilla, adelante; el codo, abajo, atrás y algo hacia fuera. Si la grabación la deja en otro lado, vuelve a lo humano */
  sano(po, n, A, ade) {
    const D = this.D, b = ade ? 0 : 3, s = Math.sign(A.x - this.PO[0]) || 1; giraV(D, b * 4, ade ? s * .22 : s * .45, ade ? .25 : -.8, ade ? 1 : -.5, VG3); VS.set(VG3[0], VG3[1], VG3[2]); VS.addScaledVector(n, -VS.dot(n)); if (VS.lengthSq() < .01) return; VS.normalize();
    const c = po.dot(VS), min = ade ? .8 : .45; if (c < min) po.lerp(VS, Math.min(1, (min - c) / (1 - c) + .1)).normalize();
  }
  /* la rodilla mira hacia delante si está de pie y hacia arriba si está sentado: nunca se queda por debajo del pie ni se va hacia un lado más de lo que da la cadera */
  rodilla(h) {
    const D = this.D; this.sitios(); const PO = this.PO, v = (a, b) => new THREE.Vector3(PO[b * 3] - PO[a * 3], PO[b * 3 + 1] - PO[a * 3 + 1], PO[b * 3 + 2] - PO[a * 3 + 2]), n = v(h, h + 2).normalize(), k = v(h, h + 1), d = new THREE.Vector3(h === 18 ? .12 : -.12, .9, 1);
    k.addScaledVector(n, -k.dot(n)); d.addScaledVector(n, -d.dot(n)); if (k.lengthSq() < 1e-5 || d.lengthSq() < 1e-3) return; k.normalize(); d.normalize(); const a = Math.atan2(k.clone().cross(d).dot(n), k.dot(d)), sobra = Math.sign(a) * Math.max(0, Math.abs(a) - .3); if (!sobra) return;
    const s = Math.sin(sobra / 2); Q0[0] = n.x * s; Q0[1] = n.y * s; Q0[2] = n.z * s; Q0[3] = Math.cos(sobra / 2); for (const b of [h, h + 1]) mulQ(D, b * 4, Q0, 0, D, b * 4); this.sitios();
  }
  // el pie respecto a la espinilla: ni se dobla hacia delante más de 30 grados ni se estira más de 50
  tobillo(h) {
    const PO = this.PO, D = this.D, v = (a, b) => new THREE.Vector3(PO[b * 3] - PO[a * 3], PO[b * 3 + 1] - PO[a * 3 + 1], PO[b * 3 + 2] - PO[a * 3 + 2]); this.sitios(); const e = v(h + 2, h + 1).normalize(), p = v(h + 2, h + 3).normalize(), a = Math.acos(Math.max(-1, Math.min(1, e.dot(p)))), z = Math.max(1.2, Math.min(2.5, a)); if (Math.abs(z - a) < .01) return;
    const eje = e.cross(p); if (eje.lengthSq() < 1e-6) return; eje.normalize(); const s = Math.sin((z - a) / 2); Q0[0] = eje.x * s; Q0[1] = eje.y * s; Q0[2] = eje.z * s; Q0[3] = Math.cos((z - a) / 2); for (const b of [h + 2, h + 3]) mulQ(D, b * 4, Q0, 0, D, b * 4);
  }
  // un hueso de brazo o pierna: lo grabado más el empujón del mando, o el mando entero
  miembro(b, a, w) { const D = this.D; if (w < 1) mulQ(D, b * 4, DG, a * 4, D, b * 4); if (w > 0) { mulQ(Q1, 0, MG, a * 4, this.c.C, b * 4); mezQ(D, b * 4, D, b * 4, Q1, 0, w); } }
  // lo que lleva en la mano va con la mano de verdad
  // cascos y gorras van con la cabeza de verdad
  gorro() { const n = this.u.neck, D = this.D, PO = this.PO; QM.set(D[20], D[21], D[22], D[23]); n.matrixWorld.compose(VM.set(PO[15], PO[16], PO[17]), QM, n.scale).premultiply(this.g.matrixWorld); for (const x of n.children) x.updateMatrixWorld(true); }
  lado() { return W[0] < .5 && /phone|picture|drink/.test(this.clip.n0) ? 1 : 0; }
  mano() { const h = this.u.hand, D = this.D, PO = this.PO, b = this.lado() ? 15 : 9; invQ(Q0, 0, this.c.C, b * 4); mulQ(Q1, 0, D, b * 4, Q0, 0); giraV(Q1, 0, 0, -.06, .012, VG3); QM.set(Q1[0], Q1[1], Q1[2], Q1[3]).multiply(h.quaternion); VM.set(PO[b * 3] + VG3[0], PO[b * 3 + 1] + VG3[1], PO[b * 3 + 2] + VG3[2]); h.matrixWorld.compose(VM, QM, h.scale).premultiply(this.g.matrixWorld); for (const x of h.children) x.updateMatrixWorld(true); }
}
const CODO_FIJO = Math.cos(2.27);      // 130 grados
const HUESOS_G = Array.from({ length: NH }, () => new THREE.Bone()), INV_G = HUESOS_G.map(() => new THREE.Matrix4()), Q0 = new Float64Array(4), Q1 = new Float64Array(4), QUNO = [0, 0, 0, 1], VG3 = [0, 0, 0], R2 = [0, 0, 0], W = [0, 0], QM = new THREE.Quaternion(), VM = new THREE.Vector3(), VS = new THREE.Vector3(), EC = new THREE.Euler(), PLIEGUE = Math.cos(.62);      // codos y rodillas doblan hasta unos 145 grados, como los de verdad
// articulaciones del mando, en giro respecto a la persona: torso, cuello, brazos, codos, piernas, rodillas y pies
const ART_G = [['torso'], ['neck', 0], ['armL'], ['elbL', 2], ['armR'], ['elbR', 4], ['legL'], ['kneeL', 6], ['pieL', 7], ['legR'], ['kneeR', 9], ['pieR', 10]], PIERNA_G = [9, 10, 11, 11, 6, 7, 8, 8], MG = new Float32Array(ART_G.length * 4), DG = new Float32Array(ART_G.length * 4), ANG = new Float32Array(ART_G.length), REPARTO = { 1: .35, 2: .65, 3: 1, 4: 1, 5: 1, 6: 1, 12: 1 };
function mandoG(u, o) { for (let i = 0; i < ART_G.length; i++) { const [k, p] = ART_G[i], j = u[k]; if (!j) { o[i * 4] = o[i * 4 + 1] = o[i * 4 + 2] = 0; o[i * 4 + 3] = 1; continue; } pasaQ(Q1, 0, j.quaternion); if (p === undefined) for (let c = 0; c < 4; c++) o[i * 4 + c] = Q1[c]; else mulQ(o, i * 4, o, p * 4, Q1, 0); } }

escucha('montar', pideGente);

export { Cuerpo, ELENCO, GENTE, H_CAB, geometrias, imagen, mezQ, mulQ, ponCuerpo, preparaC, trae, turnoGente };
