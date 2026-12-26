/* Dinámica de vehículos: inercia de giro, agarre de los neumáticos, derrape, balanceo, dos ruedas y vuelco.
   Convenio: +l es el costado izquierdo (cos a, −sen a). c.wr = giro (rad/s), c.vs = velocidad de lado, c.al = aceleración lateral, c.r = vuelco (rad), c.rv = su velocidad. */
import { clamp, dist, pick, rand } from '../nucleo/utiles.js';
import { toast } from '../nucleo/eventos.js';
import { P, S, T } from '../nucleo/estado.js';
import { Snd } from '../motor/audio.js';
import { golpe } from './choques.js';
import { burst, particle } from '../motor/efectos.js';
/* b: media vía, h: altura del centro de gravedad, m0 y m1: agarre parado y a tope, como fracción de lo que haría volcar; par: fuerza con la que gira */
const APOYO = {
  sedan: { b: .85, h: .75, m0: .76, m1: 1.13, par: 7.5 }, taxi: { b: .85, h: .75, m0: .76, m1: 1.13, par: 7.5 }, deportivo: { b: .95, h: .5, m0: .66, m1: .9, par: 10 },
  poli: { b: .9, h: .62, m0: .72, m1: 1.05, par: 9 }, furgo: { b: .85, h: 1.05, m0: .9, m1: 1.16, par: 5 }, blindado: { b: .95, h: 1.15, m0: .9, m1: 1.1, par: 4 }, jeep: { b: .9, h: .95, m0: .8, m1: 1.16, par: 7 },
  moto: { b: .85, h: .65, m0: .85, m1: .95, par: 12 }, lancha: { b: 1.5, h: .5, m0: .14, m1: .2, par: 3.2 }, tanque: { b: 1.6, h: .9, m0: .5, m1: .6, par: 6 },
};
// los coches con ficha solo dicen media vía y altura del peso: cuanto más alto, más agarra para lo que haría falta para volcar
const deFicha = ({ ap: [b, h] }) => { const k = clamp((h / b - .5) / .7, 0, 1); return { b, h, m0: .66 + .22 * k, m1: .9 + .26 * k, par: 10 - 5 * k }; };
const G = 20, CAJA = { b: .95, h: .72, k2: 1.9 }, VIA = .8, apoyo = c => APOYO[c.type] || (c.t.ap ? APOYO[c.type] = deFicha(c.t) : APOYO.sedan), inercia = q => (q.b * q.b + q.h * q.h) * 2.1;
const vuelca = c => !c.t.air && !c.t.big && c.type !== 'moto' && c.type !== 'lancha' && !c.flat;
/* aceleración lateral máxima. A dos ruedas queda poca goma en el suelo: solo un poco más de la justa para seguir levantándose, y así da tiempo a corregir */
const agarre = c => {
  const q = apoyo(c), k = Math.min(1, Math.abs(c.v) / c.t.max), f = Math.min(1, Math.abs(c.r || 0)), m = G * q.b / q.h * (q.m0 + (q.m1 - q.m0) * k * k); if (f < .02) return m;
  return Math.min(m, G * Math.max(.12, q.b * Math.cos(f) - q.h * Math.sin(f)) / (q.h * Math.cos(f) + q.b * Math.sin(f)) * 1.15);
};

const tumba = (c, a, dt) => { const n = dt > .02 ? 2 : 1, h = dt / n; c.ml = c.ml || 0; c.mlv = c.mlv || 0; for (let i = 0; i < n; i++) { c.mlv += ((a - c.ml) * 34 - c.mlv * 10.5) * h; c.mlv = clamp(c.mlv, -2.4, 2.4); c.ml += c.mlv * h; } };
/* volante del jugador: el coche tarda en empezar a girar y en dejar de hacerlo, y si le falta agarre se va de lado */
function conduce(c, dt, volante, freno) {
  const t = c.t, q = apoyo(c), v = c.v, av = Math.abs(v), k = Math.min(1, av / t.max), moto = c.type === 'moto', extra = moto ? 1 + .95 * k * k : 1, mu = agarre(c) * extra, mano = freno && !t.big && c.type !== 'lancha', gs = moto ? 4.2 - .6 * k : 6.5 - 2.5 * k;
  c.st = (c.st || 0) + clamp(volante - (c.st || 0), -dt * gs, dt * gs);
  let w = -c.st * t.turn * (S.hero ? 1.12 : 1) * (t.big ? .55 : clamp(av / 9, 0, 1)) * (v < 0 ? -1 : 1) * (mano ? 1.7 : 1);
  /* la moto no gira con el manillar sino con el cuerpo: primero se tumba, con su peso, y gira tanto como esté tumbada */
  if (moto) { tumba(c, c.st * Math.min(1.02, Math.atan(mu / G)) * clamp(av / 13, 0, 1) * (v < 0 ? 0 : 1), dt); c.mlT = T; const b = clamp((av - 3) / 6, 0, 1), giro = -G * extra * Math.tan(clamp(c.ml, -.93, .93)) / Math.max(av, 5) * (mano ? 1.5 : 1); w = w * (1 - b) + giro * b; }
  if (!t.big) { const m = mu * (mano ? 1.5 : c.type === 'lancha' ? 6 : 1) / Math.max(av, 4); w = clamp(w, -m, m); }
  c.wr = (c.wr || 0) + clamp(w - (c.wr || 0), -q.par * dt, q.par * dt); const da = c.wr * dt; c.a += da;
  const vs = c.vs || 0; c.vs = vs - v * da; c.v += vs * da;      // la velocidad conserva su dirección aunque el morro gire
  const f = clamp(c.vs, -mu * (mano ? .45 : 1.15) * dt, mu * (mano ? .45 : 1.15) * dt); c.vs -= f; c.al = -f / (dt || 1); c.alT = T;
  if (!t.big) c.v -= Math.sign(v) * Math.min(av, Math.abs(c.al) * k * .11 * dt);      // girar a tope frena
  const des = Math.abs(c.vs); if (des > .5) c.v -= Math.sign(c.v) * Math.min(Math.abs(c.v), des * .35 * dt);
  if (des > 3 && c.type !== 'lancha' && c.y < .5) { for (const s of [-.8, .8]) if (Math.random() < .5) particle(c.x - Math.sin(c.a) * 1.4 + Math.cos(c.a) * s, .2, c.z - Math.cos(c.a) * 1.4 - Math.sin(c.a) * s, '#d8d6d2', rand(.3, .6), 0, 1, 0, .5); if (T - (c.chirT || -9) > .35 && c === P.car) { c.chirT = T; Snd.crash(.035); } }
}
/* volante automático (tráfico y policía): mismo cuerpo, mismas reglas */
function vira(c, falta, max, dt) {
  const av = Math.abs(c.v), m = Math.min(max, agarre(c) / Math.max(av, 4)), w = clamp(falta * 6, -m, m), p = apoyo(c).par * (c.type === 'moto' ? .3 : 2.4) * dt; c.wr = (c.wr || 0) + clamp(w - (c.wr || 0), -p, p); c.a += c.wr * dt; c.al = c.v * c.wr; c.alT = T; c.st = clamp(-c.wr * 2.6 / Math.max(av, 3) * 1.6, -1, 1);
}
// un golpe de costado: las ruedas se traban y el impulso levanta el coche. jl: velocidad que recibe hacia +l
const empujon = (c, jl) => { if (!vuelca(c)) return; const q = apoyo(c); c.rv = (c.rv || 0) - jl * q.h / inercia(q) * .62; };

const altura = r => CAJA.b * Math.abs(Math.sin(r)) + CAJA.h * Math.abs(Math.cos(r));
const lado = (c, d) => { c.x += Math.cos(c.a) * d; c.z -= Math.sin(c.a) * d; };
function impacto(c, w) {      // cada cara que da contra el suelo suena, echa chispas y daña
  const f = Math.abs(w); if (f < .8 || c.meceT > T) return; if (dist(c, P) < 60) { Snd.crash(Math.min(.5, f * .09)); burst(c.x, c.y + .4, c.z, ['#ffd166', '#fff', '#8a8a88'], Math.min(10, f * 2 | 0), 5, .14); }
  for (let i = 0; i < 3; i++) particle(c.x + rand(-1, 1), c.y + .4, c.z + rand(-1, 1), pick([c.color, '#cfe4ea', '#2a2c2e']), rand(.06, .16), rand(-3, 3), rand(2, 4), rand(-3, 3), .8, 14); golpe(c, f * (c === P.car ? 3 : 6));
}
function endereza(c) { c.r = c.rv = 0; c.caja = false; c.techoT = 0; }
/* una vez por fotograma y coche: desplazamiento lateral, balanceo y vuelco */
function dinamica(c, dt) {
  if (c.vs) { lado(c, c.vs * dt); if (c !== P.car || c.caja) { c.vs -= clamp(c.vs, -12 * dt, 12 * dt); } }
  if (T - (c.alT === undefined ? -9 : c.alT) > .1) { c.al = 0; c.wr = 0; c.st = (c.st || 0) * .9; }
  const al = c.al || 0; if (c.type === 'moto') { if (c.mlT !== T) tumba(c, c.driver || c === P.car ? -Math.atan2(al, G) * .95 : .15, dt); return; }      // sin nadie, apoyada en la pata
  if (c.type === 'lancha') { c.bl = (c.bl || 0) + (clamp(-(c.wr || 0) * c.v * .008, -.3, .3) - (c.bl || 0)) * Math.min(1, dt * 4); return; }
  if (!vuelca(c)) return;
  /* la suspensión se carga hacia fuera de la curva, con un pequeño rebote */
  { const n = dt > .02 ? 2 : 1, h = dt / n; c.bl = c.bl || 0; c.bv = c.bv || 0; for (let i = 0; i < n; i++) { c.bv += ((clamp(al * .0034, -.09, .09) - c.bl) * 110 - c.bv * 9) * h; c.bl += c.bv * h; } }
  c.r = c.r || 0; c.rv = c.rv || 0; const aire = c.airT > .1;
  if (!c.caja) {
    const q = apoyo(c), k2 = inercia(q); if (!c.r && !c.rv && Math.abs(al) * q.h <= G * q.b) return;
    const s = Math.sign(c.r) || Math.sign(c.rv) || Math.sign(al), f0 = Math.abs(c.r), bb = q.b * Math.cos(f0) - q.h * Math.sin(f0), hh = q.h * Math.cos(f0) + q.b * Math.sin(f0);
    const w = c.rv * s + (aire ? 0 : (al * s * hh - G * bb) / k2 * dt), f = f0 + w * dt; c.rv = w * s; c.r = f * s;
    if (f <= 0) { c.r = 0; c.rv = 0; if (w < -1.2) { c.syv = (c.syv || 0) + w * .25; c.bv += w * s * .35; if (c === P.car || dist(c, P) < 40) Snd.crash(Math.min(.2, -w * .05)); } return; }
    if (f > .12 && !c.dosR) { c.dosR = T; } else if (f < .05) c.dosR = 0;
    if (f > 1) { c.caja = true; c.rv += s * Math.abs(c.v) * .07; lado(c, (-VIA + VIA * Math.cos(c.r)) * s - CAJA.h * Math.sin(c.r)); c.dosR = 0; if (c === P.car) toast('¡Has volcado!\nMueve la dirección para enderezar el coche o sal'); }
    return;
  }
  /* volcado: una caja que rueda sobre sus aristas */
  const s1 = Math.sin(c.r), c1 = Math.cos(c.r), caraA = Math.floor(c.r / (Math.PI / 2)), quieto = Math.abs(c.rv) < .01;
  if (!aire) {
    let a = -G * (CAJA.b * c1 * Math.sign(s1) - CAJA.h * s1 * Math.sign(c1)) / CAJA.k2 - clamp((c.vs || 0) / 2, -1, 1) * 8 * altura(c.r) / CAJA.k2; if (c.meceT > T) a += c.mece * 17;
    const enCara = Math.abs(c.r - Math.round(c.r / (Math.PI / 2)) * Math.PI / 2) < .004; if (!(quieto && enCara && !(c.meceT > T) && Math.abs(c.vs || 0) < 3)) c.rv += a * dt; else c.rv = 0; c.v -= clamp(c.v, -9 * dt, 9 * dt); if (Math.abs(c.v) > 6 && Math.random() < .5) burst(c.x, c.y + .1, c.z, ['#ffd166', '#fff'], 1, 4, .1);
  }
  c.r += c.rv * dt; if (!aire) lado(c, -c.rv * altura(c.r) * dt * .8); const cara = Math.floor(c.r / (Math.PI / 2));
  if (cara !== caraA && !aire) {
    impacto(c, c.rv); const m = Math.max(cara, caraA) * Math.PI / 2; c.rv *= .52; if (Math.abs(c.rv) < 1.1 && !(c.meceT > T)) { c.r = m; c.rv = 0; }
    if (Math.abs(Math.round(m / (Math.PI / 2))) % 4 === 0 && (c.meceT > T || Math.abs(c.rv) < 4)) { endereza(c); c.bv += rand(-1, 1); c.syv = (c.syv || 0) - 1; return; }
  }
  if (c !== P.car && c.driver && (c.techoT = (c.techoT || 0) + dt) > 1.3) golpe(c, 9999);      // quien iba dentro sale como puede
}
// balancear el coche volcado con la dirección
const mece = (c, x) => { if (Math.abs(x) > .4 && Math.abs(c.v) < 5) { c.mece = Math.sign(x); c.meceT = T + .06; } };
/* coloca la malla ya inclinada: gira sobre las ruedas que siguen en el suelo o rueda como una caja */
function inclina(c) {
  const m = c.mesh; if (c.type === 'moto') { m.rotation.z = c.ml || 0; return; } if (c.type === 'lancha') { m.rotation.z = c.bl || 0; return; } if (!vuelca(c)) return;
  const r = c.r || 0; m.rotation.z = r + (c.caja ? 0 : c.bl || 0); if (!r) return; let x, y;
  if (c.caja) { x = CAJA.h * Math.sin(r); y = altura(r) - CAJA.h * Math.cos(r); } else { const s = Math.sign(r); x = (-VIA + VIA * Math.cos(r)) * s; y = VIA * Math.sin(Math.abs(r)); }
  m.position.x += Math.cos(c.a) * x; m.position.z -= Math.sin(c.a) * x; m.position.y += y;
}

export { conduce, dinamica, empujon, endereza, inclina, mece, vira };
