'use strict';
const interior = (tipo, mira) => ({
  titulo: 'Interior de ' + tipo,
  mira,
  foco: [50, 50],
  codigo: `CAP.limpia(); S.time = 12; clearWanted(); P.mesh.visible = false;
    if (typeof COMERCIOS !== 'undefined') {
      const c = COMERCIOS.find(q => q.tipo === '${tipo}');
      if (c) { enter(c); CAP.pinta(P.inside.ox, 2.1, 4.1, P.inside.ox, 1.5, -4.5, 62); }
      else CAP.pinta(20, 4, 20, 0, 2, 0, 60);
    } else {
      CAP.pinta(20, 4, 20, 0, 2, 0, 60);
    }`,
});

module.exports = {
  titulo: 'Comercios de calle que se abren',
  resumen: [
    'Ahora se puede entrar en los locales de calle de los edificios corrientes (tabernas, ultramarinos, panaderías, farmacias, librerías, fruterías, peluquerías, floristerías y cafeterías).',
    'Cada tipo genera su propio interior con mobiliario, iluminación y carta de productos inventados.',
    'El interior se crea solo al entrar y se descarga de memoria al salir, funcionando también en calidad mínima.',
  ],
  escenas: [
    interior('farmacia', 'Antes no se podía entrar en farmacias de calle; ahora abre con cajoneras blancas, cruz luminosa y mostrador.'),
    interior('libreria', 'Estanterías de libros hasta el techo, mesa de novedades y luz cálida.'),
    interior('fruteria', 'Cajas de fruta y verdura de colores a ambos lados y mostrador al fondo.'),
    interior('panaderia', 'Estanterías de pan y horno cálido iluminado al fondo.'),
  ],
  datos: [
    { titulo: 'Comercios de calle abiertos', codigo: `return typeof COMERCIOS === 'undefined' ? 0 : COMERCIOS.length;` },
    { titulo: 'Tipos de comercio de calle', codigo: `return typeof TIPOS_COMERCIO === 'undefined' ? 0 : Object.keys(TIPOS_COMERCIO).length;` },
    { titulo: 'Interiores dinámicos cargados al arrancar', codigo: `return scene.children.filter(o => o.userData && o.userData.comercio).length;` },
  ],
  manual: [
    ['Pasea por cualquier calle y entra en varios locales', 'Al acercarte a una farmacia, librería, frutería, panadería, peluquería, floristería, ultramarinos, taberna o cafetería aparece el botón «Entrar: …».'],
    ['Compra en el mostrador y sal a la calle', 'Cada tipo tiene sus propios productos inventados; al salir vuelves a la acera y el interior se descarga.'],
  ],
};
