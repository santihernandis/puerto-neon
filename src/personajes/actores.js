/* Personajes con diálogo en las escenas: el mismo cuerpo que tienen en la calle, con gestos grabados y la cara completa
   (bocas para cada sonido, cejas, párpados y mirada) que hizo quien modeló a cada persona. Las caras las saca herramientas/gente/caras_cine.py */
import { gfx } from '../motor/gfx.js';
import { Cuerpo, ELENCO, GENTE, H_CAB, geometrias, imagen, mezQ, mulQ, preparaC, trae } from './gente.js';
import { filmMats, filmStd } from './rostro.js';

const FORMAS = ['pp', 'ff', 'dd', 'kk', 'ch', 'ss', 'nn', 'rr', 'aa', 'e', 'i', 'o', 'u', 'parpa', 'entorna', 'abre', 'cejas', 'ceno', 'pena', 'ceja', 'sonrie', 'media', 'triste', 'rabia', 'aprieta', 'izq', 'der', 'arriba', 'abajo'];
const BOCAS = 13, iF = Object.fromEntries(FORMAS.map((n, i) => [n, i]));
// qué cara pone cada ánimo
const ANIMO = {
  neutro: {}, alegre: { sonrie: .9, entorna: .25, cejas: .15 }, calido: { sonrie: .5, pena: .15 }, ironia: { media: .9, ceja: .55, entorna: .3 }, triste: { pena: .9, triste: .7, parpa: .18, abajo: .15 }, enfado: { ceno: .85, rabia: .6, entorna: .4 },
  sorpresa: { cejas: .9, abre: .9 }, miedo: { pena: .8, cejas: .4, abre: .9, triste: .25 }, duda: { ceja: .7, ceno: .2, aprieta: .25 }, serio: { ceno: .3, aprieta: .2 }, orgullo: { media: .4, ceja: .25, parpa: .12 }, cansado: { parpa: .3, triste: .35, pena: .3 },
};
const HABLA_A = { neutro: ['gestic_talk_neutral_01', 'gestic_talk_neutral_02', 'gestic_talk_relaxed_01'], enfado: ['gestic_talk_angry_01'], sorpresa: ['gestic_talk_excited_01'], alegre: ['gestic_talk_excited_01', 'gestic_talk_relaxed_01'], calido: ['gestic_talk_relaxed_01', 'gestic_talk_neutral_02'] };
const OYE_A = { enfado: 'gestic_listen_angry_01', miedo: 'gestic_listen_nervous_01' };
// de la letra a la boca
const LETRA = { a: 'aa', e: 'e', i: 'i', y: 'i', o: 'o', u: 'u', w: 'u', m: 'pp', b: 'pp', p: 'pp', v: 'ff', f: 'ff', t: 'dd', d: 'dd', l: 'nn', n: 'nn', r: 'rr', s: 'ss', z: 'ss', c: 'kk', k: 'kk', q: 'kk', g: 'kk', j: 'kk', x: 'ss' };
function labioDe(txt, i) { const a = txt[i], b = txt[i + 1]; if (a === 'c' && b === 'h' || a === 'h' && txt[i - 1] === 'c') return 'ch'; if (a === 'c' && /[ei]/.test(b || '')) return 'ss'; if (a === 'h' || a === 'u' && txt[i - 1] === 'q') return LETRA[b] || ''; return LETRA[a] || ''; }

class Actor extends Cuerpo {
  constructor(g, c) { super(g, c); this.malla.morphTargetInfluences = FORMAS.map(() => 0); this.malla.geometry = c.geo[0]; this.malla.frustumCulled = false; this.pistas = []; this.parp = 1 + Math.random() * 3; this.listoA = false; }
  /* un fotograma: dt, estado {habla, animo, texto, letra, fuerza, gi, ca, ojoX, ojoY, ladea} */
  actua(dt, o) {
    const K = GENTE.clips, D = this.D, lista = o.habla ? HABLA_A[o.animo] || HABLA_A.neutro : [OYE_A[o.animo] || 'gestic_listen_neutral_01']; let act = this.pistas[this.pistas.length - 1];
    // cada gesto entra fundiéndose con el anterior
    if (!act || !lista.includes(act.n) && act.edad > .9 || act.t > act.k.d - .7) { const L = lista.filter(n => !act || n !== act.n || lista.length === 1), n = L[Math.random() * L.length | 0], k = K[this.s + n] || K['m_' + n]; if (k) { this.pistas.push(act = { n, k, t: o.habla ? .15 : Math.random() * k.d * .5, w: this.pistas.length ? 0 : 1, edad: 0 }); } }
    for (const p of this.pistas) { p.t = Math.min(p.k.d - .001, p.t + dt); p.edad += dt; } act.w = Math.min(1, act.w + dt / .6); if (act.w >= 1) this.pistas = [act];
    this.pistas.forEach((p, i) => { if (!i) { this.saca(p.k, p.t, D, this.R); this.deFrente(D); return; } const R = [0, 0, 0]; this.saca(p.k, p.t, this.D2, R); this.deFrente(this.D2); const w = p.w * p.w * (3 - 2 * p.w); for (let b = 0; b < 26; b++) mezQ(D, b * 4, D, b * 4, this.D2, b * 4, w); for (let c = 0; c < 3; c++) this.R[c] += (R[c] - this.R[c]) * w; });
    this.R[0] = this.R[2] = 0;
    // la cabeza mira a quien habla, sin perder del todo el gesto grabado
    const e = new THREE.Euler(o.ca, o.gi, o.ladea || 0, 'YXZ'), q = new THREE.Quaternion().setFromEuler(e), Q = [q.x, q.y, q.z, q.w], c = H_CAB * 4; mezQ(D, c, D, c, Q, 0, .8); mezQ(D, 16, D, 12, D, c, .5); this.cuello(.95);
    for (const b of [26, 27]) mulQ(D, b * 4, D, c, [0, 0, 0, 1], 0);      // mandíbula y párpados los lleva la cara
    this.cara(dt, o); this.sitios(); this.matrices(); if (this.boneTexture) this.boneTexture.needsUpdate = true;
  }
  cara(dt, o) {
    const I = this.malla.morphTargetInfluences, q = new Array(FORMAS.length).fill(0), g = o.habla ? 1 : .75, m = ANIMO[o.animo] || ANIMO.neutro; for (const k in m) q[iF[k]] = m[k] * g;
    if (o.habla) { for (const k of ['sonrie', 'media', 'triste', 'rabia']) q[iF[k]] *= .55; q[iF.aprieta] = 0; const a = labioDe(o.texto, o.letra), b = labioDe(o.texto, o.letra + 1); if (a) q[iF[a]] += o.fuerza * (a === 'pp' || a === 'ff' ? 1 : .85); if (b && b !== a) q[iF[b]] += o.fuerza * .3; q[iF.cejas] += Math.max(0, Math.sin(o.t * 2.1 + this.pr)) ** 4 * .35; }
    if ((this.parp -= dt) < 0) this.parp = Math.random() < .15 ? .28 : 1.8 + Math.random() * 3.4; const cierra = this.parp < .16 ? Math.sin(this.parp / .16 * Math.PI) : 0; q[iF.parpa] = Math.max(q[iF.parpa], cierra); if (cierra) q[iF.abre] *= 1 - cierra;
    q[iF.izq] = Math.max(0, o.ojoX); q[iF.der] = Math.max(0, -o.ojoX); q[iF.arriba] += Math.max(0, -o.ojoY); q[iF.abajo] += Math.max(0, o.ojoY);
    for (let i = 0; i < q.length; i++) I[i] += (q[i] - I[i]) * Math.min(1, dt * (i < BOCAS ? 20 : i === iF.parpa ? 40 : i > 24 ? 22 : 7));
    // la tarjeta solo admite ocho formas a la vez: mandan las que más se notan
    const orden = [...I.keys()].sort((a, b) => I[b] - I[a]); for (const i of orden.slice(8)) if (I[i] < .02) I[i] = 0;
  }
  // el motor lo llama al dibujar; la postura ya la ha dejado actua()
  update() { if (!this.listoA) { this.listoA = true; this.actua(0, { habla: false, animo: 'neutro', gi: 0, ca: 0, ojoX: 0, ojoY: 0, t: 0 }); } }
}
// el pelo son láminas finas: a contraluz brillaban en blanco. Lo oscuro de la foto apenas refleja
function sinBrillo(sh) { sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nfloat claro = mix(.04, 1., smoothstep(.03, .3, dot(diffuseColor.rgb, vec3(.3, .6, .1)))); reflectedLight.directSpecular *= claro; reflectedLight.indirectSpecular *= claro;'); }
function formasDe(g, b) {
  const v = new DataView(b), n = v.getUint16(0, true), nf = v.getUint16(2, true), nv = g.attributes.position.count, ix = new Uint16Array(b.slice(4, 4 + n * 2)); let o = 4 + n * 2; const L = [];
  for (let k = 0; k < nf; k++) { const e = v.getFloat32(o, true) / 127 / 2.2; o += 4; const d = new Int8Array(b, o, n * 3), a = new Float32Array(nv * 3); o += n * 3; for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) a[ix[i] * 3 + c] = d[i * 3 + c] * e; L.push(new THREE.BufferAttribute(a, 3)); }
  g.morphAttributes.position = L; g.morphTargetsRelative = true;
}
const tieneActor = id => !!ELENCO[id] && !GENTE.sin;
/* pide un actor; `a.listo` se pone a true cuando ya se puede dibujar, y `a.falla` si no se ha podido traer */
function creaActor(id) {
  const body = new THREE.Group(), a = { id, body, u: {}, nuevo: true, listo: false, falla: false }, pid = ELENCO[id];
  const espera = () => GENTE.listo ? Promise.resolve() : GENTE.sin ? Promise.reject(new Error('sin gente')) : new Promise(r => setTimeout(r, 60)).then(espera);
  espera().then(() => { const f = GENTE.fichas.find(x => x.id === pid); return Promise.all([f, trae(pid + '.bin', 'arrayBuffer'), imagen('gente/' + pid + '.webp', gfx.low ? 512 : 1024), trae(pid + '.cine', 'arrayBuffer')]); }).then(([f, b, im, ca]) => {
    if (a.fuera) return; const c = a.c = { f, id: pid, mujer: !!f.mujer, usos: 1, geo: geometrias(f, b) }; formasDe(c.geo[0], ca); const t = c.tex = new THREE.CanvasTexture(im); t.flipY = false; t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; preparaC(c);
    c.mat = Object.assign(filmStd({ map: t, alphaTest: .45, side: THREE.DoubleSide, roughness: .74 }), { skinning: true, morphTargets: true }); if (!gfx.flat) c.mat.onBeforeCompile = sinBrillo; a.cuerpo = new Actor(body, c); body.scale.setScalar(c.mujer ? .89 : .945); a.ojos = (c.pos[H_CAB * 3 + 1] + .085) * body.scale.y; a.listo = true;
  }).catch(() => { a.falla = true; }); return a;
}
function sueltaActor(a) { a.fuera = true; if (!a.c) return; a.cuerpo.fin(); a.c.geo.forEach(g => g.dispose()); a.c.tex.dispose(); const i = filmMats.indexOf(a.c.mat); if (i >= 0) filmMats.splice(i, 1); a.c.mat.dispose(); }

export { creaActor, sueltaActor, tieneActor };
