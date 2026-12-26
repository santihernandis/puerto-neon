/* Tejados que se pisan: portales para subir, salidas a la azotea y ascensor al helipuerto de las cuatro torres.
   La forma de cada cubierta va en solids[].techo y la lee motor/colisiones.js. */
import { aporta, avisa } from '../nucleo/eventos.js';
import { P, cambia } from '../nucleo/estado.js';
import { Batch } from '../motor/gfx.js';
import { addSign, city, places } from '../mundo/world.js';
import { cimaDe, inSolid, near, solids, techoDe } from '../motor/colisiones.js';
const AZOTEAS = { n: 0 }, MADERAS = ['#5a3b28', '#3f4a3c', '#4a3230', '#2f3d4a'];
// caja del edificio en sus propios ejes, y de ahí al mundo
const ejesDe = s => s.r || { cx: (s.x0 + s.x1) / 2, cz: (s.z0 + s.z1) / 2, hw: (s.x1 - s.x0) / 2, hd: (s.z1 - s.z0) / 2, c: 1, s: 0 };
const puntoAz = (r, u, v) => ({ x: r.cx + u * r.c - v * r.s, z: r.cz + u * r.s + v * r.c });
const tapadoAz = (x, z, yo) => near(x, z).some(s => s !== yo && inSolid(s, x, z, .25));
/* un portal por edificio, en el primer lado que dé a sitio libre; el frente antes que los costados */
function buscaPortal(s) {
  const r = ejesDe(s), L = [];
  for (const [e, n, c, i] of [[r.hw, r.hd, 0, 1], [r.hd, r.hw, 1, 0]]) for (const l of [1, -1]) if (e > 1.6) for (const u of [-e + 1.5, e - 1.5, 0]) L.push(c ? [l * n, u, l, 0] : [u, l * n, 0, l]);
  for (const [u, v, nu, nv] of L) {
    const a = puntoAz(r, u + nu * 1, v + nv * 1), b = puntoAz(r, u + nu * 2.4, v + nv * 2.4), w = puntoAz(r, u + nu * .03, v + nv * .03); if (tapadoAz(a.x, a.z, null) || tapadoAz(b.x, b.z, null) || places.some(p => Math.hypot(p.x - a.x, p.z - a.z) < 4.5)) continue;
    return { x: a.x, z: a.z, a: Math.atan2(b.x - a.x, b.z - a.z), w };
  } return null;
}
function salidaDe(s) {
  const r = ejesDe(s), t = s.techo, k = t.k || 1; if (t.t === 'heli') return { ...puntoAz(r, 5.6 * k, -2.2 * k), a: 0 };
  if (t.t === 'plano') return puntoAz(r, r.hw * .3, Math.min(r.hd - 1, -r.hd * .2 + 2.4 * k)); if (t.t !== 'lista') return puntoAz(r, 0, .9);
  let m = null, h = -1; for (const [a, b, c] of t.l) { const x = (a[0] + b[0] + c[0]) / 3, z = (a[2] + b[2] + c[2]) / 3, y = (a[1] + b[1] + c[1]) / 3; if (y > h && solids.some(q => q.techo === t && inSolid(q, x, z, -.3))) { h = y; m = { x, z }; } } return m;
}
function construyeAzoteas() {
  const B = new Batch(), hechos = new Set(), m = new THREE.Matrix4(); let i = 0;
  const caja = (p, a, u, y, v, w, h, d, c) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(u, y, v); m.makeRotationY(a).setPosition(p.x, 0, p.z); B.add(g, c, m); };
  for (const s of solids) {
    if (!s.techo || s.techo.t === 'liso' || hechos.has(s.techo)) continue; const o = salidaDe(s), p = o && buscaPortal(s); if (!p) continue; hechos.add(s.techo); s.portal = p; s.salida = o; AZOTEAS.n++;
    const c = MADERAS[i++ % 4], pi = '#cfc5b2';
    if (s.torre === undefined) { caja(p.w, p.a, 0, 1.2, .02, 1.5, 2.4, .1, c); for (const e of [-.86, .86]) caja(p.w, p.a, e, 1.35, .05, .22, 2.7, .18, pi); caja(p.w, p.a, 0, 2.72, .06, 2.1, .24, .24, pi); caja(p.w, p.a, 0, 1.15, .08, .04, 2.1, .03, '#1c1a18'); caja(p.w, p.a, .2, 1.1, .1, .06, .3, .06, '#c9a44c'); caja(p.w, p.a, -.86, 1.5, .15, .12, .2, .03, '#d8d4c8'); }
    else {      // puerta de ascensor al pie de la torre, delante del zócalo
      const q = { x: p.x + Math.sin(p.a) * .7, z: p.z + Math.cos(p.a) * .7 }; caja(q, p.a, 0, 1.55, 0, 3.4, 3.1, 1, '#d9dad4'); for (const e of [-.62, .62]) caja(q, p.a, e, 1.25, .52, 1.2, 2.4, .06, '#8f989d'); caja(q, p.a, 0, 1.25, .56, .05, 2.4, .02, '#3a4146'); caja(q, p.a, 1.48, 1.25, .53, .14, .3, .05, '#ffd98a'); addSign('HELIPUERTO', '#ffd27a', q.x + Math.sin(p.a) * .58, 2.8, q.z + Math.cos(p.a) * .58, 2.9, p.a); p.x = q.x + Math.sin(p.a) * 1.4; p.z = q.z + Math.cos(p.a) * 1.4;
    }
    if (/aguas|mansarda|lista/.test(s.techo.t)) { const y = s.h + techoDe(s, o.x, o.z); caja({ x: o.x, z: o.z }, 0, 0, y - .1, -1.1, 1.5, 2.6, 1.2, '#d9cdb8'); caja({ x: o.x, z: o.z }, 0, 0, y + 1.28, -1.05, 1.8, .16, 1.6, '#8f5139'); caja({ x: o.x, z: o.z }, 0, 0, y + .2, -.49, .9, 1.7, .05, c); }
  }
  if (B.p.length) city.add(B.mesh(new THREE.MeshLambertMaterial({ vertexColors: true })));
}
/* ---------- subir y bajar ---------- */
function ponAlto(x, z, y, a) { P.x = x; P.z = z; P.y = P.suelo = y; P.vx = P.vz = P.vy = 0; P.salto = null; P.a = a; P.air = false; cambia.camYaw(a); }
function sube(s) { const o = s.salida; ponAlto(o.x, o.z, cimaDe(s, o.x, o.z) + techoDe(s, o.x, o.z), o.a || 0); avisa('toast', s.torre !== undefined ? 'Helipuerto · ' + Math.round(s.h) + ' m\nSalta por el borde y abre el paracaídas' : 'En la azotea', 2); }
function baja(s) { const p = s.portal; ponAlto(p.x, p.z, 0, p.a); }
aporta('acción en la calle', () => {
  if (P.car || P.air || P.dead) return null; const L = near(P.x, P.z), arriba = P.suelo > 2;
  for (const s of L) { if (!s.portal) continue; const q = arriba ? s.salida : s.portal; if (Math.hypot(P.x - q.x, P.z - q.z) > (arriba ? 2 : s.torre === undefined ? 1.3 : 3)) continue;
    if (arriba) { if (Math.abs(P.y - cimaDe(s, q.x, q.z) - techoDe(s, q.x, q.z)) > 2) continue; return { label: s.torre === undefined ? 'Bajar a la calle' : 'Bajar en ascensor', run: () => baja(s) }; }
    if (P.y < 1.5) return { label: s.torre === undefined ? 'Subir a la azotea' : 'Ascensor al helipuerto', run: () => sube(s) }; }
  return null;
});

export { construyeAzoteas };
