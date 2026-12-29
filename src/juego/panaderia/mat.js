/* Texturas procedurales de «La Miga Eterna» (1931): nada de colores planos.
   Todas se generan una sola vez en canvas y se reutilizan. */
import { canvasTex, seeded } from '../../motor/gfx.js';

const CACHE_PA = {};
const texPA = (id, w, h, fn, rep) => {
  if (CACHE_PA[id]) return CACHE_PA[id];
  const t = canvasTex(w, h, fn);
  if (rep) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rep[0], rep[1]);
  }
  t.anisotropy = 4;
  return CACHE_PA[id] = t;
};

function materialesPA() {
  const r = seeded(1931);

  // 1. Suelo de baldosa hidráulica octogonal con harina y pisadas
  const sueloTex = texPA('pa_suelo', 512, 512, g => {
    g.fillStyle = '#c8bfb0';
    g.fillRect(0, 0, 512, 512);
    const n = 8, sz = 512 / n;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const px = x * sz, py = y * sz;
      const alt = (x + y) % 2 === 0;
      g.fillStyle = alt ? '#d6ccbc' : '#9aa09a';
      g.fillRect(px + 2, py + 2, sz - 4, sz - 4);
      // Marco hidráulico desgastado
      g.strokeStyle = alt ? '#b8ad9b' : '#7b827c';
      g.lineWidth = 2;
      g.strokeRect(px + 6, py + 6, sz - 12, sz - 12);
      // Pequeño rombo en esquina
      g.fillStyle = '#6d7570';
      g.beginPath();
      g.moveTo(px, py - 5); g.lineTo(px + 5, py); g.lineTo(px, py + 5); g.lineTo(px - 5, py);
      g.fill();
      // Manchas sutiles de uso
      g.fillStyle = `rgba(70,58,44,${(0.03 + r() * 0.08).toFixed(3)})`;
      g.fillRect(px + 2, py + 2, sz - 4, sz - 4);
    }
    // Juntas oscuras
    g.strokeStyle = '#5c554b';
    g.lineWidth = 2.5;
    for (let i = 0; i <= n; i++) {
      g.beginPath(); g.moveTo(i * sz, 0); g.lineTo(i * sz, 512); g.stroke();
      g.beginPath(); g.moveTo(0, i * sz); g.lineTo(512, i * sz); g.stroke();
    }
    // Polvo de harina espolvoreada + pisadas
    for (let i = 0; i < 650; i++) {
      const fx = r() * 512, fy = r() * 512, rad = 2 + r() * 14;
      const gr = g.createRadialGradient(fx, fy, 0, fx, fy, rad);
      gr.addColorStop(0, `rgba(248,243,232,${(0.04 + r() * 0.14).toFixed(3)})`);
      gr.addColorStop(1, 'rgba(248,243,232,0)');
      g.fillStyle = gr;
      g.beginPath(); g.arc(fx, fy, rad, 0, 7); g.fill();
    }
    // Dos pares de pisadas tenues
    const pisa = (px, py, ang) => {
      g.save(); g.translate(px, py); g.rotate(ang);
      g.fillStyle = 'rgba(246,240,228,0.38)';
      g.beginPath(); g.ellipse(0, -10, 7, 13, 0, 0, 7); g.fill();
      g.beginPath(); g.ellipse(0, 12, 5.5, 7, 0, 0, 7); g.fill();
      g.restore();
    };
    pisa(160, 210, 0.2); pisa(195, 255, 0.1); pisa(290, 310, -0.35); pisa(330, 265, -0.25);
  }, [2, 2]);

  // 2. Azulejo blanco de 1931 con junta y PIEZAS REPUESTAS de otros tonos
  const azulejoTex = texPA('pa_azulejo', 512, 256, g => {
    g.fillStyle = '#5c5850';
    g.fillRect(0, 0, 512, 256);
    const cols = 8, rows = 4, w = 512 / cols, h = 256 / rows;
    const parches = new Set([5, 11, 14, 19, 24, 27, 30]);
    const tonosParche = ['#dfded0', '#c8d6cc', '#e8dec8', '#cfd5d4', '#d8cbb8'];
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const idx = y * cols + x;
      const px = x * w, py = y * h;
      const esParche = parches.has(idx);
      g.fillStyle = esParche ? tonosParche[idx % tonosParche.length] : `rgb(${232 - (r()*10|0)},${227 - (r()*10|0)},${214 - (r()*12|0)})`;
      g.fillRect(px + 2, py + 2, w - 4, h - 4);
      // Bisel brillante arriba/izquierda, sombra abajo/derecha
      g.fillStyle = 'rgba(255,255,255,0.42)';
      g.fillRect(px + 2, py + 2, w - 4, 4);
      g.fillRect(px + 2, py + 2, 4, h - 4);
      g.fillStyle = 'rgba(70,62,52,0.16)';
      g.fillRect(px + 2, py + h - 6, w - 4, 4);
      g.fillRect(px + w - 6, py + 2, 4, h - 4);
      // Pequeña fisura en algún azulejo viejo
      if (idx === 7 || idx === 21) {
        g.strokeStyle = 'rgba(75,65,55,0.55)'; g.lineWidth = 1.2;
        g.beginPath(); g.moveTo(px + 10, py + 4); g.lineTo(px + 28, py + 32); g.lineTo(px + 42, py + 58); g.stroke();
      }
    }
  }, [2, 1]);

  // 3. Yeso envejecido (pared alta y techo)
  const yesoTex = texPA('pa_yeso', 512, 512, g => {
    g.fillStyle = '#e8dfd0';
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 900; i++) {
      const x = r() * 512, y = r() * 512, rad = 8 + r() * 42;
      const v = r() > 0.5 ? '205,190,165' : '248,242,230';
      g.fillStyle = `rgba(${v},${(0.02 + r() * 0.04).toFixed(3)})`;
      g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill();
    }
    // Leves marcas de humedad y grieta fina
    const gr = g.createLinearGradient(0, 0, 0, 90);
    gr.addColorStop(0, 'rgba(130,112,86,0.22)');
    gr.addColorStop(1, 'rgba(130,112,86,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 512, 90);
    g.strokeStyle = 'rgba(105,94,78,0.28)'; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(90, 0); g.lineTo(108, 70); g.lineTo(98, 145); g.lineTo(122, 210); g.stroke();
  }, [2, 1]);

  // 4. Mármol veteado con desgaste cálido en el canto
  const marmolTex = texPA('pa_marmol', 512, 256, g => {
    g.fillStyle = '#ebe8e1';
    g.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 18; i++) {
      g.strokeStyle = `rgba(${120 + (r()*40|0)},${116 + (r()*38|0)},${110 + (r()*35|0)},${(0.12 + r()*0.22).toFixed(3)})`;
      g.lineWidth = 1 + r() * 4;
      g.beginPath();
      let x = r() * 512, y = 0;
      g.moveTo(x, y);
      for (let s = 1; s <= 12; s++) {
        x += (r() - 0.48) * 55; y = s * 22;
        g.lineTo(x, y);
      }
      g.stroke();
    }
    // Mancha de uso y harina sutil
    const gr = g.createLinearGradient(0, 210, 0, 256);
    gr.addColorStop(0, 'rgba(198,184,158,0)');
    gr.addColorStop(1, 'rgba(170,152,124,0.42)');
    g.fillStyle = gr; g.fillRect(0, 210, 512, 46);
  });

  // 5. Madera machihembrada verde botella de 1931
  const verdeTex = texPA('pa_verde', 256, 256, g => {
    g.fillStyle = '#2d4b3f';
    g.fillRect(0, 0, 256, 256);
    const slats = 10, sw = 256 / slats;
    for (let i = 0; i < slats; i++) {
      const px = i * sw;
      g.fillStyle = `rgb(${40 + (r()*12|0)},${70 + (r()*14|0)},${58 + (r()*12|0)})`;
      g.fillRect(px + 1.5, 0, sw - 3, 256);
      g.fillStyle = 'rgba(0,0,0,0.35)';
      g.fillRect(px, 0, 1.5, 256);
      // Desgaste de pintura en vetas
      for (let k = 0; k < 14; k++) {
        g.fillStyle = `rgba(180,155,115,${(0.03 + r()*0.07).toFixed(3)})`;
        g.fillRect(px + 2 + r() * (sw - 5), r() * 256, 2, 18 + r() * 60);
      }
    }
  }, [2, 1]);

  // 6. Madera usada (estantería, vigas, mostrador)
  const maderaTex = texPA('pa_madera', 512, 256, g => {
    g.fillStyle = '#8b623c';
    g.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 160; i++) {
      const y = r() * 256, h = 1 + r() * 3;
      g.fillStyle = r() > 0.45 ? `rgba(60,36,18,${(0.08 + r()*0.14).toFixed(3)})` : `rgba(180,136,88,${(0.07 + r()*0.12).toFixed(3)})`;
      g.fillRect(0, y, 512, h);
    }
    // Nudos
    for (let i = 0; i < 4; i++) {
      const nx = 40 + r() * 430, ny = 30 + r() * 196;
      g.fillStyle = 'rgba(48,28,12,0.35)';
      g.beginPath(); g.ellipse(nx, ny, 14, 6, 0.1, 0, 7); g.fill();
    }
  });

  // 7. Corteza de pan horneado (dorada, burbujas, harina)
  const creaCorteza = (id, baseHex, oscuraHex, harinaProb) => texPA(id, 256, 256, g => {
    g.fillStyle = baseHex;
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 550; i++) {
      const x = r() * 256, y = r() * 256, rad = 2 + r() * 12;
      g.fillStyle = r() > 0.42 ? oscuraHex : 'rgba(226,178,108,0.18)';
      g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill();
    }
    // Espolvoreado natural de harina
    for (let i = 0; i < harinaProb; i++) {
      const x = r() * 256, y = r() * 256, rad = 3 + r() * 18;
      const gr = g.createRadialGradient(x, y, 0, x, y, rad);
      gr.addColorStop(0, `rgba(250,245,235,${(0.18 + r()*0.38).toFixed(3)})`);
      gr.addColorStop(1, 'rgba(250,245,235,0)');
      g.fillStyle = gr;
      g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill();
    }
  });

  // 8. Rótulo vintage 1931
  const rotuloTex = texPA('pa_rotulo', 1024, 256, g => {
    g.fillStyle = '#1e3a2f';
    g.fillRect(0, 0, 1024, 256);
    g.strokeStyle = '#d4aa58';
    g.lineWidth = 10;
    g.strokeRect(18, 18, 988, 220);
    g.lineWidth = 3;
    g.strokeRect(32, 32, 960, 192);
    // Espigas decorativas en los extremos
    g.fillStyle = '#d4aa58';
    for (const sx of [78, 946]) {
      for (let k = -2; k <= 2; k++) {
        g.beginPath(); g.ellipse(sx, 128 + k * 24, 16, 7, k < 0 ? 0.45 : -0.45, 0, 7); g.fill();
      }
    }
    g.textAlign = 'center';
    g.fillStyle = '#f5e7c4';
    g.font = 'bold 84px Georgia, serif';
    g.fillText('LA MIGA ETERNA', 512, 134);
    g.fillStyle = '#d4aa58';
    g.font = 'bold 28px Georgia, serif';
    g.fillText('PANADERÍA ARTESANAL · HORNO DE LEÑA · DESDE 1931', 512, 188);
  });

  // 9. Pizarra escrita a mano
  const pizarraTex = texPA('pa_pizarra', 512, 640, g => {
    g.fillStyle = '#202624';
    g.fillRect(0, 0, 512, 640);
    // Polvo de tiza borrada
    for (let i = 0; i < 40; i++) {
      g.fillStyle = 'rgba(230,234,228,0.035)';
      g.fillRect(r() * 512, r() * 640, 80 + r() * 140, 16 + r() * 34);
    }
    g.textAlign = 'center';
    g.fillStyle = '#f2d98d';
    g.font = 'bold 42px Georgia, serif';
    g.fillText('HORNEADO HOY', 256, 70);
    g.strokeStyle = 'rgba(242,217,141,0.7)'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(64, 92); g.lineTo(448, 92); g.stroke();
    const lineas = [
      ['Hogaza de pueblo', '2,40 €'],
      ['Hogaza centeno',   '2,80 €'],
      ['Barra rústica',    '1,10 €'],
      ['Chapata piedra',   '1,55 €'],
      ['Baguette fina',    '1,05 €'],
      ['Trenza brioche',   '2,90 €'],
      ['Croissant mant.',  '1,60 €'],
      ['Ensaimada',        '2,10 €'],
      ['Magdalena horno',  '0,95 €'],
      ['Mollete barrio',   '0,80 €'],
      ['Rosquilla anís',   '1,25 €'],
    ];
    g.font = '28px "Trebuchet MS", sans-serif';
    lineas.forEach(([nom, pre], i) => {
      const y = 148 + i * 39;
      g.textAlign = 'left';  g.fillStyle = '#eaece6'; g.fillText(nom, 44, y);
      g.textAlign = 'right'; g.fillStyle = '#f7e5b0'; g.fillText(pre, 468, y);
    });
    g.textAlign = 'center';
    g.fillStyle = '#b9d4c2';
    g.font = 'italic 22px Georgia, serif';
    g.fillText('«Remedios» · masa madre desde 1931', 256, 602);
  });

  // 10. Tarro de «Remedios · 1931»
  const remediosTex = texPA('pa_remedios', 256, 160, g => {
    g.fillStyle = '#efe0be'; g.fillRect(0, 0, 256, 160);
    g.strokeStyle = '#6c4b2c'; g.lineWidth = 5; g.strokeRect(8, 8, 240, 144);
    g.textAlign = 'center';
    g.fillStyle = '#3b2413'; g.font = 'italic bold 40px Georgia, serif';
    g.fillText('Remedios', 128, 72);
    g.fillStyle = '#6b472a'; g.font = 'bold 21px Georgia, serif';
    g.fillText('MASA MADRE · 1931', 128, 118);
  });

  // 11. Dispensador de turno rojo/crema
  const turnoTex = texPA('pa_turno', 256, 256, g => {
    g.fillStyle = '#9e2620'; g.fillRect(0, 0, 256, 256);
    g.fillStyle = '#f4ebd4'; g.fillRect(28, 36, 200, 96);
    g.textAlign = 'center';
    g.fillStyle = '#7b1c17'; g.font = 'bold 34px Georgia, serif'; g.fillText('SU TURNO', 128, 78);
    g.fillStyle = '#1b1b1b'; g.font = 'bold 46px monospace'; g.fillText('42', 128, 122);
    g.fillStyle = '#f4ebd4'; g.font = 'bold 24px sans-serif'; g.fillText('COJA PAPEL', 128, 188);
  });

  // 12. Pantalla del datáfono moderno
  const datafonoTex = texPA('pa_datafono', 256, 256, g => {
    g.fillStyle = '#0e1726'; g.fillRect(0, 0, 256, 256);
    g.fillStyle = '#1b73e8'; g.fillRect(14, 16, 228, 116);
    g.textAlign = 'center';
    g.fillStyle = '#ffffff'; g.font = 'bold 26px sans-serif'; g.fillText('ACERQUE', 128, 66);
    g.fillText('TARJETA', 128, 102);
    g.fillStyle = '#53d769'; g.font = 'bold 22px monospace'; g.fillText('0,00 €', 128, 178);
    g.fillStyle = '#8fa4bd'; g.font = '16px sans-serif'; g.fillText('CONTACTLESS · NFC', 128, 222);
  });

  return {
    suelo: new THREE.MeshStandardMaterial({ map: sueloTex, roughness: 0.88, metalness: 0.04 }),
    azulejo: new THREE.MeshStandardMaterial({ map: azulejoTex, roughness: 0.36, metalness: 0.05 }),
    yeso: new THREE.MeshStandardMaterial({ map: yesoTex, roughness: 0.95, metalness: 0.0, color: 0xd8cdb8 }),
    marmol: new THREE.MeshStandardMaterial({ map: marmolTex, roughness: 0.28, metalness: 0.04, color: 0xded9cf }),
    verde: new THREE.MeshStandardMaterial({ map: verdeTex, roughness: 0.62, metalness: 0.05 }),
    pantalla: new THREE.MeshStandardMaterial({ color: 0x1f4b38, roughness: 0.34, metalness: 0.35, side: THREE.DoubleSide }),
    madera: new THREE.MeshStandardMaterial({ map: maderaTex, roughness: 0.80, metalness: 0.02, color: 0xc2a282 }),
    laton: new THREE.MeshStandardMaterial({ color: 0xb68b38, roughness: 0.32, metalness: 0.82 }),
    hierro: new THREE.MeshStandardMaterial({ color: 0x26292d, roughness: 0.52, metalness: 0.68 }),
    tubo: new THREE.MeshStandardMaterial({ color: 0x5c6368, roughness: 0.45, metalness: 0.72 }),
    cristal: new THREE.MeshStandardMaterial({ color: 0xd8edf5, roughness: 0.08, metalness: 0.10, transparent: true, opacity: 0.20, depthWrite: false }),
    lino: new THREE.MeshStandardMaterial({ color: 0xd8c8a8, roughness: 0.96, metalness: 0.0 }),
    negro: new THREE.MeshStandardMaterial({ color: 0x181b1f, roughness: 0.38, metalness: 0.15 }),
    harina: new THREE.MeshStandardMaterial({ color: 0xede5d4, roughness: 0.98, metalness: 0.0 }),
    panDorado: new THREE.MeshStandardMaterial({ map: creaCorteza('pa_pan_dor', '#9c5b22', 'rgba(62,28,8,0.45)', 120), roughness: 0.80 }),
    panOscuro: new THREE.MeshStandardMaterial({ map: creaCorteza('pa_pan_osc', '#5e3518', 'rgba(28,14,5,0.52)', 190), roughness: 0.88 }),
    panPalido: new THREE.MeshStandardMaterial({ map: creaCorteza('pa_pan_pal', '#b87d3e', 'rgba(92,48,18,0.30)', 230), roughness: 0.90 }),
    panGlase: new THREE.MeshStandardMaterial({ map: creaCorteza('pa_pan_gla', '#a85f1e', 'rgba(72,32,8,0.38)', 25), roughness: 0.42 }),
    papelMag: new THREE.MeshStandardMaterial({ color: 0xd8c4a0, roughness: 0.92 }),
    rotulo: new THREE.MeshStandardMaterial({ map: rotuloTex, roughness: 0.48, metalness: 0.12 }),
    pizarra: new THREE.MeshStandardMaterial({ map: pizarraTex, roughness: 0.92 }),
    remedios: new THREE.MeshStandardMaterial({ map: remediosTex, roughness: 0.84 }),
    turno: new THREE.MeshStandardMaterial({ map: turnoTex, roughness: 0.50 }),
    datafono: new THREE.MeshBasicMaterial({ map: datafonoTex }),
    bombilla: new THREE.MeshBasicMaterial({ color: 0xffe4a8 }),
    azucar: new THREE.MeshStandardMaterial({ color: 0xf5efe4, roughness: 0.95 }),
    masa: new THREE.MeshStandardMaterial({ color: 0xd6bd92, roughness: 0.88 }),
    rojo: new THREE.MeshStandardMaterial({ color: 0x8d1f19, roughness: 0.46 }),
  };
}

export { materialesPA, texPA };
