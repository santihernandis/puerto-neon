/* Materiales procedimentales del Museo del Prado (Planta Noble y Sótano Acorazado):
   parqué en espiga, mármoles, paredes de salas históricas, piedra egipcia, hormigón armado,
   acero de bóveda, ladrillo húmedo del túnel y claraboya cenital. */
import { M, canvasTex, gfx, seeded, std } from '../../motor/gfx.js';
import { cristalCalle } from '../../motor/luz_sala.js';
import { floorTex } from '../../mundo/world.js';

function matNubesM(g, w, h, r, n, a) {
  for (let i = 0; i < n; i++) {
    const x = r() * w, y = r() * h, q = w * (.06 + r() * .16);
    const d = g.createRadialGradient(x, y, 0, x, y, q), c = r() < .5 ? '255,250,240' : '30,18,12';
    d.addColorStop(0, `rgba(${c},${a})`); d.addColorStop(1, `rgba(${c},0)`);
    g.fillStyle = d; g.fillRect(x - q, y - q, q * 2, q * 2);
  }
}

function texParque() {
  return canvasTex(512, 512, (g, W) => {
    const r = seeded(301);
    g.fillStyle = '#7e5534'; g.fillRect(0, 0, W, W);
    const cols = 8, rows = 16, cw = W / cols, rh = W / rows;
    for (let j = -2; j < rows + 2; j++) {
      for (let i = 0; i < cols; i++) {
        const dir = i % 2 ? 1 : -1, x0 = i * cw, y0 = j * rh;
        const ton = ['#8c603b', '#7d5331', '#956841', '#744c2b', '#865a36'][(i * 7 + j * 13 + 99) % 5];
        g.save(); g.beginPath();
        if (dir > 0) { g.moveTo(x0, y0); g.lineTo(x0 + cw, y0 + rh); g.lineTo(x0 + cw, y0 + rh * 2); g.lineTo(x0, y0 + rh); }
        else { g.moveTo(x0, y0 + rh); g.lineTo(x0 + cw, y0); g.lineTo(x0 + cw, y0 + rh); g.lineTo(x0, y0 + rh * 2); }
        g.closePath(); g.fillStyle = ton; g.fill(); g.clip();
        for (let k = 0; k < 8; k++) {
          g.strokeStyle = `rgba(${r() < .5 ? '40,20,8' : '225,180,120'},${.06 + r() * .1})`;
          g.lineWidth = .8 + r() * 1.4; const off = r() * rh;
          g.beginPath(); g.moveTo(x0, y0 + off + (dir < 0 ? rh : 0)); g.lineTo(x0 + cw, y0 + off + (dir > 0 ? rh : 0)); g.stroke();
        }
        g.restore();
        g.strokeStyle = 'rgba(32,16,6,.48)'; g.lineWidth = 1.4; g.stroke();
      }
    }
    matNubesM(g, W, W, r, 24, .05);
  });
}

function texPared(alto, base, tono, semilla, zocalo = true) {
  return canvasTex(256, 512, (g, w, h) => {
    const r = seeded(semilla), y0 = h * (1 - 1.1 / alto), Z = h - y0;
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) {
      g.fillStyle = `rgba(${r() < .5 ? '20,10,8' : '255,245,230'},${.025 + r() * .03})`;
      g.fillRect(r() * w, r() * y0, 2 + r() * 8, 1 + r() * 4);
    }
    g.fillStyle = tono;
    for (let i = 0; i < 4; i++) g.fillRect(i * w / 4 + w / 8, 0, w / 8, y0);
    matNubesM(g, w, y0, r, 24, .055);
    g.fillStyle = '#d9ccb2'; g.fillRect(0, 0, w, 14);
    g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(0, 14, w, 5);
    g.fillStyle = '#c8a352'; g.fillRect(0, 19, w, 3);
    if (zocalo) {
      g.fillStyle = '#4c2c1b'; g.fillRect(0, y0, w, Z);
      for (const x of [0, w / 2]) {
        const a = x + 12, b = y0 + Z * .14, cw = w / 2 - 24, ch = Z * .64;
        g.fillStyle = 'rgba(0,0,0,.38)'; g.fillRect(a, b, cw, ch);
        g.fillStyle = '#623a24'; g.fillRect(a + 4, b + 3, cw - 8, ch - 6);
        g.strokeStyle = '#c39c4c'; g.lineWidth = 1.6; g.strokeRect(a + 8, b + 6, cw - 16, ch - 12);
      }
      g.fillStyle = '#c39c4c'; g.fillRect(0, y0 - 3, w, 5);
      g.fillStyle = '#2e1a10'; g.fillRect(0, h - 16, w, 16);
    } else {
      g.fillStyle = '#262524'; g.fillRect(0, h - 24, w, 24);
    }
  });
}

function texMarmolM() {
  return canvasTex(512, 512, (g, w) => {
    const r = seeded(309); g.fillStyle = '#ece5d6'; g.fillRect(0, 0, w, w);
    matNubesM(g, w, w, r, 40, .09);
    for (let i = 0; i < 42; i++) {
      g.strokeStyle = i % 3 ? `rgba(110,95,78,${.08 + r() * .14})` : 'rgba(255,252,245,.55)';
      g.lineWidth = .7 + r() * 2.6; g.beginPath(); let x = r() * w, y = r() * w, a = r() * 6; g.moveTo(x, y);
      for (let k = 0; k < 6; k++) { a += (r() - .5) * 1.1; x += Math.cos(a) * 42; y += Math.sin(a) * 42; g.lineTo(x, y); }
      g.stroke();
    }
  });
}

function texMarmolSuelo() {
  return canvasTex(512, 512, (g, w) => {
    const r = seeded(344);
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
      g.fillStyle = (i + j) % 2 ? '#3d4542' : '#d6cebd'; g.fillRect(i * 256, j * 256, 256, 256);
      g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 3; g.strokeRect(i * 256, j * 256, 256, 256);
    }
    matNubesM(g, w, w, r, 30, .08);
  });
}

function texHormigon(franja, base = '#7f8385') {
  return canvasTex(256, 512, (g, w, h) => {
    const r = seeded(355); g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1200; i++) {
      g.fillStyle = `rgba(${r() < .5 ? '18,22,26' : '225,230,232'},.05)`;
      g.fillRect(r() * w, r() * h, 3 + r() * 14, 2 + r() * 8);
    }
    g.fillStyle = 'rgba(15,18,22,.42)';
    for (const y of [0, h / 2]) g.fillRect(0, y, w, 4);
    g.fillRect(0, 0, 4, h);
    if (franja) { g.fillStyle = franja; g.fillRect(0, h * .78, w, 14); }
  });
}

function texAceroM(oscuro) {
  return canvasTex(256, 512, (g, w, h) => {
    const d = g.createLinearGradient(0, 0, w, h);
    d.addColorStop(0, oscuro ? '#3c4349' : '#8b949a'); d.addColorStop(.5, oscuro ? '#272c31' : '#656e75'); d.addColorStop(1, oscuro ? '#3a4046' : '#80898f');
    g.fillStyle = d; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#1b1f24'; g.lineWidth = 4;
    for (let y = 0; y < 4; y++) {
      g.strokeRect(2, y * 128 + 2, w - 4, 124);
      g.fillStyle = oscuro ? '#525b63' : '#4a5258';
      for (const [a, b] of [[16, 16], [240, 16], [16, 112], [240, 112]]) { g.beginPath(); g.arc(a, y * 128 + b, 5, 0, 7); g.fill(); }
    }
    if (oscuro) { g.fillStyle = '#d4a62a'; g.fillRect(0, h * .82, w, 10); }
  });
}

function texTunelLadrillo() {
  return canvasTex(256, 256, (g, w, h) => {
    const r = seeded(399); g.fillStyle = '#47362b'; g.fillRect(0, 0, w, h);
    for (let row = 0; row < 12; row++) {
      const y = row * (h / 12), off = (row % 2) * 32;
      for (let col = -1; col < 5; col++) {
        g.fillStyle = ['#6e4633', '#5c3a29', '#774c37', '#523424'][(row * 5 + col * 3 + 20) % 4];
        g.fillRect(col * 64 + off + 2, y + 2, 60, h / 12 - 4);
      }
    }
    matNubesM(g, w, h, r, 32, .16); // humedad subterránea
  });
}

function texEgipto() {
  return canvasTex(256, 512, (g, w, h) => {
    const r = seeded(371); g.fillStyle = '#bfa682'; g.fillRect(0, 0, w, h);
    for (let j = 0; j < 10; j++) {
      g.fillStyle = 'rgba(85,68,45,.32)'; g.fillRect(0, j * 51, w, 3);
      g.fillRect((j % 2) * 128, j * 51, 3, 51);
    }
    matNubesM(g, w, h, r, 30, .09);
    g.fillStyle = '#7e5a34'; g.fillRect(0, h * .82, w, 10);
    g.fillStyle = '#4a3824'; g.fillRect(0, h - 26, w, 26);
  });
}

function texNogal() {
  return canvasTex(256, 256, (g, w) => {
    const r = seeded(314); g.fillStyle = '#d9cabb'; g.fillRect(0, 0, w, w);
    for (let i = 0; i < 120; i++) {
      const y = r() * w; g.strokeStyle = `rgba(${r() < .6 ? '70,38,20' : '255,236,214'},${.08 + r() * .16})`;
      g.lineWidth = .7 + r() * 2.2; g.beginPath();
      for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x * .025 + y * .05) * 4); g.stroke();
    }
  });
}

function texTerciopelo() {
  return canvasTex(128, 128, (g, w) => {
    const r = seeded(321); g.fillStyle = '#dcd4d4'; g.fillRect(0, 0, w, w);
    for (let i = 0; i < 320; i++) { g.fillStyle = r() < .5 ? 'rgba(255,200,210,.06)' : 'rgba(20,5,8,.1)'; g.fillRect(r() * w, r() * w, 2, 2); }
    g.strokeStyle = 'rgba(25,5,10,.28)'; g.lineWidth = 1.5;
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      const x = (i + .5) * 32, y = (j + .5) * 32;
      g.beginPath(); g.moveTo(x - 16, y); g.lineTo(x, y - 16); g.lineTo(x + 16, y); g.lineTo(x, y + 16); g.closePath(); g.stroke();
      g.fillStyle = 'rgba(20,4,8,.55)'; g.beginPath(); g.arc(x, y, 2.6, 0, 7); g.fill();
    }
  });
}

function texClaraboya() {
  return canvasTex(512, 512, (g, w) => {
    const d = g.createLinearGradient(0, 0, 0, w);
    d.addColorStop(0, '#eef5f7'); d.addColorStop(.5, '#f9f6ee'); d.addColorStop(1, '#e6eff2');
    g.fillStyle = d; g.fillRect(0, 0, w, w);
    g.strokeStyle = '#5c5850'; g.lineWidth = 8;
    for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, w); g.stroke(); g.beginPath(); g.moveTo(0, i * 128); g.lineTo(w, i * 128); g.stroke(); }
  });
}

function texTecho() {
  return canvasTex(256, 256, (g, w) => {
    g.fillStyle = '#ddd4c2'; g.fillRect(0, 0, w, w);
    g.strokeStyle = 'rgba(110,95,72,.35)'; g.lineWidth = 6; g.strokeRect(10, 10, w - 20, w - 20);
    g.strokeStyle = 'rgba(255,250,240,.5)'; g.lineWidth = 3; g.strokeRect(20, 20, w - 40, w - 40);
  });
}

// ojo: las piezas con textura se multiplican por su color; una textura ya oscura las deja negras
function creaMaterialesMuseo(mats) {
  const l = p => new THREE.MeshLambertMaterial(Object.assign({ vertexColors: true }, p));
  const pul = (p, r, e = .65, m = 0) => M(std(Object.assign({ vertexColors: true, roughness: r, metalness: m }, p), e));
  const clar = new THREE.MeshBasicMaterial({ map: texClaraboya(), vertexColors: true });
  clar.color = cristalCalle().color;

  Object.assign(mats, {
    mu_parque: pul({ map: texParque() }, .28, .75),
    mu_marmol_suelo: pul({ map: texMarmolSuelo() }, .22, .75),
    mu_piedra: pul({ map: floorTex('tile', '#8b7f6c') }, .55, .6),
    mu_loseta: pul({ map: floorTex('tile', '#9ba4a2') }, .5, .6),
    mu_cemento: pul({ map: floorTex('tile', '#666b6e') }, .65, .5),
    mu_almagre: l({ map: texPared(7.8, '#6e2829', 'rgba(90,24,26,.22)', 41) }),
    mu_oliva: l({ map: texPared(7.2, '#4a554c', 'rgba(54,66,56,.22)', 53) }),
    mu_piedra_noble: l({ map: texPared(8.4, '#d9d0be', 'rgba(180,168,145,.2)', 61) }),
    mu_bosco: l({ map: texPared(5.5, '#2b4034', 'rgba(20,38,28,.25)', 67) }),
    mu_pizarra: l({ map: texPared(5.5, '#3b4b5c', 'rgba(32,44,58,.24)', 71) }),
    mu_ocre: l({ map: texPared(6.5, '#9d7638', 'rgba(128,92,34,.22)', 79) }),
    mu_plomo: l({ map: texPared(4.8, '#363638', 'rgba(24,24,26,.25)', 83, false) }),
    mu_oficina: l({ map: texPared(3.6, '#cfd4ce', 'rgba(170,180,174,.16)', 89, false) }),
    mu_hormigon: l({ map: texHormigon('#d4a62a') }),
    mu_egipto: l({ map: texEgipto() }),
    mu_acero: pul({ map: texAceroM(false) }, .38, .8, .35),
    mu_boveda: pul({ map: texAceroM(true) }, .34, .85, .45),
    mu_tunel: l({ map: texTunelLadrillo() }),
    mu_marmol: pul({ map: texMarmolM() }, .24, .8),
    mu_nogal: pul({ map: texNogal(), color: new THREE.Color(1.9, 1.75, 1.6) }, .38, .7),
    mu_terciopelo: l({ map: texTerciopelo(), color: new THREE.Color(1.7, 1.6, 1.6) }),
    mu_oro: pul({}, .3, 1.05, .58),
    mu_ebano: pul({ color: new THREE.Color(1.8, 1.7, 1.6) }, .35, .65, .1),
    mu_techo: l({ map: texTecho() }),
    mu_claraboya: clar,
    liso: M(std({ vertexColors: true, roughness: .52 }, .7)),
    metal: M(std({ vertexColors: true, roughness: .28, metalness: .62 }, 1)),
    luz: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
  });
  if (gfx.low) mats.mu_oro.metalness = .3;
}

export { creaMaterialesMuseo };
