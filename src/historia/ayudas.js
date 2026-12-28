/* Ayudas para escribir misiones: sitios, bandas, aros, barra de progreso. */
import { $, clamp } from '../nucleo/utiles.js';
import { peds } from '../nucleo/estado.js';
import { scene } from '../motor/escena.js';
import { places } from '../mundo/world.js';
import { curbAt } from '../mundo/madrid.js';
import { makeNPC } from '../personajes/peatones.js';
import { weaponModel } from '../juego/armas.js';
/* ---------- ayudas de misión ---------- */
const place = id => places.find(p => p.id === id), S_ = (k, f, s, e) => curbAt(k, f, s, e);
function gang(list) { return list.map(([x, z, boss]) => { const k = makeNPC(x, z, boss ? '#1d1b26' : '#b8501c', '#370617', boss && { id: 'marques' }); Object.assign(k, { thug: true, keep: true, gun: true, hp: boss ? 420 : 90, boss }); const g = weaponModel(boss ? 'metra' : 'pistola'); g.scale.setScalar(.72); k.mesh.userData.hand.add(g); peds.push(k); return k; }); }
function endGang(m) { for (const k of m.thugs || []) { k.keep = false; k.thug = false; if (!k.down) { scene.remove(k.mesh); if (peds.includes(k)) peds.splice(peds.indexOf(k), 1); } } }
const hoop = new THREE.Mesh(new THREE.TorusGeometry(11, .7, 8, 28), new THREE.MeshBasicMaterial({ color: 0xffd166, toneMapped: false })); hoop.visible = false;
const ring = new THREE.Mesh(new THREE.TorusGeometry(1.1, .1, 8, 24), new THREE.MeshBasicMaterial({ color: 0xffd166, toneMapped: false })); ring.rotation.x = Math.PI / 2; ring.visible = false;
const bags = [];
function bar(f, color) { const c = $('rob'), i = c.firstElementChild; c.style.display = f === null ? 'none' : 'block'; if (f !== null) i.style.width = clamp(f, 0, 1) * 100 + '%'; i.style.background = color || ''; c.style.borderColor = color || ''; }      // color: avisa de un peligro (si no, la barra verde de siempre)

export { S_, bags, bar, endGang, gang, hoop, place, ring };
