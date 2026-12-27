/* Las campanadas desde la terraza (ensayo a cualquier hora, en directo a medianoche), los fuegos artificiales y el telescopio. */
import { save } from '../../nucleo/eventos.js';
import { P, S, camPitch, camYaw, cambia, peds } from '../../nucleo/estado.js';
import { camera, scene } from '../../motor/escena.js';
import { gfx, lin } from '../../motor/gfx.js';
import { Snd } from '../../motor/audio.js';
import { POSES } from '../../personajes/gestos.js';
import { pieza } from './plano.js';
import { invita, posar, sueltaCasa } from './usos.js';
import { AS_C, asAmbiente, asEst, asMarco, asRedondo } from './atico_social_muebles.js';
const AS_PRESENTA = [[.4, 'Charo', 'Muy buenas noches desde el corazón de todo. Qué frío y qué peinado.'], [4, 'Benjamín', 'Recordamos: primero el carrillón, luego los cuartos, y NO se come nada.'], [8, 'Charo', 'Con cada campanada, una uva. Ni dos, ni ensaladilla.'], [11.2, 'Benjamín', 'Ahí va el carrillón.'], [15.6, 'Charo', '¡Los cuartos! Quietas esas manos.'], [21.2, 'Benjamín', 'Y ahora sí… ¡las campanadas!']];
function asAbrigo(C, x, look, camisa) { return invita(C, x, -12.4, camisa, '#141416', (p, dt) => { p.speed = 0; p.a = p.asMira === undefined ? 0 : p.asMira; p.pose = p.asHabla > 0 ? 'habla' : p.asPose || 'relajado'; p.asHabla -= dt; p.x = C.ox + x; p.z = -12.4; }, look); }
function asReloj(g, seg) {      // seg: segundos respecto a las doce
  g.clearRect(0, 0, 96, 96); g.fillStyle = '#f4efe2'; g.beginPath(); g.arc(48, 48, 44, 0, 7); g.fill(); g.lineWidth = 5; g.strokeStyle = '#b9924c'; g.stroke(); g.strokeStyle = '#1c1d20';
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.lineWidth = i % 3 ? 2 : 4; g.beginPath(); g.moveTo(48 + Math.sin(a) * 34, 48 - Math.cos(a) * 34); g.lineTo(48 + Math.sin(a) * 40, 48 - Math.cos(a) * 40); g.stroke(); }
  const t = 43200 + seg; for (const [v, l, w, col] of [[t / 43200, 22, 5, '#1c1d20'], [t / 3600, 32, 4, '#1c1d20'], [t / 60, 36, 2, '#a8323c']]) { const a = v * Math.PI * 2; g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(48, 48); g.lineTo(48 + Math.sin(a) * l, 48 - Math.cos(a) * l); g.stroke(); }
}
function asCampanada(v = .16) { for (const [k, q, d] of [[1, 1, 2.2], [2.02, .5, 1.4], [2.98, .25, .8], [4.2, .12, .4]]) Snd.nota(196 * k, d, 'sine', v * q); }
/* ---------- fuegos ---------- */
function asCohete(C, x, y, z) {
  const E = asEst(C), n = gfx.low ? 45 : 110, p = new Float32Array(n * 3), v = [], col = new THREE.Color().setHSL(Math.random(), .9, .6);
  for (let i = 0; i < n; i++) { p.set([x, y, z], i * 3); const a = Math.random() * 6.283, b = Math.acos(Math.random() * 2 - 1), s = 4.2 + Math.random() * 2.4; v.push([Math.sin(b) * Math.cos(a) * s, Math.cos(b) * s, Math.sin(b) * Math.sin(a) * s]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); const m = new THREE.Points(g, new THREE.PointsMaterial({ color: col, size: .46, map: asRedondo(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); m.frustumCulled = false; C.g.add(m); (E.fuegos || (E.fuegos = [])).push({ m, v, t: 0 }); Snd.soplo(.25, .18, 500); Snd.soplo(.9, .06, 4000, .15);
}
function asMueveFuegos(C, dt) {
  const L = asEst(C).fuegos; if (!L) return; for (let i = L.length - 1; i >= 0; i--) { const f = L[i]; f.t += dt; const P_ = f.m.geometry.attributes.position, q = Math.exp(-1.3 * dt); for (let k = 0; k < P_.count; k++) { const v = f.v[k]; v[0] *= q; v[2] *= q; v[1] = v[1] * q - 1.6 * dt; P_.setXYZ(k, P_.getX(k) + v[0] * dt, P_.getY(k) + v[1] * dt, P_.getZ(k) + v[2] * dt); } P_.needsUpdate = true; f.m.material.opacity = Math.max(0, 1 - f.t / 2.4); if (f.t > 2.4) asQuitaFuego(C, i); }
}
function asQuitaFuego(C, i) { const L = asEst(C).fuegos, f = L[i]; C.g.remove(f.m); f.m.geometry.dispose(); f.m.material.dispose(); L.splice(i, 1); }
/* ---------- la retransmisión ---------- */
const asMedianoche = () => S.time > 23.75 || S.time < .1;
function asCampanadas(C) {
  const directo = asMedianoche(), antes = asEst(C).modo, fov = camera.fov, charo = asAbrigo(C, -1.05, { v: 11, woman: true }, '#b3243a'), benja = asAbrigo(C, .05, { v: 4, woman: false }, '#1d2440');
  const caja = document.createElement('div'); caja.id = 'as-camp'; caja.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:30;font-family:system-ui,sans-serif;color:#fff';
  caja.innerHTML = `<div style="position:absolute;left:0;right:0;top:54px;display:flex;gap:10px;justify-content:center;align-items:center"><div style="background:${directo ? '#c0182b' : '#27384a'};padding:5px 10px;border-radius:4px;font:700 12px system-ui">${directo ? '● EN DIRECTO' : '● ENSAYO'} · Canal Azotea</div><canvas width="96" height="96" style="width:58px;height:58px"></canvas><div class="u" style="min-width:110px;font:800 24px system-ui;text-shadow:0 2px 6px #000,0 0 8px #000"></div></div><div class="s" style="position:absolute;left:8%;right:8%;bottom:24%;text-align:center;font:600 16px system-ui;text-shadow:0 1px 4px #000,0 0 8px #000"></div>`;
  document.body.append(caja); const g = caja.querySelector('canvas').getContext('2d'), grande = caja.querySelector('.u'), sub = caja.querySelector('.s');
  const uvas = new THREE.Group(), mu = new THREE.MeshLambertMaterial({ color: lin('#a9c23f') }); for (let i = 0; i < 12; i++) { const u = new THREE.Mesh(new THREE.SphereGeometry(.022, 6, 5), mu); u.position.set((i % 3 - 1) * .032, .05 - (i / 3 | 0) * .026, .05 + (i % 2) * .02); uvas.add(u); }
  let linea = 0, q = 0, k = -1, tomada = -1, bien = 0, carr = 0, cohete = 0, mordisco = 0;
  const di = (quien, texto) => { sub.textContent = quien + ': ' + texto; (quien === 'Charo' ? charo : benja).asHabla = 3; };
  const fin = () => { C.cam = null; caja.remove(); for (const p of [charo, benja]) { scene.remove(p.mesh); const i = peds.indexOf(p); if (i >= 0) peds.splice(i, 1); } camera.fov = fov; camera.updateProjectionMatrix(); asAmbiente(C, antes || 'noche'); };
  asAmbiente(C, 'noche'); Snd.music(false);
  posar(C, { x: 1.15, z: -12.2, a: 0, pose: 'csSilla', y: .45, mano: uvas, salir: 'Salir', fin,
    accion: () => { const t = asEst(C).campT || 0; return t >= 52 ? { label: 'Terminar', run: () => sueltaCasa(C) } : t < 21 ? { label: 'Cortar la emisión', run: () => sueltaCasa(C) } : { label: '¡Uva!', run: () => {
      if (k < 0) { grande.textContent = '¡Aún no!'; return; } if (tomada === k) return; tomada = k; bien++; mordisco = .5; const u = uvas.children[bien - 1]; if (u) u.visible = false; Snd.nota(700 + bien * 40, .08, 'triangle', .1); grande.textContent = bien + ' / 12'; } }; },
    cada: (dt, t) => {
      asEst(C).campT = t; mordisco -= dt;
      while (linea < AS_PRESENTA.length && t >= AS_PRESENTA[linea][0]) { di(AS_PRESENTA[linea][1], AS_PRESENTA[linea][2]); linea++; }
      if (t > 11.5 && t < 15.2 && t > 11.5 + carr * .3) { Snd.nota([659, 523, 587, 392, 392, 587, 659, 523, 494, 440, 392, 523][carr % 12], .5, 'sine', .1); carr++; }
      if (q < 4 && t > 15.8 + q * 1.4) { q++; Snd.nota(523, .6, 'sine', .12); Snd.nota(392, .8, 'sine', .12, .35); grande.textContent = 'Cuarto ' + q; }
      const n = Math.floor((t - 23) / 2.4); if (t >= 23 && n < 12 && n > k) { k = n; asCampanada(); grande.textContent = ['Una', 'Dos', 'Tres', 'Cuatro', 'Cinco', 'Seis', 'Siete', 'Ocho', 'Nueve', 'Diez', 'Once', 'Doce'][k]; sub.textContent = ''; }
      if (t >= 52) {
        if (cohete === 0) { grande.textContent = '¡FELIZ AÑO NUEVO!'; di('Charo', bien === 12 ? '¡Doce de doce! Este año te va a sobrar suerte.' : bien ? `${bien} de 12. El resto, con los carrillos llenos.` : 'Ni una uva. Valiente manera de empezar.'); if (bien === 12) { S.hp = 100; C.datos().uvas = (C.datos().uvas || 0) + 1; save(); } charo.asPose = benja.asPose = 'asCelebra'; }
        if (t > 52 + cohete * .55 && t < 64) { cohete++; asCohete(C, -13 + Math.random() * 26, 6 + Math.random() * 7, -26 - Math.random() * 10); }
        if (t > 57) { grande.textContent = ''; }
        if (t > 68) return false;
      }
      asReloj(g, t < 23 ? t - 23 : Math.min(n < 0 ? 0 : n * 2.4, 27));
      return true;
    },
    cuerpo: (m, t) => { const u = m.userData; if (t > 52) { u.armL.rotation.set(-2.7, 0, -.4); u.armR.rotation.set(-2.7, 0, .4); } else if (mordisco > 0) { u.armR.rotation.set(-1.5, 0, -.3); u.elbR.rotation.set(-2, 0, 0); } else { u.armR.rotation.set(-.7, 0, -.1); u.elbR.rotation.set(-1.2, 0, 0); } for (const l of [u.legL, u.legR]) l.rotation.set(0, 0, 0); u.kneeL.rotation.x = u.kneeR.rotation.x = 0; m.position.y = 0; } });
  asEst(C).campT = 0;
  C.cam = () => { const t = asEst(C).campT || 0, s = Math.min(1, Math.max(0, (t - 51) / 2.5)); camera.near = .1; camera.fov = 52 + s * 14; camera.position.set(C.ox - .05, 1.75, -8.9 + s * .9); camera.lookAt(C.ox - .05, 1.35 + s * 4.6, -16 - s * 6); camera.updateProjectionMatrix(); };
}
/* ---------- telescopio ---------- */
const AS_VISTAZOS = ['Un señor en albornoz riega una antena parabólica con mucha fe.', 'En un tejado hay un sofá rojo. Sin escalera, sin puerta y con un gato encima.', 'El reloj de la plaza. Juraría que la aguja te ha guiñado.', 'Una pareja ensaya las uvas en pleno día. Van por la siete y ya se miran mal.', 'Alguien tiende calzoncillos con las iniciales L. A.-V. Curioso.', 'Un flamenco de plástico en una chimenea. Mira hacia aquí.', 'Una ventana con un cartel: «SE DEVUELVEN VIOLINES».'];
function asTelescopio(C) {
  const fov = camera.fov, caja = document.createElement('div'); caja.id = 'as-tele'; caja.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:30;background:radial-gradient(circle at 50% 50%,transparent 0 33vmin,#000d 34vmin,#000 46vmin);color:#f4efe2;font:600 15px system-ui,sans-serif;text-align:center';
  caja.innerHTML = '<div style="position:absolute;left:50%;top:50%;width:66vmin;height:1px;margin-left:-33vmin;background:#fff3"></div><div style="position:absolute;top:50%;left:50%;height:66vmin;width:1px;margin-top:-33vmin;background:#fff3"></div><div class="s" style="position:absolute;left:8%;right:8%;bottom:20%;text-shadow:0 1px 4px #000,0 0 8px #000"></div>'; document.body.append(caja);
  const sub = caja.querySelector('.s'); let ult = -1, quieto = 0, y0 = 0;
  posar(C, { x: 7, z: -13.55, a: Math.PI, pose: 'csApoya', salir: 'Dejar el telescopio', fin: () => { caja.remove(); C.cam = null; camera.fov = fov; camera.updateProjectionMatrix(); P.mesh.visible = true; cambia.camYaw(0); cambia.camPitch(.25); }, cada: () => { P.mesh.visible = false; }, cuerpo: q => { q.visible = false; } });
  cambia.camYaw(Math.PI); cambia.camPitch(.28); sub.textContent = 'Arrastra para recorrer los tejados.';
  C.cam = dt => { const g = Math.max(-1, Math.min(1, Math.atan2(Math.sin(camYaw - Math.PI), Math.cos(camYaw - Math.PI)))); cambia.camYaw(Math.PI + g); const p = .28 - camPitch * .8;
    camera.near = .2; camera.fov = 17; camera.position.set(C.ox + 7, 1.7, -15.4); camera.lookAt(C.ox + 7 + Math.sin(Math.PI + g) * 20, 1.7 + Math.tan(p) * 20, -15.4 + Math.cos(Math.PI + g) * 20); camera.updateProjectionMatrix();
    const s = Math.max(0, Math.min(6, Math.floor((g + 1) / 2 * 7))); quieto = Math.abs(g - y0) < .02 ? quieto + dt : 0; y0 = g; if (quieto > .5 && s !== ult) { ult = s; const h = S.time | 0, m = (S.time % 1) * 60 | 0; sub.textContent = AS_VISTAZOS[s] + (s === 2 ? ` Marca las ${h}:${String(m).padStart(2, '0')}.` : ''); Snd.nota(900, .05, 'sine', .05); } };
}
pieza('casa3', {
  amuebla(K, C) {
    // cámara de televisión y focos, listos para el ensayo
    const F = asMarco(K, -2.3, -9.6, Math.PI + .12);
    for (const [u, v] of [[-.28, -.2], [.28, -.2], [0, .3]]) { F.cil(u * .6, 0, v * .6, .016, .016, 1.3, '#2a2a2e', 'metal', 6); F.bola(u, .03, v, .04, .03, .04, '#141416'); F.c(u * .5, .55, v * .5, .02, .02, .28, '#2a2a2e', 'metal', Math.atan2(u, v)); }
    F.p(0, 1.3, 0, .3, .3, .52, '#2a2c31', .04); F.cil(0, 1.38, .34, .1, .1, .001, '#141416'); F.geo(0, 1.45, .31, new THREE.CylinderGeometry(.11, .09, .12, 14).rotateX(Math.PI / 2), '#141416', 'brillo'); F.geo(0, 1.45, .375, new THREE.CircleGeometry(.085, 16), '#27486a', 'brillo'); F.c(0, 1.6, -.1, .1, .08, .2, '#141416'); F.c(.12, 1.62, .1, .03, .03, .03, '#ff3b30', 'luz'); F.c(-.16, 1.42, -.05, .02, .12, .2, '#e4dccd'); F.solido(0, 0, .6, .6, 1.6);
    for (const x of [-3.4, 4]) { const G = asMarco(K, x, -10.2, x < 0 ? Math.PI - .5 : Math.PI + .5); G.cil(0, 0, 0, .2, .18, .03, '#141416', 'metal', 12); G.cil(0, .03, 0, .02, .02, 1.95, '#2a2a2e', 'metal', 6); G.p(0, 1.98, 0, .4, .3, .2, '#17181b', .04); G.c(0, 2.02, .102, .32, .22, .008, '#fff6e0', 'as_lT'); G.foco(0, 2, .9, '#fff1dc', 4.2, { al: 5.5, g: 'asT' }); G.solido(0, 0, .42, .42, 2.3); }
    const rot = K.tex('as_canal', 256, 64, g => { g.fillStyle = '#c0182b'; g.fillRect(0, 0, 256, 64); g.fillStyle = '#fff'; g.font = '700 30px system-ui'; g.textAlign = 'center'; g.fillText('CANAL AZOTEA', 128, 43); }); K.lamina(-2.46, 1.18, -9.54, .4, .1, -Math.PI / 2 + .12, rot);
    C.usa({ x: -1.7, z: -8.7, r: 1, rotulo: () => asMedianoche() ? 'Las campanadas (en directo)' : 'Ensayar las campanadas', run: () => asCampanadas(C) });
    // telescopio de latón
    const T_ = asMarco(K, 7, -14.25, Math.PI);
    for (const [u, v] of [[-.3, -.25], [.3, -.25], [0, .3]]) for (let i = 0; i < 4; i++) T_.cil(u * (1 - i * .24), i * .31, v * (1 - i * .24), .018, .018, .33, AS_C.nogal2, 'liso', 6);
    T_.bola(0, 1.27, 0, .07, .07, .07, AS_C.laton, 'metal'); for (const [r, l, z, c] of [[.085, .7, .12, AS_C.laton], [.105, .16, .5, AS_C.cuero], [.04, .2, -.3, AS_C.laton], [.028, .1, -.44, '#141416']]) T_.geo(0, 1.36 + z * .14, z, new THREE.CylinderGeometry(r, r, l, 14).rotateX(Math.PI / 2 - .14), c, 'metal'); T_.solido(0, 0, .6, .8, 1.45);
    C.usa({ x: 7, z: -13.4, r: .9, rotulo: 'Mirar por el telescopio', run: () => asTelescopio(C) });
  },
  cada: (dt, C) => asMueveFuegos(C, dt),
  alSalir(C) { const L = asEst(C).fuegos; while (L && L.length) asQuitaFuego(C, 0); },
});
Object.assign(POSES, { asCelebra: t => ({ aR: [-2.7 + .2 * Math.sin(t * 8), .4], eR: [-.4], aL: [-2.7 - .2 * Math.sin(t * 8), -.4], eL: [-.4] }) });
