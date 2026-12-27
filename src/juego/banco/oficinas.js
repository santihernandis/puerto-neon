/* Oficinas del banco: galería, becarios y almacén, jefatura, subdirección, secretaría, despacho del director y pasadizo.
   Papeles y pantallas en oficinas_papeles.js; muebles en oficinas_muebles.js; salas en _becarios, _nobles y _director; quién hay en _gente y qué se puede hacer en _trucos. */
import { Batch } from '../../motor/gfx.js';
import { salaB } from '../banco_plano.js';
import { zonaBanco } from './registro.js';
import { ofMateriales } from './oficinas_muebles.js';
import { OFB, ofBecarios } from './oficinas_becarios.js';
import { OF_OJOS, ofGaleria, ofJefes, ofSecretaria, ofSubdireccion } from './oficinas_nobles.js';
import { ofDirector, ofPasadizo } from './oficinas_director.js';
import { ofCada, ofFichas } from './oficinas_gente.js';
import { OF_BOTIN, ofContexto, ofPuerta } from './oficinas_trucos.js';
function ofAmuebla(K) {
  ofGaleria(K); ofBecarios(K); ofJefes(K); ofSubdireccion(K); ofSecretaria(K); ofDirector(K); ofPasadizo(K);
  // las pupilas de don Eusebio, que siguen a quien pasa
  const b = new Batch(); for (const s of [-1, 1]) { const q = new THREE.CircleGeometry(.0165, 10); q.translate(s * .0644, 0, 0); b.add(q, '#2a1a10'); const l = new THREE.CircleGeometry(.0045, 6); l.translate(s * .0644 - .005, .006, .001); b.add(l, '#ffffff'); } OFB.ojos = new THREE.Mesh(b.geo(), new THREE.MeshLambertMaterial({ vertexColors: true })); OFB.ojos.position.set(OF_OJOS[0], 2.478, OF_OJOS[1] + .031); K.suelto(OF_OJOS[0], 7.5, OFB.ojos);
  OFB.pant = true; OFB.sBec = salaB('becarios'); OFB.sPas = salaB('pasillo');
}
zonaBanco({
  id: 'oficinas', salas: ['pasillo', 'becarios', 'jefes', 'subdireccion', 'secretaria', 'director', 'pasadizo'],
  acabados: { pasillo: ['noble', 'of_negro', 2.4], becarios: ['of_barato', 'of_lino', 2.4], jefes: ['oficina', 'of_moq', 2], subdireccion: ['noble', 'madera', 3], secretaria: ['of_papel', 'of_espiga', 2.6], director: ['of_palacio', 'of_negro', 3], pasadizo: ['of_piedra', 'of_piedra', 2] },
  luces: { pasillo: false, becarios: false, jefes: false, subdireccion: false, secretaria: false, director: false }, techo: { pasillo: '#efe6cf', becarios: false, jefes: '#dfe2df', subdireccion: '#e9e0cb', secretaria: '#f0e7d2', director: '#ead9b4' },
  materiales: (M_, O) => ofMateriales(M_, O), amuebla: ofAmuebla, gente: ofFichas(), botin: OF_BOTIN,
  alEntrar(BK) { for (const k of ['copia', 'taper', 'cuadro', 'trapos', 'chantaje', 'tiras', 'manoB', 'pez', 'doblefila', 'rondas', 'planoCam']) BK[k] = false; BK.correo = 0; Object.assign(OFB, { plan: 0, alarma: false, orden: null, visto: 0, copa: 0, voz: 3 }); },
  cada: ofCada, contexto: ofContexto, puerta: ofPuerta,
});
