/* Atlas de papeles y pantallas del sótano y reparto del mobiliario por zonas:
   S8 a S12 están en los archivos boveda_*.js. */
import { amueblaLaserD } from './boveda_laser.js';
import { amueblaEsclusaD } from './boveda_esclusa.js';
import { amueblaArchivoD } from './boveda_archivo.js';
import { amueblaSecretosD } from './boveda_secretos.js';
import { amueblaMobiliarioD } from './boveda_mobiliario.js';
import { montaBoquete } from './boveda_boquete.js';
import { amueblaDuctoD } from './boveda_ducto.js';
import { amueblaMetroD } from './boveda_metro.js';
import { amueblaFrenteD } from './boveda_frente.js';
import { amueblaSorpresasD } from './boveda_sorpresas.js';
import { amueblaAntiguoYOficinas } from './sotano_antiguo.js';
import { amueblaSeguridadS } from './sotano_seguridad.js';

const TUNEL_M = { bloques: [], entibado: [], archivador: null, monitores: null, gasMalla: null, secretos: {} };

function creaAtlasSotano(K) {
  K.hojas('sot_papeles', 4, 4, 256, 128, (g, i, w, h) => {
    const cart = (bg, bdr, t1, t2, fg = '#f2ead8') => {
      g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = bdr; g.lineWidth = 4; g.strokeRect(4, 4, w - 8, h - 8);
      g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = '700 18px system-ui, sans-serif'; g.fillText(t1, w / 2, t2 ? 42 : h / 2, w - 18);
      if (t2) { g.fillStyle = '#c8c4b8'; g.font = '13px system-ui, sans-serif'; g.fillText(t2, w / 2, 82, w - 18); }
    };
    if (i === 0) return cart('#2b241c', '#c8a24a', '▲ PLANTA NOBLE', 'Escalera a Rotonda Norte');
    if (i === 1) { // jeroglíficos egipcios
      g.fillStyle = '#c4ac84'; g.fillRect(0, 0, w, h); g.strokeStyle = '#6b502a'; g.lineWidth = 3; g.strokeRect(6, 6, w - 12, h - 12);
      g.fillStyle = '#4a361a';
      for (let k = 0; k < 7; k++) { const x = 22 + k * 33; g.fillRect(x, 22, 16, 4); g.beginPath(); g.arc(x + 8, 52, 9, 0, 7); g.stroke(); g.fillRect(x + 5, 72, 6, 32); }
      return;
    }
    if (i === 2) { // fresco románico
      g.fillStyle = '#8c3b2b'; g.fillRect(0, 0, w, h); g.fillStyle = '#2d4b6e'; g.beginPath(); g.ellipse(w / 2, h / 2, 54, 52, 0, 0, 7); g.fill();
      g.strokeStyle = '#d4a62a'; g.lineWidth = 5; g.stroke(); g.fillStyle = '#e8d4a2'; g.beginPath(); g.arc(w / 2, 36, 14, 0, 7); g.fill();
      g.fillStyle = '#c94f3a'; g.fillRect(w / 2 - 20, 52, 40, 44); return;
    }
    if (i === 3) return cart('#2c2920', '#c8a24a', 'TESORO DEL DELFÍN', 'Panel mantenimiento · S11');
    if (i === 4) return cart('#10202a', '#4db8ff', 'CATÁLOGO PRADO · S3', 'Expedientes digitales: 4.812', '#8ad6e0');
    if (i === 5) return cart('#162028', '#ffb84a', 'CORREO INTERNO', '«Ruidos bajo el muro Este»', '#ffe08a');
    if (i === 6) return cart('#5a161c', '#ffd166', 'ÁREA DE SEGURIDAD ×2', 'Tarjeta · Láser 3D · Gas', '#ffd166');
    if (i === 7) { // tablón de corcho
      g.fillStyle = '#b88b5a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#4e2e1b'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6);
      for (const [x, y, c] of [[24, 18, '#f5f0d8'], [96, 24, '#ffd98a'], [172, 16, '#e2f0f5'], [42, 66, '#f8d8d8'], [134, 72, '#e8f5e0']]) { g.fillStyle = c; g.fillRect(x, y, 56, 38); }
      return;
    }
    if (i === 8) { // plano geotécnico del túnel
      g.fillStyle = '#18304a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#6ec1e4'; g.lineWidth = 2; g.strokeRect(12, 12, 120, 100); g.strokeRect(142, 22, 98, 80);
      g.strokeStyle = '#ff4b4b'; g.lineWidth = 4; g.beginPath(); g.moveTo(132, 62); g.lineTo(148, 62); g.stroke();
      g.fillStyle = '#ffffff'; g.font = '700 11px system-ui, sans-serif'; g.fillText('BÓVEDA CERO', 26, 62); g.fillText('METRO 1924', 154, 62); return;
    }
    if (i === 9) return cart('#2b3a30', '#c8a24a', '▲ TRAMPILLA 1819', 'Sube a Restauración');
    if (i === 10) { // manómetro gas
      g.fillStyle = '#eef2f4'; g.fillRect(0, 0, w, h); g.strokeStyle = '#22262a'; g.lineWidth = 8; g.beginPath(); g.arc(w / 2, h / 2, 50, 0, 7); g.stroke();
      g.strokeStyle = '#e63946'; g.lineWidth = 4; g.beginPath(); g.moveTo(w / 2, h / 2); g.lineTo(w / 2 + 32, h / 2 - 22); g.stroke();
      g.fillStyle = '#222'; g.font = '700 13px system-ui, sans-serif'; g.textAlign = 'center'; g.fillText('12 BAR', w / 2, h - 16); return;
    }
    if (i === 11) return cart('#3a2c0e', '#ffe066', '☣ RED GAS HALÓN · S9/S10', 'Rueda de PURGA MANUAL', '#ffe066');
    if (i === 12) return cart('#1d2d22', '#a8e61d', 'ARMERO · MÁSCARAS', 'Protección Gas Halón', '#a8e61d');
    if (i === 13) return cart('#1e2a22', '#d8d0be', 'PIZARRA TÁCTICA · S6', '6 metralletas · Clave 00:00');
    if (i === 14) { // sismógrafo S7
      g.fillStyle = '#0c1816'; g.fillRect(0, 0, w, h); g.strokeStyle = '#5fe08a'; g.lineWidth = 2; g.beginPath();
      for (let x = 8; x < w - 8; x += 6) g.lineTo(x, h / 2 + Math.sin(x * .25) * (x > 120 && x < 180 ? 34 : 7)); g.stroke();
      g.fillStyle = '#5fe08a'; g.font = '700 12px system-ui, sans-serif'; g.fillText('SISMÓGRAFO MURO ESTE', 12, 18); return;
    }
    return cart('#3a1a1c', '#ff9f1c', '▲ MONTACARGAS M1', 'Sube a Almacén de Peines');
  });
}

function creaMonitoresS7(K) {
  const monTex = K.tex('s_monitores', 512, 256, (g, w, h) => {
    g.fillStyle = '#0c1418'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 16; i++) {
      const x = (i % 4) * 128 + 4, y = (i / 4 | 0) * 64 + 4;
      g.fillStyle = i % 5 === 0 ? '#2b161a' : '#142a30'; g.fillRect(x, y, 120, 56);
      g.strokeStyle = '#4db8c4'; g.lineWidth = 1.5; g.strokeRect(x, y, 120, 56);
      g.fillStyle = '#9fe0e6'; g.font = '700 11px system-ui, sans-serif'; g.fillText('CÁM ' + (i + 1) + ' · LIVE', x + 6, y + 16);
    }
  });
  TUNEL_M.monitores = monTex;
  K.lamina(12.0, 2.2, -14.78, 4.8, 1.85, 0, monTex, { brilla: true });
}

function amueblaSotano(K, focos) {
  TUNEL_M.bloques.length = 0; TUNEL_M.entibado.length = 0; TUNEL_M.secretos = {};
  creaAtlasSotano(K);
  amueblaAntiguoYOficinas(K, focos);
  amueblaSeguridadS(K, focos);
  creaMonitoresS7(K);
  amueblaLaserD(K);
  amueblaEsclusaD(K, focos);
  amueblaArchivoD(K, focos, TUNEL_M);
  amueblaSecretosD(K, focos, TUNEL_M);
  amueblaMobiliarioD(K, focos);
  montaBoquete(K);
  amueblaDuctoD(K, focos);
  amueblaMetroD(K, focos);
  amueblaFrenteD(K, focos, TUNEL_M);
  amueblaSorpresasD(K);
}

export { TUNEL_M, amueblaSotano };
