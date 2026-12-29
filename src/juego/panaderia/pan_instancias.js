/* Carga de los 9 panes escaneados CC0/CC-BY (Poly Haven + Objaverse)
   y colocación masiva con THREE.InstancedMesh (120–180 piezas en ~9 llamadas de dibujo). */
import { seeded } from '../../motor/gfx.js';
import { cargaGLB, extraePiezaGLB } from './glb.js';

const MOD_BASE = new URL('./modelos/', import.meta.url).href;

// Catálogo: id, archivo GLB, tamaño objetivo en el eje mayor (metros)
const CATALOGO_PAN = [
  { id: 'hogaza',     file: 'hogaza_therendercode.glb', len: 0.28 },
  { id: 'baguette',   file: 'baguette_okajima.glb',     len: 0.46 },
  { id: 'croissant',  file: 'croissant_ph.glb',         len: 0.145 },
  { id: 'mollete',    file: 'mollete_scanimat.glb',     len: 0.125 },
  { id: 'bollo',      file: 'bollo_okajima.glb',        len: 0.115 },
  { id: 'molde',      file: 'pan_molde_igrodev.glb',    len: 0.24 },
  { id: 'cereal',     file: 'cereal_leoskateman.glb',   len: 0.22 },
  { id: 'artesano',   file: 'bread_bogdanzloy.glb',     len: 0.23 },
  { id: 'panecillos', file: 'panecillos_ph.glb',        len: 0.30 },
];

async function cargaCatalogoPan() {
  const mapa = {};
  await Promise.all(CATALOGO_PAN.map(async (item) => {
    try {
      const grp = await cargaGLB(MOD_BASE + item.file, { envMapIntensity: 0.32 });
      const pieza = extraePiezaGLB(grp);
      if (pieza) {
        const horiz = Math.max(pieza.size.x, pieza.size.z, 0.001);
        const s0 = item.len / horiz;
        pieza.geometry.scale(s0, s0, s0);
        pieza.geometry.computeBoundingBox();
        // Asegurar base exactamente en y = 0 después de escalar
        pieza.geometry.translate(0, -pieza.geometry.boundingBox.min.y, 0);
        // Asegurar que la pieza es ligeramente mate como corteza real
        pieza.material.roughness = Math.max(0.72, Math.min(0.95, pieza.material.roughness || 0.85));
        pieza.material.metalness = 0.0;
        mapa[item.id] = pieza;
      }
    } catch (err) {
      console.warn('No se pudo cargar pan:', item.file, err);
    }
  }));
  return mapa;
}

/**
 * Crea instancias a partir de una lista de colocaciones por id:
 *   colocaciones = { hogaza: [{x,y,z,rx,ry,rz,s,tueste}, ...], ... }
 * Devuelve { totalPiezas, llamadas, grupo }.
 */
function creaInstanciasPan(catalogo, colocaciones) {
  const grupo = new THREE.Group();
  const dummy = new THREE.Object3D();
  const col = new THREE.Color();
  let totalPiezas = 0, llamadas = 0;

  for (const [id, lista] of Object.entries(colocaciones)) {
    const pieza = catalogo[id];
    if (!pieza || !lista || !lista.length) continue;
    const im = new THREE.InstancedMesh(pieza.geometry, pieza.material, lista.length);
    im.userData.noMerge = true;
    lista.forEach((p, i) => {
      dummy.position.set(p.x, p.y, p.z);
      dummy.rotation.set(p.rx || 0, p.ry || 0, p.rz || 0);
      const sx = (p.sx || p.s || 1);
      const sy = (p.sy || p.s || 1);
      const sz = (p.sz || p.s || 1);
      dummy.scale.set(sx, sy, sz);
      dummy.updateMatrix();
      im.setMatrixAt(i, dummy.matrix);
      // Variación sutil de tueste dorado (evita panes lavados/pálidos bajo la vitrina)
      const t = p.tueste !== undefined ? p.tueste : 0.86;
      col.setRGB(
        Math.min(1.0, t * 0.96),
        Math.min(0.92, t * 0.80),
        Math.min(0.80, t * 0.62)
      );
      im.setColorAt(i, col);
    });
    im.instanceMatrix.needsUpdate = true;
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
    grupo.add(im);
    totalPiezas += lista.length;
    llamadas++;
  }
  return { totalPiezas, llamadas, grupo };
}

/**
 * Genera el llenado completo de panadería a primera hora (120–180 piezas):
 *   - Estantería oeste (3 baldas inclinadas llenas de hogazas, panes de molde, barras y chapatas)
 *   - Vitrina curva de dos niveles (abarrotada de bollería, croissants, bollos, molletes y panes)
 *   - Cestas de mimbre con barras/baguettes DE PIE apretadas (suelo + esquina mostrador)
 *   - Peana del escaparate sur con surtido generoso
 */
function generaColocacionesPan(cfg) {
  const r = seeded(193107);
  const res = {
    hogaza: [], baguette: [], croissant: [], mollete: [],
    bollo: [], molde: [], cereal: [], artesano: [], panecillos: [],
  };
  const push = (id, x, y, z, o = {}) => {
    res[id].push({
      x, y, z,
      rx: o.rx || 0,
      ry: o.ry !== undefined ? o.ry : (r() - 0.5) * 0.35,
      rz: o.rz || 0,
      s: o.s || (0.88 + r() * 0.24),
      tueste: o.tueste !== undefined ? o.tueste : (0.68 + r() * 0.28),
    });
  };

  const { ESTANTE_PA, VITRINA_PA, Z1_PA } = cfg;
  const ex = (ESTANTE_PA.x0 + ESTANTE_PA.x1) / 2;

  /* 1. Estantería oeste (3 baldas inclinadas, llenas en doble fondo!) */
  const baldas = [0.68, 1.24, 1.78];
  baldas.forEach((by, bi) => {
    const tilt = -0.18;
    const zStart = ESTANTE_PA.z0 + 0.19;
    const zEnd = ESTANTE_PA.z1 - 0.19;
    const cols = 9;
    const stepZ = (zEnd - zStart) / (cols - 1);
    for (let i = 0; i < cols; i++) {
      const z = zStart + i * stepZ + (r() - 0.5) * 0.025;
      const tpF = bi === 0
        ? (i % 3 === 0 ? 'hogaza' : i % 3 === 1 ? 'cereal' : 'artesano')
        : bi === 1
          ? (i % 2 === 0 ? 'molde' : 'artesano')
          : (i % 3 === 0 ? 'hogaza' : i % 3 === 1 ? 'cereal' : 'molde');
      const oxF = ex + 0.14;
      push(tpF, oxF, by + 0.005, z, {
        rz: tilt,
        ry: Math.PI / 2 + (r() - 0.5) * 0.38,
        s: 0.90 + r() * 0.22,
      });
      const tpB = bi === 0 ? 'artesano' : bi === 1 ? 'hogaza' : 'cereal';
      const oxB = ex - 0.08;
      const dyB = (oxF - oxB) * Math.sin(-tilt);
      push(tpB, oxB, by + 0.04 + dyB, z + (r() - 0.5) * 0.03, {
        rz: tilt,
        ry: Math.PI / 2 + (r() - 0.5) * 0.48,
        s: 0.86 + r() * 0.22,
      });
    }
  });
  // ~54 piezas en la estantería oeste

  /* 2. Vitrina curva sobre el mostrador (2 niveles MUY surtidos) */
  const vy0 = VITRINA_PA.y0 + 0.02;
  const vy1 = VITRINA_PA.y0 + 0.29 + 0.02;
  const vz = (VITRINA_PA.z0 + VITRINA_PA.z1) / 2;

  // Nivel bajo de la vitrina
  for (let row = 0; row < 2; row++) {
    const zRow = vz + (row === 0 ? -0.14 : 0.10);
    const n = row === 0 ? 7 : 8;
    for (let i = 0; i < n; i++) {
      const x = VITRINA_PA.x0 + 0.18 + i * ((VITRINA_PA.x1 - VITRINA_PA.x0 - 0.36) / (n - 1));
      const pool = row === 0 ? ['hogaza', 'cereal', 'artesano', 'molde'] : ['mollete', 'artesano', 'cereal', 'panecillos'];
      const tp = pool[(i + row) % pool.length];
      push(tp, x + (r() - 0.5) * 0.02, vy0, zRow + (r() - 0.5) * 0.02, {
        ry: (r() - 0.5) * 0.9,
        s: 0.88 + r() * 0.22,
        tueste: 0.62 + r() * 0.24,
      });
    }
  }
  // Nivel alto de la vitrina (croissants, molletes y panes artesanos apoyados de plano)
  for (let row = 0; row < 2; row++) {
    const zRow = vz - 0.07 + (row === 0 ? -0.09 : 0.08);
    const n = row === 0 ? 9 : 10;
    for (let i = 0; i < n; i++) {
      const x = VITRINA_PA.x0 + 0.14 + i * ((VITRINA_PA.x1 - VITRINA_PA.x0 - 0.28) / (n - 1));
      const tp = (i + row) % 3 === 0 ? 'croissant' : (i + row) % 3 === 1 ? 'mollete' : 'artesano';
      push(tp, x + (r() - 0.5) * 0.015, vy1, zRow + (r() - 0.5) * 0.015, {
        ry: (r() - 0.5) * 0.9,
        s: tp === 'artesano' ? (0.58 + r() * 0.14) : (0.88 + r() * 0.20),
        tueste: 0.68 + r() * 0.24,
      });
    }
  }
  // ~34 piezas en la vitrina

  /* 3. Cestas de mimbre con BARRAS / BAGUETTES DE PIE apretadas dentro del borde */
  const cestasPos = [
    { x: -1.46, y: 0.18, z: -0.46, n: 10, rad: 0.068 },
    { x: -1.85, y: 0.17, z: 0.35,  n: 9,  rad: 0.062 },
    { x: 2.20,  y: 0.18, z: -1.40, n: 9,  rad: 0.064 },
  ];
  cestasPos.forEach(c => {
    for (let i = 0; i < c.n; i++) {
      const ang = (i / c.n) * Math.PI * 2 + r() * 0.25;
      const dist = c.rad * (0.22 + r() * 0.65);
      const bx = c.x + Math.cos(ang) * dist;
      const bz = c.z + Math.sin(ang) * dist;
      // Inclinación suave hacia fuera sin perforar las paredes de mimbre
      const tiltX = Math.sin(ang) * (0.06 + r() * 0.08);
      const tiltZ = -Math.cos(ang) * (0.06 + r() * 0.08);
      push('baguette', bx, c.y + 0.04, bz, {
        rx: tiltX,
        rz: Math.PI / 2 + tiltZ,
        ry: r() * Math.PI,
        s: 0.98 + r() * 0.18,
        tueste: 0.72 + r() * 0.22,
      });
    }
  });
  // ~28 baguettes de pie

  /* 4. Peana del escaparate sur */
  const winZ = Z1_PA - 0.32;
  for (let i = 0; i < 6; i++) {
    const x = -2.26 + i * 0.24;
    const tp = i % 3 === 0 ? 'hogaza' : i % 3 === 1 ? 'artesano' : 'molde';
    push(tp, x, 0.635, winZ - 0.08 + (r() - 0.5) * 0.04, { ry: (r() - 0.5) * 0.8, s: 0.92 + r() * 0.18 });
  }
  for (let i = 0; i < 7; i++) {
    const x = -2.30 + i * 0.21;
    const tp = i % 2 === 0 ? 'croissant' : 'mollete';
    push(tp, x, 0.635, winZ + 0.11 + (r() - 0.5) * 0.03, { ry: (r() - 0.5) * 1.1, s: 0.95 + r() * 0.18 });
  }
  push('baguette', -1.65, 0.64, winZ + 0.01, { ry: 0.24, s: 1.05 });
  push('baguette', -1.58, 0.64, winZ - 0.02, { ry: -0.18, s: 1.0 });
  // +15 piezas en escaparate

  /* 5. Tabla de cortar sobre el mostrador */
  push('hogaza', 1.38, 1.045, -0.52, { ry: 0.35, s: 1.02 });
  push('baguette', 1.44, 1.025, -0.22, { ry: 0.18, s: 0.88 });

  // Total: 54 + 34 + 28 + 15 + 2 = ~133 piezas (exactamente en el rango 120–180!)
  return res;
}

export { cargaCatalogoPan, creaInstanciasPan, generaColocacionesPan };
