/* Las tres casas: portales en la calle, compra, entrar y salir, saltar desde la terraza y lo que pasa en cada fotograma. */
import { eur } from '../../nucleo/utiles.js';
import { avisa, escucha, openShop, save, toast } from '../../nucleo/eventos.js';
import { CASAS, LISTA_CASAS } from '../../contenido/casas.js';
import { P, S, cambia } from '../../nucleo/estado.js';
import { camera, scene } from '../../motor/escena.js';
import { alturaDe } from '../../motor/relieve.js';
import { Batch, glow } from '../../motor/gfx.js';
import { places } from '../../mundo/world.js';
import { interiors } from '../interiores.js';
import { Snd } from '../../motor/audio.js';
import { back, closePanel, openPanel } from '../../motor/paneles.js';
import { leave } from '../acciones.js';
import { PIEZAS_C, creaCasa, levantaCasa, mueveHuecos, pasoCasa, veCasa } from './plano.js';
import { alMundoReal, anclaje } from './vista.js';
import { camaraCasa, contextoCasa, despide, mueveMoviles, sueltaCasa } from './usos.js';
const CASA_V = { viva: null };
const tengoCasa = id => (S.casas || (S.casas = ['casa'])).includes(id), miHogar = () => interiors[tengoCasa(S.hogar) ? S.hogar : 'casa'];

function montaCasas() {
  const mt = new THREE.MeshLambertMaterial({ vertexColors: true });
  for (const id of LISTA_CASAS) {
    const C = interiors[id] = creaCasa(id), D = C.def, [x, z, nx, nz] = D.portal || D.fachada; scene.add(C.g);
    places.push({ id, name: D.n, icon: D.icono, color: D.color, precio: D.precio, x: x + nx * 1.5, z: z + nz * 1.5, nx, nz, vivienda: true });
    // portal: marco de piedra, doble hoja, farol y telefonillo
    const b = new Batch(); b.box(0, 1.5, .12, 2.5, 3, .3, '#cfc6b2').box(0, 3.1, .2, 2.9, .22, .5, '#bdb39c').box(0, 1.35, .24, 1.8, 2.7, .12, '#3c2618'); for (const s of [-1, 1]) { b.box(s * .45, 1.95, .31, .66, 1.1, .05, '#26343b').box(s * .45, .7, .31, .66, .9, .05, '#52351f').box(s * .08, 1.2, .35, .05, .3, .05, '#c9a24a'); } b.box(1.5, 1.45, .16, .2, .4, .08, '#9aa1a3').box(0, 3.45, .5, .26, .36, .26, '#23272a');
    const g = new THREE.Group(), m = new THREE.Mesh(b.geo(), mt), f = new THREE.Mesh(new THREE.BoxGeometry(.18, .24, .18), glow('#ffe2a8')); f.position.set(0, 3.42, .5); g.add(m, f); g.position.set(x, 0, z); g.rotation.y = Math.atan2(nx, nz); scene.add(g);
    C.datos = () => (S.enseres || (S.enseres = {}))[id] || (S.enseres[id] = {}); C.usa = u => { C.usos.push(u); return u; }; C.paso = o => pasoCasa(C, o); C.contexto = () => salida(C) || contextoCasa(C); C.camara = dt => camaraCasa(C, dt); C.viajero = (p, dt) => { p.speed = 0; }; C.alEntrar = () => entraCasa(C);
  }
}
escucha('montar', montaCasas);
const todasC = (C, f, ...a) => { for (const p of PIEZAS_C[C.id] || []) if (p[f]) p[f](...a); };
function entraCasa(C) {
  if (!C.OB) { anclaje(C); levantaCasa(C); } C.g.visible = true; C.visto = null; C.cam = null; CASA_V.viva = C; P.mx = undefined; P.ocio = null; cambia.camPitch(.22); todasC(C, 'alEntrar', C); veCasa(C);
}
function saleCasa() { const C = CASA_V.viva; if (!C) return; if (C.modo) sueltaCasa(C, true); todasC(C, 'alSalir', C); despide(C); C.cam = null; C.g.visible = false; CASA_V.viva = null; if (camera.near !== .5) { camera.near = .5; camera.updateProjectionMatrix(); } }
function salida(C) { if (C.modo || P.velo) return null; const h = C.huecos.find(q => q.tipo === 'entrada'), x = P.x - C.ox, z = P.z, d = h.eje === 'z' ? Math.hypot(x - h.u, z - h.c) : Math.hypot(x - h.c, z - h.u); return d < 1.25 ? { label: C.id === 'casa3' ? 'Bajar en ascensor' : 'Salir a la calle', run: () => { Snd.metro('puertas'); leave(); } } : null; }
/* ---------- saltar al vacío ---------- */
function saltaCasa(C, empuje) {
  const A = anclaje(C), p = alMundoReal(C, Math.max(-14, Math.min(14, P.x - C.ox)), C.def.plano - 1.6), v = empuje || 5; sueltaCasa(C, true); P.inside = null; P.x = p.x; P.z = p.z; P.y = A.y + 1.1 - alturaDe(p.x, p.z); P.suelo = 0; P.a = Math.atan2(A.nx, A.nz); P.vx = A.nx * v; P.vz = A.nz * v; P.vy = 3.5; P.salto = P.trepa = null; P.air = true; cambia.camYaw(P.a); cambia.camPitch(.5); avisa('ha saltado del aire', P.vx, P.vz); Snd.music(false); saleCasa(); toast('¡Abre el paracaídas!');
}
/* ---------- comprar ---------- */
function ofreceCasa(pl) {
  const D = CASAS[pl.id], falta = D.precio - S.money, orden = LISTA_CASAS.indexOf(pl.id);
  openPanel(D.n, `${D.anuncio || ''}\n\nPrecio: ${eur(D.precio)}\nDinero: ${eur(S.money)}${falta > 0 ? '\nTe faltan ' + eur(falta) : ''}`, [{ t: 'Comprar · ' + eur(D.precio), off: falta > 0, f: () => { S.money -= D.precio; S.casas.push(pl.id); if (orden > LISTA_CASAS.indexOf(S.hogar)) S.hogar = pl.id; Snd.coin(); save(); closePanel(); toast('¡Es tuya!\nYa tienes las llaves', 4); } }, back('Ahora no')]);
}
// panel de casa: partida, ropa y resumen
const abreHogar = C => openShop({ id: 'casa', name: C.def.n });
function updateCasas(dt) {
  if (CASA_V.viva && P.inside !== CASA_V.viva) saleCasa(); const C = P.inside; if (!C || !C.casa) return;
  C.t += dt; mueveHuecos(C, dt); mueveMoviles(C, dt); veCasa(C); todasC(C, 'cada', dt, C);
}

export { abreHogar, miHogar, ofreceCasa, saltaCasa, updateCasas };
