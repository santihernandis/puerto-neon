/* Caer desde un aparato y paracaídas. Sin abrirlo no hay equilibrio: el cuerpo da vueltas y solo intenta estabilizarse.
   Se abre a mano. Con la vela abierta se gira, se frena y se acelera. */
import { angDiff, clamp, rand } from '../nucleo/utiles.js';
import { escucha, hurt, toast } from '../nucleo/eventos.js';
import { P, T, input } from '../nucleo/estado.js';
import { scene } from '../motor/escena.js';
import { Batch, lin } from '../motor/gfx.js';
import { groundH } from '../mundo/world.js';
import { animatePerson, desdeCadera } from '../personajes/persona.js';
import { isWater } from '../mundo/madrid.js';
import { Snd } from '../motor/audio.js';
import { collide, soporte } from '../motor/colisiones.js';
import { updateHead } from '../personajes/rostro.js';

/* ---------- la vela: nueve celdas en arco, con sus cordinos hasta los hombros ---------- */
const chute = new THREE.Group(), R = 4.6, ALTO = 5.6, vela = new THREE.Group(); {
  const tela = new Batch(), hilo = new Batch(), N = 9, paso = .155, cuerda = 2.3;
  for (let i = 0; i < N; i++) {
    const a = (i - (N - 1) / 2) * paso, x = Math.sin(a) * R, y = ALTO - R + Math.cos(a) * R, col = i % 2 ? '#f4f1ea' : i === (N - 1) / 2 ? '#2a2d5c' : '#e0397e';
    // cada celda: techo abombado, panza plana y boca oscura delante
    for (const [dz, z, h, g] of [[cuerda * .3, cuerda * .33, .3, .07], [cuerda * .36, 0, .24, .05], [cuerda * .34, -cuerda * .33, .12, .02]]) { const c = new THREE.BoxGeometry(R * paso * 1.02, h, dz); c.rotateZ(-a); c.translate(x, y + g, z); tela.add(c, col); }
    const boca = new THREE.BoxGeometry(R * paso * .8, .15, .02); boca.rotateZ(-a); boca.translate(x, y + .07, cuerda * .485); tela.add(boca, '#17181f');
  }
  for (const s of [-1, 1]) { const a = s * (N / 2) * paso, aleta = new THREE.BoxGeometry(.05, .5, cuerda * .8); aleta.rotateZ(-a); aleta.translate(Math.sin(a) * R, ALTO - R + Math.cos(a) * R - .12, 0); tela.add(aleta, '#2a2d5c');
    const arnes = new THREE.Vector3(s * .28, 1.75, 0);
    for (const k of [.6, 1.9, 3.2, 4.3]) for (const z of [.8, -.7]) { const b = s * k * paso, fin = new THREE.Vector3(Math.sin(b) * R, ALTO - R + Math.cos(b) * R - .14, z), d = fin.clone().sub(arnes), c = new THREE.CylinderGeometry(.008, .008, d.length(), 3); c.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()))); c.translate((arnes.x + fin.x) / 2, (arnes.y + fin.y) / 2, (arnes.z + fin.z) / 2); hilo.add(c, '#d9d6cf'); }
    const banda = new THREE.BoxGeometry(.05, .45, .04); banda.translate(s * .26, 1.6, 0); hilo.add(banda, '#22242a'); }
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: lin('#202020') }); vela.add(tela.mesh(m, false, false), hilo.mesh(new THREE.MeshBasicMaterial({ vertexColors: true }), false, false)); chute.add(vela); chute.visible = false;
}

const C = { t: 0, abre: 0, rumbo: 0, gira: 0, aviso: false, giro: 0 };
function quitaVela() { chute.visible = false; P.chute = false; C.t = 0; C.abre = 0; }
function abreParacaidas() {
  if (!P.air || P.chute || P.borde || P.dead || P.y < 3) return false; P.chute = true; C.abre = .001; C.rumbo = P.a; Snd.crash(.18); toast('¡Paracaídas abierto!'); return true;
}
// lo que llevas al saltar: la velocidad del aparato
escucha('ha saltado del aire', (vx, vz) => { P.vx = vx; P.vz = vz; C.t = 0; C.abre = 0; C.aviso = false; C.giro = rand(-2.4, 2.4); });

function caeSinVela(dt, m) {
  C.t += dt; const manda = clamp(C.t / 3.2, 0, 1), w = 1 - manda;      // al principio voltea; poco a poco consigue ponerse boca abajo
  P.vy = Math.max(-38, P.vy - 16 * dt); const q = Math.exp(-.25 * dt); P.vx *= q; P.vz *= q; C.giro *= Math.exp(-.7 * dt); P.a += C.giro * w * dt;
  const u = m.userData, s = Math.sin(C.t * 9), c = Math.cos(C.t * 7.3), tiembla = Math.sin(C.t * 23) * .04, tumbo = 1.45 + Math.sin(C.t * 3.1) * 2.2 * w * w + tiembla;
  animatePerson(m, T, 0, false); u.armL.rotation.x = -.35 + s * 1.6 * w; u.armR.rotation.x = -.35 - s * 1.6 * w; u.armL.rotation.z = -1.75 + c * .7 * w; u.armR.rotation.z = 1.75 + c * .7 * w; u.elbL.rotation.x = u.elbR.rotation.x = -.9 + s * .5 * w;
  u.legL.rotation.x = .25 + c * 1.1 * w; u.legR.rotation.x = .25 - c * 1.1 * w; u.legL.rotation.z = -.3; u.legR.rotation.z = .3; u.kneeL.rotation.x = .9 + s * .7 * w; u.kneeR.rotation.x = .9 - s * .7 * w;
  return [tumbo, Math.sin(C.t * 4.3) * .9 * w];
}
function planea(dt, m) {
  C.abre = Math.min(1, C.abre + dt / 1.3); const a = C.abre, tira = input.y > .25 ? 1 : 0, mete = input.y < -.25 ? 1 : 0;
  C.gira += (-input.x * 1.1 * a - C.gira) * Math.min(1, dt * 3); C.rumbo += C.gira * dt; P.a += angDiff(C.rumbo, P.a) * Math.min(1, dt * 6);
  const v = tira ? 3.2 : mete ? 10 : 6.8, cae = tira ? -2.9 : mete ? -6.8 : -4.6; P.vx += (Math.sin(P.a) * v - P.vx) * Math.min(1, dt * 1.6 * a); P.vz += (Math.cos(P.a) * v - P.vz) * Math.min(1, dt * 1.6 * a);
  P.vy += (cae - Math.abs(C.gira) - P.vy) * Math.min(1, dt * (P.vy < cae ? 1.2 + a * 2.6 : 2)) * a - 16 * dt * (1 - a);
  const u = m.userData, tiron = Math.sin(Math.PI * Math.min(1, a * 1.3)) * (a < .8 ? 1 : 0); animatePerson(m, T, 0, false);
  const manoI = tira ? -.9 : input.x < -.25 ? -1.5 : -2.75, manoD = tira ? -.9 : input.x > .25 ? -1.5 : -2.75; u.armL.rotation.set(manoI, 0, -.22); u.armR.rotation.set(manoD, 0, .22); u.elbL.rotation.x = u.elbR.rotation.x = -.4;
  u.legL.rotation.x = -.28 - tiron * .8 + Math.sin(T * 1.7) * .08; u.legR.rotation.x = -.2 - tiron * .5 - Math.sin(T * 1.7) * .08; u.kneeL.rotation.x = .35 + tiron * .5; u.kneeR.rotation.x = .25 + tiron * .4; u.torso.rotation.x = -.08 - tiron * .3; desdeCadera(u);
  vela.scale.set(.18 + .82 * a * a, .55 + .45 * a, .5 + .5 * a); vela.rotation.z = -C.gira * .28 + Math.sin(T * 1.3) * .03; vela.rotation.x = -(tira ? .12 : mete ? -.1 : 0);
  return [(mete ? .14 : tira ? -.1 : .03) + Math.sin(T * 1.1) * .025, -C.gira * .3];
}
// devuelve true mientras esté en el aire: entonces manda esto y no las piernas
function vuela(dt, salta) {
  if (!P.air || P.borde) return false; const m = P.mesh;
  if (salta) abreParacaidas(); P.run = false; P.speed = 0;
  const [cabeceo, alabeo] = P.chute ? planea(dt, m) : caeSinVela(dt, m);
  P.x += P.vx * dt; P.z += P.vz * dt; collide(P, .55, P.y); const piso = soporte(P.x, P.z, P.y), suelo = P.y + P.vy * dt - piso, golpe = -P.vy;
  if (suelo <= 0) {
    const vela_ = P.chute && C.abre > .7, v = Math.hypot(P.vx, P.vz), agua = !piso && isWater(P.x, P.z); P.y = P.suelo = piso; P.vy = 0; P.air = false; quitaVela(); m.rotation.set(0, P.a, 0, 'YXZ');
    if (agua) { Snd.crash(.2); return false; }
    if (!vela_) { if (golpe > 19) hurt((golpe - 17) * 6); else if (golpe > 8) hurt((golpe - 8) * 2); P.stun = Math.max(P.stun, 1.4); return true; }
    // con vela: de pie si se frenó; si no, unos pasos o una rodada
    if (golpe > 6 || v > 8.5) { hurt(Math.round(Math.max(3, golpe - 4))); P.stun = .9; } else { P.vx *= .5; P.vz *= .5; } return true;
  }
  P.y = suelo + piso;
  if (!P.chute && P.y < 45 && !C.aviso) { C.aviso = true; toast('¡ABRE EL PARACAÍDAS!'); }
  // el cuerpo gira alrededor de su centro, no de los pies
  const hondo = groundH(P.x, P.z), alza = .95 * (1 - Math.cos(cabeceo)), atras = .95 * Math.sin(cabeceo);
  m.visible = true; m.position.set(P.x - Math.sin(P.a) * atras, hondo + P.y + alza, P.z - Math.cos(P.a) * atras); m.rotation.set(cabeceo, P.a, alabeo, 'YXZ'); updateHead(m, 2, 'miedo', null, dt);
  chute.visible = P.chute; chute.position.set(P.x, hondo + P.y, P.z); chute.rotation.y = P.a; return true;
}
// quien aparece en el suelo por otro camino (morir, cambiar de personaje) no arrastra la vela
escucha('vida', () => { if (chute.visible && !P.air) quitaVela(); });
scene.add(chute);

export { abreParacaidas, chute, vuela };
