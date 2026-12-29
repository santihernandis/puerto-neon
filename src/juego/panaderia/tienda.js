/* La Miga Eterna (1931) — Tienda (Entrega 1).
   Capas de historia: azulejo antiguo con piezas repuestas, instalación eléctrica vista,
   mostrador de mármol gastado + datáfono nuevo encima, vitrina curva con 12 piezas reales. */
import { seeded } from '../../motor/gfx.js';
import {
  ALTO_PA, ANCHO_PA, ESTANTE_PA, FONDO_PA, MOSTRADOR_PA,
  PUERTA_OB_PA, PUERTA_PA, VITRINA_PA, X0_PA, X1_PA, Z0_PA, Z1_PA,
} from './plano.js';
import { creaPan } from './pan.js';

function construyeTiendaPA(g, m) {
  const r = seeded(193102);

  const caja = (w, h, d, mat, x, y, z) => {
    const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    o.position.set(x, y, z);
    g.add(o);
    return o;
  };
  const cil = (r0, r1, h, seg, mat, x, y, z) => {
    const o = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), mat);
    o.position.set(x, y, z);
    g.add(o);
    return o;
  };

  /* ---------- 1. Suelo, techo y paredes con zócalo de azulejo ---------- */
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(ANCHO_PA, FONDO_PA), m.suelo);
  suelo.rotation.x = -Math.PI / 2; suelo.position.y = 0; g.add(suelo);

  const techo = new THREE.Mesh(new THREE.PlaneGeometry(ANCHO_PA, FONDO_PA), m.yeso);
  techo.rotation.x = Math.PI / 2; techo.position.y = ALTO_PA; g.add(techo);

  // Rodapié y zócalo (1,55 m) en Norte, Este y Oeste
  const zocH = 1.55, altoYeso = ALTO_PA - zocH;
  // Norte (z = Z0_PA)
  caja(ANCHO_PA, zocH, 0.08, m.azulejo, 0, zocH / 2, Z0_PA);
  caja(ANCHO_PA, altoYeso, 0.08, m.yeso, 0, zocH + altoYeso / 2, Z0_PA);
  caja(ANCHO_PA, 0.06, 0.11, m.madera, 0, zocH + 0.01, Z0_PA + 0.02);
  // Este (x = X1_PA)
  caja(0.08, zocH, FONDO_PA, m.azulejo, X1_PA, zocH / 2, 0);
  caja(0.08, altoYeso, FONDO_PA, m.yeso, X1_PA, zocH + altoYeso / 2, 0);
  caja(0.11, 0.06, FONDO_PA, m.madera, X1_PA - 0.02, zocH + 0.01, 0);
  // Oeste (x = X0_PA)
  caja(0.08, zocH, FONDO_PA, m.azulejo, X0_PA, zocH / 2, 0);
  caja(0.08, altoYeso, FONDO_PA, m.yeso, X0_PA, zocH + altoYeso / 2, 0);
  caja(0.11, 0.06, FONDO_PA, m.madera, X0_PA + 0.02, zocH + 0.01, 0);

  // Rodapié oscuro
  caja(ANCHO_PA, 0.12, 0.10, m.verde, 0, 0.06, Z0_PA + 0.01);
  caja(0.10, 0.12, FONDO_PA, m.verde, X1_PA - 0.01, 0.06, 0);
  caja(0.10, 0.12, FONDO_PA, m.verde, X0_PA + 0.01, 0.06, 0);

  // Polvo de harina extra en el suelo frente al mostrador y puerta del obrador
  for (let i = 0; i < 6; i++) {
    const patch = new THREE.Mesh(new THREE.CircleGeometry(0.28 + r() * 0.35, 12),
      new THREE.MeshBasicMaterial({ color: 0xf6f0e2, transparent: true, opacity: 0.22 + r() * 0.14, depthWrite: false }));
    patch.rotation.x = -Math.PI / 2;
    patch.position.set(-1.35 + r() * 2.8, 0.004, -2.2 + r() * 2.8);
    g.add(patch);
  }

  /* ---------- 2. Escaparate sur de 1931 + puerta + campanilla ---------- */
  // Dintel y antepecho verde botella
  caja(ANCHO_PA, 0.65, 0.12, m.verde, 0, ALTO_PA - 0.325, Z1_PA);
  caja(2.05, 0.56, 0.14, m.verde, X0_PA + 1.025, 0.28, Z1_PA);
  caja(2.15, 0.56, 0.14, m.verde, X1_PA - 1.075, 0.28, Z1_PA);
  // Montantes
  for (const px of [X0_PA + 0.08, PUERTA_PA.x0, PUERTA_PA.x1, X1_PA - 0.08]) {
    caja(0.11, ALTO_PA, 0.14, m.verde, px, ALTO_PA / 2, Z1_PA);
  }
  // Cristales del escaparate
  caja(1.90, 2.02, 0.02, m.cristal, -1.62, 1.57, Z1_PA);
  caja(2.00, 2.02, 0.02, m.cristal, 1.62, 1.57, Z1_PA);
  // Puerta acristalada + tirador latón + campanilla
  caja(PUERTA_PA.x1 - PUERTA_PA.x0, 0.72, 0.06, m.verde, -0.05, 0.36, Z1_PA);
  caja(PUERTA_PA.x1 - PUERTA_PA.x0 - 0.18, 1.38, 0.02, m.cristal, -0.05, 1.42, Z1_PA);
  caja(0.05, 0.42, 0.08, m.laton, 0.38, 1.12, Z1_PA - 0.07);
  // Campanilla de latón arriba de la puerta
  const campana = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.075, 12), m.laton);
  campana.position.set(0.32, 2.26, Z1_PA - 0.14); g.add(campana);
  caja(0.015, 0.14, 0.08, m.hierro, 0.32, 2.34, Z1_PA - 0.10);

  // Peana del escaparate vista desde dentro con 4 panes de muestra
  caja(1.78, 0.06, 0.56, m.madera, -1.65, 0.59, Z1_PA - 0.32);
  caja(1.72, 0.012, 0.50, m.lino, -1.65, 0.626, Z1_PA - 0.32);
  for (const [tx, tp] of [[-2.15, 'hogaza'], [-1.72, 'trenza'], [-1.25, 'ensaimada']]) {
    const pan = creaPan(tp, m, 300 + tx * 10);
    pan.position.set(tx, 0.632, Z1_PA - 0.32); g.add(pan);
  }

  /* ---------- 3. Pared norte: rótulo 1931, repisa «Remedios», puerta obrador ---------- */
  // Puerta al obrador (Entrega 2) — marco y hoja en planos distintos (sin z-fighting)
  const poW = PUERTA_OB_PA.x1 - PUERTA_OB_PA.x0;
  const poX = (PUERTA_OB_PA.x0 + PUERTA_OB_PA.x1) / 2;
  caja(poW + 0.14, PUERTA_OB_PA.h + 0.08, 0.04, m.madera, poX, (PUERTA_OB_PA.h + 0.08) / 2, Z0_PA + 0.055);
  caja(poW - 0.04, PUERTA_OB_PA.h - 0.02, 0.045, m.verde, poX, (PUERTA_OB_PA.h - 0.02) / 2, Z0_PA + 0.088);
  caja(0.46, 0.52, 0.02, m.cristal, poX, 1.54, Z0_PA + 0.115);
  cil(0.026, 0.026, 0.07, 10, m.laton, poX + 0.34, 1.02, Z0_PA + 0.13);

  // Rótulo vintage «LA MIGA ETERNA · 1931»
  caja(2.68, 0.72, 0.05, m.laton, 0.55, 2.52, Z0_PA + 0.06);
  const rot = new THREE.Mesh(new THREE.PlaneGeometry(2.58, 0.64), m.rotulo);
  rot.position.set(0.55, 2.52, Z0_PA + 0.09); g.add(rot);

  // Repisa trasera de madera con el tarro de masa madre «Remedios · 1931»
  caja(2.90, 0.05, 0.34, m.madera, 0.65, 1.66, Z0_PA + 0.21);
  for (const bx of [-0.55, 0.65, 1.85]) caja(0.04, 0.22, 0.28, m.hierro, bx, 1.54, Z0_PA + 0.18);
  // Tarro de cristal con masa madre «Remedios» + paño
  cil(0.11, 0.105, 0.30, 16, m.cristal, 0.15, 1.84, Z0_PA + 0.22);
  cil(0.095, 0.092, 0.20, 14, m.masa, 0.15, 1.79, Z0_PA + 0.22);
  cil(0.118, 0.115, 0.045, 14, m.lino, 0.15, 2.00, Z0_PA + 0.22);
  const etq = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.088), m.remedios);
  etq.position.set(0.15, 1.82, Z0_PA + 0.335); g.add(etq);

  // Latas y sacos decorativos en la repisa
  for (let i = 0; i < 3; i++) {
    const lx = 0.85 + i * 0.38;
    cil(0.085, 0.085, 0.22 + (i % 2) * 0.04, 12, i === 1 ? m.laton : m.verde, lx, 1.79 + (i % 2) * 0.02, Z0_PA + 0.22);
    cil(0.09, 0.09, 0.025, 12, m.laton, lx, 1.91 + (i % 2) * 0.04, Z0_PA + 0.22);
  }
  // Cesta/saco de harina en la esquina trasera
  cil(0.24, 0.20, 0.44, 12, m.lino, 2.15, 0.22, Z0_PA + 0.42);
  cil(0.22, 0.22, 0.06, 12, m.harina, 2.15, 0.44, Z0_PA + 0.42);

  /* ---------- 4. Estantería de barras inclinadas (oeste) + pizarra ---------- */
  const ex = (ESTANTE_PA.x0 + ESTANTE_PA.x1) / 2;
  const eLen = ESTANTE_PA.z1 - ESTANTE_PA.z0;
  const eZ = (ESTANTE_PA.z0 + ESTANTE_PA.z1) / 2;
  for (const lz of [ESTANTE_PA.z0 + 0.06, eZ, ESTANTE_PA.z1 - 0.06]) {
    caja(0.05, ESTANTE_PA.h, 0.05, m.hierro, X0_PA + 0.12, ESTANTE_PA.h / 2, lz);
    caja(0.05, ESTANTE_PA.h - 0.12, 0.05, m.hierro, ESTANTE_PA.x1 - 0.04, (ESTANTE_PA.h - 0.12) / 2, lz);
  }
  const baldas = [0.68, 1.24, 1.78];
  baldas.forEach((by, bi) => {
    const tab = caja(0.56, 0.04, eLen, m.madera, ex + 0.03, by, eZ);
    tab.rotation.z = -0.18;
    // Tope frontal para que el pan no caiga
    caja(0.03, 0.06, eLen, m.laton, ex + 0.30, by - 0.02, eZ);
    // Piezas de pan variadas
    const tipos = bi === 0 ? ['hogaza', 'centeno', 'hogaza', 'centeno', 'hogaza']
      : bi === 1 ? ['barra', 'baguette', 'barra13', 'barra', 'baguette']
      : ['chapata', 'trenza', 'chapata', 'trenza', 'hogaza'];
    tipos.forEach((tp, ti) => {
      const p = creaPan(tp, m, 900 + bi * 20 + ti);
      p.position.set(ex + 0.05, by + 0.02, ESTANTE_PA.z0 + 0.36 + ti * 0.56);
      p.rotation.z = -0.18;
      p.rotation.y += Math.PI / 2;
      g.add(p);
    });
  });

  // Pizarra de precios escrita a mano (pared oeste, cerca del escaparate)
  caja(0.05, 1.18, 0.96, m.madera, X0_PA + 0.07, 1.72, 2.02);
  const piz = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 1.08), m.pizarra);
  piz.rotation.y = Math.PI / 2;
  piz.position.set(X0_PA + 0.10, 1.72, 2.02); g.add(piz);

  /* ---------- 5. Mostrador de mármol gastado + vitrina curva + caja + datáfono ---------- */
  const mw = MOSTRADOR_PA.x1 - MOSTRADOR_PA.x0;
  const md = MOSTRADOR_PA.z1 - MOSTRADOR_PA.z0;
  const mx = (MOSTRADOR_PA.x0 + MOSTRADOR_PA.x1) / 2;
  const mz = (MOSTRADOR_PA.z0 + MOSTRADOR_PA.z1) / 2;
  // Base machihembrada verde botella + zócalo oscuro
  caja(mw - 0.06, MOSTRADOR_PA.h - 0.06, md - 0.06, m.verde, mx, (MOSTRADOR_PA.h - 0.06) / 2, mz);
  caja(mw - 0.04, 0.11, md - 0.04, m.negro, mx, 0.055, mz);
  // Tapa de mármol veteado con vuelo
  caja(mw, 0.065, md + 0.08, m.marmol, mx, MOSTRADOR_PA.h - 0.032, mz + 0.02);
  // Ribete de latón bajo el mármol
  caja(mw + 0.01, 0.018, 0.02, m.laton, mx, MOSTRADOR_PA.h - 0.072, MOSTRADOR_PA.z1 + 0.03);

  // VITRINA CURVA de cristal y latón sobre el mostrador
  const vw = VITRINA_PA.x1 - VITRINA_PA.x0;
  const vx = (VITRINA_PA.x0 + VITRINA_PA.x1) / 2;
  const vz = (VITRINA_PA.z0 + VITRINA_PA.z1) / 2;
  const vy0 = VITRINA_PA.y0, vh = VITRINA_PA.h;
  // Base de lino dentro de la vitrina
  caja(vw - 0.04, 0.018, VITRINA_PA.z1 - VITRINA_PA.z0 - 0.06, m.lino, vx, vy0 + 0.01, vz);
  // Costados y montantes de latón
  for (const sx of [VITRINA_PA.x0, VITRINA_PA.x1]) {
    caja(0.028, vh, 0.028, m.laton, sx, vy0 + vh / 2, VITRINA_PA.z0 + 0.02);
    caja(0.028, vh * 0.56, 0.028, m.laton, sx, vy0 + vh * 0.28, VITRINA_PA.z1);
    caja(0.018, vh, VITRINA_PA.z1 - VITRINA_PA.z0, m.cristal, sx, vy0 + vh / 2, vz);
  }
  // Frente curvado de cristal (cuarto de cilindro)
  const curvaGeo = new THREE.CylinderGeometry(0.46, 0.46, vw - 0.02, 18, 1, true, 0, Math.PI * 0.46);
  curvaGeo.rotateZ(Math.PI / 2);
  const curva = new THREE.Mesh(curvaGeo, m.cristal);
  curva.position.set(vx, vy0 + 0.18, vz + 0.01);
  g.add(curva);
  // Techo de cristal + barra de latón frontal
  caja(vw, 0.02, 0.42, m.cristal, vx, vy0 + vh, vz - 0.10);
  caja(vw + 0.02, 0.026, 0.026, m.laton, vx, vy0 + vh, VITRINA_PA.z0 + 0.02);
  caja(vw + 0.02, 0.024, 0.024, m.laton, vx, vy0 + vh * 0.56, VITRINA_PA.z1);

  // Balda interior de cristal en la vitrina
  const vy1 = vy0 + 0.29;
  caja(vw - 0.06, 0.014, 0.44, m.cristal, vx, vy1, vz - 0.06);
  caja(vw - 0.06, 0.014, 0.42, m.lino, vx, vy1 + 0.012, vz - 0.06);

  // ¡EL PROTAGONISTA! Las 12 piezas de pan/bollería distintas en dos niveles
  const nivelBajo = [
    [-0.64, 'hogaza'], [-0.30, 'centeno'], [0.08, 'barra'], [0.56, 'chapata'], [0.92, 'baguette'], [1.18, 'mollete'],
  ];
  nivelBajo.forEach(([px, tp], i) => {
    const pan = creaPan(tp, m, 120 + i);
    pan.position.set(px, vy0 + 0.02, vz + (i % 2 === 0 ? 0.05 : -0.05));
    g.add(pan);
  });
  const nivelAlto = [
    [-0.66, 'croissant'], [-0.38, 'croissant'], [-0.08, 'ensaimada'], [0.28, 'trenza'], [0.64, 'magdalena'], [0.84, 'magdalena'], [1.08, 'rosquilla'],
  ];
  nivelAlto.forEach(([px, tp], i) => {
    const pan = creaPan(tp, m, 240 + i);
    pan.position.set(px, vy1 + 0.02, vz - 0.06 + (i % 2 === 0 ? 0.04 : -0.04));
    g.add(pan);
  });

  // Caja registradora antigua de latón (1931) — cajón, cuerpo inclinado, teclas, manivela y visor
  const cx = 1.76, cz = -0.44, cy = MOSTRADOR_PA.h;
  caja(0.42, 0.12, 0.36, m.madera, cx, cy + 0.06, cz);
  cil(0.016, 0.016, 0.04, 10, m.laton, cx, cy + 0.06, cz + 0.195).rotation.x = Math.PI / 2;
  // Cuerpo de latón con frontal inclinado
  caja(0.36, 0.18, 0.24, m.laton, cx, cy + 0.21, cz - 0.03);
  caja(0.34, 0.08, 0.18, m.laton, cx, cy + 0.32, cz - 0.05);
  caja(0.36, 0.04, 0.14, m.hierro, cx, cy + 0.14, cz + 0.10);
  // 2 filas de teclas redondas de marfil sobre vástagos
  for (let row = 0; row < 2; row++) {
    for (let i = 0; i < 4; i++) {
      const kx = cx - 0.11 + i * 0.072;
      const kz = cz + 0.115 - row * 0.05;
      const ky = cy + 0.175 + row * 0.035;
      cil(0.015, 0.015, 0.012, 10, m.harina, kx, ky, kz);
      cil(0.005, 0.005, 0.035, 6, m.hierro, kx, ky - 0.018, kz);
    }
  }
  // Manivela lateral
  cil(0.01, 0.01, 0.08, 8, m.laton, cx + 0.21, cy + 0.24, cz - 0.02).rotation.z = Math.PI / 2;
  caja(0.018, 0.12, 0.022, m.hierro, cx + 0.245, cy + 0.29, cz - 0.02);
  cil(0.014, 0.014, 0.06, 8, m.madera, cx + 0.275, cy + 0.34, cz - 0.02).rotation.z = Math.PI / 2;
  // Visor superior de precio
  caja(0.24, 0.085, 0.05, m.laton, cx, cy + 0.40, cz - 0.05);
  caja(0.20, 0.05, 0.056, m.negro, cx, cy + 0.40, cz - 0.05);

  // Dispensador rojo de turno
  caja(0.18, 0.24, 0.11, m.rojo, 1.44, cy + 0.12, -0.09);
  const trn = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.18), m.turno);
  trn.position.set(1.44, cy + 0.12, -0.032); g.add(trn);

  // Datáfono MODERNO negro/azul encima del mármol viejo (contraste histórico!)
  caja(0.11, 0.055, 0.16, m.negro, 2.26, cy + 0.028, -0.14);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 0.11), m.datafono);
  scr.rotation.x = -Math.PI / 2 + 0.28;
  scr.position.set(2.26, cy + 0.062, -0.14); g.add(scr);

  /* ---------- 6. Techo: viga vista, tubos eléctricos y 3 lámparas colgantes ---------- */
  // Vigas maestras de madera oscura
  for (const bz of [-1.45, 0.85]) caja(ANCHO_PA, 0.18, 0.20, m.madera, 0, ALTO_PA - 0.09, bz);
  // Instalación eléctrica VISTA en tubo metálico + cajas de registro
  cil(0.014, 0.014, ANCHO_PA - 0.3, 8, m.tubo, 0, ALTO_PA - 0.04, -0.35).rotation.z = Math.PI / 2;
  cil(0.014, 0.014, FONDO_PA - 0.3, 8, m.tubo, 1.35, ALTO_PA - 0.04, 0).rotation.x = Math.PI / 2;
  for (const [jx, jz] of [[-1.1, -0.35], [1.35, -0.35], [1.35, 1.65]]) {
    cil(0.045, 0.045, 0.05, 10, m.tubo, jx, ALTO_PA - 0.03, jz);
  }

  // 3 lámparas colgantes cálidas de campana verde/latón (DoubleSide para verlas desde abajo)
  for (const [lx, lz] of [[-0.55, -0.35], [0.85, -0.35], [0.05, 1.45]]) {
    cil(0.008, 0.008, 0.82, 6, m.hierro, lx, ALTO_PA - 0.41, lz);
    const camp = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.13, 16, 1, true), m.pantalla);
    camp.position.set(lx, ALTO_PA - 0.86, lz); g.add(camp);
    const rib = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.01, 6, 16), m.laton);
    rib.rotation.x = Math.PI / 2; rib.position.set(lx, ALTO_PA - 0.925, lz); g.add(rib);
    const bomb = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), m.bombilla);
    bomb.position.set(lx, ALTO_PA - 0.88, lz); g.add(bomb);
  }

  /* ---------- 7. Luces creíbles: fría de la calle + cálidas de las lámparas ---------- */
  const amb = new THREE.HemisphereLight(0xc2d6ee, 0x3b2c1e, 0.42);
  g.add(amb);
  const f1 = new THREE.PointLight(0xffb85c, 1.05, 8.5, 1.6); f1.position.set(-0.55, ALTO_PA - 1.05, -0.35); g.add(f1);
  const f2 = new THREE.PointLight(0xffb85c, 0.98, 8.5, 1.6); f2.position.set(0.85, ALTO_PA - 1.05, -0.35); g.add(f2);
  const f3 = new THREE.PointLight(0xffc97a, 0.72, 7.5, 1.7); f3.position.set(0.05, ALTO_PA - 1.05, 1.45); g.add(f3);
  // Luz fría de la calle entrando por el escaparate
  const calle = new THREE.DirectionalLight(0xa8c8f0, 0.62);
  calle.position.set(1.2, 2.2, 5.5); g.add(calle);

  /* ---------- 8. Polvo de harina flotando en el haz de luz ---------- */
  const nPolvo = 90;
  const pts = new Float32Array(nPolvo * 3);
  for (let i = 0; i < nPolvo; i++) {
    pts[i * 3] = -2.2 + r() * 4.4;
    pts[i * 3 + 1] = 0.6 + r() * 2.3;
    pts[i * 3 + 2] = -1.6 + r() * 3.8;
  }
  const pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.BufferAttribute(pts, 3));
  const polvo = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xfff8e8, size: 0.025, transparent: true, opacity: 0.45 }));
  g.add(polvo);

  return { polvo };
}

export { construyeTiendaPA };
