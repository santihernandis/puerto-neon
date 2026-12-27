/* Comercios de calle que se abren al pasar por su puerta: interior generado según tipo y cargado solo al entrar. */
import { COMERCIO_DE_LOCAL, TIPOS_COMERCIO } from '../contenido/comercios.js';
import { bx, glow, lin, mat, seeded, std } from '../motor/gfx.js';
import { cristalCalle } from '../motor/luz_sala.js';
import { floorTex } from './world.js';

const COMERCIOS = [];
const OX_COMERCIO = 6400;

function registraComercio(indiceLocal, x, z, nx, nz) {
  const tipo = COMERCIO_DE_LOCAL[indiceLocal];
  if (!tipo) return;
  for (let i = 0; i < COMERCIOS.length; i++) {
    if (Math.hypot(COMERCIOS[i].x - x, COMERCIOS[i].z - z) < 4.5) return;
  }
  const def = TIPOS_COMERCIO[tipo];
  const n = COMERCIOS.length;
  const name = def.nombres[n % def.nombres.length];
  COMERCIOS.push({ id: 'com_' + n, tipo, name, x, z, nx, nz, semilla: n + 1 });
}

function cercaComercio(p) {
  let mejor = null, dMin = 3.2;
  for (let i = 0; i < COMERCIOS.length; i++) {
    const c = COMERCIOS[i];
    const d = Math.hypot(c.x - p.x, c.z - p.z);
    if (d < dMin) { dMin = d; mejor = c; }
  }
  return mejor;
}

const techoTono = c => '#' + new THREE.Color(c).lerp(new THREE.Color('#d8d2c6'), .45).multiplyScalar(.8).getHexString();

function construyeComercio(pl, scene) {
  const def = TIPOS_COMERCIO[pl.tipo] || TIPOS_COMERCIO.ultramarinos;
  const r = seeded(300 + (pl.semilla || 1) * 19);
  const ox = OX_COMERCIO, oz = 0, [W, D] = def.tam;
  const g = new THREE.Group(); g.position.set(ox, 0, oz); scene.add(g); g.userData.local = true; g.userData.comercio = true;

  bx(g, 0, -.52, 0, W, 1, D, '#3a342f');
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(W, D), std({ map: floorTex(def.suelo, def.colores[0]), roughness: .4 }, .6));
  fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; g.add(fl);
  for (const [x, z, w, d] of [[0, -D / 2 + .06, W, .12], [-W / 2 + .06, 0, .12, D], [W / 2 - .06, 0, .12, D]]) {
    bx(g, x, .14, z, w, .28, d, '#e9e4da');
    bx(g, x, 4.12, z, w, .16, d, '#e9e4da');
  }
  const wall = (x, z, ry, len) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(len, 4.2), mat(def.colores[1]));
    m.position.set(x, 2.1, z); m.rotation.y = ry; m.receiveShadow = true; g.add(m);
  };
  wall(0, -D / 2, 0, W); wall(0, D / 2, Math.PI, W); wall(-W / 2, 0, Math.PI / 2, D); wall(W / 2, 0, -Math.PI / 2, D);
  const techo = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshLambertMaterial({ color: lin(techoTono(def.colores[1])) }));
  techo.position.y = 4.2; techo.rotation.x = Math.PI / 2; g.add(techo);

  const focos = [{ x: 0, y: 1.6, z: D / 2 - .3, i: 5, dia: true, al: 10 }];
  const [tono, fuerza] = def.luz;
  for (const x of [-W / 4, W / 4]) {
    bx(g, x, 4.14, -.4, 1.4, .08, .5, '#8a8d8c');
    bx(g, x, 4.09, -.4, 1.25, .04, .38, glow(tono));
    focos.push({ x, y: 3.9, z: -.4, c: tono, i: 15 * fuerza });
  }
  {
    const p = cristalCalle();
    bx(g, 0, 1.25, D / 2 - .04, 2.5, 2.5, .06, '#3a2a20');
    for (const s of [-1, 1]) bx(g, s * .58, 1.3, D / 2 - .09, 1.0, 2.1, .04, p);
  }
  bx(g, 0, .03, D / 2 - .55, 2.8, .05, 1.1, '#2b3a40');
  bx(g, 0, .04, D / 2 - .1, 2.8, .06, .12, glow('#3ee6e0'));

  const boxes = [];
  const furn = (x, z, w, h, d, c, y) => {
    bx(g, x, y === undefined ? h / 2 : y, z, w, h, d, c);
    if (y === undefined) boxes.push({ x0: ox + x - w / 2, x1: ox + x + w / 2, z0: z - d / 2, z1: z + d / 2, h });
  };

  // Mostrador principal al fondo
  furn(0, -3.1, 5.6, 1.1, 1.1, pl.tipo === 'farmacia' ? '#e8efec' : '#5a3d2b');
  bx(g, 0, 1.14, -3.1, 5.85, .08, 1.26, pl.tipo === 'farmacia' ? '#b8e0d2' : '#d8d2c6');

  // Mobiliario generado según el tipo de comercio
  if (pl.tipo === 'ultramarinos') {
    const pal = ['#c94f5d', '#e0b44a', '#4d7a9a', '#5f7f3c', '#d8d2c6'];
    for (const s of [-1, 1]) {
      furn(s * (W / 2 - .75), -.2, .9, 2.6, 6.2, '#6b4a2b');
      for (let k = 0; k < 5; k++) for (let h = 0; h < 3; h++) {
        bx(g, s * (W / 2 - 1.15), .65 + h * .75, -2.4 + k * 1.1, .28, .42, .52, pal[((k + h + (r() * 5 | 0)) % pal.length)]);
      }
    }
    furn(-2.1, -2.0, .7, .65, .7, '#c7b28a'); furn(-1.3, -2.0, .65, .55, .65, '#b89f74');
  } else if (pl.tipo === 'farmacia') {
    for (const s of [-1, 1]) {
      furn(s * (W / 2 - .7), -.2, .85, 2.7, 6.4, '#f0f5f3');
      for (let k = 0; k < 5; k++) bx(g, s * (W / 2 - 1.14), 1.4, -2.4 + k * 1.1, .06, 2.1, .85, '#d6ebe2');
    }
    bx(g, 0, 2.75, -D / 2 + .12, .45, 1.4, .12, glow('#38b878'));
    bx(g, 0, 2.75, -D / 2 + .12, 1.4, .45, .12, glow('#38b878'));
    focos.push({ x: 0, y: 2.75, z: -D / 2 + .5, c: '#7dffba', i: 2.5 });
  } else if (pl.tipo === 'libreria') {
    const lomos = ['#8c2f2f', '#2f5f8a', '#c79a3a', '#4d7a5a', '#6b4a7a', '#d8cfc0'];
    for (const s of [-1, 1]) {
      furn(s * (W / 2 - .65), -.2, .8, 3.0, 7.2, '#4e3422');
      for (let k = 0; k < 7; k++) for (let h = 0; h < 4; h++) {
        bx(g, s * (W / 2 - 1.04), .55 + h * .65, -3.0 + k * .96, .22, .42, .72, lomos[(k + h + (pl.semilla || 0)) % lomos.length]);
      }
    }
    furn(0, 1.2, 2.8, .85, 1.4, '#5a3a24');
    for (let k = -1; k <= 1; k++) bx(g, k * .8, .98, 1.2, .45, .22, .35, lomos[(k + 3) % lomos.length]);
  } else if (pl.tipo === 'fruteria') {
    const frutas = ['#e8832a', '#c93838', '#5f9c3a', '#e8c93a', '#7c4d8a'];
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) {
      const z = -2.0 + k * 1.75;
      furn(s * (W / 2 - 1.25), z, 1.4, .85, 1.35, '#8a623c');
      bx(g, s * (W / 2 - 1.25), .96, z, 1.15, .26, 1.1, frutas[(k + (s > 0 ? 2 : 0)) % frutas.length]);
    }
    bx(g, 0, 3.2, -D / 2 + .12, 5.4, .7, .12, '#4f7f34');
  } else if (pl.tipo === 'peluqueria') {
    for (const s of [-1, 1]) for (let k = 0; k < 2; k++) {
      const z = -1.2 + k * 2.8;
      bx(g, s * (W / 2 - .12), 2.1, z, .08, 1.8, 1.3, '#cfe0ea');
      bx(g, s * (W / 2 - .16), 3.05, z, .08, .12, 1.3, glow('#fff0d8'));
      furn(s * (W / 2 - 1.55), z, .85, .95, .85, '#2b242c');
      bx(g, s * (W / 2 - 1.55), .65, z, .68, .16, .68, '#b84a7a');
    }
  } else if (pl.tipo === 'floristeria') {
    const flores = ['#ff5964', '#ffd166', '#c77dff', '#ff8c42', '#fff4e6'];
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) {
      const z = -2.0 + k * 1.75;
      furn(s * (W / 2 - 1.2), z, 1.2, .75, 1.2, '#7d5a3c');
      bx(g, s * (W / 2 - 1.2), .95, z, .9, .3, .9, '#4d7a3c');
      bx(g, s * (W / 2 - 1.2), 1.22, z, .65, .28, .65, flores[(k + (s > 0 ? 1 : 0)) % flores.length]);
    }
    furn(0, 1.1, 2.2, .9, 1.2, '#6b4a2b');
    bx(g, 0, 1.15, 1.1, .9, .4, .6, '#ff5964');
  } else if (pl.tipo === 'panaderia') {
    for (const s of [-1, 1]) {
      furn(s * (W / 2 - .75), -.2, .9, 2.4, 5.8, '#7a5230');
      for (let k = 0; k < 4; k++) bx(g, s * (W / 2 - 1.12), 1.35, -2.0 + k * 1.3, .32, .24, .75, '#d99a4e');
    }
    bx(g, 0, 1.8, -D / 2 + .25, 3.2, 2.2, .45, '#8c4a32');
    bx(g, 0, 1.6, -D / 2 + .5, 1.8, .8, .08, glow('#ff9b42'));
    focos.push({ x: 0, y: 1.6, z: -D / 2 + .8, c: '#ff9b42', i: 3.5 });
  } else {
    // taberna_barrio y cafeteria
    for (const x of [-4.2, 4.2]) for (const z of [-.5, 2.5]) {
      bx(g, x, .8, z, 1.4, .08, 1.4, '#6b4227');
      furn(x, z, .28, .8, .28, '#3b2416');
      for (const s of [-.95, .95]) furn(x + s, z, .42, .48, .42, '#5a3a24');
    }
    bx(g, 0, 2.7, -D / 2 + .14, 5.2, 1.1, .1, '#1c2420');
    bx(g, 0, 2.7, -D / 2 + .2, 4.4, .18, .04, glow('#ffd166'));
  }

  return {
    id: pl.id, tipo: pl.tipo, g, ox, oz, W, D, boxes, focos, quietos: [],
    dinamico: true, accion: def.accion, clerkShirt: def.camisa,
  };
}

function sueltaComercio(r, scene) {
  if (!r || !r.g) return;
  scene.remove(r.g);
  r.g.traverse(o => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) {
      if (Array.isArray(o.material)) o.material.forEach(m => m.dispose && m.dispose());
      else if (o.material.dispose) o.material.dispose();
    }
  });
}

export { cercaComercio, construyeComercio, registraComercio, sueltaComercio };
