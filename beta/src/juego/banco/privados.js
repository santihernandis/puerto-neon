/* Salas privadas y de seguridad. Cada parte es su propia zona:
   privados_piezas (materiales, atlas, muebles, distracciones) · privados_mafia · privados_famoso · privados_descanso · privados_control (pasillo, control, armería, rellano y conducto). */
import { zonaBanco } from './registro.js';
zonaBanco({ id: 'privados', salas: ['mafia', 'famoso', 'descanso', 'seguridad', 'control', 'armeria', 'rellano', 'conducto'] });
