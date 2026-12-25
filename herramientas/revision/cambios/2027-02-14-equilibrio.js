/* Perder el equilibrio: chocar corriendo, saltar de un aparato y el paracaídas nuevo. */
const BASE = `P.ocio = null; avisa('vida', .01); CAP.limpia(); if (P.car) exitCar(true); if (P.inside) leave(); clearWanted(); S.hp = 100; P.dead = P.stun = P.y = P.vy = 0; P.air = P.chute = false; S.time = 12; for (const c of [...cars]) removeCar(c); for (const q of [...peds]) scene.remove(q.mesh); peds.length = 0;
const D = 1 / 30, e = ROADS.filter(q => q.tipo === 'avenida').sort((a, b) => b.len - a.len)[0], o = laneAt(e, 1, e.len / 2, 0), a = Math.atan2(e.dx, e.dz), s = Math.sin(a), k = Math.cos(a);
const mira = (lado, alto, frente, sube, f) => { const y = P.y; CAP.pinta(P.x + Math.cos(P.a) * lado + Math.sin(P.a) * frente, y + alto, P.z - Math.sin(P.a) * lado + Math.cos(P.a) * frente, P.x, y + sube, P.z, f); };`;
const choca = `P.x = o.x; P.z = o.z; P.a = a; const n = makeNPC(o.x + s * 3, o.z + k * 3, '#6f9bb0', '#2b3f5c'); n.gen = 'simpatico'; n.keep = true; n.hold = 99; n.a = a + 1.57; peds.push(n); let t = -1; for (let i = 0; i < 90 && t < .3; i++) { cambia.T(T + D); if (window.choqueGente) { if (!P.ocio) { P.vx = s * 10.5; P.vz = k * 10.5; P.x += P.vx * D; P.z += P.vz * D; choqueGente(); } else if (!P.ocio(D)) P.ocio = null; if (t >= 0 || n.caido || n.deseq) t = Math.max(0, t) + D; } else { if (t < 0) { P.x += s * 10.5 * D; P.z += k * 10.5 * D; P.mesh.position.set(P.x, groundH(P.x, P.z), P.z); P.mesh.rotation.set(0, a, 0, 'YXZ'); animatePerson(P.mesh, T, 10.5, false); if (Math.hypot(n.x - P.x, n.z - P.z) < 1) t = 0; } else t += D; } updatePeds(D); updateRags(D); } P.mesh.visible = n.mesh.visible = true; mira(6, 2.4, 2, .8, 45);`;
const cae = (abre, pasos) => `P.x = o.x; P.z = o.z; P.a = a; P.y = 130; P.air = true; if (window.vuela) { avisa('ha saltado del aire', s * 12, k * 12); for (let i = 0; i < 40; i++) { cambia.T(T + D); vuela(D, false); } if (${abre}) abreParacaidas(); for (let i = 0; i < ${pasos}; i++) { cambia.T(T + D); vuela(D, false); } } else { P.chute = ${abre}; for (let i = 0; i < 20; i++) { cambia.T(T + D); updatePlayer(D); } } mira(8, 3.5, 5, 2.6, 50);`;
const e_ = (titulo, mira, codigo) => ({ titulo, mira, calidad: 'media', compresion: .4, foco: [50, 50], codigo: BASE + codigo });
module.exports = {
  titulo: 'Equilibrio y paracaídas',
  resumen: ['La gente ya no salta a un lado cuando corres hacia ella: si chocas, los dos perdéis el equilibrio y, a la carrera, uno acaba en el suelo.', 'Al saltar de un aparato el cuerpo da vueltas y solo intenta estabilizarse.', 'El paracaídas se abre a mano (botón de acción o saltar) y es un ala que gira, frena y acelera. Sin abrirlo, la caída mata.'],
  escenas: [
    e_('Chocar corriendo', 'Antes se atravesaban o el otro se apartaba.', choca),
    e_('Recién saltado', 'Sin paracaídas no hay equilibrio.', cae(false, 0)),
    e_('Paracaídas abierto', 'Antes era media bola que se abría sola.', cae(true, 80)),
  ],
  datos: [],
  manual: [['Corre contra una persona', 'Os tambaleáis o caéis.'], ['Salta del helicóptero y pulsa «Abrir paracaídas»', 'Con el joystick giras; adelante aceleras y atrás frenas.'], ['Salta y no lo abras', 'Mueres al llegar al suelo.']],
};
