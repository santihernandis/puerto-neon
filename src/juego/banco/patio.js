/* Zona pública: vestíbulo, patio de operaciones, cajas, atención personal, juntas, gabinete de monedas, notaría, filtro y vestuario. */
import { zonaBanco } from './registro.js';
zonaBanco({ id: 'patio', salas: ['zaguan', 'hall', 'cajas', 'gestion', 'juntas', 'gabinete', 'notaria', 'filtro', 'vestuario'], amuebla(K) {}, gente: [{ q: 'empleado', id: 'gestor', r: [[23, 33.6, 3.14, 'banco', 1e9]] }, { q: 'guardia', id: 'arco', r: [[3, 35.4, 0, 'cruzados', 1e9]] }] });
