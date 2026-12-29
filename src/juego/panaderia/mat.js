/* Materiales de «La Miga Eterna» (Entrega 1 v2).
   Texturas fotográficas CC0 de Poly Haven (mármol, madera, yeso, suelo terracota, lino, latón, harina)
   + azulejo esmaltado de 15×15 cm con bisel en normal map, junta clara de 2–3 mm y cenefa pintada. */
import { canvasTex, seeded } from '../../motor/gfx.js';

const TEX_BASE = new URL('../../../panaderia/tex/', import.meta.url).href;

function cargaTex(file, srgb, rx = 1, ry = 1) {
  const loader = new THREE.TextureLoader();
  const t = loader.load(TEX_BASE + file);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.encoding = srgb ? THREE.sRGBEncoding : THREE.LinearEncoding;
  t.anisotropy = 4;
  return t;
}

/** Genera un entorno PMREM interior coherente (escaparate frío +Z, 3 lámparas cálidas arriba). */
function creaEntornoPA(renderer) {
  if (!THREE.PMREMGenerator) return null;
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const env = new THREE.Scene();
  env.background = new THREE.Color(0x28211b);

  // Escaparate frío azulado (+Z)
  const win = new THREE.Mesh(
    new THREE.PlaneGeometry(5.0, 2.2),
    new THREE.MeshBasicMaterial({ color: 0xaad0f5, side: THREE.DoubleSide })
  );
  win.position.set(0, 1.5, 3.0);
  env.add(win);

  // 3 focos cálidos superiores
  for (const [lx, lz] of [[-0.5, -0.35], [0.7, -0.35], [1.7, -0.35]]) {
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 10, 8),
      new THREE.MeshBasicMaterial({ color: 0xffd79e })
    );
    bulb.position.set(lx, 2.6, lz);
    env.add(bulb);
  }

  // Paredes crema rebote cálido
  const wallMat = new THREE.MeshBasicMaterial({ color: 0x5c5042, side: THREE.DoubleSide });
  const wN = new THREE.Mesh(new THREE.PlaneGeometry(6, 3.5), wallMat);
  wN.position.set(0, 1.7, -3.0); env.add(wN);
  const wW = new THREE.Mesh(new THREE.PlaneGeometry(6, 3.5), wallMat);
  wW.rotation.y = Math.PI / 2; wW.position.set(-3.0, 1.7, 0); env.add(wW);
  const wE = new THREE.Mesh(new THREE.PlaneGeometry(6, 3.5), wallMat);
  wE.rotation.y = -Math.PI / 2; wE.position.set(3.0, 1.7, 0); env.add(wE);

  // Suelo terracota oscuro rebote
  const fl = new THREE.Mesh(
    new THREE.PlaneGeometry(6, 6),
    new THREE.MeshBasicMaterial({ color: 0x3b2a1e, side: THREE.DoubleSide })
  );
  fl.rotation.x = -Math.PI / 2; env.add(fl);

  const rt = pmrem.fromScene(env, 0.035);
  pmrem.dispose();
  return rt.texture;
}

/** Azulejo esmaltado de 15×15 cm: patrón 4×4 (0,60 × 0,60 m), junta clara 2–3 mm, bisel en normal y brillo. */
function creaAzulejo15() {
  const N = 4, S = 512, cell = S / N, grout = 3; // ~3 mm real por pieza de 15 cm
  const r = seeded(193115);

  const diff = canvasTex(S, S, (g) => {
    g.fillStyle = '#c8c1b4'; // junta clara mortero envejecido
    g.fillRect(0, 0, S, S);
    for (let ty = 0; ty < N; ty++) {
      for (let tx = 0; tx < N; tx++) {
        const x = tx * cell + grout, y = ty * cell + grout;
        const w = cell - grout * 2, h = cell - grout * 2;
        const rep = (tx === 1 && ty === 2) || (tx === 3 && ty === 0 && r() > 0.35);
        const shade = Math.floor((r() - 0.5) * 12);
        const base = rep
          ? `rgb(${205 + shade},${214 + shade},${208 + shade})` // pieza repuesta tono distinto
          : `rgb(${232 + shade},${225 + shade},${210 + shade})`;
        g.fillStyle = base;
        g.fillRect(x, y, w, h);
        // Desconchón pequeño y fisura fina de 1931
        if (tx === 2 && ty === 1) {
          g.fillStyle = '#9c8f7a';
          g.beginPath(); g.moveTo(x, y + h); g.lineTo(x + 14, y + h); g.lineTo(x, y + h - 11); g.closePath(); g.fill();
        }
        if (tx === 0 && ty === 3) {
          g.strokeStyle = 'rgba(110,98,82,0.42)'; g.lineWidth = 1.4;
          g.beginPath(); g.moveTo(x + 12, y + 6); g.lineTo(x + 48, y + 54); g.lineTo(x + 86, y + 92); g.stroke();
        }
        // Sutil bisel pintado (luz arriba/izq, sombra abajo/der)
        g.strokeStyle = 'rgba(255,253,246,0.55)';
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(x + 2, y + h - 2); g.lineTo(x + 2, y + 2); g.lineTo(x + w - 2, y + 2);
        g.stroke();
        g.strokeStyle = 'rgba(130,118,98,0.28)';
        g.beginPath();
        g.moveTo(x + w - 2, y + 2); g.lineTo(x + w - 2, y + h - 2); g.lineTo(x + 2, y + h - 2);
        g.stroke();
        // Micro-variación esmalte
        const grad = g.createLinearGradient(x, y, x + w, y + h);
        grad.addColorStop(0, 'rgba(255,255,255,0.12)');
        grad.addColorStop(1, 'rgba(160,145,120,0.08)');
        g.fillStyle = grad;
        g.fillRect(x + 4, y + 4, w - 8, h - 8);
      }
    }
  });
  diff.wrapS = diff.wrapT = THREE.RepeatWrapping;

  const nor = canvasTex(S, S, (g) => {
    g.fillStyle = 'rgb(128,128,255)';
    g.fillRect(0, 0, S, S);
    const bev = 11;
    for (let ty = 0; ty < N; ty++) {
      for (let tx = 0; tx < N; tx++) {
        const x = tx * cell + grout, y = ty * cell + grout;
        const w = cell - grout * 2, h = cell - grout * 2;
        // Junta hundida (borde)
        g.strokeStyle = 'rgb(128,128,210)';
        g.lineWidth = 2;
        g.strokeRect(x, y, w, h);
        // Biseles direccionales (OpenGL normal +X right, +Y up)
        g.fillStyle = 'rgb(65,128,238)';  g.fillRect(x, y, bev, h);           // izq inclina -X
        g.fillStyle = 'rgb(191,128,238)'; g.fillRect(x + w - bev, y, bev, h); // der inclina +X
        g.fillStyle = 'rgb(128,191,238)'; g.fillRect(x, y, w, bev);           // sup inclina +Y
        g.fillStyle = 'rgb(128,65,238)';  g.fillRect(x, y + h - bev, w, bev); // inf inclina -Y
        // Cara plana esmaltada
        g.fillStyle = 'rgb(128,128,255)';
        g.fillRect(x + bev, y + bev, w - bev * 2, h - bev * 2);
      }
    }
  });
  nor.encoding = THREE.LinearEncoding;
  nor.wrapS = nor.wrapT = THREE.RepeatWrapping;

  const rough = canvasTex(S, S, (g) => {
    g.fillStyle = 'rgb(228,228,228)'; // junta mate
    g.fillRect(0, 0, S, S);
    for (let ty = 0; ty < N; ty++) {
      for (let tx = 0; tx < N; tx++) {
        const v = 34 + Math.floor(r() * 18); // esmalte brillante ~0.13-0.20
        g.fillStyle = `rgb(${v},${v},${v})`;
        g.fillRect(tx * cell + grout, ty * cell + grout, cell - grout * 2, cell - grout * 2);
      }
    }
  });
  rough.encoding = THREE.LinearEncoding;
  rough.wrapS = rough.wrapT = THREE.RepeatWrapping;

  return { diff, nor, rough };
}

/** Cenefa pintada a mano estilo 1931 Madrid (azul cobalto + ocre sobre crema, 4 piezas de 15 cm). */
function creaCenefa() {
  const W = 512, H = 128, N = 4, cell = W / N, grout = 3;
  const diff = canvasTex(W, H, (g) => {
    g.fillStyle = '#c8c1b4';
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < N; i++) {
      const x = i * cell + grout, y = grout, w = cell - grout * 2, h = H - grout * 2;
      g.fillStyle = '#f0e9da';
      g.fillRect(x, y, w, h);
      // Bandas azul cobalto superior e inferior
      g.fillStyle = '#1f477a';
      g.fillRect(x, y + 6, w, 12);
      g.fillRect(x, y + h - 18, w, 12);
      // Filete ocre fino
      g.fillStyle = '#b9832f';
      g.fillRect(x, y + 22, w, 4);
      g.fillRect(x, y + h - 26, w, 4);
      // Rombo floral central pintado
      const cx = x + w / 2, cy = y + h / 2;
      g.fillStyle = '#1f477a';
      g.beginPath();
      g.moveTo(cx, cy - 26); g.lineTo(cx + 30, cy); g.lineTo(cx, cy + 26); g.lineTo(cx - 30, cy);
      g.closePath(); g.fill();
      g.fillStyle = '#b9832f';
      g.beginPath();
      g.moveTo(cx, cy - 13); g.lineTo(cx + 15, cy); g.lineTo(cx, cy + 13); g.lineTo(cx - 15, cy);
      g.closePath(); g.fill();
      g.fillStyle = '#f0e9da';
      g.beginPath(); g.arc(cx, cy, 4.5, 0, Math.PI * 2); g.fill();
      // Hojitas laterales
      g.fillStyle = '#2d5c48';
      for (const s of [-1, 1]) {
        g.beginPath();
        g.ellipse(cx + s * 44, cy, 10, 5, 0, 0, Math.PI * 2);
        g.fill();
      }
    }
  });
  diff.wrapS = diff.wrapT = THREE.RepeatWrapping;
  return diff;
}

/** Mimbre tejido para cestas de pan. */
function creaMimbre() {
  const S = 256;
  const diff = canvasTex(S, S, (g) => {
    g.fillStyle = '#75502b';
    g.fillRect(0, 0, S, S);
    const step = 16;
    for (let y = 0; y < S; y += step) {
      for (let x = 0; x < S; x += step) {
        const horiz = ((x / step + y / step) | 0) % 2 === 0;
        const grad = horiz
          ? g.createLinearGradient(x, y, x, y + step)
          : g.createLinearGradient(x, y, x + step, y);
        grad.addColorStop(0, '#8d6236');
        grad.addColorStop(0.5, '#c4965d');
        grad.addColorStop(1, '#7c552e');
        g.fillStyle = grad;
        g.fillRect(x + 1, y + 1, step - 2, step - 2);
      }
    }
  });
  diff.wrapS = diff.wrapT = THREE.RepeatWrapping;
  return diff;
}

/** Máscara radial suave para manchas de harina fotográfica. */
function creaAlfaHarina() {
  const t = canvasTex(256, 256, (g) => {
    const gr = g.createRadialGradient(128, 128, 4, 128, 128, 124);
    gr.addColorStop(0, 'rgba(255,255,255,0.65)');
    gr.addColorStop(0.35, 'rgba(255,255,255,0.28)');
    gr.addColorStop(0.7, 'rgba(255,255,255,0.08)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 256, 256);
  });
  t.encoding = THREE.LinearEncoding;
  return t;
}

/** Sombra de contacto / AO radial suave para que ningún objeto flote. */
function creaSombraContacto() {
  const t = canvasTex(128, 128, (g) => {
    const gr = g.createRadialGradient(64, 64, 6, 64, 64, 62);
    gr.addColorStop(0, 'rgba(18,12,8,0.68)');
    gr.addColorStop(0.55, 'rgba(18,12,8,0.32)');
    gr.addColorStop(1, 'rgba(18,12,8,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
  });
  return t;
}

/** Gradiente lineal de AO para esquinas y encuentro suelo-pared. */
function creaAOEsquina() {
  const t = canvasTex(64, 128, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 128);
    gr.addColorStop(0, 'rgba(16,11,7,0.52)');
    gr.addColorStop(0.45, 'rgba(16,11,7,0.18)');
    gr.addColorStop(1, 'rgba(16,11,7,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 128);
  });
  return t;
}

function creaRotulo() {
  return canvasTex(1024, 256, (g, w, h) => {
    g.fillStyle = '#143326';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#c8a252'; g.lineWidth = 10;
    g.strokeRect(18, 18, w - 36, h - 36);
    g.lineWidth = 3;
    g.strokeRect(32, 32, w - 64, h - 64);
    g.fillStyle = '#f2e4bd';
    g.textAlign = 'center';
    g.font = 'bold 88px Georgia, serif';
    g.fillText('LA MIGA ETERNA', w / 2, 132);
    g.font = 'italic 34px Georgia, serif';
    g.fillStyle = '#d7b56a';
    g.fillText('HORNO DE LEÑA  ·  DESDE 1931  ·  LA LATINA', w / 2, 198);
  });
}

function creaPizarra() {
  return canvasTex(512, 640, (g, w, h) => {
    g.fillStyle = '#202624';
    g.fillRect(0, 0, w, h);
    // Polvo de tiza borrada
    for (let i = 0; i < 6; i++) {
      const gr = g.createRadialGradient(80 + i * 70, 120 + (i % 3) * 180, 10, 80 + i * 70, 120 + (i % 3) * 180, 140);
      gr.addColorStop(0, 'rgba(235,235,228,0.06)');
      gr.addColorStop(1, 'rgba(235,235,228,0)');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    }
    g.strokeStyle = 'rgba(235,228,208,0.5)'; g.lineWidth = 3;
    g.strokeRect(20, 20, w - 40, h - 40);
    g.fillStyle = '#f0e7ce'; g.textAlign = 'center';
    g.font = 'bold 46px Georgia, serif';
    g.fillText('PAN DEL DÍA', w / 2, 86);
    g.font = 'italic 24px Georgia, serif';
    g.fillStyle = '#d7c99f';
    g.fillText('Cocido en horno de leña', w / 2, 122);
    g.textAlign = 'left'; g.fillStyle = '#ede8da'; g.font = '28px Georgia, serif';
    const items = [
      ['Hogaza de pueblo', '3,80 €'],
      ['Centeno masa madre', '4,20 €'],
      ['Barra rústica', '1,40 €'],
      ['Baguette artesana', '1,60 €'],
      ['Chapata gallega', '2,10 €'],
      ['Croissant mantequilla', '1,80 €'],
      ['Ensaimada espiral', '2,40 €'],
      ['Trenza de brioche', '4,60 €'],
      ['Barra n.º 13', '???'],
    ];
    items.forEach(([n, p], i) => {
      const y = 186 + i * 48;
      g.fillStyle = i === items.length - 1 ? '#f0c678' : '#ede8da';
      g.fillText(n, 44, y);
      g.textAlign = 'right';
      g.fillText(p, w - 44, y);
      g.textAlign = 'left';
    });
  });
}

function creaRemedios() {
  return canvasTex(256, 160, (g, w, h) => {
    g.fillStyle = '#efe4ca'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#5c3c24'; g.lineWidth = 4; g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#332014'; g.textAlign = 'center';
    g.font = 'italic bold 42px Georgia, serif'; g.fillText('Remedios', w / 2, 68);
    g.font = '20px Georgia, serif'; g.fillText('Masa madre · 1931', w / 2, 108);
    g.font = '15px Georgia, serif'; g.fillText('Refrescar al alba', w / 2, 134);
  });
}

function creaTurno() {
  return canvasTex(256, 300, (g, w, h) => {
    g.fillStyle = '#a3261d'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#f6eedc'; g.textAlign = 'center';
    g.font = 'bold 30px sans-serif'; g.fillText('SU TURNO', w / 2, 66);
    g.fillStyle = '#181412'; g.fillRect(36, 94, w - 72, 134);
    g.fillStyle = '#f7efe0'; g.font = 'bold 92px monospace'; g.fillText('42', w / 2, 192);
    g.fillStyle = '#ead9bd'; g.font = '18px sans-serif'; g.fillText('COJA TICKET', w / 2, 266);
  });
}

function creaDatafono() {
  return canvasTex(192, 256, (g, w, h) => {
    g.fillStyle = '#122238'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#3ba0f2'; g.fillRect(14, 18, w - 28, 72);
    g.fillStyle = '#ffffff'; g.textAlign = 'center';
    g.font = 'bold 28px sans-serif'; g.fillText('3,80 €', w / 2, 64);
    g.fillStyle = '#89c4f4'; g.font = '18px sans-serif'; g.fillText('ACERQUE TARJETA', w / 2, 132);
    g.fillStyle = '#2d4561';
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      g.fillRect(28 + c * 48, 158 + r * 28, 36, 20);
    }
  });
}

/** Yeso encalado crema cálido de 1931 con manchas suaves de tiempo junto a techo y esquinas. */
function creaYesoEncalado() {
  const r = seeded(193188);
  return canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#e5dcc8';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 22; i++) {
      const cx = r() * w, cy = r() * h, rad = 55 + r() * 145;
      const gr = g.createRadialGradient(cx, cy, 8, cx, cy, rad);
      const warm = r() > 0.35;
      gr.addColorStop(0, warm ? 'rgba(196,178,148,0.24)' : 'rgba(246,240,228,0.18)');
      gr.addColorStop(1, 'rgba(229,220,200,0)');
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
    }
    // Pátina suave de humo/calor en zona superior junto a vigas
    const topGr = g.createLinearGradient(0, 0, 0, 155);
    topGr.addColorStop(0, 'rgba(148,128,100,0.34)');
    topGr.addColorStop(0.6, 'rgba(168,148,118,0.12)');
    topGr.addColorStop(1, 'rgba(168,148,118,0)');
    g.fillStyle = topGr;
    g.fillRect(0, 0, w, 155);
  });
}

/** Tablero continuo de mármol blanco veteado con contraste real (no se quema bajo la luz). */
function creaMarmolContinuo() {
  const r = seeded(193144);
  return canvasTex(1024, 512, (g, w, h) => {
    g.fillStyle = '#dcd7cc';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 16; i++) {
      const cx = r() * w, cy = r() * h, rad = 75 + r() * 185;
      const gr = g.createRadialGradient(cx, cy, 10, cx, cy, rad);
      gr.addColorStop(0, 'rgba(176,170,158,0.26)');
      gr.addColorStop(1, 'rgba(220,215,204,0)');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    }
    // Vetas grises bien visibles y naturales
    for (let v = 0; v < 26; v++) {
      g.strokeStyle = v % 3 === 0 ? 'rgba(92,90,86,0.42)' : 'rgba(122,118,112,0.26)';
      g.lineWidth = v % 5 === 0 ? 4.2 : (1.3 + r() * 2.0);
      g.beginPath();
      let x = -40 + r() * (w * 0.85), y = r() * h;
      g.moveTo(x, y);
      for (let s = 0; s < 14; s++) {
        x += 28 + r() * 42;
        y += (r() - 0.35) * 46;
        g.lineTo(x, y);
      }
      g.stroke();
    }
    // Zona gastada más cálida donde se apoya la gente frente a la caja
    const wear = g.createRadialGradient(w * 0.72, h * 0.85, 14, w * 0.72, h * 0.85, 185);
    wear.addColorStop(0, 'rgba(162,146,120,0.34)');
    wear.addColorStop(1, 'rgba(162,146,120,0)');
    g.fillStyle = wear; g.fillRect(0, 0, w, h);
  });
}

/** Verde botella oscuro envejecido (entre menta y negro) con desgaste en cantos y altura de rodillas. */
function creaMaderaVerde() {
  const r = seeded(193133);
  return canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#1e3c2d';
    g.fillRect(0, 0, w, h);
    const bw = 64;
    for (let x = 0; x < w; x += bw) {
      const d = Math.floor((r() - 0.5) * 10);
      g.fillStyle = `rgb(${26 + d},${56 + d},${42 + d})`;
      g.fillRect(x + 2, 0, bw - 4, h);
      g.fillStyle = 'rgba(10,22,16,0.72)';
      g.fillRect(x, 0, 2, h);
      // Pintura gastada en cantos verticales
      if (r() > 0.25) {
        g.fillStyle = 'rgba(128,100,66,0.32)';
        g.fillRect(x + 2, r() * h, 4, 22 + r() * 58);
      }
    }
    // Veta sutil oscura
    g.fillStyle = 'rgba(10,26,18,0.24)';
    for (let i = 0; i < 80; i++) g.fillRect(r() * w, 0, 1 + r() * 2, h);
    // Roce y pintura saltada a la altura de rodillas y zócalo
    g.fillStyle = 'rgba(124,96,62,0.36)';
    for (let i = 0; i < 28; i++) {
      const wy = h * (0.48 + r() * 0.48);
      g.fillRect(r() * w, wy, 10 + r() * 38, 3 + r() * 9);
    }
    // Sombra sucia abajo
    const bot = g.createLinearGradient(0, h * 0.72, 0, h);
    bot.addColorStop(0, 'rgba(8,16,12,0)');
    bot.addColorStop(1, 'rgba(8,16,12,0.48)');
    g.fillStyle = bot; g.fillRect(0, h * 0.72, w, h * 0.28);
  });
}

/** Papel de horno/manteca mate para las bandejas de la vitrina. */
function creaPapelHorno() {
  const r = seeded(193155);
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#ddd2ba';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 12; i++) {
      const cx = r() * w, cy = r() * h, rad = 25 + r() * 55;
      const gr = g.createRadialGradient(cx, cy, 4, cx, cy, rad);
      gr.addColorStop(0, 'rgba(182,162,128,0.28)');
      gr.addColorStop(1, 'rgba(221,210,186,0)');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    }
    g.strokeStyle = 'rgba(146,126,96,0.24)';
    g.lineWidth = 1.5;
    for (let i = 0; i < 5; i++) {
      g.beginPath(); g.moveTo(0, 30 + i * 48); g.lineTo(w, 22 + i * 50); g.stroke();
    }
  });
}

function materialesPA() {
  const az = creaAzulejo15();
  const cen = creaCenefa();
  const mimbreTex = creaMimbre();
  const yesoTex = creaYesoEncalado();
  yesoTex.wrapS = yesoTex.wrapT = THREE.RepeatWrapping;
  const marmolTex = creaMarmolContinuo();
  const verdeTex = creaMaderaVerde();
  verdeTex.wrapS = verdeTex.wrapT = THREE.RepeatWrapping;
  const papelHornoTex = creaPapelHorno();
  papelHornoTex.wrapS = papelHornoTex.wrapT = THREE.RepeatWrapping;

  // Poly Haven CC0 PBR en WebP (rugosidad 256 px)
  const floorDiff = cargaTex('floor_diff.webp', true, 1, 1);
  const floorNor = cargaTex('floor_nor.webp', false, 1, 1);
  const floorRough = cargaTex('floor_rough.webp', false, 1, 1);

  const marbleNor = cargaTex('marble_nor.webp', false, 1, 1);
  const marbleRough = cargaTex('marble_rough.webp', false, 1, 1);

  const woodDiff = cargaTex('wood_diff.webp', true, 1, 1);
  const woodNor = cargaTex('wood_nor.webp', false, 1, 1);
  const woodRough = cargaTex('wood_rough.webp', false, 1, 1);

  const plasterNor = cargaTex('plaster_nor.webp', false, 1, 1);
  const plasterRough = cargaTex('plaster_rough.webp', false, 1, 1);

  const linenDiff = cargaTex('linen_diff.webp', true, 1, 1);
  const linenNor = cargaTex('linen_nor.webp', false, 1, 1);
  const linenRough = cargaTex('linen_rough.webp', false, 1, 1);

  const brassNor = cargaTex('brass_nor.webp', false, 1, 1);
  const brassRough = cargaTex('brass_rough.webp', false, 1, 1);

  const harinaTex = cargaTex('harina_diff.webp', true, 2, 2);
  const harinaAlfa = creaAlfaHarina();

  return {
    suelo: new THREE.MeshStandardMaterial({
      map: floorDiff, normalMap: floorNor, normalScale: new THREE.Vector2(0.85, 0.85),
      roughnessMap: floorRough, roughness: 0.78, metalness: 0.04, envMapIntensity: 0.30,
    }),
    azulejo: new THREE.MeshStandardMaterial({
      map: az.diff, normalMap: az.nor, normalScale: new THREE.Vector2(1.0, 1.0),
      roughnessMap: az.rough, roughness: 0.95, metalness: 0.04, envMapIntensity: 0.85,
    }),
    cenefa: new THREE.MeshStandardMaterial({
      map: cen, normalMap: az.nor, normalScale: new THREE.Vector2(0.65, 0.65),
      roughness: 0.24, metalness: 0.05, envMapIntensity: 0.80,
    }),
    yeso: new THREE.MeshStandardMaterial({
      color: 0xeae0cc, map: yesoTex, normalMap: plasterNor,
      normalScale: new THREE.Vector2(0.28, 0.28),
      roughnessMap: plasterRough, roughness: 0.95, metalness: 0.0, envMapIntensity: 0.16,
    }),
    marmol: new THREE.MeshStandardMaterial({
      color: 0xe6e0d4, map: marmolTex, normalMap: marbleNor,
      normalScale: new THREE.Vector2(0.20, 0.20),
      roughnessMap: marbleRough, roughness: 0.36, metalness: 0.02, envMapIntensity: 0.52,
    }),
    madera: new THREE.MeshStandardMaterial({
      color: 0xb0865a, map: woodDiff, normalMap: woodNor,
      normalScale: new THREE.Vector2(0.75, 0.75),
      roughnessMap: woodRough, roughness: 0.70, metalness: 0.02, envMapIntensity: 0.28,
    }),
    viga: new THREE.MeshStandardMaterial({
      color: 0x5c422c, map: woodDiff, normalMap: woodNor,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughnessMap: woodRough, roughness: 0.84, metalness: 0.0, envMapIntensity: 0.16,
    }),
    verde: new THREE.MeshStandardMaterial({
      map: verdeTex, normalMap: woodNor,
      normalScale: new THREE.Vector2(0.36, 0.36),
      roughness: 0.64, metalness: 0.04, envMapIntensity: 0.26,
    }),
    lino: new THREE.MeshStandardMaterial({
      color: 0xdccdb0, map: linenDiff, normalMap: linenNor,
      normalScale: new THREE.Vector2(0.55, 0.55),
      roughnessMap: linenRough, roughness: 0.96, metalness: 0.0, envMapIntensity: 0.10,
    }),
    papelHorno: new THREE.MeshStandardMaterial({
      map: papelHornoTex, roughness: 0.96, metalness: 0.0, envMapIntensity: 0.05,
    }),
    bandeja: new THREE.MeshStandardMaterial({
      color: 0x7c8185, roughness: 0.42, metalness: 0.80, envMapIntensity: 0.78,
    }),
    mimbre: new THREE.MeshStandardMaterial({
      map: mimbreTex, roughness: 0.88, metalness: 0.0, envMapIntensity: 0.12,
    }),
    laton: new THREE.MeshStandardMaterial({
      color: 0xb89042, normalMap: brassNor, normalScale: new THREE.Vector2(0.35, 0.35),
      roughnessMap: brassRough, roughness: 0.46, metalness: 0.86, envMapIntensity: 1.05,
    }),
    hierro: new THREE.MeshStandardMaterial({
      color: 0x2c3236, roughness: 0.58, metalness: 0.70, envMapIntensity: 0.55,
    }),
    tubo: new THREE.MeshStandardMaterial({
      color: 0x6f757a, normalMap: brassNor, normalScale: new THREE.Vector2(0.25, 0.25),
      roughness: 0.48, metalness: 0.76, envMapIntensity: 0.75,
    }),
    cristal: new THREE.MeshPhysicalMaterial({
      color: 0xdcebf7, transparent: true, opacity: 0.16,
      roughness: 0.05, metalness: 0.06, reflectivity: 0.98,
      clearcoat: 1.0, clearcoatRoughness: 0.03,
      side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 2.1,
    }),
    harina: new THREE.MeshStandardMaterial({
      color: 0xeee5d2, map: harinaTex, alphaMap: harinaAlfa,
      transparent: true, opacity: 0.44, roughness: 1.0, metalness: 0.0,
      depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1,
    }),
    harinaSolida: new THREE.MeshStandardMaterial({
      color: 0xe6dcc6, map: harinaTex, roughness: 1.0, metalness: 0.0,
    }),
    papel: new THREE.MeshStandardMaterial({
      color: 0xa47a49, roughness: 0.96, metalness: 0.0, side: THREE.DoubleSide,
    }),
    acero: new THREE.MeshStandardMaterial({
      color: 0xbac0c4, roughness: 0.25, metalness: 0.92, envMapIntensity: 1.1,
    }),
    masa: new THREE.MeshStandardMaterial({
      color: 0xd8c49c, roughness: 0.88, metalness: 0.0,
    }),
    negro: new THREE.MeshStandardMaterial({
      color: 0x1a1a1c, roughness: 0.52, metalness: 0.15,
    }),
    rojo: new THREE.MeshStandardMaterial({
      color: 0x761510, roughness: 0.44, metalness: 0.18, envMapIntensity: 0.45,
    }),
    miga: new THREE.MeshStandardMaterial({
      color: 0xbd955c, roughness: 0.95, metalness: 0.0,
    }),
    pantalla: new THREE.MeshStandardMaterial({
      color: 0x193f2d, roughness: 0.30, metalness: 0.12,
      side: THREE.DoubleSide, envMapIntensity: 0.65,
    }),
    bombilla: new THREE.MeshBasicMaterial({ color: 0xffdea0 }),
    sombraContacto: new THREE.MeshBasicMaterial({
      map: creaSombraContacto(), transparent: true, opacity: 0.85,
      depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2,
    }),
    aoEsquina: new THREE.MeshBasicMaterial({
      map: creaAOEsquina(), transparent: true, opacity: 0.72,
      depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1,
    }),
    rotulo: new THREE.MeshStandardMaterial({ map: creaRotulo(), roughness: 0.36, metalness: 0.18 }),
    pizarra: new THREE.MeshStandardMaterial({ map: creaPizarra(), roughness: 0.94, metalness: 0.0 }),
    remedios: new THREE.MeshStandardMaterial({ map: creaRemedios(), roughness: 0.88, metalness: 0.0 }),
    turno: new THREE.MeshStandardMaterial({ map: creaTurno(), roughness: 0.38, metalness: 0.1 }),
    datafono: new THREE.MeshBasicMaterial({ map: creaDatafono() }),
  };
}

export { creaEntornoPA, materialesPA };
