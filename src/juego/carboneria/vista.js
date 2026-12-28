/* La cámara y el plano pequeño de la carbonería: a pie, detrás del jugador sin atravesar muros ni bóvedas;
   subido a la máquina, por encima del contrapeso y mirando al frente. */
import { clamp } from '../../nucleo/utiles.js';
import { P, T, camPitch, camYaw } from '../../nucleo/estado.js';
import { camera } from '../../motor/escena.js';
import { ANCHO_T, HONDO_CA, OX_CA, TZ_CA, bovedaCA, sueloCA, techoCA } from './plano.js';

// ¿cabe la cámara en ese punto? (planta local, y absoluta)
function cabeCA(C, x, y, z) {
  const fondo = C.excavado();
  const dentro = x > -6.88 && x < 6.88 && z > -5.88 && z < 4.88 || x > 4.7 && x < 6.1 && z > 4.5 && z < 10.12 || x > -7 - fondo + .2 && x <= -6.8 && Math.abs(z - TZ_CA) < ANCHO_T / 2 - .1;
  if (!dentro || y < sueloCA(x, z) + .3 || y > techoCA(x, z) - .14) return false;
  const wx = x + OX_CA;
  return !C.boxes.some(b => (b.h || 0) > 1.2 && HONDO_CA + b.h > y - .05 && wx > b.x0 - .12 && wx < b.x1 + .12 && z > b.z0 - .12 && z < b.z1 + .12);
}
// hasta dónde puede subir la cámara sobre cada punto: el techo y, por debajo de él, la viga de hierro y los arcos fajones
function topeCA(x, z) {
  let y = techoCA(x, z) - .16;
  if (x > -7 && x < 7 && z < 5) {
    if (Math.abs(z + .6) < .4) y = Math.min(y, HONDO_CA + 1.92);
    if ([-6.75, -2.5, 1.5, 5.3].some(a => Math.abs(x - a) < .42)) y = Math.min(y, HONDO_CA + bovedaCA(z, z < -.6 ? -6 : -.6, z < -.6 ? -.6 : 5) - .36);
  }
  return y;
}
const tiemblaCA = C => { const k = C.temblor / 100; return [Math.sin(T * 47) * k * k * .045, Math.sin(T * 61 + 2) * k * k * .035]; };
function camaraCA(C) {
  const [sx, sy] = tiemblaCA(C), fov = camera.aspect < 1 ? 76 : 66, near = .14;
  if (C.sentado) {
    const cx = C.maquina(), cara = -7 - C.excavado(), giro = clamp(Math.sin(camYaw + Math.PI / 2), -1, 1);
    // en la bodega hay sitio para rodear la máquina; dentro del túnel solo se mira desde atrás
    const libre = clamp((cx + 3 - cara - 3) / 3, 0, 1) * (C.excavado() < 2 ? 1 : 0), z = TZ_CA + .55 + giro * (.2 + libre * 1.4), x = cx + 1.95 - libre * .6 * Math.abs(giro);
    camera.position.set(OX_CA + x + sx, HONDO_CA + 1.86 + (camPitch - .3) * .35 + sy, z);
    camera.lookAt(OX_CA + cara + .5 + sx * .5, HONDO_CA + .9 + sy * .5, TZ_CA - .15);
  } else {
    const x0 = P.x - OX_CA, z0 = P.z, ty = sueloCA(x0, z0) + 1.6, cp = Math.cos(camPitch), D = camera.aspect < 1 ? 4.4 : 3.6;
    const dx = -Math.sin(camYaw) * cp, dz = -Math.cos(camYaw) * cp, dy = Math.sin(camPitch) * .8; let d = .25;
    // si algo cuelga entre la cabeza y la cámara, esta baja para pasar por debajo en vez de quedarse detrás
    let m = dy;
    for (; d < D; d += .1) { const x = x0 + dx * d, z = z0 + dz * d; m = Math.min(m, (topeCA(x, z) - ty) / d); if (!cabeCA(C, x, ty + m * d, z)) break; }
    d = Math.max(.25, d - .12);
    const x = x0 + dx * d, z = z0 + dz * d, y = Math.min(ty + m * d, topeCA(x, z), techoCA(x0, z0) - .1);
    camera.position.set(OX_CA + x + sx, y + sy, z); camera.lookAt(P.x - dx * 2 + sx, ty - dy * 1.2 + sy, z0 - dz * 2);
    if (P.mesh && !P.dead) P.mesh.visible = d > .7;
  }
  if (camera.fov !== fov || camera.near !== near) { camera.fov = fov; camera.near = near; camera.updateProjectionMatrix(); }
}
function miniCA(C, g, proj) {
  g.fillStyle = '#141110'; g.fillRect(0, 0, 224, 224);
  const caja = (x0, z0, x1, z1, c) => { g.fillStyle = c; g.beginPath(); [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].forEach(q => g.lineTo(...proj(OX_CA + q[0], q[1]))); g.fill(); };
  caja(-7, -6, 7, 5, '#6b4a3c'); caja(4.6, 5, 6.2, 10.2, '#7d766c'); caja(3.2, -6, 7, -1.6, '#77604a');
  if (C.excavado() > 0) caja(-7 - C.excavado(), TZ_CA - 1.1, -7, TZ_CA + 1.1, '#9a7a56');
  for (const b of C.boxes) if ((b.h || 0) > .6) caja(b.x0 - OX_CA, b.z0, b.x1 - OX_CA, b.z1, '#2c2420');
}

export { camaraCA, miniCA };
