/* Utilidad de unión de geometría estática por material y UVs en metros.
   Reduce las llamadas de dibujo de >200 a <40 manteniendo el detalle completo. */

function normalizaGeo(src, mat4) {
  let g = src.index ? src.toNonIndexed() : src.clone();
  if (mat4) g.applyMatrix4(mat4);
  const pos = g.attributes.position;
  if (!pos) return null;
  if (!g.attributes.normal) g.computeVertexNormals();
  if (!g.attributes.uv) {
    const uvs = new Float32Array(pos.count * 2);
    g.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  }
  return g;
}

function uneGeos(geos) {
  if (!geos.length) return null;
  if (geos.length === 1) return geos[0];
  let total = 0;
  for (const g of geos) total += g.attributes.position.count;
  const pos = new Float32Array(total * 3);
  const nor = new Float32Array(total * 3);
  const uv = new Float32Array(total * 2);
  let off = 0;
  for (const g of geos) {
    const p = g.attributes.position.array;
    const n = g.attributes.normal.array;
    const u = g.attributes.uv.array;
    pos.set(p, off * 3);
    nor.set(n, off * 3);
    uv.set(u, off * 2);
    off += g.attributes.position.count;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  out.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return out;
}

/**
 * Recorre un grupo y fusiona todas las mallas estáticas (no InstancedMesh,
 * no marcadas con userData.noMerge) que compartan exactamente el mismo material.
 */
function fusionaEstaticos(root) {
  root.updateMatrixWorld(true);
  const invRoot = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const grupos = new Map();
  const aQuitar = [];

  root.traverse(obj => {
    if (!obj.isMesh || obj.isInstancedMesh || obj.isSkinnedMesh) return;
    if (obj.userData && obj.userData.noMerge) return;
    if (Array.isArray(obj.material)) return;
    const mat = obj.material;
    if (!mat) return;
    const m = new THREE.Matrix4().multiplyMatrices(invRoot, obj.matrixWorld);
    const norm = normalizaGeo(obj.geometry, m);
    if (!norm) return;
    if (!grupos.has(mat)) grupos.set(mat, []);
    grupos.get(mat).push(norm);
    aQuitar.push(obj);
  });

  for (const obj of aQuitar) {
    if (obj.parent) obj.parent.remove(obj);
  }

  let creadas = 0;
  for (const [mat, geos] of grupos.entries()) {
    const merged = uneGeos(geos);
    if (!merged) continue;
    const mesh = new THREE.Mesh(merged, mat);
    mesh.renderOrder = mat.transparent ? 2 : 0;
    root.add(mesh);
    creadas++;
  }
  return { fusionadas: aQuitar.length, llamadas: creadas };
}

/**
 * Ajusta UVs de un PlaneGeometry de tamaño (w x h) en metros reales.
 * tileM = tamaño del patrón en metros (ej: 0.60 para 4×4 azulejos de 15 cm).
 */
function planoUV(w, h, tileW, tileH = tileW) {
  const geo = new THREE.PlaneGeometry(w, h);
  const uv = geo.attributes.uv;
  const rx = w / tileW, ry = h / tileH;
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, uv.getX(i) * rx, uv.getY(i) * ry);
  }
  uv.needsUpdate = true;
  return geo;
}

/**
 * Ajusta UVs de un BoxGeometry en metros reales según cada cara (triplanar).
 */
function cajaUV(w, h, d, tileW, tileH = tileW) {
  const geo = new THREE.BoxGeometry(w, h, d).toNonIndexed();
  const pos = geo.attributes.position;
  const nor = geo.attributes.normal;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const ax = Math.abs(nor.getX(i));
    const ay = Math.abs(nor.getY(i));
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    if (ay > 0.5) uv.setXY(i, (x + w / 2) / tileW, (z + d / 2) / tileH);
    else if (ax > 0.5) uv.setXY(i, (z + d / 2) / tileW, (y + h / 2) / tileH);
    else uv.setXY(i, (x + w / 2) / tileW, (y + h / 2) / tileH);
  }
  uv.needsUpdate = true;
  return geo;
}

export { cajaUV, fusionaEstaticos, planoUV };
