/* Materiales propios de la planta noble (zona A): bronce, mármol de estatua y el fondo oscuro del sótano
   que se ve por la escalera. */
import { M, canvasTex, gfx, seeded, std } from '../../motor/gfx.js';

// sillería clara con zócalo oscuro, para la Rotonda y la Galería de Escultura
function maTexSillar() {
  return canvasTex(512, 1024, (g, w, h) => {
    const r = seeded(517), zoc = h * .87, fila = (zoc - 24) / 11;
    g.fillStyle = '#d6ccb8'; g.fillRect(0, 0, w, h);
    for (let j = 0; j < 11; j++) for (let i = -1; i < 3; i++) {
      const x = i * w / 2 + (j % 2) * w / 4, y = 24 + j * fila, t = Math.round(r() * 14);
      g.fillStyle = `rgb(${210 + t},${200 + t},${178 + t})`; g.fillRect(x + 2, y + 2, w / 2 - 4, fila - 4);
      g.fillStyle = 'rgba(255,252,240,.55)'; g.fillRect(x + 2, y + 2, w / 2 - 4, 3);
      g.fillStyle = 'rgba(80,66,44,.4)'; g.fillRect(x + 2, y + fila - 5, w / 2 - 4, 3);
    }
    for (let i = 0; i < 5200; i++) {
      g.fillStyle = `rgba(${r() < .55 ? '95,78,52' : '255,252,240'},${.05 + r() * .12})`;
      g.fillRect(r() * w, r() * zoc, 1 + r() * 4, 1 + r() * 2);
    }
    g.fillStyle = '#6e4a40'; g.fillRect(0, zoc, w, h - zoc);
    for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(230,200,180,${.08 + r() * .2})`; g.lineWidth = 1 + r() * 2; g.beginPath(); const x = r() * w, y = zoc + r() * (h - zoc); g.moveTo(x, y); g.quadraticCurveTo(x + 20, y + r() * 30 - 15, x + 30 + r() * 50, y + r() * 30 - 15); g.stroke(); }
    g.fillStyle = '#efe8d8'; g.fillRect(0, zoc - 8, w, 10); g.fillStyle = '#3a2620'; g.fillRect(0, h - 14, w, 14);
  });
}

function materialesNobles(mats) {
  if (mats.ma_estatua) return;
  Object.assign(mats, {
    ma_bronce: M(std({ vertexColors: true, roughness: .36, metalness: .55 }, 1.1)),
    ma_estatua: M(std({ vertexColors: true, roughness: .42, metalness: 0 }, .65)),
    ma_hueco: new THREE.MeshBasicMaterial({ vertexColors: true }),
  });
  mats.mu_piedra_noble = new THREE.MeshLambertMaterial({ map: maTexSillar(), vertexColors: true });
  // los mismos materiales en lotes aparte: lo menudo, que solo se dibuja de cerca (noble_vista)
  mats.mu_marmol_fino = mats.mu_marmol; mats.mu_oro_fino = mats.mu_oro;
  if (gfx.low) mats.ma_bronce.metalness = .3;
}

export { materialesNobles };
