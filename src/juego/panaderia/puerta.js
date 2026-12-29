/* La entrada de La Miga Eterna: fachada, cristales y gente. La tienda está de verdad detrás del escaparate, así que se entra y se sale
   andando como a cualquier otra habitación. Se levanta al acercarse y se suelta al alejarse; mientras carga, los cristales están oscuros. */
import { aporta, escucha, save, toast } from '../../nucleo/eventos.js';
import { P, S } from '../../nucleo/estado.js';
import { scene } from '../../motor/escena.js';
import { canvasTex, gfx } from '../../motor/gfx.js';
import { makePerson } from '../../personajes/persona.js';
import { Snd } from '../../motor/audio.js';
import { clerks, rob } from '../robos.js';
import { LOOKS, NPC_N } from '../../personajes/rostro.js';
import { ANCHO_PA, Z1_PA } from './plano.js';
import { HUECO_PA, aLocalPA, aMundoPA, enTienda } from './sitio.js';
import { PANADERIA, levantaPanaderia, sueltaPanaderia } from './index.js';

const UMBRAL = { g: null, vidrio: null, puerta: null, k: 0, cerca: 0, gente: [] };
const LEVANTA_UM = 32, SUELTA_UM = 65, PX_UM = -.05;      // a qué distancia se levanta y se suelta; centro de la puerta

/* ---------- fachada propia ---------- */
function rotuloUM(texto, w, h, tam, chico) {
  return canvasTex(w, h, (g, W, H) => {
    g.fillStyle = '#1f4a35'; g.fillRect(0, 0, W, H); for (let i = 0; i < 90; i++) { g.fillStyle = i % 2 ? 'rgba(0,0,0,.07)' : 'rgba(255,255,255,.035)'; g.fillRect((i * 97) % W, 0, 1 + i % 3, H); }
    g.strokeStyle = '#c9a24a'; g.lineWidth = 5; g.strokeRect(12, 12, W - 24, H - 24); g.lineWidth = 1.5; g.strokeRect(21, 21, W - 42, H - 42);
    g.fillStyle = '#e8cd86'; g.textAlign = 'center'; g.textBaseline = 'middle'; texto.forEach((l, i) => { g.font = 'bold ' + (chico && i ? chico : tam) + 'px Georgia, serif'; g.fillText(l, W / 2, H * (i + .5) / texto.length * .8 + H * .1); });
  });
}
function vidrioUM() {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { k: { value: 0 }, dia: { value: 1 } },
    vertexShader: 'varying vec2 u; void main() { u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float k, dia; varying vec2 u;
      void main() { vec3 lejos = mix(vec3(.16, .13, .08), vec3(.10, .15, .17), dia) * (.7 + .5 * u.y);
        float r = smoothstep(.02, .0, abs(fract(u.x * .8 + u.y * .55) - .5) - .07) * .05 * dia; gl_FragColor = vec4(lejos + r + k * vec3(.35, .4, .42) * dia, mix(1., .07 + r * 2., k)); }` });
}
function fachadaUM() {
  const A = HUECO_PA.A, g = UMBRAL.g = new THREE.Group(), L = c => new THREE.MeshLambertMaterial({ color: new THREE.Color(c).convertSRGBToLinear() });
  const verde = L('#1f4a35'), oscuro = L('#173626'), piedra = L('#9a958a'), oro = L('#b08a3c'), caja = (m, w, h, d, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); };
  const W = ANCHO_PA / 2, v = UMBRAL.vidrio = vidrioUM(), luna = (w, h, x, y) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), v); o.position.set(x, y, .02); o.renderOrder = 3; g.add(o); return o; };
  for (const s of [-1, 1]) caja(piedra, 3, .3, .34, PX_UM + s * 2.1, .1, -.08); caja(piedra, 1.2, .06, .34, PX_UM, -.02, -.08); caja(verde, 7.5, 1.6, .3, 0, 3.38, -.08); caja(oro, 7.5, .05, .36, 0, 2.6, -.06); caja(piedra, 7.8, .16, .62, 0, 4.24, .06); caja(oro, 7.5, .05, .4, 0, 4.12, -.04);
  for (const s of [-1, 1]) { caja(verde, 1.05, 2.4, .26, s * (W + .525), 1.4, -.1); caja(oscuro, .62, 1.75, .04, s * (W + .45), 1.5, .04); }      // paños de los lados
  for (const [a, b] of [[-W, -.65], [.55, W]]) { caja(verde, b - a, .42, .2, (a + b) / 2, .4, -.06); luna(b - a - .1, 1.98, (a + b) / 2, 1.6); caja(oro, b - a - .1, .03, .05, (a + b) / 2, .63, .05); }
  for (const x of [-W + .05, -.65, .55, W - .05]) caja(verde, .11, 2.4, .2, x, 1.4, -.02);
  caja(oscuro, 1.1, .07, .1, PX_UM, 2.16, 0); luna(1.1, .36, PX_UM, 2.38); UMBRAL.puerta = luna(1.1, 2.16, PX_UM, 1.08);      // montante y hueco de la puerta, abierta
  const hoja = new THREE.Group(); hoja.position.set(.5, 0, .04); hoja.rotation.y = 1.35; g.add(hoja); const pieza = (m, w, h, x, y) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, .05), m); o.position.set(x, y, 0); hoja.add(o); };      // la hoja, abierta hacia la calle
  pieza(verde, 1.02, .7, -.53, .6); pieza(verde, 1.02, .12, -.53, 2.06); for (const x of [-.07, -.99]) pieza(verde, .1, 1.9, x, 1.18); pieza(oro, .04, .4, -.93, 1.2);
  const panel = (tex, w, h, x, y, z) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: tex })); o.position.set(x, y, z); g.add(o); };
  panel(rotuloUM(['LA MIGA ETERNA', 'PANADERÍA · HORNO DE LEÑA'], 1024, 152, 66, 30), 6.6, .98, 0, 3.36, .08); panel(rotuloUM(['PAN', 'DE', 'LEÑA'], 192, 512, 58), .58, 1.55, -W - .45, 1.5, .066); panel(rotuloUM(['DESDE', '1931'], 192, 512, 46), .58, 1.55, W + .45, 1.5, .066);
  g.position.set(A.x, HUECO_PA.y, A.z); g.userData.fijo = true; g.rotation.y = A.g; scene.add(g);
}
/* ---------- quien despacha y quien espera ---------- */
function genteUM() {
  const cara = mujer => Array.from({ length: NPC_N }, (_, i) => i).find(i => !!LOOKS['v' + i].woman === mujer);
  for (const [x, z, a, camisa, cliente] of [[1.6, -1.22, 0, '#f1ece0', false], [2.02, .74, Math.PI, '#7a4b3a', true]]) {
    const m = makePerson(camisa, '#2f3336', null, { v: cara(!cliente), oficio: cliente ? null : 'panadera' }), [mx, mz] = aMundoPA(x, z); scene.add(m); m.visible = false;
    const c = { clerk: true, id: 'panaderia', room: null, mesh: m, x: mx, z: mz, shirt: camisa, a: HUECO_PA.A.g + a, a0: HUECO_PA.A.g + a, hp: 60, down: 0, cool: 1, robbed: 0, mira: cliente ? 1.5 : 6 }; clerks.push(c); UMBRAL.gente.push(c);
  }
}
escucha('relieve', fachadaUM);
const despacha = () => { const c = UMBRAL.gente[0]; return c && !c.down && !c.scared ? c : null; };
aporta('acción en la calle', () => {
  if (P.car || rob || !enTienda(P.x, P.z) || !despacha()) return null; const [x, z] = aLocalPA(P.x, P.z); if (x < -1.1 || z < .05 || z > 1.7) return null;
  return { label: 'Pedir una barra · 2 €', run: () => { if (S.money < 2) return toast('No te llega ni para una barra.'); S.money -= 2; S.hp = Math.min(100, S.hp + 15); Snd.coin(); toast('«Recién salida. Cuidado, que quema.»\n+15 de salud'); save(); } };
});
aporta('ritmo de zona', () => enTienda(P.x, P.z) ? PANADERIA.ritmo : null);

/* ---------- levantar, soltar y enseñar ---------- */
escucha('paso', dt => {
  const U = UMBRAL, A = HUECO_PA.A; if (!A || !U.g) return; const lejos = Math.hypot(P.x - A.x, P.z - A.z), t = dt || .016;
  if (P.inside || lejos > SUELTA_UM) { if (PANADERIA.lista) sueltaPanaderia(); }
  else if (lejos < LEVANTA_UM && (!P.car || Math.abs(P.car.v) < 9)) { levantaPanaderia(); if (!U.gente.length) genteUM(); }
  const lista = PANADERIA.lista && PANADERIA.g.userData.caliente && !P.inside, ve = lista && lejos < (gfx.flat ? 18 : 26); U.k = lista ? Math.max(0, Math.min(1, U.k + (ve ? t : -t) / .7)) : 0;
  U.vidrio.uniforms.k.value = U.k; U.vidrio.uniforms.dia.value = 1 - gfx.night; U.puerta.visible = U.k < .5; if (PANADERIA.g) PANADERIA.g.visible = U.k > 0; for (const c of U.gente) if (!c.down) c.mesh.visible = U.k > 0;
  // al enfilar la puerta la cámara se arrima a la espalda, y dentro se queda así
  let quiere = 0; if (lejos < 14 && !P.car && !P.inside && P.y < 1) { const [x, z] = aLocalPA(P.x, P.z); if (enTienda(P.x, P.z)) quiere = 1; else if (Math.abs(x - PX_UM) < 1.1 && z < Z1_PA + 3 && z > Z1_PA - .5 && Math.cos(P.a - A.g) < -.3) quiere = Math.min(1, (Z1_PA + 3 - z) / 2.2); }
  U.cerca += (quiere - U.cerca) * Math.min(1, t * (quiere > U.cerca ? 5 : 2.2));
});
aporta('cámara arrimada', () => UMBRAL.cerca > .01 ? UMBRAL.cerca : 0);
