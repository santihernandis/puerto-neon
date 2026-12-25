/* Fachadas, interiores y modelos 3D */
import { canvasTex, seeded } from '../motor/gfx.js';
import { ISLAND, islandH, rampH } from './mapa2.js';
import { solids } from '../motor/colisiones.js';
const places = [];      // locales: {id,name,icon,color,x,z,nx,nz}
const city = new THREE.Group();
const rng = seeded;
let windowMat;
function addSolid(x0, x1, z0, z1, h) { solids.push({ x0, x1, z0, z1, h, r: null, big: Math.min(x1 - x0, z1 - z0) > 2 }); }
// altura del suelo: las aceras y parques están un poco más altas que la calzada
function groundH(x, z) {
  const r = rampH(x, z); if (r) return r;
  return z > 360 && Math.hypot(x - ISLAND.x, z - ISLAND.z) < ISLAND.r + 8 ? islandH(x, z) : 0;
}

function signTex(text, color) {
  return canvasTex(1024, 160, (g, w, h) => {
    g.fillStyle = '#15131a'; g.fillRect(0, 0, w, h); g.strokeStyle = color; g.lineWidth = 6; g.shadowColor = color; g.shadowBlur = 22; g.strokeRect(14, 14, w - 28, h - 28);
    g.textAlign = 'center'; g.textBaseline = 'middle'; let s = 96; do { g.font = `800 ${s}px system-ui,sans-serif`; s -= 4; } while (g.measureText(text).width > w - 90);
    g.fillStyle = color; g.fillText(text, w / 2, h / 2 + 5); g.shadowBlur = 8; g.fillStyle = '#fffdf6'; g.fillText(text, w / 2, h / 2 + 5);
  });
}
function addSign(text, color, x, y, z, w, ry) {
  const t = signTex(text, color), m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 160 / 1024), new THREE.MeshBasicMaterial({ map: t, toneMapped: false }));
  m.position.set(x, y, z); m.rotation.y = ry || 0; city.add(m);
}
const floorCache = {};
function floorTex(kind, color) {
  return floorCache[kind + color] || (floorCache[kind + color] = (() => {
    const t = canvasTex(512, 512, (g, w) => {
      const r = rng(9); g.fillStyle = color; g.fillRect(0, 0, w, w);
      if (kind === 'wood') for (let y = 0; y < 8; y++) for (let x = -1; x < 3; x++) { const ox = x * 256 + (y % 3) * 85; g.fillStyle = `rgba(${r() < .5 ? '0,0,0' : '255,220,170'},${r() * .16})`; g.fillRect(ox, y * 64, 255, 63); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(ox, y * 64 + 62, 256, 2); g.fillRect(ox, y * 64, 2, 64); for (let k = 0; k < 6; k++) { g.fillStyle = 'rgba(50,25,10,.08)'; g.fillRect(ox, y * 64 + r() * 60, 255, 1 + r() * 2); } }
      else if (kind === 'tile') for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? 'rgba(0,0,0,.09)' : 'rgba(255,255,255,.12)'; g.fillRect(i * 128, j * 128, 126, 126); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(i * 128 + 126, j * 128, 2, 128); g.fillRect(i * 128, j * 128 + 126, 128, 2); }
      else for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.strokeStyle = '#d9a94a55'; g.lineWidth = 5; g.beginPath(); g.arc(i * 128 + 64, j * 128 + 64, 40, 0, 7); g.stroke(); g.fillStyle = '#d9a94a44'; g.fillRect(i * 128 - 8, j * 128 - 8, 16, 16); }
    });
    t.repeat.set(4, 3); return t;
  })());
}

function ponWindowMat(v) { return windowMat = v; }

export { addSign, addSolid, city, floorTex, groundH, places, ponWindowMat, rng };
