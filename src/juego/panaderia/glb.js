/* Lector GLB binario minimalista en ES6 puro (sin dependencias externas).
   Compatible directamente con librerias/three.min.js (sin GLTFLoader). */
const MOD_BASE = new URL('../../../panaderia/modelos/', import.meta.url).href;

function leerAccessor(gltf, bin, idx) {
  const acc = gltf.accessors[idx];
  const bv = gltf.bufferViews[acc.bufferView];
  const compCount = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 }[acc.type] || 1;
  const offset = (bv.byteOffset || 0) + (acc.byteOffset || 0);
  const stride = bv.byteStride || 0;
  const count = acc.count;

  const makeView = (TypedArr, size) => {
    if (!stride || stride === compCount * size) {
      return new TypedArr(bin, offset, count * compCount).slice();
    }
    const out = new TypedArr(count * compCount);
    const dv = new DataView(bin, offset);
    for (let i = 0; i < count; i++) {
      for (let c = 0; c < compCount; c++) {
        const bo = i * stride + c * size;
        if (TypedArr === Float32Array) out[i * compCount + c] = dv.getFloat32(bo, true);
        else if (TypedArr === Uint16Array) out[i * compCount + c] = dv.getUint16(bo, true);
        else if (TypedArr === Uint32Array) out[i * compCount + c] = dv.getUint32(bo, true);
        else out[i * compCount + c] = dv.getUint8(bo);
      }
    }
    return out;
  };

  if (acc.componentType === 5126) return { data: makeView(Float32Array, 4), itemSize: compCount };
  if (acc.componentType === 5123) return { data: makeView(Uint16Array, 2), itemSize: compCount };
  if (acc.componentType === 5125) return { data: makeView(Uint32Array, 4), itemSize: compCount };
  if (acc.componentType === 5121) return { data: makeView(Uint8Array, 1), itemSize: compCount };
  throw new Error('componentType no soportado: ' + acc.componentType);
}

async function decodificaTextura(gltf, bin, texIdx, isSRGB) {
  if (texIdx === undefined || !gltf.textures || !gltf.textures[texIdx]) return null;
  const texDef = gltf.textures[texIdx];
  const imgDef = gltf.images && gltf.images[texDef.source];
  if (!imgDef) return null;

  let url;
  let revoke = false;
  if (imgDef.bufferView !== undefined) {
    const bv = gltf.bufferViews[imgDef.bufferView];
    const bytes = new Uint8Array(bin, bv.byteOffset || 0, bv.byteLength);
    const blob = new Blob([bytes], { type: imgDef.mimeType || 'image/jpeg' });
    url = URL.createObjectURL(blob);
    revoke = true;
  } else if (imgDef.uri) {
    url = imgDef.uri;
  } else {
    return null;
  }

  return new Promise(resolve => {
    const loader = new THREE.TextureLoader();
    loader.load(url, tex => {
      if (revoke) URL.revokeObjectURL(url);
      tex.flipY = false; // convención glTF
      tex.encoding = isSRGB ? THREE.sRGBEncoding : THREE.LinearEncoding;
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.needsUpdate = true;
      resolve(tex);
    }, undefined, () => {
      if (revoke) URL.revokeObjectURL(url);
      resolve(null);
    });
  });
}

async function parseGLB(arrayBuffer, opts = {}) {
  const dv = new DataView(arrayBuffer);
  if (dv.getUint32(0, true) !== 0x46546C67) throw new Error('No es un archivo GLB válido');
  const totalLen = dv.getUint32(8, true);
  let pos = 12, gltf = null, bin = null;
  while (pos < totalLen) {
    const chunkLen = dv.getUint32(pos, true);
    const chunkType = dv.getUint32(pos + 4, true);
    const chunkStart = pos + 8;
    if (chunkType === 0x4E4F534A) {
      const txt = new TextDecoder().decode(new Uint8Array(arrayBuffer, chunkStart, chunkLen));
      gltf = JSON.parse(txt);
    } else if (chunkType === 0x004E4942) {
      bin = arrayBuffer.slice(chunkStart, chunkStart + chunkLen);
    }
    pos = chunkStart + chunkLen;
  }
  if (!gltf || !bin) throw new Error('GLB incompleto');

  // Cargar materiales
  const mats = [];
  for (const mDef of (gltf.materials || [])) {
    const pbr = mDef.pbrMetallicRoughness || {};
    const c = pbr.baseColorFactor || [1, 1, 1, 1];
    const map = pbr.baseColorTexture ? await decodificaTextura(gltf, bin, pbr.baseColorTexture.index, true) : null;
    const normalMap = mDef.normalTexture ? await decodificaTextura(gltf, bin, mDef.normalTexture.index, false) : null;
    const mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(c[0], c[1], c[2]),
      map: map || null,
      normalMap: normalMap || null,
      roughness: pbr.roughnessFactor !== undefined ? pbr.roughnessFactor : 0.72,
      metalness: pbr.metallicFactor !== undefined ? pbr.metallicFactor : 0.0,
      transparent: (mDef.alphaMode === 'BLEND') || c[3] < 0.99,
      opacity: c[3],
      side: mDef.doubleSided ? THREE.DoubleSide : THREE.FrontSide,
      envMapIntensity: opts.envMapIntensity !== undefined ? opts.envMapIntensity : 0.65,
    });
    mats.push(mat);
  }
  if (!mats.length) {
    mats.push(new THREE.MeshStandardMaterial({ color: 0xcccccc, roughness: 0.7 }));
  }

  // Construir primitivas como mallas
  const meshesCache = [];
  for (const meshDef of (gltf.meshes || [])) {
    const grp = new THREE.Group();
    for (const prim of (meshDef.primitives || [])) {
      const geo = new THREE.BufferGeometry();
      if (prim.attributes.POSITION !== undefined) {
        const a = leerAccessor(gltf, bin, prim.attributes.POSITION);
        geo.setAttribute('position', new THREE.BufferAttribute(a.data, a.itemSize));
      }
      if (prim.attributes.NORMAL !== undefined) {
        const a = leerAccessor(gltf, bin, prim.attributes.NORMAL);
        geo.setAttribute('normal', new THREE.BufferAttribute(a.data, a.itemSize));
      } else {
        geo.computeVertexNormals();
      }
      if (prim.attributes.TEXCOORD_0 !== undefined) {
        const a = leerAccessor(gltf, bin, prim.attributes.TEXCOORD_0);
        geo.setAttribute('uv', new THREE.BufferAttribute(a.data, a.itemSize));
      }
      if (prim.indices !== undefined) {
        const idx = leerAccessor(gltf, bin, prim.indices);
        geo.setIndex(new THREE.BufferAttribute(idx.data, 1));
      }
      const mat = prim.material !== undefined ? mats[prim.material] : mats[0];
      grp.add(new THREE.Mesh(geo, mat));
    }
    meshesCache.push(grp);
  }

  // Construir jerarquía de nodos
  const nodos = (gltf.nodes || []).map(nDef => {
    const g = new THREE.Group();
    if (nDef.matrix) {
      g.matrixAutoUpdate = false;
      g.matrix.fromArray(nDef.matrix);
    } else {
      if (nDef.translation) g.position.fromArray(nDef.translation);
      if (nDef.rotation) g.quaternion.fromArray(nDef.rotation);
      if (nDef.scale) g.scale.fromArray(nDef.scale);
    }
    if (nDef.mesh !== undefined && meshesCache[nDef.mesh]) {
      g.add(meshesCache[nDef.mesh].clone(true));
    }
    return g;
  });
  (gltf.nodes || []).forEach((nDef, i) => {
    if (nDef.children) nDef.children.forEach(ch => nodos[i].add(nodos[ch]));
  });

  const root = new THREE.Group();
  const sceneIdx = gltf.scene !== undefined ? gltf.scene : 0;
  const scDef = (gltf.scenes && gltf.scenes[sceneIdx]) || null;
  if (scDef && scDef.nodes) scDef.nodes.forEach(ni => root.add(nodos[ni]));
  else nodos.forEach(n => { if (!n.parent) root.add(n); });

  return root;
}

async function cargaGLB(url, opts = {}) {
  const res = await fetch(url);
  if (!res.ok) throw new Error('Error cargando GLB ' + url + ': ' + res.status);
  const buf = await res.arrayBuffer();
  return parseGLB(buf, opts);
}

/**
 * Extrae una única geometría y material (normalizada y con base en y=0)
 * para usarla directamente en THREE.InstancedMesh.
 */
function extraePiezaGLB(group) {
  group.updateMatrixWorld(true);
  let best = null;
  group.traverse(o => { if (o.isMesh && !best) best = o; });
  if (!best) return null;
  const geo = best.geometry.clone();
  geo.applyMatrix4(best.matrixWorld);
  geo.computeBoundingBox();
  const box = geo.boundingBox;
  const cx = (box.min.x + box.max.x) / 2;
  const cz = (box.min.z + box.max.z) / 2;
  geo.translate(-cx, -box.min.y, -cz);
  geo.computeBoundingBox();
  return { geometry: geo, material: best.material, size: geo.boundingBox.getSize(new THREE.Vector3()) };
}

export { MOD_BASE, cargaGLB, extraePiezaGLB, parseGLB };
