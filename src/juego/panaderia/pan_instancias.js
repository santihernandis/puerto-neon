/* Carga de panes escaneados CC0/CC-BY con doble nivel de detalle (LOD):
   - Versión detallada (958–1.390 tris) SOLO en la vitrina curva (primer plano).
   - Versión ligera (228–255 tris) en estanterías, cestas y escaparate.
   Mantiene 120–145 piezas a la vista por debajo de 90.000 triángulos dibujados. */
import { seeded } from '../../motor/gfx.js';
import { MOD_BASE, cargaGLB, extraePiezaGLB } from './glb.js';

const CATALOGO_PAN = [
  // Detalle alto (vitrina curva + tabla)
  { id: 'hogaza',        file: 'hogaza_therendercode.glb', len: 0.26 },
  { id: 'croissant',     file: 'croissant_ph.glb',         len: 0.145 },
  { id: 'mollete',       file: 'mollete_scanimat.glb',     len: 0.125 },
  { id: 'artesano',      file: 'bread_bogdanzloy.glb',     len: 0.21 },
  // LOD ligero 228–255 tris (estantería oeste, cestas y escaparate)
  { id: 'hogaza_lod',    file: 'hogaza_lod.glb',           len: 0.27 },
  { id: 'baguette_lod',  file: 'baguette_lod.glb',         len: 0.44 },
  { id: 'artesano_lod',  file: 'artesano_lod.glb',         len: 0.23 },
  { id: 'molde_lod',     file: 'molde_lod.glb',            len: 0.24 },
  { id: 'croissant_lod', file: 'croissant_lod.glb',        len: 0.145 },
  { id: 'mollete_lod',   file: 'mollete_lod.glb',          len: 0.125 },
  { id: 'cereal',        file: 'cereal_leoskateman.glb',   len: 0.22 }, // ya es 338 tris
];

async function cargaCatalogoPan() {
  const mapa = {};
  await Promise.all(CATALOGO_PAN.map(async (item) => {
    try {
      const grp = await cargaGLB(MOD_BASE + item.file, { envMapIntensity: 0.28 });
      const pieza = extraePiezaGLB(grp);
      if (pieza) {
        const horiz = Math.max(pieza.size.x, pieza.size.z, 0.001);
        const s0 = item.len / horiz;
        pieza.geometry.scale(s0, s0, s0);
        pieza.geometry.computeBoundingBox();
        pieza.geometry.translate(0, -pieza.geometry.boundingBox.min.y, 0);
        pieza.material.roughness = Math.max(0.75, Math.min(0.96, pieza.material.roughness || 0.86));
        pieza.material.metalness = 0.0;
        mapa[item.id] = pieza;
      }
    } catch (err) {
      console.warn('No se pudo cargar pan:', item.file, err);
    }
  }));
  return mapa;
}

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
    im.castShadow = false;
    im.receiveShadow = false;
    lista.forEach((p, i) => {
      dummy.position.set(p.x, p.y, p.z);
      dummy.rotation.set(p.rx || 0, p.ry || 0, p.rz || 0);
      const sx = p.sx || p.s || 1;
      const sy = p.sy || p.s || 1;
      const sz = p.sz || p.s || 1;
      dummy.scale.set(sx, sy, sz);
      dummy.updateMatrix();
      im.setMatrixAt(i, dummy.matrix);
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

function generaColocacionesPan(cfg) {
  const r = seeded(193107);
  const res = {
    hogaza: [], croissant: [], mollete: [], artesano: [],
    hogaza_lod: [], baguette_lod: [], artesano_lod: [],
    molde_lod: [], croissant_lod: [], mollete_lod: [], cereal: [],
  };
  const push = (id, x, y, z, o = {}) => {
    res[id].push({
      x, y, z,
      rx: o.rx || 0,
      ry: o.ry !== undefined ? o.ry : (r() - 0.5) * 0.25,
      rz: o.rz || 0,
      s: o.s || (0.90 + r() * 0.18),
      sx: o.sx, sy: o.sy, sz: o.sz,
      tueste: o.tueste !== undefined ? o.tueste : (0.68 + r() * 0.26),
    });
  };

  const { ESTANTE_PA, VITRINA_PA, Z1_PA } = cfg;
  const ex = (ESTANTE_PA.x0 + ESTANTE_PA.x1) / 2;

  /* 1. Estantería oeste (3 baldas MUY llenas y en paralelo, LOD 228–338 tris) */
  const baldas = [0.68, 1.24, 1.78];
  baldas.forEach((by, bi) => {
    const tilt = -0.18;
    const zStart = ESTANTE_PA.z0 + 0.17;
    const zEnd = ESTANTE_PA.z1 - 0.17;
    if (bi === 0) {
      // Balda baja: hogazas, panes de molde y artesanos bien apretados en dos filas irregulares
      const cols = 13;
      const stepZ = (zEnd - zStart) / (cols - 1);
      for (let i = 0; i < cols; i++) {
        const z = zStart + i * stepZ + (r() - 0.5) * 0.04;
        const tp = i % 3 === 0 ? 'hogaza_lod' : i % 3 === 1 ? 'molde_lod' : 'artesano_lod';
        push(tp, ex + 0.13 + (r() - 0.5) * 0.04, by + 0.004, z, {
          rz: tilt, ry: Math.PI / 2 + (r() - 0.5) * 0.36, s: 1.02 + r() * 0.16,
        });
        if (i % 4 !== 2) {
          const dyB = 0.22 * Math.sin(-tilt);
          push(i % 2 === 0 ? 'cereal' : 'hogaza_lod', ex - 0.09, by + 0.03 + dyB, z + (r() - 0.5) * 0.04, {
            rz: tilt, ry: Math.PI / 2 + (r() - 0.5) * 0.32, s: 0.98 + r() * 0.18,
          });
        }
      }
    } else if (bi === 1) {
      // Balda media: barras y baguettes EN PARALELO bien juntas + fila de panes atrás
      const cols = 14;
      const stepZ = (zEnd - zStart) / (cols - 1);
      for (let i = 0; i < cols; i++) {
        const z = zStart + i * stepZ + (r() - 0.5) * 0.015;
        push('baguette_lod', ex + 0.04, by + 0.025, z, {
          rz: tilt, ry: (r() - 0.5) * 0.08, s: 0.96 + r() * 0.12,
        });
      }
      for (let i = 0; i < 8; i++) {
        const z = zStart + 0.06 + i * ((zEnd - zStart - 0.12) / 7);
        const dyB = 0.22 * Math.sin(-tilt);
        push(i % 2 === 0 ? 'molde_lod' : 'cereal', ex - 0.09, by + 0.05 + dyB, z, {
          rz: tilt, ry: Math.PI / 2 + (r() - 0.5) * 0.16, s: 0.95 + r() * 0.15,
        });
      }
    } else {
      // Balda alta: hogazas, cereales y artesanos apretados
      const cols = 10;
      const stepZ = (zEnd - zStart) / (cols - 1);
      for (let i = 0; i < cols; i++) {
        const z = zStart + i * stepZ + (r() - 0.5) * 0.02;
        push(i % 3 === 0 ? 'hogaza_lod' : i % 3 === 1 ? 'cereal' : 'artesano_lod', ex + 0.13, by + 0.005, z, {
          rz: tilt, ry: Math.PI / 2 + (r() - 0.5) * 0.18, s: 0.94 + r() * 0.18,
        });
        const dyB = 0.22 * Math.sin(-tilt);
        push('artesano_lod', ex - 0.08, by + 0.03 + dyB, z + (r() - 0.5) * 0.02, {
          rz: tilt, ry: Math.PI / 2 + (r() - 0.5) * 0.22, s: 0.92 + r() * 0.16,
        });
      }
    }
  });
  // ~62 piezas en la estantería oeste (todas LOD!)

  /* 2. Vitrina curva sobre el mostrador (MODELOS DETALLADOS en primer plano!) */
  const vy0 = VITRINA_PA.y0 + 0.024;
  const vy1 = VITRINA_PA.y0 + 0.29 + 0.024;
  const vz = (VITRINA_PA.z0 + VITRINA_PA.z1) / 2;

  // Nivel bajo (hogazas detalladas + cereales + artesanos + baguettes)
  for (let row = 0; row < 2; row++) {
    const zRow = vz + (row === 0 ? -0.14 : 0.10);
    const n = 7;
    for (let i = 0; i < n; i++) {
      const x = VITRINA_PA.x0 + 0.17 + i * ((VITRINA_PA.x1 - VITRINA_PA.x0 - 0.34) / (n - 1));
      const pool = row === 0 ? ['hogaza', 'cereal', 'artesano', 'molde_lod'] : ['artesano', 'cereal', 'baguette_lod', 'molde_lod'];
      const tp = pool[(i + row) % pool.length];
      push(tp, x + (r() - 0.5) * 0.018, vy0, zRow + (r() - 0.5) * 0.015, {
        ry: (r() - 0.5) * 0.65,
        s: tp === 'baguette_lod' ? 0.78 : (0.90 + r() * 0.16),
        tueste: 0.64 + r() * 0.24,
      });
    }
  }
  // Nivel alto (croissants y molletes detallados bien apretados)
  for (let row = 0; row < 2; row++) {
    const zRow = vz - 0.07 + (row === 0 ? -0.09 : 0.08);
    const n = 9;
    for (let i = 0; i < n; i++) {
      const x = VITRINA_PA.x0 + 0.14 + i * ((VITRINA_PA.x1 - VITRINA_PA.x0 - 0.28) / (n - 1));
      const tp = (i + row) % 3 === 0 ? 'croissant' : (i + row) % 3 === 1 ? 'mollete' : 'artesano';
      push(tp, x + (r() - 0.5) * 0.012, vy1, zRow + (r() - 0.5) * 0.012, {
        ry: (r() - 0.5) * 0.85,
        s: tp === 'artesano' ? (0.58 + r() * 0.12) : (0.90 + r() * 0.16),
        tueste: 0.68 + r() * 0.24,
      });
    }
  }
  // 32 piezas detalladas en vitrina

  /* 3. Cestas de mimbre llenas: 8–9 BARRAS / BAGUETTES DE PIE claramente visibles sobre el borde */
  const cestasPos = [
    { x: -1.46, y: 0.27, z: -0.46, n: 9, rad: 0.068 },
    { x: -1.85, y: 0.25, z: 0.35,  n: 8, rad: 0.062 },
    { x: 2.20,  y: 0.26, z: -1.40, n: 8, rad: 0.064 },
  ];
  cestasPos.forEach(c => {
    for (let i = 0; i < c.n; i++) {
      const ang = (i / c.n) * Math.PI * 2 + r() * 0.22;
      const dist = c.rad * (0.28 + (i % 2) * 0.48);
      const bx = c.x + Math.cos(ang) * dist;
      const bz = c.z + Math.sin(ang) * dist;
      const tiltX = Math.sin(ang) * (0.06 + (i % 2) * 0.05);
      const tiltZ = -Math.cos(ang) * (0.06 + (i % 2) * 0.05);
      push('baguette_lod', bx, c.y + (i % 3) * 0.028, bz, {
        rx: tiltX,
        rz: Math.PI / 2 + tiltZ,
        ry: r() * Math.PI,
        sx: 0.94 + r() * 0.14,
        sy: 0.78,
        sz: 0.78,
        tueste: 0.70 + r() * 0.22,
      });
    }
  });
  // 20 baguettes de pie (LOD!)

  /* 4. Peana del escaparate sur (LOD!) */
  const winZ = Z1_PA - 0.32;
  for (let i = 0; i < 6; i++) {
    const x = -2.28 + i * 0.24;
    const tp = i % 3 === 0 ? 'hogaza_lod' : i % 3 === 1 ? 'artesano_lod' : 'molde_lod';
    push(tp, x, 0.635, winZ - 0.08 + (r() - 0.5) * 0.03, { ry: (r() - 0.5) * 0.5, s: 0.92 + r() * 0.14 });
  }
  for (let i = 0; i < 6; i++) {
    const x = -2.24 + i * 0.23;
    const tp = i % 2 === 0 ? 'croissant_lod' : 'mollete_lod';
    push(tp, x, 0.635, winZ + 0.11 + (r() - 0.5) * 0.02, { ry: (r() - 0.5) * 0.8, s: 0.94 + r() * 0.15 });
  }
  push('baguette_lod', -1.65, 0.64, winZ + 0.01, { ry: 0.22, s: 0.98 });
  push('baguette_lod', -1.58, 0.64, winZ - 0.02, { ry: -0.16, s: 0.95 });
  // 14 piezas en escaparate (LOD!)

  /* 5. Tabla de cortar sobre el mostrador */
  push('hogaza', 1.38, 1.045, -0.52, { ry: 0.35, s: 0.98 });
  push('baguette_lod', 1.44, 1.025, -0.22, { ry: 0.18, s: 0.86 });

  // Total: ~62 + 32 + 20 + 14 + 2 = ~130 piezas visibles!
  return res;
}

export { cargaCatalogoPan, creaInstanciasPan, generaColocacionesPan };
