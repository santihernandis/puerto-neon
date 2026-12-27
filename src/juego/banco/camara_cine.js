/* Escenas cortas dentro de la cámara, rodadas en la propia sala: una lista de planos con su cámara, franjas negras, botón de saltar y, si el plano lo pide, un botón para jugar.
   Mientras dura, el jugador no anda ni recibe daño y la sospecha no sube. Historia no interviene: el banco deja su cámara a CC.toma().
   plano: { d: segundos | hasta(): fin, entra(), cam(k, t, c) coloca la cámara, cada(dt, k, t) } */
import { $ } from '../../nucleo/utiles.js';
import { aporta, releaseAll } from '../../nucleo/eventos.js';
import { OUTFITS } from '../../contenido/ropa.js';
import { SOTANO } from '../../contenido/banco.js';
import { P, S } from '../../nucleo/estado.js';
import { camera } from '../../motor/escena.js';
import { Batch, gfx } from '../../motor/gfx.js';
import { LS } from '../../motor/luz_sala.js';
import { alcanza } from '../../personajes/cuerpo.js';
import { LOOKS, makeActor } from '../../personajes/rostro.js';
import { OX_B } from '../banco_plano.js';
import { AU, conLuz } from './camara_oro.js';
const CC = { on: false, L: [], i: 0, t: 0, fin: null, boton: false, ui: null, foto: null, temblor: 0, sus: 0, doble: null };
function pantallaCC() {
  if (CC.ui) return CC.ui; const u = CC.ui = {}, el = (t, css, de) => { const e = document.createElement(t); e.style.cssText = css; de.appendChild(e); return e; };
  u.r = el('div', 'position:fixed;inset:0;z-index:3;display:none;color:#fff;font-family:system-ui,sans-serif', document.body); u.r.id = 'camaraCine'; for (const q of ['top', 'bottom']) u[q] = el('div', `position:absolute;left:0;right:0;${q}:0;height:0;background:#000;transition:height .45s`, u.r);
  u.negro = el('div', 'position:absolute;inset:0;background:#000;opacity:1;transition:opacity .35s;pointer-events:none', u.r);
  u.salta = el('button', 'position:absolute;right:calc(14px + var(--r));top:calc(10px + var(--t));padding:8px 14px;border:1px solid #fff6;border-radius:18px;background:#0009;color:#fff;font:700 13px system-ui', u.r); u.salta.type = 'button'; u.salta.textContent = 'Saltar ▸▸';
  u.juego = el('div', 'position:absolute;left:50%;bottom:calc(9vh + 8px + var(--b));transform:translateX(-50%);width:min(560px,92vw);display:none;gap:12px;align-items:center', u.r); const izq = el('div', 'flex:1', u.juego);
  u.aviso = el('div', 'font:800 14px system-ui;text-shadow:0 1px 4px #000;margin-bottom:6px;min-height:18px', izq);
  const barra = (fondo, alto) => { const b = el('div', `position:relative;height:${alto}px;border-radius:${alto / 2}px;border:1px solid #fff8;background:${fondo};margin-bottom:7px;overflow:hidden`, izq); return b; }; u.temp = barra('linear-gradient(90deg,#26415c 0 30%,#3f8f6a 45%,#ffd166 55% 78%,#ff5a2e 88%,#b80f1a)', 18); u.zona = el('div', 'position:absolute;left:46%;width:33%;top:0;bottom:0;border:2px solid #fff;border-radius:6px', u.temp); u.aguja = el('div', 'position:absolute;top:-2px;bottom:-2px;width:5px;margin-left:-2px;background:#fff;box-shadow:0 0 5px #000', u.temp); u.av = el('i', 'display:block;height:100%;width:0;background:linear-gradient(90deg,#c9a24a,#ffe9a0)', barra('#0009', 10));
  u.bot = el('button', 'width:112px;height:92px;border-radius:22px;border:2px solid #ffd166;background:#7a2f12dd;color:#fff;font:800 13px/1.25 system-ui;touch-action:none', u.juego); u.bot.type = 'button'; u.bot.innerHTML = 'TALADRAR<br><small>mantén pulsado</small>';
  u.salta.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); saltaCC(); }); u.r.addEventListener('pointerdown', e => { e.preventDefault(); CC.boton = true; }); for (const q of ['pointerup', 'pointercancel', 'pointerleave']) u.r.addEventListener(q, () => { CC.boton = false; });
  addEventListener('keydown', e => { if (!CC.on || /^F\d/.test(e.code)) return; e.preventDefault(); e.stopImmediatePropagation(); if (e.code === 'Escape' && !e.repeat) saltaCC(); else if (/^(Space|Enter|KeyE|KeyJ)$/.test(e.code)) CC.boton = true; }, true); addEventListener('keyup', e => { if (CC.on && /^(Space|Enter|KeyE|KeyJ)$/.test(e.code)) CC.boton = false; }, true); return u;
}
function ruedaCC(planos, fin, o = {}) {
  if (CC.on) return; const u = pantallaCC(); Object.assign(CC, { on: true, L: planos, i: -1, t: 0, fin, boton: false, temblor: 0, o, yaw: P.a }); releaseAll(); P.vx = P.vz = P.speed = 0; $('hud').style.visibility = 'hidden'; u.r.style.display = 'block'; u.juego.style.display = 'none'; u.negro.style.opacity = o.corte ? 0 : 1; requestAnimationFrame(() => { u.top.style.height = u.bottom.style.height = '8vh'; });
  CC.pasa = dt => { if (!CC.on) return false; P.speed = P.vx = P.vz = 0; P.invul = Math.max(P.invul || 0, .4); avanzaCC(dt); return true; }; P.ocio = CC.pasa; sigueCC();
}
function sigueCC() { const a = CC.L[CC.i]; if (a && a.sale) a.sale(); CC.i++; CC.t = 0; const p = CC.L[CC.i]; if (!p) return cierraCC(); if (p.entra) p.entra(); if (CC.i === 0) setTimeout(() => { CC.ui.negro.style.opacity = 0; }, 40); }
function avanzaCC(dt) { const p = CC.L[CC.i]; if (!p) return; CC.t += dt; CC.temblor = Math.max(0, CC.temblor - dt * 2.2); const k = p.d ? Math.min(1, CC.t / p.d) : 0; if (p.cada) p.cada(dt, k, CC.t); if (CC.on && (p.hasta ? p.hasta(CC.t) : CC.t >= p.d)) sigueCC(); }
function cierraCC() { if (!CC.on) return; CC.on = false; CC.boton = false; const u = CC.ui; u.r.style.display = 'none'; u.top.style.height = u.bottom.style.height = 0; $('hud').style.visibility = ''; if (P.ocio === CC.pasa) P.ocio = null; if (P.mesh) P.mesh.visible = true; camera.fov = camera.aspect < 1 ? 74 : 62; camera.updateProjectionMatrix(); if (CC.o.limpia) CC.o.limpia(); const f = CC.fin; CC.fin = null; if (f) f(); }
// saltar: se recogen los planos y se deja todo como si se hubiera visto entero
function saltaCC() { if (!CC.on || CC.o.fijo) return; CC.saltada = true; cierraCC(); CC.saltada = false; }
const objCC = new THREE.Vector3();
// coloca la cámara en metros de la planta, con el pulso de quien la lleva y lo que tiemble la sala
function encuadra(x, y, z, a, b, c, fov) {
  const t = performance.now() / 1000, q = CC.temblor * .02 + .0025, T1 = Math.sin(t * 31) * q, T2 = Math.sin(t * 37 + 2) * q, est = camera.aspect < 1 ? 1.45 : 1; camera.position.set(OX_B + x + T1, SOTANO + y + T2, z + T1 * .6); objCC.set(OX_B + a + T2 * .5, SOTANO + b, c); camera.lookAt(objCC); const f = Math.min(95, fov * est); if (Math.abs(camera.fov - f) > .01 || camera.near !== .05) { camera.fov = f; camera.near = .05; camera.updateProjectionMatrix(); }
}
// «luz» baja las lámparas de la sala para que mande la luz del plano
const tomaCC = () => { const p = CC.L[CC.i]; if (p && p.luz) LS.corte *= typeof p.luz === 'function' ? p.luz(CC.t / (p.d || 1)) : p.luz; if (p && p.cam) p.cam(p.d ? Math.min(1, CC.t / p.d) : 0, CC.t); };
/* el doble de primer plano: el mismo personaje de las escenas de historia, con gafas de soldar en la frente */
function dobleCC(padre) {
  const id = S.hero ? 'vera' : 'nico', tag = id + S.outfit; let d = CC.doble; if (d && d.tag === tag) { padre.add(d.a.body); d.a.body.visible = true; return d.a; } if (d && d.a.body.parent) d.a.body.parent.remove(d.a.body);
  if (id === 'nico') { const o = OUTFITS[S.outfit]; Object.assign(LOOKS.nico, { cloth: o.shirt, pants: o.pants }); } const a = makeActor(id); a.body.traverse(m => { if (m.isMesh) conLuz(m.material); m.castShadow = m.receiveShadow = false; });
  const B = new Batch(); { const c = new THREE.TorusGeometry(.105, .013, 6, 26); c.rotateX(Math.PI / 2); c.scale(1.02, 1.6, 1.22); c.translate(0, 0, -.022); B.add(c, '#22282c'); for (const s of [-1, 1]) { const g = new THREE.CylinderGeometry(.036, .04, .035, 18); g.rotateX(Math.PI / 2); g.translate(s * .043, 0, .105); B.add(g, '#59636a'); const l = new THREE.CylinderGeometry(.03, .03, .006, 18); l.rotateX(Math.PI / 2); l.translate(s * .043, 0, .124); B.add(l, '#1b4a3a'); } } a.gafas = new THREE.Mesh(B.geo(), gfx.flat ? new THREE.MeshLambertMaterial({ vertexColors: true }) : conLuz(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .16, metalness: .6, envMap: AU.env, envMapIntensity: 1.6 }))); a.neck.add(a.gafas); a.gafas.position.set(0, .2, .03);
  // sudor: gotas que resbalan por la frente y la sien
  a.sudor = []; const gm = new THREE.MeshBasicMaterial({ color: 0xffe9d2, transparent: true, opacity: .3, depthWrite: false }); for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.0032, 8, 6), gm); m.scale.set(1, 1.5, .7); a.neck.add(m); a.sudor.push({ m, x: [-.05, -.02, .03, .055, -.07, .075, .0, .068, -.062][i], y0: [.235, .245, .24, .23, .19, .2, .25, .12, .11][i], v: .008 + i % 4 * .006, t: i * .7 }); }
  CC.doble = { tag, a }; padre.add(a.body); return a;
}
function sudaCC(a, dt, cuanto) { for (const g of a.sudor) { g.t += dt; const y = g.y0 - (g.t * g.v % .075), fr = Math.sqrt(Math.max(0, 1 - (g.x / .098) ** 2)); g.m.position.set(g.x, y, .012 + .133 * fr); g.m.visible = cuanto > .15 && g.x !== 0; g.m.scale.setScalar(.6 + cuanto * .6); } }
// manos a un sitio dado en coordenadas del cuerpo
const manoCC = (u, der, x, y, z) => alcanza(der ? u.armR : u.armL, der ? u.elbR : u.elbL, new THREE.Vector3(x, y, z), new THREE.Vector3(der ? 1 : -1, -.6, -.2), 1);
aporta('escena abierta', () => CC.on);

export { CC, cierraCC, dobleCC, encuadra, manoCC, ruedaCC, sudaCC, tomaCC };
