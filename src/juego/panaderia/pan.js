/* 12 piezas de pan y bollería modeladas con corteza, greña y harina (cero cilindros marrones). */
import { seeded } from '../../motor/gfx.js';

function creaPan(tipo, m, semilla = 1) {
  const r = seeded(semilla);
  const g = new THREE.Group();
  const sVar = 0.92 + r() * 0.16;

  if (tipo === 'hogaza') {
    // Cúpula artesana con greña en cruz profunda y polvillo de harina
    const pts = [];
    for (let i = 0; i <= 10; i++) {
      const a = (i / 10) * Math.PI * 0.52;
      const rad = Math.sin(a) * 0.135;
      const y = (1 - Math.cos(a)) * 0.015 + Math.cos(a) * 0.105;
      pts.push(new THREE.Vector2(Math.max(0.002, rad), y));
    }
    pts.reverse();
    const base = new THREE.Mesh(new THREE.LatheGeometry(pts, 18), m.panDorado);
    base.scale.set(1.06, 0.95, 0.98);
    g.add(base);
    // Reborde crujiente / greña en cruz
    const grMat = m.panPalido;
    const c1 = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.018, 0.016), grMat);
    c1.position.set(0, 0.094, 0); c1.rotation.z = 0.05; g.add(c1);
    const c2 = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.018, 0.15), grMat);
    c2.position.set(0, 0.093, 0); g.add(c2);
    // Dos pinceladas de harina encima
    const h1 = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), m.harina);
    h1.scale.set(1.2, 0.12, 0.8); h1.position.set(0.02, 0.096, -0.01); g.add(h1);
  } else if (tipo === 'centeno') {
    // Hogaza ovalada más oscura con corte longitudinal
    const q = new THREE.SphereGeometry(0.12, 16, 12);
    q.scale(1.28, 0.68, 0.92);
    const mesh = new THREE.Mesh(q, m.panOscuro);
    mesh.position.y = 0.068;
    g.add(mesh);
    const rPts = [];
    for (let i = 0; i <= 10; i++) { const u = i / 10; rPts.push(new THREE.Vector2(Math.max(0.002, Math.sin(u * Math.PI) * 0.018), (u - 0.5) * 0.19)); }
    const rGeo = new THREE.LatheGeometry(rPts, 10); rGeo.rotateZ(Math.PI / 2);
    const ridge = new THREE.Mesh(rGeo, m.panPalido);
    ridge.position.set(0, 0.132, 0); g.add(ridge);
    for (let i = -1; i <= 1; i++) {
      const f = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 5), m.harina);
      f.scale.set(1.3, 0.12, 0.9); f.position.set(i * 0.06, 0.136, (r() - 0.5) * 0.03); g.add(f);
    }
  } else if (tipo === 'barra' || tipo === 'barra13') {
    // Barra rústica afinada con 5 greñas oblicuas (barra13 lleva cordel y etiqueta)
    const mat = tipo === 'barra13' ? m.panPalido : m.panDorado;
    const pts = [];
    for (let i = 0; i <= 14; i++) {
      const u = i / 14;
      const rad = Math.max(0.003, Math.pow(Math.sin(u * Math.PI), 0.55) * 0.041);
      pts.push(new THREE.Vector2(rad, (u - 0.5) * 0.44));
    }
    const bGeo = new THREE.LatheGeometry(pts, 14);
    bGeo.rotateZ(Math.PI / 2); bGeo.scale(1, 0.78, 1);
    const body = new THREE.Mesh(bGeo, mat);
    body.position.y = 0.031;
    g.add(body);
    for (let i = 0; i < 5; i++) {
      const sl = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.006, 5, 10, Math.PI * 0.72), m.panOscuro);
      sl.position.set(-0.14 + i * 0.07, 0.036, 0);
      sl.rotation.set(0, 0.55, Math.PI * 0.14);
      g.add(sl);
    }
    if (tipo === 'barra13') {
      const cordel = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.004, 6, 14), m.lino);
      cordel.rotation.y = Math.PI / 2; cordel.position.set(0.06, 0.032, 0); g.add(cordel);
      const tag = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.018, 0.004), m.laton);
      tag.position.set(0.06, 0.066, 0.034); g.add(tag);
    }
  } else if (tipo === 'chapata') {
    // Losa orgánica redondeada y muy enharinada (no un bloque recto)
    const c = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 10), m.panPalido);
    c.scale.set(1.22, 0.34, 0.68);
    c.position.y = 0.030;
    const pos = c.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      pos.setY(i, y < -0.02 ? -0.024 : y + Math.sin(x * 16 + z * 9) * 0.008);
    }
    c.geometry.computeVertexNormals();
    g.add(c);
    const polvo = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 6), m.harina);
    polvo.scale.set(1.15, 0.08, 0.62); polvo.position.set(0, 0.062, 0); g.add(polvo);
  } else if (tipo === 'baguette') {
    // Fina, larga y dorada con 6 cortes marcados
    const pts = [];
    for (let i = 0; i <= 16; i++) {
      const u = i / 16;
      const rad = Math.max(0.002, Math.pow(Math.sin(u * Math.PI), 0.45) * 0.028);
      pts.push(new THREE.Vector2(rad, (u - 0.5) * 0.52));
    }
    const bGeo = new THREE.LatheGeometry(pts, 12);
    bGeo.rotateZ(Math.PI / 2); bGeo.scale(1, 0.80, 1);
    const body = new THREE.Mesh(bGeo, m.panDorado);
    body.position.y = 0.022;
    g.add(body);
    for (let i = 0; i < 6; i++) {
      const sl = new THREE.Mesh(new THREE.TorusGeometry(0.021, 0.0045, 5, 8, Math.PI * 0.68), m.panOscuro);
      sl.position.set(-0.18 + i * 0.072, 0.026, 0);
      sl.rotation.set(0, 0.62, Math.PI * 0.16);
      g.add(sl);
    }
  } else if (tipo === 'trenza') {
    // 3 cabos entrelazados glaseados
    for (let k = 0; k < 3; k++) {
      const pts = [];
      for (let i = 0; i <= 14; i++) {
        const u = i / 14;
        const x = (u - 0.5) * 0.30;
        const ph = u * Math.PI * 3.0 + (k * Math.PI * 2) / 3;
        pts.push(new THREE.Vector3(x, 0.032 + Math.sin(ph) * 0.011, Math.cos(ph) * 0.022));
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.018, 7, false), m.panGlase));
    }
  } else if (tipo === 'croissant') {
    // Medialuna hojaldrada con 7 segmentos escalonados
    for (let i = -3; i <= 3; i++) {
      const u = i / 3;
      const rad = 0.034 * (1 - Math.abs(u) * 0.58);
      const ang = u * 0.92;
      const seg = new THREE.Mesh(new THREE.SphereGeometry(rad, 10, 8), m.panGlase);
      seg.scale.set(0.95, 0.78, 1.15);
      seg.position.set(Math.sin(ang) * 0.088, rad * 0.72 + 0.004, Math.cos(ang) * 0.022 - 0.02);
      seg.rotation.y = -ang;
      g.add(seg);
    }
  } else if (tipo === 'ensaimada') {
    // Espiral de Arquímedes con azúcar glas
    const pts = [];
    for (let i = 0; i <= 26; i++) {
      const t = i / 26;
      const ang = t * Math.PI * 5.2;
      const rad = 0.014 + t * 0.082;
      pts.push(new THREE.Vector3(Math.cos(ang) * rad, 0.020 + (1 - t) * 0.012, Math.sin(ang) * rad));
    }
    const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 28, 0.016, 7, false), m.panGlase);
    g.add(tube);
    const sug = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.072, 0.004, 14), m.azucar);
    sug.position.y = 0.044; g.add(sug);
  } else if (tipo === 'magdalena') {
    // Papel rizado + cúpula dorada
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.024, 0.032, 12), m.papelMag);
    cup.position.y = 0.016; g.add(cup);
    const top = new THREE.Mesh(new THREE.SphereGeometry(0.039, 12, 9), m.panGlase);
    top.scale.set(1, 0.78, 1); top.position.y = 0.038; g.add(top);
    const sug = new THREE.Mesh(new THREE.SphereGeometry(0.016, 7, 5), m.azucar);
    sug.scale.set(1.2, 0.2, 1.2); sug.position.y = 0.066; g.add(sug);
  } else if (tipo === 'mollete') {
    const q = new THREE.SphereGeometry(0.065, 12, 9);
    q.scale(1.15, 0.48, 0.88);
    const mol = new THREE.Mesh(q, m.panPalido);
    mol.position.y = 0.028; g.add(mol);
    const dust = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 6), m.harina);
    dust.scale.set(1.15, 0.14, 0.8); dust.position.y = 0.058; g.add(dust);
  } else if (tipo === 'rosquilla') {
    const tor = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.018, 9, 16), m.panGlase);
    tor.rotation.x = Math.PI / 2; tor.position.y = 0.018; g.add(tor);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.009, 0.006, 0.009), m.azucar);
      p.position.set(Math.cos(a) * 0.042, 0.036, Math.sin(a) * 0.042); g.add(p);
    }
  }

  g.scale.setScalar(sVar);
  g.rotation.y = (r() - 0.5) * 0.25;
  return g;
}

export { creaPan };
