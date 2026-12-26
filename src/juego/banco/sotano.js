/* Sótano: cuerpo de guardia, recuento, cajas de alquiler, máquinas, archivo, galería de ronda, láseres y antesala. */
import { zonaBanco } from './registro.js';
zonaBanco({ id: 'sotano', salas: ['antecamara', 'recuento', 'cajitas', 'tecnica', 'archivo', 'ronda', 'laser', 'antesala'], amuebla(K) {}, gente: [{ q: 'guardia', id: 'antesala', r: [[12, -80, -1.57, 'cruzados', 1e9]] }] });
