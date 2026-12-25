/* La página no se amplía nunca: ni pellizcando, ni con doble toque, ni con teclado o rueda.
   Algunos móviles no hacen caso a la etiqueta «viewport», así que también se frenan los gestos.
   El doble toque lo impiden los estilos (touch-action en estilos/juego.css). */
const quieto = e => { if (e.cancelable) e.preventDefault(); }, OP = { passive: false, capture: true };
for (const ev of ['gesturestart', 'gesturechange', 'gestureend', 'dblclick']) document.addEventListener(ev, quieto, OP);
document.addEventListener('touchmove', e => { if (e.touches.length > 1 || e.scale !== undefined && e.scale !== 1) quieto(e); }, OP);
window.addEventListener('wheel', e => { if (e.ctrlKey || e.metaKey) quieto(e); }, OP);
window.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && /^([-+=0]|Add|Subtract)$/.test(e.key)) quieto(e); }, OP);
