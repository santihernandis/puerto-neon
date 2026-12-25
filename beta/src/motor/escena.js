/* Escena y cámara de three.js, compartidas por todo el juego. */
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(65, 1, .5, 900);
let renderer;
function ponRenderer(v) { return renderer = v; }

export { camera, ponRenderer, renderer, scene };
