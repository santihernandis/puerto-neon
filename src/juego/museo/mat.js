/* Materiales procedimentales del Museo del Prado: parqué en espiga, paredes almagre y oliva
   con zócalo de nogal, mármol veteado, terciopelo capitoné, oro envejecido y claraboya cenital. */
import { M, canvasTex, gfx, seeded, std } from '../../motor/gfx.js';
import { cristalCalle } from '../../motor/luz_sala.js';

function matNubesM(g, w, h, r, n, a) {
  for (let i = 0; i < n; i++) {
    const x = r() * w, y = r() * h, q = w * (.06 + r() * .16);
    const d = g.createRadialGradient(x, y, 0, x, y, q), c = r() < .5 ? '255,250,240' : '30,18,12';
    d.addColorStop(0, `rgba(${c},${a})`); d.addColorStop(1, `rgba(${c},0)`);
    g.fillStyle = d; g.fillRect(x - q, y - q, q * 2, q * 2);
  }
}

// Parqué de roble en espiga clásico del Prado con vetas y juntas oscuras
function texParque() {
  return canvasTex(512, 512, (g, W) => {
    const r = seeded(301);
    g.fillStyle = '#7e5534'; g.fillRect(0, 0, W, W);
    const cols = 8, rows = 16, cw = W / cols, rh = W / rows;
    for (let j = -2; j < rows + 2; j++) {
      for (let i = 0; i < cols; i++) {
        const dir = i % 2 ? 1 : -1;
        const x0 = i * cw, y0 = j * rh;
        const ton = ['#8c603b', '#7d5331', '#956841', '#744c2b', '#865a36'][(i * 7 + j * 13 + 99) % 5];
        g.save();
        g.beginPath();
        if (dir > 0) {
          g.moveTo(x0, y0); g.lineTo(x0 + cw, y0 + rh); g.lineTo(x0 + cw, y0 + rh * 2); g.lineTo(x0, y0 + rh);
        } else {
          g.moveTo(x0, y0 + rh); g.lineTo(x0 + cw, y0); g.lineTo(x0 + cw, y0 + rh); g.lineTo(x0, y0 + rh * 2);
        }
        g.closePath();
        g.fillStyle = ton; g.fill();
        g.clip();
        for (let k = 0; k < 10; k++) {
          g.strokeStyle = `rgba(${r() < .5 ? '40,20,8' : '225,180,120'},${.06 + r() * .1})`;
          g.lineWidth = .8 + r() * 1.4;
          const off = r() * rh;
          g.beginPath();
          g.moveTo(x0, y0 + off + (dir < 0 ? rh : 0));
          g.lineTo(x0 + cw, y0 + off + (dir > 0 ? rh : 0));
          g.stroke();
        }
        g.restore();
        g.strokeStyle = 'rgba(32,16,6,.48)'; g.lineWidth = 1.4;
        g.beginPath();
        if (dir > 0) {
          g.moveTo(x0, y0); g.lineTo(x0 + cw, y0 + rh); g.lineTo(x0 + cw, y0 + rh * 2); g.lineTo(x0, y0 + rh);
        } else {
          g.moveTo(x0, y0 + rh); g.lineTo(x0 + cw, y0); g.lineTo(x0 + cw, y0 + rh); g.lineTo(x0, y0 + rh * 2);
        }
        g.closePath(); g.stroke();
      }
    }
    matNubesM(g, W, W, r, 24, .05);
  });
}

// Pared de galería: friso de nogal con cuarterones hasta 1,10 m, moldura dorada y estuco clásico arriba
function texPared(alto, base, tono, semilla) {
  return canvasTex(256, 512, (g, w, h) => {
    const r = seeded(semilla), y0 = h * (1 - 1.1 / alto), Z = h - y0;
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    // fina trama de lienzo/estuco en el paño donde cuelgan los cuadros
    for (let i = 0; i < 1100; i++) {
      g.fillStyle = `rgba(${r() < .5 ? '20,10,8' : '255,245,230'},${.025 + r() * .03})`;
      g.fillRect(r() * w, r() * y0, 2 + r() * 8, 1 + r() * 4);
    }
    // banda sutil de damasco vertical
    g.fillStyle = tono;
    for (let i = 0; i < 4; i++) g.fillRect(i * w / 4 + w / 8, 0, w / 8, y0);
    matNubesM(g, w, y0, r, 28, .06);
    // cornisa superior
    g.fillStyle = '#d9ccb2'; g.fillRect(0, 0, w, 14);
    g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(0, 14, w, 5);
    g.fillStyle = '#c8a352'; g.fillRect(0, 19, w, 3);
    // zócalo de nogal con cuarterones
    g.fillStyle = '#4c2c1b'; g.fillRect(0, y0, w, Z);
    for (let i = 0; i < 200; i++) {
      g.fillStyle = `rgba(${r() < .55 ? '18,8,4' : '170,110,65'},${.05 + r() * .09})`;
      g.fillRect(r() * w, y0 + r() * Z, 1 + r() * 2, 16 + r() * 48);
    }
    for (const x of [0, w / 2]) {
      const a = x + 12, b = y0 + Z * .14, cw = w / 2 - 24, ch = Z * .64;
      g.fillStyle = 'rgba(0,0,0,.38)'; g.fillRect(a, b, cw, ch);
      g.fillStyle = '#623a24'; g.fillRect(a + 4, b + 3, cw - 8, ch - 6);
      g.strokeStyle = '#c39c4c'; g.lineWidth = 1.6; g.strokeRect(a + 8, b + 6, cw - 16, ch - 12);
    }
    // moldura guarda-sillas y rodapié
    g.fillStyle = '#c39c4c'; g.fillRect(0, y0 - 3, w, 5);
    g.fillStyle = 'rgba(0,0,0,.32)'; g.fillRect(0, y0 + 2, w, 3);
    g.fillStyle = '#2e1a10'; g.fillRect(0, h - 16, w, 16);
  });
}

function texMarmolM() {
  return canvasTex(512, 512, (g, w) => {
    const r = seeded(309);
    g.fillStyle = '#ece5d6'; g.fillRect(0, 0, w, w);
    matNubesM(g, w, w, r, 44, .09);
    for (let i = 0; i < 48; i++) {
      g.strokeStyle = i % 3 ? `rgba(110,95,78,${.08 + r() * .14})` : 'rgba(255,252,245,.55)';
      g.lineWidth = .7 + r() * 2.8;
      g.beginPath(); let x = r() * w, y = r() * w, a = r() * 6;
      g.moveTo(x, y);
      for (let k = 0; k < 7; k++) { a += (r() - .5) * 1.1; x += Math.cos(a) * 42; y += Math.sin(a) * 42; g.lineTo(x, y); }
      g.stroke();
    }
  });
}

function texNogal() {
  return canvasTex(256, 256, (g, w) => {
    const r = seeded(314);
    g.fillStyle = '#5c3822'; g.fillRect(0, 0, w, w);
    for (let i = 0; i < 140; i++) {
      const y = r() * w;
      g.strokeStyle = `rgba(${r() < .6 ? '28,12,5' : '185,130,85'},${.08 + r() * .16})`;
      g.lineWidth = .7 + r() * 2.2;
      g.beginPath();
      for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x * .025 + y * .05) * 4);
      g.stroke();
    }
  });
}

function texTerciopelo() {
  return canvasTex(128, 128, (g, w) => {
    const r = seeded(321);
    g.fillStyle = '#6c1f2b'; g.fillRect(0, 0, w, w);
    for (let i = 0; i < 420; i++) {
      g.fillStyle = r() < .5 ? 'rgba(255,200,210,.06)' : 'rgba(20,5,8,.1)';
      g.fillRect(r() * w, r() * w, 2, 2);
    }
    // capitoné suave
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
    for (let i = 0; i <= 4; i++) {
      g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, w); g.stroke();
      g.beginPath(); g.moveTo(0, i * 128); g.lineTo(w, i * 128); g.stroke();
    }
    g.strokeStyle = 'rgba(120,115,105,.35)'; g.lineWidth = 2;
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) g.strokeRect(i * 128 + 12, j * 128 + 12, 104, 104);
  });
}

function texTecho() {
  return canvasTex(256, 256, (g, w) => {
    g.fillStyle = '#ddd4c2'; g.fillRect(0, 0, w, w);
    g.strokeStyle = 'rgba(110,95,72,.35)'; g.lineWidth = 6; g.strokeRect(10, 10, w - 20, w - 20);
    g.strokeStyle = 'rgba(255,250,240,.5)'; g.lineWidth = 3; g.strokeRect(20, 20, w - 40, w - 40);
    g.fillStyle = 'rgba(155,135,100,.16)'; g.fillRect(28, 28, w - 56, w - 56);
  });
}

function creaMaterialesMuseo(mats) {
  const l = p => new THREE.MeshLambertMaterial(Object.assign({ vertexColors: true }, p));
  const pul = (p, r, e = .65, m = 0) => M(std(Object.assign({ vertexColors: true, roughness: r, metalness: m }, p), e));
  const clar = new THREE.MeshBasicMaterial({ map: texClaraboya(), vertexColors: true });
  clar.color = cristalCalle().color;

  Object.assign(mats, {
    mu_parque: pul({ map: texParque() }, .28, .75),
    mu_almagre: l({ map: texPared(7.8, '#6e2829', 'rgba(90,24,26,.22)', 41) }),
    mu_oliva: l({ map: texPared(7.2, '#4a554c', 'rgba(54,66,56,.22)', 53) }),
    mu_marmol: pul({ map: texMarmolM() }, .24, .8),
    mu_nogal: pul({ map: texNogal() }, .38, .7),
    mu_terciopelo: l({ map: texTerciopelo() }),
    mu_oro: pul({}, .3, 1.05, .58),
    mu_ebano: pul({}, .35, .65, .1),
    mu_techo: l({ map: texTecho() }),
    mu_claraboya: clar,
    liso: M(std({ vertexColors: true, roughness: .52 }, .7)),
    metal: M(std({ vertexColors: true, roughness: .28, metalness: .62 }, 1)),
    luz: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
  });
  if (gfx.low) mats.mu_oro.metalness = .3;
}

export { creaMaterialesMuseo };
