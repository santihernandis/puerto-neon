/* Las etiquetas y carteles pequeños de la Bóveda Cero, todos en una sola lámina. rotuloD(K, texto, x, y, z, ancho, alto, giro). */
const ROT_D = [
  ['ESCUCHAS · 1987-88', 'cajas 14 a 31'], ['MINISTERIO DE HACIENDA', 'líneas 2 y 4'], ['REDACCIÓN «LA TARDE»', 'teléfono de dirección'], ['C/ ALCALÁ 41 · 3º B', 'micrófono en lámpara'],
  ['SINDICATO DEL PUERTO', 'asambleas 1-19'], ['BANCO · DIRECCIÓN', 'sólo los jueves'], ['JUZGADO Nº 7', 'despacho y pasillo'], ['I. QUIROGA · RESERVADO', 'NO DUPLICAR', 1],
  ['EMBAJADA (NO OÍR)', 'orden verbal'], ['CAFÉ DE LA GLORIETA', 'mesa del fondo'], ['CONSORCIO P. NEÓN', 'discos 1-7'], ['OBISPADO · 1979', 'confesionario'],
  ['A — C'], ['D — H'], ['I — M'], ['N — R'], ['S — Z'], ['ARCHIVO COMPACTO Nº 1', 'gire el volante despacio'],
  ['DESTRUCCIÓN CONTROLADA', 'horno · 900 ºC', 1], ['TRITURADORA', 'corte en partículas P-7'], ['MESA DE ESCUCHAS', 'no grabar encima'], ['SILENCIO · GRABANDO', '', 1],
  ['PARA QUEMAR', 'antes del viernes', 1], ['PENDIENTE DE COPIA', ''], ['ESCORIAL 1939', 'sellado · no abrir'], ['CÓDICE DEL SUBSUELO', '18 ºC · 52 % HR'],
  ['CONSORCIO · CUSTODIA', 'dos llaves'], ['LA DAMA OCULTA', 'sin número de inventario'], ['PELIGRO', 'ALTA TEMPERATURA', 1], ['ÍNDICE DE VOCES', 'por apellido'],
  ['HALÓN 1301', 'al sonar, desaloje', 1], ['PROHIBIDO SACAR COPIAS', 'orden de 1962'],
];
function atlasRotulosD(K) {
  K.hojas('md_rot', 4, 8, 256, 64, (g, i, w, h) => {
    const [a, b, rojo] = ROT_D[i];
    g.fillStyle = rojo ? '#8d1f22' : '#e9e0c8'; g.fillRect(0, 0, w, h);
    g.strokeStyle = rojo ? '#f0d9a0' : '#6b5a38'; g.lineWidth = 3; g.strokeRect(3, 3, w - 6, h - 6);
    g.fillStyle = rojo ? '#fff3da' : '#2a2318'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `700 ${b ? 21 : 38}px "Courier New", monospace`; g.fillText(a, w / 2, b ? 24 : h / 2 + 2, w - 16);
    if (b) { g.font = '600 15px "Courier New", monospace'; g.fillText(b, w / 2, 46, w - 16); }
  });
}
const rotuloD = (K, i, x, y, z, w, h, a = 0) => K.hojaPared('md_rot', i, x, y, z, w, h, a);
// giro + colocación: devuelve (u, v) del mueble en metros de la sala
const giraD = (x, z, a) => { const s = Math.sin(a), k = Math.cos(a); return (u, v) => [x + u * k + v * s, z - u * s + v * k]; };

export { atlasRotulosD, giraD, rotuloD };
