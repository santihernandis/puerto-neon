/* Luz de los interiores: cada lámpara, ventana, pantalla o sirena alumbra desde donde está.
   Al entrar se calcula un mapa visto desde arriba (cuánta luz llega, desde qué lado y a qué altura está el foco, y qué tapan paredes y muebles);
   luego todos los materiales lo leen, así que cuesta lo mismo con un foco que con ochenta.
   Mapa A: rgb = luz de las lámparas, a = parte que llega al suelo sin que la tape un mueble.
   Mapa B: rg = dirección, b = altura del foco, a = distancia en planta.  Mapa C: r = claridad de la calle, g = sirenas, b = cota del suelo. */
import { P, T, cops, mate, peds } from '../nucleo/estado.js';
import { scene } from './escena.js';
const u_ = v => ({ value: v });
const LS = { a: u_(null), b: u_(null), c: u_(null), w: u_(new THREE.Vector4(0, 0, 1, 1)), k: u_(new THREE.Vector4(0, 0, 0, 0)), sol: u_(new THREE.Vector3(0, 1, 0)), solc: u_(new THREE.Vector3()), v: u_(new THREE.Vector4()), vy: u_(-1), f: u_(new THREE.Vector4()), fz: u_(new THREE.Vector3()), g: u_(new THREE.Vector4(1, 0, 0, 0)), n: u_(new THREE.Vector4()), calle: null, sala: null, sirena: 0, corte: 1, cristal: null };
const EJE_SALA = new THREE.Vector3(0, 1, 0), PASO_L = .25, LEJOS = 9.5;
const LS_CAB = 'uniform sampler2D lsA, lsB, lsC; uniform vec4 lsW, lsK, lsV; uniform vec3 lsSol, lsSolC; uniform float lsVy; uniform vec4 lsF; uniform vec3 lsFz; uniform vec4 lsG, lsN;\n';
const LS_LUZ = `
    float lsDen = 0.;
    if (lsK.x > .001) { vec3 lP = vLzP; vec3 n = normalize(vLzN + vec3(0., 1e-4, 0.));
      #ifdef DOUBLE_SIDED
        if (!gl_FrontFacing) n = -n;
      #endif
      if (lsN.y > .5) { vec2 r = vLzP.xz - lsG.zw; lP = vec3(r.x * lsG.x - r.y * lsG.y, vLzP.y - lsN.x, r.x * lsG.y + r.y * lsG.x); n.xz = vec2(n.x * lsG.x - n.z * lsG.y, n.x * lsG.y + n.z * lsG.x); }
      vec2 q = (lP.xz + n.xz * .24 - lsW.xy) * lsW.zw;
      if (q.x > 0. && q.y > 0. && q.x < 1. && q.y < 1. && (lsN.y < .5 || lP.y > .6 - lsN.y && lP.y < lsN.z)) {
        // un local abierto en la calle: bajo techo no llega el sol y del cielo entra poco, cada vez menos según te alejas de la puerta
        if (lsN.y > .5) { float zf = lsN.w - lP.z, som = 1. - smoothstep(0., .3, zf); lsDen = smoothstep(0., 1.3, zf); float cie = 1. - lsDen * .87; reflectedLight.directDiffuse *= som; reflectedLight.directSpecular *= som; reflectedLight.indirectDiffuse *= cie; reflectedLight.indirectSpecular *= cie; }
        vec4 a = texture2D(lsA, q), b = texture2D(lsB, q), c = texture2D(lsC, q); vec3 lam = a.rgb * a.rgb * 4. * lsK.x; float y = lP.y + floor(c.b * 255. + .5) / 31.875, H = b.b * 8., R = b.a * b.a * 90., h = H - y, inv = 1. / (h * h + R + .12);
        vec2 d = b.rg * 2. - 1.; float f = min((H * H + R) * inv, 5.), l = max((dot(n.xz, d) * sqrt(R) + n.y * h) * sqrt(inv), 0.); if (y < .07 && n.y > .5) l *= a.a;
        vec3 e = lam * (f * l + .27 + .07 * n.y);
        e += vec3(.86, .94, 1.) * c.r * c.r * 4. * lsK.y * (.62 + .38 * n.y); e += vec3(1., .05, .035) * c.g * c.g * 4. * lsK.z * (.7 + .3 * abs(n.y));
        // rayo de sol: se sigue hacia arriba hasta la claraboya; los nervios dejan sombra
        if (lsVy > 0. && lsSolC.r > .01) { float s = dot(n, lsSol); if (s > 0. && lP.y < lsVy) { vec2 p = lP.xz + lsSol.xz * (lsVy - lP.y) / lsSol.y; if (p.x > lsV.x && p.y > lsV.y && p.x < lsV.z && p.y < lsV.w) { vec2 r = abs(fract((p - lsV.xy) / vec2(2.1, 1.9)) - .5); e += lsSolC * s * smoothstep(.5, .455, max(r.x, r.y)); } } }
        // sol por la fachada: el rayo sale por la abertura (lsF: x0, x1, y0, y1) del plano lsFz.x y no pasa de lsFz.y; lsFz.z, ancho de cada hoja
        if (lsFz.z > 0. && lsSolC.r > .01) { float s = dot(n, lsSol); if (s > 0. && lP.z < lsFz.y) { float k = 1.; if (lP.z > lsFz.x) { float t = (lsFz.x - lP.z) / min(lsSol.z, -1e-3); vec2 p = lP.xy + lsSol.xy * t; k = step(lsSol.z, -.02) * step(lsF.x, p.x) * step(p.x, lsF.y) * step(lsF.z, p.y) * step(p.y, lsF.w) * smoothstep(.5, .475, abs(fract((p.x - lsF.x) / lsFz.z) - .5)); } e += lsSolC * s * k * .8; } }
        float mt = 0.;
        #ifdef STANDARD
          mt = metalnessFactor; vec3 v = normalize(cameraPosition - vLzP); if (lsN.y > .5) v.xz = vec2(v.x * lsG.x - v.z * lsG.y, v.x * lsG.y + v.z * lsG.x); vec3 L = normalize(vec3(d.x * sqrt(R), h, d.y * sqrt(R)) + 1e-4); float pu = 1. - roughnessFactor;
          reflectedLight.directSpecular += lam * f * pow(max(dot(n, normalize(v + L)), 0.), 6. + 90. * pu * pu) * pu * (y < .07 ? a.a : 1.) * mix(vec3(.45), diffuseColor.rgb, mt);
        #endif
        reflectedLight.indirectDiffuse += e * diffuseColor.rgb * (1. - mt * .45);
      } }`;
function ponUniformesSala(s) { s.uniforms.lsA = LS.a; s.uniforms.lsB = LS.b; s.uniforms.lsC = LS.c; s.uniforms.lsW = LS.w; s.uniforms.lsK = LS.k; s.uniforms.lsV = LS.v; s.uniforms.lsVy = LS.vy; s.uniforms.lsF = LS.f; s.uniforms.lsFz = LS.fz; s.uniforms.lsG = LS.g; s.uniforms.lsN = LS.n; s.uniforms.lsSol = LS.sol; s.uniforms.lsSolC = LS.solc; }

/* ---------- cálculo del mapa ----------
   sala.focos: [{ x, y, z, c: color, i: intensidad, dia | sirena }] en metros de la sala; sala.tapaLuz(a, b) corta el paso entre habitaciones */
function calculaLuz(s) {
  const W = s.W, z0 = s.luzZ ? s.luzZ[0] : -s.D / 2, D = s.luzZ ? s.luzZ[1] - z0 : s.D, nx = Math.ceil(W / PASO_L), nz = Math.ceil(D / PASO_L), N = nx * nz, x0 = -W / 2;
  const col = new Float32Array(N * 3), peso = new Float32Array(N), sue = new Float32Array(N), dir = new Float32Array(N * 2), alt = new Float32Array(N), pla = new Float32Array(N), dia = new Float32Array(N), sir = new Float32Array(N), piso = new Float32Array(N);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) piso[j * nx + i] = s.piso ? s.piso(s.ox + x0 + (i + .5) * PASO_L, z0 + (j + .5) * PASO_L) : 0;
  const cajas = s.boxes.map(b => ({ x0: b.x0 - s.ox, x1: b.x1 - s.ox, z0: b.z0 - s.oz, z1: b.z1 - s.oz, h: b.h === undefined ? 1.2 : b.h, y: s.piso ? s.piso((b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2) : 0 })), tinta = new THREE.Color();
  for (const f of s.focos) {
    tinta.set(f.c || '#fff1d6'); const pf = s.piso ? s.piso(s.ox + f.x, f.z) : 0, H = Math.max(.6, f.y - pf), al = f.al || LEJOS, cer = f.dia || f.sirena ? [] : cajas.filter(b => Math.abs(b.y - pf) < 1 && b.x1 > f.x - al && b.x0 < f.x + al && b.z1 > f.z - al && b.z0 < f.z + al && b.h < H), A = { x: s.ox + f.x, z: f.z };
    const i0 = Math.max(0, Math.floor((f.x - al - x0) / PASO_L)), i1 = Math.min(nx - 1, Math.ceil((f.x + al - x0) / PASO_L)), j0 = Math.max(0, Math.floor((f.z - al - z0) / PASO_L)), j1 = Math.min(nz - 1, Math.ceil((f.z + al - z0) / PASO_L));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const x = x0 + (i + .5) * PASO_L, z = z0 + (j + .5) * PASO_L, dx = f.x - x, dz = f.z - z, r2 = dx * dx + dz * dz; if (r2 > al * al) continue; const q = j * nx + i, corte = 1 - r2 / (al * al), w = f.i * corte * corte / (r2 + H * H) - .004; if (w <= 0) continue;
      if (s.tapaLuz && s.tapaLuz(A, { x: s.ox + x, z })) continue; if (f.dia) { dia[q] += w; continue; } if (f.sirena) { sir[q] += w; continue; }
      let ve = 1; const y = piso[q] - pf;      // del punto del suelo al foco: ¿lo corta algún mueble?
      for (const b of cer) { let t0 = 0, t1 = 1; for (const [o, d, m, M] of [[x, dx, b.x0, b.x1], [z, dz, b.z0, b.z1], [y, H - y, -1, b.h]]) { if (Math.abs(d) < 1e-5) { if (o < m || o > M) { t0 = 2; break; } continue; } let p = (m - o) / d, u = (M - o) / d; if (p > u) [p, u] = [u, p]; if (p > t0) t0 = p; if (u < t1) t1 = u; if (t0 > t1) break; } if (t0 < t1) { ve = 0; break; } }
      const r = Math.sqrt(r2) || .01; col[q * 3] += w * tinta.r; col[q * 3 + 1] += w * tinta.g; col[q * 3 + 2] += w * tinta.b; peso[q] += w; sue[q] += w * ve; dir[q * 2] += w * dx / r; dir[q * 2 + 1] += w * dz / r; alt[q] += w * H; pla[q] += w * r;
    }
  }
  const a = new Uint8Array(N * 4), b = new Uint8Array(N * 4), c = new Uint8Array(N * 4), raiz = v => Math.min(255, Math.sqrt(Math.min(v, 4) / 4) * 255), suave = (q, i, j) => { let t = 0, m = 0; for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) { const I = i + u, J = j + v; if (I < 0 || J < 0 || I >= nx || J >= nz) continue; const k = J * nx + I; if (!peso[k]) continue; t += sue[k] / peso[k]; m++; } return m ? t / m : 1; };
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const q = j * nx + i, k = q * 4, w = peso[q] || 1; for (let e = 0; e < 3; e++) a[k + e] = raiz(col[q * 3 + e]); a[k + 3] = suave(q, i, j) * 255;
    b[k] = (dir[q * 2] / w * .5 + .5) * 255; b[k + 1] = (dir[q * 2 + 1] / w * .5 + .5) * 255; b[k + 2] = (peso[q] ? alt[q] / w : 3) / 8 * 255; b[k + 3] = Math.sqrt(Math.min(1, (pla[q] / w) ** 2 / 90)) * 255; c[k] = raiz(dia[q]); c[k + 1] = raiz(sir[q]); c[k + 2] = -piso[q] * 31.875;
  }
  const tex = d => { const t = new THREE.DataTexture(d, nx, nz, THREE.RGBAFormat); t.magFilter = t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true; return t; };
  return { a: tex(a), b: tex(b), c: tex(c), da: a, db: b, nx, nz, x0: s.ox + x0, z0: s.oz + z0, W: nx * PASO_L, D: nz * PASO_L };
}
/* ---------- sombra de la gente: cae al lado contrario del foco y se alarga al alejarse de él ---------- */
const SOM_MAX = 22, somM = new THREE.Matrix4(), somQ = new THREE.Quaternion(), somE = new THREE.Euler(), somP = new THREE.Vector3(), somS = new THREE.Vector3(); let somT = 0;
function sombraDe(o, L, n, piso) {
  const i = Math.floor((o.x - L.x0) / PASO_L), j = Math.floor((o.z - L.z0) / PASO_L); if (i < 0 || j < 0 || i >= L.nx || j >= L.nz) return n; const k = (j * L.nx + i) * 4, dx = L.db[k] / 127.5 - 1, dz = L.db[k + 1] / 127.5 - 1, m = Math.hypot(dx, dz), H = L.db[k + 2] / 31.875, r = L.db[k + 3] / 255 * 9.5, lar = Math.min(2.4, 1.7 * r / Math.max(1, H - 1.4)) * Math.min(1, m * 1.2), a = Math.atan2(-dx, -dz);
  somE.set(0, a, 0); somQ.setFromEuler(somE); somP.set(o.x + Math.sin(a) * lar * .45, piso + .024 + n * .0004, o.z + Math.cos(a) * lar * .45); somS.set(.62, 1, .62 + lar); somM.compose(somP, somQ, somS); LS.som.setMatrixAt(n, somM); return n + 1;
}
function sombrasSala(s, cl) {
  if (!LS.som) { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), d = g.createRadialGradient(32, 32, 3, 32, 32, 32); d.addColorStop(0, 'rgba(0,0,0,.62)'); d.addColorStop(.5, 'rgba(0,0,0,.34)'); d.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = d; g.fillRect(0, 0, 64, 64); const q = new THREE.PlaneGeometry(1, 1); q.rotateX(-Math.PI / 2); LS.som = new THREE.InstancedMesh(q, new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }), SOM_MAX); LS.som.frustumCulled = false; LS.som.userData.fijo = true; scene.add(LS.som); }
  LS.som.position.set(cl ? cl.x : 0, cl ? cl.y : 0, cl ? cl.z : 0); LS.som.rotation.y = cl ? cl.g : 0;
  if (cl) { let n = 0; const c = Math.cos(cl.g), e = Math.sin(cl.g); for (const o of [P, mate, ...peds, ...cops, ...(s.quietos || [])]) { if (n >= SOM_MAX || o.car || o.down || o === P && (P.dead || !P.mesh.visible)) continue; const a = o.x - cl.x, b = o.z - cl.z; if (Math.abs(a) < 14 && Math.abs(b) < 14 && a * e + b * c < cl.z1) { const l = { x: a * c - b * e, z: a * e + b * c }; n = sombraDe(l, s.luz, n, cl.suelo ? cl.suelo(l.x, l.z) : 0); } } LS.som.count = n; LS.som.visible = n > 0; LS.som.instanceMatrix.needsUpdate = true; return; }
  let n = 0; for (const o of [P, mate, ...peds, ...cops, ...(s.quietos || [])]) if (n < SOM_MAX && (o === P ? !P.dead && P.mesh.visible : o.fija || o.room === s && o.mesh) && Math.hypot(o.x - P.x, o.z - P.z) < 26) n = sombraDe(o, s.luz, n, s.piso ? s.piso(o.x, o.z) : 0); LS.som.count = n; LS.som.visible = n > 0; LS.som.instanceMatrix.needsUpdate = true;
}
// cada fotograma: enciende la sala en la que estás; noche va de 0 a 1 y «sol» apunta hacia el sol
// en la calle, si hay un local abierto cerca (LS.calle: { s, x, y, z, g, z1, alto, hondo, suelo }), se enciende ese, girado y en su sitio, sin apagar el cielo
function enciendeSala(s, noche, sol) {
  const cl = !s && LS.calle; if (cl) { s = cl.s; LS.g.value.set(Math.cos(cl.g), Math.sin(cl.g), cl.x, cl.z); LS.n.value.set(cl.y, 1 + (cl.hondo || 0), cl.alto, cl.z1); } else LS.n.value.y = 0;
  if (!s || !s.focos) { LS.k.value.x = 0; LS.sala = null; if (LS.som) LS.som.visible = false; return false; }
  if (!s.luz) s.luz = calculaLuz(s);
  if (LS.sala !== s || LS.a.value !== s.luz.a) { const L = s.luz; LS.sala = s; LS.a.value = L.a; LS.b.value = L.b; LS.c.value = L.c; LS.w.value.set(L.x0, L.z0, 1 / L.W, 1 / L.D); const v = s.claraboya; LS.vy.value = v ? v[4] : -1; if (v) LS.v.value.set(s.ox + v[0], v[1], s.ox + v[2], v[3]); const q = s.solPor; LS.fz.value.set(0, 0, 0); if (q) { LS.f.value.set(s.ox + q[0], s.ox + q[1], q[2], q[3]); LS.fz.value.set(q[4], q[5], q[6]); } }
  const claro = 1 - noche; LS.k.value.set(LS.corte, .05 + claro * .95, LS.sirena, 0); LS.sol.value.copy(sol); if (s.giro) LS.sol.value.applyAxisAngle(EJE_SALA, -s.giro); const alto = Math.max(0, Math.min(1, (sol.y - .12) * 4)) * claro; LS.solc.value.set(2.1, 1.9, 1.55).multiplyScalar(alto); if (LS.cristal) LS.cristal.color.setRGB(.05 + .75 * claro, .07 + .85 * claro, .13 + .87 * claro);
  if (T !== somT) { somT = T; sombrasSala(s, cl); } return !cl;
}
const cristalCalle = () => LS.cristal || (LS.cristal = new THREE.MeshBasicMaterial({ color: 0xcfe6f5, toneMapped: false }));

export { LS, LS_CAB, LS_LUZ, cristalCalle, enciendeSala, ponUniformesSala };
