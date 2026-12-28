/* Revisión numérica y fotográfica del mapa por zonas.
 * Uso: node herramientas/analisis/revisa_mapa.js <zona> [--fotos] [--max-sosp=N]
 * Zonas: sol, latina, granvia, cibeles, prado, retiro, palacio, azoteas, afueras
 * No toca src/. Genera sospechosos en salida/mapa_<zona>.json y capturas opcionales.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { abrir, SALIDA } = require('../pruebas/navegador');

const ZONAS = {
  sol: {
    nombre: 'Sol y calle Mayor',
    caja: { x0: -490, x1: -100, z0: -90, z1: 95 },
    paseo: [
      [-172, -29.5], // SOL
      [-187, -27], [-202, -25], [-217, -23], [-232, -21], [-247, -19], [-262, -17.5], // Calle Mayor peatonal
      [-277, -17.5], // MAY
      [-300, -12], [-322, -6], [-345, -1], [-367, 3.5], // MAY -> VIL
      [-395, 12], [-423, 21], [-451, 30], [-479.5, 38], // VIL -> ALM
      [-202, 2], [-202, -12], [-178, -48], // Correos y solPlaza
      [-283, 45.5], [-265, 45.5], [-301, 45.5], [-283, 28], [-283, 62], // Plaza Mayor
      [-368.5, 42.5], [-352, 42.5], // Mercado
      [-200, -40], [-235, -45], [-280, -52], [-325, -64], [-367, -77.5], // Arenal SOL -> OPE
    ],
    paso: 10,
  },
  latina: { nombre: 'La Latina', caja: { x0: -480, x1: -150, z0: 85, z1: 310 }, paseo: [], paso: 14 },
  granvia: { nombre: 'Gran Vía y Malasaña', caja: { x0: -480, x1: 10, z0: -380, z1: -95 }, paseo: [], paso: 14 },
  cibeles: { nombre: 'Cibeles y Banco de España', caja: { x0: -40, x1: 280, z0: -180, z1: 20 }, paseo: [], paso: 14 },
  prado: { nombre: 'Prado y Atocha', caja: { x0: 40, x1: 280, z0: 20, z1: 340 }, paseo: [], paso: 14 },
  retiro: { nombre: 'Retiro', caja: { x0: 270, x1: 440, z0: -120, z1: 280 }, paseo: [], paso: 16 },
  palacio: { nombre: 'Palacio y catedral', caja: { x0: -600, x1: -370, z0: -120, z1: 160 }, paseo: [], paso: 14 },
  azoteas: { nombre: 'Azoteas', caja: { x0: -480, x1: 200, z0: -250, z1: 200 }, paseo: [], paso: 20 },
  afueras: { nombre: 'Afueras, aeropuerto e islas', caja: { x0: -1750, x1: 880, z0: -500, z1: 580 }, paseo: [], paso: 30 },
};

const zonaId = process.argv[2] || 'sol';
const conFotos = process.argv.includes('--fotos');
const dirFotos = process.env.DIR_FOTOS || path.join(SALIDA, `mapa_${zonaId}`);
const maxSospArg = process.argv.find(a => a.startsWith('--max-sosp='));
const MAX_SOSP = maxSospArg ? parseInt(maxSospArg.split('=')[1], 10) : 60;

if (!ZONAS[zonaId]) {
  console.error('Zona desconocida:', zonaId, 'Opciones:', Object.keys(ZONAS).join(', '));
  process.exit(1);
}

(async () => {
  const t0 = Date.now();
  const Z = ZONAS[zonaId];
  const { b, p, errs } = await abrir('alta', { width: 640, height: 360 });
  const ev = (fn, arg) => p.evaluate(fn, arg);

  if (conFotos) fs.mkdirSync(dirFotos, { recursive: true });

  // Ocultar personajes y coches para no generar falsos positivos en los rayos del mapa
  await ev(() => {
    paused = true;
    for (const c of cars) if (c.mesh) c.mesh.visible = false;
    for (const l of [peds, cops]) for (const q of l) if (q.mesh) q.mesh.visible = false;
    if (P.mesh) P.mesh.visible = false;
    // Asegurar matrices actualizadas
    scene.updateMatrixWorld(true);
  });

  // Inventario de mallas visibles dentro de la escena (excluyendo cielo, agua, suelo lejano, personajes)
  const info = await ev(() => {
    const meshes = [];
    let total = 0;
    scene.traverse(o => {
      if (!o.isMesh || !o.visible || !o.geometry) return;
      total++;
      // Filtrar si el ancestro está oculto
      let cur = o;
      while (cur) { if (!cur.visible) return; cur = cur.parent; }
      meshes.push(o.name || o.type);
    });
    return { total, visibles: meshes.length, nSolids: solids.length };
  });
  console.log(`[${Z.nombre}] Escena: ${info.visibles}/${info.total} mallas visibles, ${info.nSolids} sólidos`);

  // Análisis numérico: choques (rayos horizontales) y flotantes (mallas pequeñas sueltas)
  const resultado = await ev(({ caja, paso }) => {
    const { x0, x1, z0, z1 } = caja;
    const solidosZona = solids.filter(s =>
      s.x1 >= x0 && s.x0 <= x1 && s.z1 >= z0 && s.z0 <= z1
    );

    // Recopilar mallas estáticas de ciudad (excluir suelo plano, agua, partículas, HUD)
    const mallas = [];
    const mallasPequenas = [];
    scene.traverse(o => {
      if (!o.isMesh || !o.geometry) return;
      let cur = o;
      while (cur) { if (!cur.visible) return; cur = cur.parent; }
      if (o.isInstancedMesh) { mallas.push(o); return; }
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      const bb = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld);
      if (bb.max.x < x0 - 15 || bb.min.x > x1 + 15 || bb.max.z < z0 - 15 || bb.min.z > z1 + 15) return;
      const sx = bb.max.x - bb.min.x, sy = bb.max.y - bb.min.y, sz = bb.max.z - bb.min.z;
      // No descartar las mallas combinadas (Batch) por tamaño: el raycaster devolverá el primer triángulo
      if (o.name === 'sky' || o.name === 'water') return;
      mallas.push(o);
      // Objetos pequeños individuales para comprobar si flotan
      if (sx < 12 && sz < 12 && sy < 15 && sy > 0.1 && sx > 0.05 && sz > 0.05) {
        mallasPequenas.push({ o, bb, sx, sy, sz });
      }
    });

    const rc = new THREE.Raycaster();
    const vOrig = new THREE.Vector3();
    const vDir = new THREE.Vector3();
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const alturas = [0.5, 1.0, 1.6];

    const solidoEn = (x, z, yMundo, pad = 0) => {
      const yRel = yMundo - alturaDe(x, z);
      for (const s of near(x, z)) {
        if (s.losa) continue;
        if (!inSolid(s, x, z, pad)) continue;
        const b = s.b !== undefined ? s.b : 0;
        const top = s.h !== undefined ? cimaReal(s, x, z) : 99;
        if (yRel >= b - 0.15 && yRel <= top + 0.15) return s;
      }
      return null;
    };

    const atraviesa = [];
    const vistosAtr = new Set();

    // 1. Rayos desde puntos libres buscando mallas visibles SIN sólido (se atraviesan)
    for (let x = x0; x <= x1; x += paso) {
      for (let z = z0; z <= z1; z += paso) {
        const yS = alturaDe(x, z);
        if (solidoEn(x, z, yS + 1.0, 0.2)) continue;
        for (const [dx, dz] of dirs) {
          vDir.set(dx, 0, dz);
          for (const h of alturas) {
            vOrig.set(x, yS + h, z);
            rc.set(vOrig, vDir);
            rc.far = Math.min(paso, 6.5);
            const hits = rc.intersectObjects(mallas, false);
            if (!hits.length) continue;
            const hit = hits[0];
            if (hit.distance < 0.25) continue;
            // Si la normal apunta casi verticalmente (suelo / rampa suave), no es pared
            if (hit.face && Math.abs(hit.face.normal.y) > 0.72) continue;
            const hx = hit.point.x, hz = hit.point.z;
            const pDentroX = hx + dx * 0.2, pDentroZ = hz + dz * 0.2;
            const s = solidoEn(hx, hz, yS + h, 0.45) || solidoEn(pDentroX, pDentroZ, yS + h, 0.35);
            if (!s) {
              const key = `${Math.round(hx / 4) * 4},${Math.round(hz / 4) * 4}`;
              if (!vistosAtr.has(key)) {
                vistosAtr.add(key);
                atraviesa.push({
                  tipo: 'atraviesa',
                  x: +hx.toFixed(1),
                  z: +hz.toFixed(1),
                  y: +(yS + h).toFixed(2),
                  camX: +x.toFixed(1),
                  camZ: +z.toFixed(1),
                  dist: +hit.distance.toFixed(2),
                  malla: hit.object.name || hit.object.type,
                  mat: (hit.object.material && hit.object.material.color) ? '#' + hit.object.material.color.getHexString() : '',
                });
              }
            }
          }
        }
      }
    }

    // 2. Comprobar paredes invisibles: desde fuera de cada sólido en la zona, lanzar rayo hacia su borde
    const invisibles = [];
    const vistosInv = new Set();
    for (const s of solidosZona) {
      if (s.losa || (s.h !== undefined && s.h < 0.4)) continue;
      if (s.b !== undefined && s.b > 1.8) continue;
      const cx = (s.x0 + s.x1) / 2, cz = (s.z0 + s.z1) / 2;
      const hw = (s.x1 - s.x0) / 2, hd = (s.z1 - s.z0) / 2;
      const yS = alturaDe(cx, cz);
      // Solo 4 puntos medios de cara
      const caras = [
        [s.x0 - 2.0, cz, 1, 0, s.x0],
        [s.x1 + 2.0, cz, -1, 0, s.x1],
        [cx, s.z0 - 2.0, 0, 1, s.z0],
        [cx, s.z1 + 2.0, 0, -1, s.z1],
      ];
      let hitsVistos = 0, carasLibres = 0, mejor = null;
      for (const [ox, oz, dx, dz] of caras) {
        if (solidoEn(ox, oz, yS + 1.0, 0.05)) continue;
        carasLibres++;
        vOrig.set(ox, yS + 1.0, oz);
        vDir.set(dx, 0, dz);
        rc.set(vOrig, vDir);
        rc.far = Math.max(hw, hd) + 3.0;
        const hits = rc.intersectObjects(mallas, false).filter(h => !h.face || Math.abs(h.face.normal.y) <= 0.72);
        // Esperamos golpear algo cerca del borde (a ~2.0m, tolerancia 1.2m)
        const cerca = hits.find(h => h.distance < 3.6);
        if (cerca) hitsVistos++;
        else if (!mejor) mejor = { ox, oz, cx, cz, dx, dz, yS };
      }
      if (carasLibres >= 2 && hitsVistos === 0 && mejor) {
        const key = `${Math.round(cx / 4) * 4},${Math.round(cz / 4) * 4}`;
        if (!vistosInv.has(key)) {
          vistosInv.add(key);
          invisibles.push({
            tipo: 'invisible',
            x: +cx.toFixed(1),
            z: +cz.toFixed(1),
            y: +(yS + 1.0).toFixed(2),
            camX: +mejor.ox.toFixed(1),
            camZ: +mejor.oz.toFixed(1),
            tam: [+((s.x1 - s.x0).toFixed(1)), +((s.z1 - s.z0).toFixed(1)), +((s.h || 0).toFixed(1))],
          });
        }
      }
    }

    // 3. Objetos pequeños flotantes (mallas individuales cuyo bbox inferior está > 0.15m sobre suelo/sólido)
    const flotantes = [];
    for (const mp of mallasPequenas) {
      const cx = (mp.bb.min.x + mp.bb.max.x) / 2;
      const cz = (mp.bb.min.z + mp.bb.max.z) / 2;
      const yS = alturaDe(cx, cz);
      const base = mp.bb.min.y - yS;
      if (base <= 0.18 || base > 3.2) continue; // >3.2 suelen ser farolillos/rótulos altos o azoteas
      vOrig.set(cx, mp.bb.min.y + 0.05, cz);
      vDir.set(0, -1, 0);
      rc.set(vOrig, vDir);
      rc.far = 4.0;
      const hits = rc.intersectObjects(mallas.filter(m => m !== mp.o), false);
      const gap = hits.length ? hits[0].distance - 0.05 : base;
      if (gap > 0.16) {
        flotantes.push({
          tipo: 'flotante',
          x: +cx.toFixed(1),
          z: +cz.toFixed(1),
          y: +mp.bb.min.y.toFixed(2),
          camX: +(cx + 3.5).toFixed(1),
          camZ: +(cz + 3.5).toFixed(1),
          gap: +gap.toFixed(2),
          malla: mp.o.name || mp.o.type,
        });
      }
    }

    return {
      nMallas: mallas.length,
      nMallasPequenas: mallasPequenas.length,
      nSolidosZona: solidosZona.length,
      atraviesa,
      invisibles,
      flotantes,
    };
  }, { caja: Z.caja, paso: Z.paso });

  console.log(`[${Z.nombre}] mallas=${resultado.nMallas} pequeñas=${resultado.nMallasPequenas} sólidosZona=${resultado.nSolidosZona}`);
  console.log(`[${Z.nombre}] sospechosos: atraviesa=${resultado.atraviesa.length}, invisibles=${resultado.invisibles.length}, flotantes=${resultado.flotantes.length}`);

  // Guardar JSON de sospechosos
  const outJson = path.join(SALIDA, `mapa_${zonaId}.json`);
  fs.writeFileSync(outJson, JSON.stringify({ zona: zonaId, nombre: Z.nombre, ...resultado }, null, 2));

  // Captura opcional de paseo y de sospechosos
  if (conFotos) {
    await ev(() => {
      document.querySelectorAll('body > *:not(canvas)').forEach(e => { e.style.display = 'none'; });
    });
    // Restaurar visibilidad temporal del cielo/luces y renderizar con cámara libre a 1.6m
    const snap = async (file, cx, cy, cz, tx, ty, tz) => {
      await ev(({ cx, cy, cz, tx, ty, tz }) => {
        camera.position.set(cx, cy, cz);
        camera.lookAt(tx, ty, tz);
        renderer.render(scene, camera);
      }, { cx, cy, cz, tx, ty, tz });
      await p.screenshot({ path: file, type: 'jpeg', quality: 75 });
    };

    // Fotos de sospechosos (hasta MAX_SOSP)
    const lista = [
      ...resultado.invisibles.slice(0, Math.floor(MAX_SOSP / 2)),
      ...resultado.atraviesa.slice(0, Math.floor(MAX_SOSP / 2)),
      ...resultado.flotantes.slice(0, 15),
    ];
    for (let i = 0; i < lista.length; i++) {
      const s = lista[i];
      const yS = await ev(([x, z]) => alturaDe(x, z), [s.camX, s.camZ]);
      const cy = s.tipo === 'flotante' ? yS + 1.4 : yS + 1.6;
      const ty = s.tipo === 'flotante' ? s.y + 0.1 : yS + 1.4;
      const name = `sosp_${String(i + 1).padStart(3, '0')}_${s.tipo}.jpg`;
      await snap(path.join(dirFotos, name), s.camX, cy, s.camZ, s.x, ty, s.z);
    }

    // Paseo por los puntos clave en 4 direcciones (N, E, S, O)
    for (let i = 0; i < Z.paseo.length; i++) {
      const [px, pz] = Z.paseo[i];
      const yS = await ev(([x, z]) => alturaDe(x, z), [px, pz]);
      const cy = yS + 1.6;
      const r = 10;
      const card = [['N', 0, -r], ['E', r, 0], ['S', 0, r], ['O', -r, 0]];
      for (const [d, dx, dz] of card) {
        const name = `paseo_${String(i + 1).padStart(2, '0')}_${d}.jpg`;
        await snap(path.join(dirFotos, name), px, cy, pz, px + dx, cy - 0.1, pz + dz);
      }
    }
    console.log(`[${Z.nombre}] Fotos guardadas en ${dirFotos}`);
  }

  console.log(`[${Z.nombre}] Listo en ${((Date.now() - t0) / 1000).toFixed(1)}s | ERR=${errs.length}`);
  if (errs.length) console.log('ERR:', [...new Set(errs)].slice(0, 5));
  await b.close();
})();
