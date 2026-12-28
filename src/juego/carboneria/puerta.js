/* La puerta de la calle: una fachada vieja de carbonería sobre un cierre que ya estaba, pared con pared con el museo.
   No mueve nada de la ciudad ni gasta sus números al azar; está cerrada hasta que se compra. */
import { escucha } from '../../nucleo/eventos.js';
import { S } from '../../nucleo/estado.js';
import { scene } from '../../motor/escena.js';
import { Batch, canvasTex, seeded } from '../../motor/gfx.js';
import { places } from '../../mundo/world.js';
import { aroCA, barraCA, bolaCA, cajaCA, pon, tuboCA } from './piezas.js';

// centro del paño de fachada (cara norte del bloque que mira al costado sur del museo) y hacia dónde mira
const FACHADA_CA = { x: 160.87, z: 178.96, nx: -.1168, nz: -.9931 };
const PUERTA_CA = { g: null, candado: null };

const rotuloCA = () => canvasTex(1024, 192, (g, w, h) => {
  const r = seeded(12); g.fillStyle = '#1f2a24'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9b070'; g.lineWidth = 7; g.strokeRect(14, 14, w - 28, h - 28); g.lineWidth = 2; g.strokeRect(26, 26, w - 52, h - 52);
  g.textAlign = 'center'; g.fillStyle = '#e8d7a4'; g.font = '700 84px Georgia,serif'; g.fillText('CARBONERÍA LA TIZNADA', w / 2, 108, w - 90);
  g.font = 'italic 40px Georgia,serif'; g.fillText('Carbón · Leña · Picón   —   E. Arriluce   —   desde 1924', w / 2, 160, w - 90);
  for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(${r() < .6 ? '20,18,14' : '150,160,150'},${.15 + r() * .4})`; g.fillRect(r() * w, r() * h, 1 + r() * 7, 1 + r() * 3); }
});
const carteleraCA = () => canvasTex(256, 320, (g, w, h) => {
  const r = seeded(8); g.fillStyle = '#e4d9bd'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.fillStyle = '#2b241a'; g.font = '700 44px Georgia,serif'; g.fillText('CERRADO', w / 2, 62); g.font = '22px Georgia,serif';
  ['por jubilación', '', 'Se traspasa sótano', 'con licencia de', 'combustibles sólidos.', '', 'Razón: en la', 'notaría de la esquina.'].forEach((t, i) => g.fillText(t, w / 2, 104 + i * 27));
  for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(120,90,40,${r() * .25})`; g.fillRect(r() * w, r() * h, 2 + r() * 6, 2 + r() * 4); }
});

function montaPuertaCA() {
  const F = FACHADA_CA, g = new THREE.Group(); g.position.set(F.x, 0, F.z); g.rotation.y = Math.atan2(F.nx, F.nz); scene.add(g); PUERTA_CA.g = g;
  const mt = new THREE.MeshLambertMaterial({ vertexColors: true }), B = new Batch(), r = seeded(77);
  // zócalo y paño de ladrillo viejo, con sillares en las jambas
  B.add(cajaCA(5.2, 3.5, .1, 0, 1.45, .02), '#8a5a46');
  for (let j = 0; j < 40; j++) for (let i = 0; i < 20; i++) { const x = -2.6 + i * .27 + (j % 2) * .13; if (x > 2.38 || (Math.abs(x + .1) < 1.15 && j < 34)) continue; B.add(cajaCA(.245, .068, .02, x + .1, .06 + j * .078, .078), ['#8d5540', '#7c4a39', '#99604a', '#6f4133'][r() * 4 | 0]); }
  B.add(cajaCA(5.3, .34, .18, 0, .17, .06), '#8e877c');
  for (const x of [-1.2, 1.0]) for (let j = 0; j < 7; j++) B.add(cajaCA(j % 2 ? .24 : .34, .32, .16, x, .34 + j * .33, .08), j % 2 ? '#b0a796' : '#a39a89');
  B.add(cajaCA(2.56, .24, .2, -.1, 2.66, .08), '#b0a796');
  // portón de dos hojas de tablones con herrajes y clavos
  for (let i = 0; i < 12; i++) B.add(cajaCA(.162, 2.2, .06, -1.003 + i * .166, 1.43, .09), ['#3f4f3c', '#47573f', '#384736'][i % 3]);
  B.add(cajaCA(.03, 2.2, .075, -.1, 1.43, .095), '#1c2118');
  for (const y of [.6, 1.5, 2.35]) for (const x of [-.56, .36]) { B.add(cajaCA(.8, .07, .02, x, y, .13), '#2a2826'); for (let i = 0; i < 5; i++) B.add(pon(bolaCA(.022, 5, 4), x - .32 + i * .16, y, .143), '#57524c'); }
  B.add(cajaCA(.07, .16, .03, -.19, 1.42, .14), '#2a2826'); B.add(pon(aroCA(.06, .012, 5, 12), .04, 1.38, .145), '#8a7a50');
  // trampilla de hierro para descargar, a ras de fachada, y farol apagado
  B.add(cajaCA(.9, .62, .05, 1.8, .72, .09), '#3a332e'); for (let i = -3; i <= 3; i++) B.add(cajaCA(.04, .52, .02, 1.8 + i * .11, .72, .125), '#55463a'); B.add(cajaCA(.96, .06, .09, 1.8, 1.07, .1), '#8e877c');
  B.add(barraCA([-1.75, 2.55, .08], [-1.75, 2.7, .42], .018), '#222'); B.add(tuboCA(.1, .2, -1.75, 2.52, .42, 0, 0, 0, 6, .07), '#2c2a28'); B.add(tuboCA(.13, .07, -1.75, 2.66, .42, 0, 0, 0, 6, .02), '#222');
  for (let i = 0; i < 70; i++) B.add(cajaCA(.04 + r() * .14, .02 + r() * .05, .006, 1.2 + r() * 1.2, .3 + r() * r() * .7, .09 + r() * .002), '#2a2624');
  g.add(B.mesh(mt, false, false));
  const lam = (w, h, x, y, z, tex) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: tex })); m.position.set(x, y, z); g.add(m); };
  lam(4.3, .8, -.05, 3.22, .1, rotuloCA()); lam(.5, .62, -1.82, 1.55, .093, carteleraCA());
  const C = new Batch(); C.add(barraCA([-.34, 1.5, .16], [.14, 1.5, .16], .014), '#6a6560'); C.add(cajaCA(.14, .13, .06, -.1, 1.36, .17), '#b8933f'); C.add(pon(aroCA(.05, .012, 5, 10, Math.PI), -.1, 1.425, .17), '#9aa0a4');
  PUERTA_CA.candado = C.mesh(mt, false, false); g.add(PUERTA_CA.candado);
  places.push({ id: 'carboneria', name: 'Carbonería La Tiznada', icon: 'c', color: '#c9a24a', x: F.x + F.nx * 1.5, z: F.z + F.nz * 1.5, nx: F.nx, nz: F.nz, cerrada: () => !(S.carbo > 0), aviso: 'Carbonería cerrada', frase: 'Candado y un cartel: «Cerrado por jubilación».\nHuele a carbón por la rendija.' });
  g.traverse(o => { if (o.isMesh) o.castShadow = false; });
}
// quitado el candado en cuanto es vuestra
function puertaCarboCA() { if (PUERTA_CA.candado) PUERTA_CA.candado.visible = !(S.carbo > 0); }
escucha('montar', montaPuertaCA);

export { puertaCarboCA };
