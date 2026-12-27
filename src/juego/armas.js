/* Armas: siluetas recortadas y biseladas, sin marcas ni modelos reales. Ejes: f = cañón, u = arriba, s = lado (metros) */
import { rand } from '../nucleo/utiles.js';
import { fx } from '../nucleo/estado.js';
import { renderer, scene } from '../motor/escena.js';
import { Batch, M, envs, gfx, glow, lowSeg, softMat, std, unitBox } from '../motor/gfx.js';
import { luzBreve } from '../motor/luces.js';
import { particle } from '../motor/efectos.js';
const gunMetal = std({ vertexColors: true, roughness: .36, metalness: .72 }, 1.1), gunMatte = std({ vertexColors: true, roughness: .74, metalness: .04 }, .7);
const GUN = {
  steel: '#3b3e43', dark: '#1d1f22', black: '#121315', bright: '#a9adb3', brass: '#c79a4a', wood: '#6f4526', woodD: '#4b2d18', tan: '#7d6f55', green: '#4c5639',
};
function gunKit() {
  const me = new Batch(), ma = new Batch(), T1 = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, -1, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(-1, 0, 0)), put = (b, g, c) => b.add(g, c, T1), k = {
    // silueta en el plano (f,u) con grosor w
    cut(b, pts, w, c, hole, bev) { const s = new THREE.Shape(pts.map(p => new THREE.Vector2(...p))); if (hole) s.holes.push(new THREE.Path(hole.map(p => new THREE.Vector2(...p)))); const e = bev === undefined ? Math.min(.0035, w * .2) : bev, g = new THREE.ExtrudeGeometry(s, { depth: w - e * 2, bevelEnabled: !!e && !gfx.low, bevelSize: e, bevelOffset: -e, bevelThickness: e, bevelSegments: 1, curveSegments: 6 }); g.translate(0, 0, -(w - e * 2) / 2); put(b, g, c); return k; },
    tube(b, f0, f1, u, r, c, r2, s) { const g = new THREE.CylinderGeometry(r2 || r, r, f1 - f0, lowSeg(16)); g.rotateZ(-Math.PI / 2); g.translate((f0 + f1) / 2, u, s || 0); put(b, g, c); return k; },
    box(b, f, u, s, a, h, w, c) { const g = new THREE.BoxGeometry(a, h, w); g.translate(f, u, s); put(b, g, c); return k; },
    side(b, f, u, s, r, w, c) { const g = new THREE.CylinderGeometry(r, r, w, lowSeg(14)); g.rotateX(Math.PI / 2); g.translate(f, u, s); put(b, g, c); return k; },
    guard(f, u, a, h, c) { const o = [[f - a, u], [f + a, u], [f + a, u - h * .55], [f + a * .55, u - h], [f - a * .7, u - h], [f - a, u - h * .6]], i = [[f - a + .005, u - .001], [f + a - .005, u - .001], [f + a - .006, u - h * .5], [f + a * .45, u - h + .006], [f - a * .6, u - h + .006], [f - a + .005, u - h * .55]]; k.cut(me, o, .011, c, i, 0); return k.cut(me, [[f - .003, u], [f + .005, u], [f + .009, u - h * .62], [f + .003, u - h * .66]], .008, GUN.bright, null, 0); },
    rail(f0, f1, u, w, c) { k.box(me, (f0 + f1) / 2, u, 0, f1 - f0, .006, w * .7, c); for (let f = f0 + .006; f < f1; f += .0125) k.box(me, f, u + .005, 0, .006, .006, w, c); return k; },
    ribs(b, f0, f1, u, h, w, n, c) { for (let i = 0; i < n; i++) k.box(b, f0 + (f1 - f0) * (i + .5) / n, u, 0, (f1 - f0) / n * .45, h, w, c); return k; },
  }; return [k, me, ma];
}
const gunCache = {}, G_ = GUN;
const GUNS = {
  pistola(k, me, ma) {   // corredera con estrías, armazón de polímero, cargador y miras
    k.cut(me, [[-.052, .02], [-.05, .046], [-.044, .05], [.128, .05], [.133, .045], [.133, .02]], .026, G_.steel); k.ribs(me, -.042, -.008, .036, .022, .0275, 6, G_.dark); k.box(me, .045, .042, -.012, .04, .012, .006, G_.black);
    k.tube(me, .12, .138, .036, .0075, G_.bright); k.tube(me, .1375, .1385, .036, .005, '#000000');
    k.cut(ma, [[-.046, .02], [.122, .02], [.122, .004], [.045, .0], [.012, -.006], [-.006, -.095], [-.052, -.095], [-.05, -.07], [-.036, -.01], [-.058, .012]], .027, G_.dark); k.ribs(ma, -.043, -.012, -.05, .062, .0285, 4, G_.black); k.guard(.034, .003, .024, .036, G_.dark);
    k.box(me, -.027, -.099, 0, .046, .009, .026, G_.black).box(me, .122, .053, 0, .007, .008, .005, G_.bright).box(me, -.04, .053, .008, .008, .008, .006, G_.black).box(me, -.04, .053, -.008, .008, .008, .006, G_.black).side(me, .02, .012, 0, .005, .029, G_.bright); return [.139, .036];
  },
  metra(k, me, ma) {
    k.cut(me, [[-.15, .0], [-.15, .055], [-.14, .066], [.15, .066], [.158, .055], [.158, .012], [.1, .0]], .042, G_.steel); k.rail(-.12, .15, .069, .02, G_.dark); k.ribs(me, .06, .14, .04, .012, .0435, 5, G_.black); k.box(me, .02, .042, -.02, .055, .016, .005, G_.black);
    k.cut(ma, [[-.045, .003], [.018, .003], [.008, -.09], [-.046, -.09], [-.056, -.05]], .032, G_.dark); k.guard(.045, .003, .026, .04, G_.dark); k.cut(me, [[.082, .004], [.122, .004], [.128, -.17], [.1, -.175]], .026, G_.black); k.ribs(me, .095, .118, -.12, .08, .0275, 2, G_.steel);
    k.tube(me, .15, .225, .036, .011, G_.dark).tube(me, .19, .225, .036, .015, G_.steel).tube(me, .2245, .226, .036, .008, '#000000'); k.cut(ma, [[.13, .006], [.16, .006], [.152, -.075], [.128, -.075]], .026, G_.dark);
    k.tube(me, -.36, -.15, .05, .006, G_.bright, .006, .014).tube(me, -.36, -.15, .05, .006, G_.bright, .006, -.014); k.cut(ma, [[-.375, .062], [-.352, .062], [-.352, -.05], [-.372, -.06]], .036, G_.black); k.box(me, .135, .084, 0, .006, .024, .004, G_.dark).box(me, -.1, .082, 0, .008, .02, .02, G_.dark); return [.226, .036];
  },
  escopeta(k, me, ma) {   // corredera de bombeo y madera
    k.cut(me, [[-.1, -.004], [-.112, .03], [-.09, .052], [.1, .052], [.115, .04], [.115, -.004]], .04, G_.steel); k.box(me, .02, .03, -.02, .07, .02, .004, G_.black); k.tube(me, .1, .62, .036, .0125, G_.steel).tube(me, .1, .54, .006, .013, G_.dark).tube(me, .54, .556, .006, .0145, G_.bright).tube(me, .619, .6215, .036, .0095, '#000000').side(me, .5, .022, 0, .006, .028, G_.dark).tube(me, .6, .606, .051, .003, G_.brass);
    k.cut(ma, [[.2, .028], [.4, .028], [.41, .018], [.41, -.012], [.4, -.02], [.2, -.02], [.19, -.012], [.19, .018]], .046, G_.wood); k.ribs(ma, .21, .39, .004, .05, .0475, 9, G_.woodD);
    k.cut(ma, [[-.095, .046], [-.13, .03], [-.36, .012], [-.37, -.1], [-.35, -.108], [-.19, -.045], [-.13, -.05], [-.105, -.075], [-.075, -.072], [-.06, -.02], [-.07, .0]], .038, G_.wood, null, .008); k.cut(ma, [[-.385, .013], [-.366, .013], [-.374, -.103], [-.391, -.1]], .04, G_.black); k.guard(-.025, -.002, .032, .038, G_.dark); return [.622, .036];
  },
  fusil(k, me, ma) {   // fusil genérico con guardamanos ventilado, mira óptica corta y culata plegable
    k.cut(me, [[-.13, .012], [-.13, .05], [-.12, .062], [.14, .062], [.15, .05], [.15, .012]], .038, G_.steel); k.cut(me, [[-.125, .014], [.13, .014], [.125, -.012], [.1, -.03], [.055, -.03], [.045, -.006], [-.06, -.008], [-.125, .0]], .034, G_.dark); k.box(me, .035, .038, -.0185, .07, .017, .004, G_.black).box(me, -.09, .052, 0, .02, .008, .05, G_.black);
    k.cut(ma, [[.15, .014], [.15, .058], [.36, .056], [.37, .046], [.37, .02], [.36, .01]], .042, G_.green); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) k.box(me, .18 + i * .038, .036, s * .0205, .024, .009, .003, G_.black); k.rail(-.12, .36, .065, .02, G_.dark);
    k.tube(me, .36, .5, .036, .009, G_.steel).tube(me, .49, .545, .036, .0125, G_.dark).tube(me, .5445, .546, .036, .007, '#000000'); k.ribs(me, .5, .54, .036, .027, .012, 3, G_.black); k.box(me, .4, .056, 0, .014, .04, .008, G_.dark);
    k.cut(me, [[.052, -.02], [.108, -.02], [.118, -.075], [.142, -.14], [.092, -.158], [.066, -.085]], .024, G_.dark); k.ribs(me, .072, .112, -.075, .05, .0255, 3, G_.steel);
    k.cut(ma, [[-.052, .0], [-.012, .0], [-.026, -.085], [-.068, -.088], [-.075, -.07]], .032, G_.dark); k.guard(.018, -.006, .027, .034, G_.dark);
    k.tube(me, -.25, -.13, .036, .0125, G_.dark); k.cut(ma, [[-.33, .058], [-.2, .056], [-.19, .02], [-.24, .004], [-.32, -.062], [-.338, -.056]], .032, G_.green, [[-.31, .02], [-.255, .02], [-.31, -.025]]);
    k.box(me, .03, .078, 0, .05, .012, .022, G_.black).tube(me, -.012, .075, .1, .017, G_.black, .02).tube(me, .0745, .0765, .1, .016, '#3a6a8a').tube(me, -.0135, -.0115, .1, .014, '#1c3a50'); return [.546, .036];
  },
  franco(k, me, ma) {   // cerrojo, cañón largo, visor con torretas y bípode
    k.cut(ma, [[-.34, .03], [-.34, -.085], [-.32, -.09], [-.18, -.045], [-.12, -.055], [-.095, -.085], [-.06, -.08], [-.05, -.02], [.05, -.022], [.33, -.004], [.34, .024], [.1, .03], [-.09, .03], [-.13, .008], [-.18, .036], [-.29, .042]], .042, G_.tan, null, .008); k.cut(ma, [[-.36, .03], [-.337, .03], [-.337, -.088], [-.357, -.082]], .042, G_.black);
    k.tube(me, -.1, .14, .04, .018, G_.steel).tube(me, .14, .74, .04, .0135, G_.dark, .0095).tube(me, .73, .8, .04, .0165, G_.steel).tube(me, .7995, .8015, .04, .008, '#000000'); k.ribs(me, .742, .79, .04, .034, .018, 3, G_.black); k.side(me, -.085, .034, -.028, .005, .045, G_.bright).side(me, -.088, .02, -.053, .0095, .014, G_.dark); k.box(me, .03, .046, -.016, .06, .014, .008, G_.black); k.cut(me, [[.0, -.02], [.062, -.02], [.064, -.055], [.002, -.058]], .026, G_.dark); k.guard(-.03, -.018, .026, .034, G_.dark);
    k.tube(me, -.09, .13, .1, .0135, G_.black).tube(me, .13, .2, .1, .0135, G_.black, .024).tube(me, .2, .235, .1, .024, G_.black).tube(me, .2345, .236, .1, .021, '#3d5f8f').tube(me, -.15, -.09, .1, .02, G_.black).tube(me, -.1515, -.1495, .1, .017, '#1c2f50').tube(me, .012, .034, .1, .02, G_.dark).side(me, .023, .1, -.02, .009, .02, G_.dark); k.cut(me, [[.016, .118], [.032, .118], [.032, .13], [.016, .13]], .018, G_.dark); for (const f of [-.05, .1]) k.box(me, f, .07, 0, .018, .034, .022, G_.dark);
    for (const s of [-1, 1]) k.tube(me, .16, .34, -.012, .005, G_.dark, .005, s * .018); return [.802, .04];
  },
  bate(k, me, ma) { const g = new THREE.LatheGeometry([[0, -.115], [.021, -.113], [.022, -.103], [.0135, -.096], [.0125, .1], [.016, .3], [.027, .48], [.0335, .6], [.0335, .68], [.028, .705], [0, .712]].map(p => new THREE.Vector2(...p)), lowSeg(20)); g.rotateZ(-Math.PI / 2); ma.add(g, '#b98147', new THREE.Matrix4().makeBasis(new THREE.Vector3(0, -.15, .989), new THREE.Vector3(0, .989, .15), new THREE.Vector3(1, 0, 0))); for (let i = 0; i < 9; i++) { const r = new THREE.TorusGeometry(.0135, .003, 5, 14); r.translate(0, 0, -.09 + i * .021); ma.add(r, G_.black, new THREE.Matrix4().makeRotationX(.15)); } return [.5, 0]; },
  granada(k, me, ma) { const T2 = (g, b, c) => b.add(g, c), body = new THREE.SphereGeometry(.03, lowSeg(18), lowSeg(12)); body.scale(1, 1.2, 1); body.rotateX(Math.PI / 2); body.translate(0, -.045, .02); T2(body, ma, '#48523a'); for (let i = -2; i <= 2; i++) { const r = new THREE.TorusGeometry(Math.sqrt(1 - (i * .3) ** 2) * .0302, .0022, 5, 18); r.translate(0, -.045, .02 + i * .0108); T2(r, ma, '#353d2a'); } const cy = (r, h, z, c) => { const g = new THREE.CylinderGeometry(r, r, h, 14); g.rotateX(Math.PI / 2); g.translate(0, -.045, z); T2(g, me, c); }; cy(.012, .02, .062, G_.bright); cy(.009, .014, .075, G_.steel); me.box(0, -.022, .045, .011, .004, .07, G_.bright); me.box(0, -.03, .079, .011, .02, .004, G_.bright); const p = new THREE.TorusGeometry(.0125, .0016, 6, 18); p.rotateY(Math.PI / 2); p.translate(.02, -.05, .072); T2(p, me, G_.brass); return [.05, .02]; },
  cohete(k, me, ma) {
    k.tube(ma, -.42, .48, .05, .046, G_.green).tube(me, .46, .5, .05, .054, G_.dark).tube(me, -.47, -.42, .05, .062, G_.dark, .046).tube(me, .06, .1, .05, .0485, G_.dark).tube(me, -.2, -.16, .05, .0485, G_.dark).tube(me, -.471, -.4695, .05, .048, '#050505'); k.tube(ma, .49, .56, .05, .04, '#6b6e52').tube(ma, .56, .66, .05, .04, '#6b6e52', .006).tube(me, .5, .507, .05, .042, '#b98a2e');
    k.cut(ma, [[-.03, .008], [.02, .008], [.006, -.085], [-.04, -.085]], .03, G_.black).cut(ma, [[.2, .008], [.24, .008], [.234, -.085], [.196, -.085]], .03, G_.black); k.guard(.04, .006, .025, .036, G_.dark); k.cut(ma, [[-.3, .008], [-.16, .008], [-.18, -.03], [-.29, -.035]], .05, G_.black, null, .008); k.box(me, .1, .1, .045, .05, .05, .024, G_.dark).tube(me, .06, .15, .125, .016, G_.black, .02, .045).tube(me, .1495, .1515, .125, .017, '#3a6a8a', .017, .045); return [.66, .05];
  },
};
function weaponModel(k) {
  if (!GUNS[k]) return null;
  const c = gunCache[k] || (gunCache[k] = (() => { const [kit, me, ma] = gunKit(), muz = GUNS[k](kit, me, ma); return { me: me.p.length ? me.geo() : null, ma: ma.p.length ? ma.geo() : null, muz }; })()), g = new THREE.Group(), i = new THREE.Group(); i.scale.setScalar(k === 'granada' ? 1.9 : k === 'pistola' ? 1.75 : 1.6); i.position.set(0, -.035, .02); g.add(i);
  for (const [geo, m] of [[c.me, gunMetal], [c.ma, gunMatte]]) if (geo) { const q = new THREE.Mesh(geo, M(m)); q.castShadow = true; q.userData.std = m; i.add(q); }
  const mz = new THREE.Object3D(); mz.position.set(0, -c.muz[0], c.muz[1]); i.add(mz); g.userData.muz = mz; g.userData.long = !['pistola', 'granada', 'bate'].includes(k); g.userData.kind = k; return g;
}
// el silenciador se enrosca en la boca de la pistola, y la bala sale por su punta
let geoSil = null;
function ponSilenciador(g) {
  if (!geoSil) { const [k, me, ma] = gunKit(); k.tube(me, .134, .148, .036, .0125, G_.steel).tube(ma, .148, .272, .036, .0165, G_.black).tube(me, .272, .277, .036, .0155, G_.dark, .013).tube(me, .2768, .2775, .036, .0055, '#000000'); k.ribs(ma, .156, .186, .036, .0345, .0345, 4, G_.dark); geoSil = [me.geo(), ma.geo()]; }
  const i = g.children[0]; geoSil.forEach((q, n) => { const m = new THREE.Mesh(q, M(n ? gunMatte : gunMetal)); m.castShadow = true; m.userData.std = n ? gunMatte : gunMetal; i.add(m); }); g.userData.muz.position.set(0, -.278, .036); g.userData.mudo = true; return g;
}
// miniatura para la tienda y el marcador
const iconCache = {};
function weaponIcon(k) {
  if (!GUNS[k] || iconCache[k]) return iconCache[k] || '';
  try {
    const W = 520, H = 192, r = renderer, sc = new THREE.Scene(), g = weaponModel(k); g.rotation.set(-Math.PI / 2, 0, 0); g.rotation.order = 'YXZ'; g.rotation.y = -Math.PI / 2 + .12; g.traverse(m => { if (m.isMesh) m.material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: m.userData.std.roughness, metalness: gfx.flat ? .2 : m.userData.std.metalness }); }); sc.add(g); g.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(g), c = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3()), h = Math.max(s.y, s.x * H / W) * .56, cam = new THREE.OrthographicCamera(-h * W / H, h * W / H, h, -h, .01, 20); cam.position.set(c.x, c.y, c.z + 5);
    const l = new THREE.DirectionalLight(0xffffff, 2.2); l.position.set(-1, 3, 3); sc.add(l, new THREE.HemisphereLight(0xffffff, 0x8899bb, 1.1)); sc.environment = envs.day || null;
    const rt = new THREE.WebGLRenderTarget(W, H); rt.texture.encoding = THREE.sRGBEncoding; const px = new Uint8Array(W * H * 4), a0 = r.getClearAlpha(), cc = r.getClearColor(new THREE.Color()); r.setClearColor(0, 0); r.setRenderTarget(rt); r.clear(); r.render(sc, cam); r.readRenderTargetPixels(rt, 0, 0, W, H, px); r.setRenderTarget(null); r.setClearColor(cc, a0); rt.dispose();
    const cv_ = document.createElement('canvas'); cv_.width = W; cv_.height = H; const x = cv_.getContext('2d'), im = x.createImageData(W, H); for (let y = 0; y < H; y++) im.data.set(px.subarray((H - 1 - y) * W * 4, (H - y) * W * 4), y * W * 4); x.putImageData(im, 0, 0); return iconCache[k] = cv_.toDataURL();
  } catch (e) { return iconCache[k] = ''; }
}
/* fogonazo, casquillo y retroceso */
const mzv = new THREE.Vector3();
function muzzle(gun, who, k) {
  if (!gun || !gun.userData.muz || !gun.parent) return null; gun.updateWorldMatrix(true, false); gun.userData.muz.getWorldPosition(mzv); const p = { x: mzv.x, y: mzv.y, z: mzv.z }, big = k === 'escopeta' || k === 'franco' ? 1.7 : 1, a = who.a;
  if (gun.userData.mudo) { particle(p.x, p.y, p.z, '#8a8a88', .07, Math.sin(a) * 1.4, .4, Math.cos(a) * 1.4, .3, -1); who.kick = .2; return p; }      // con silenciador, ni fogonazo ni luz
  luzBreve(p.x + Math.sin(a), p.z + Math.cos(a), 9, .9 * big, .09);
  const s = new THREE.Sprite(softMat('#ffd27a', true)); s.position.set(p.x + Math.sin(a) * .12, p.y, p.z + Math.cos(a) * .12); s.scale.setScalar((.34 + Math.random() * .16) * big); scene.add(s); fx.push({ m: s, vx: 0, vy: 0, vz: 0, life: .045, grav: 0 });
  if (!gfx.flat) { for (let i = 0; i < 2; i++) particle(p.x, p.y, p.z, '#8a8a88', .1 * big, Math.sin(a) * 2 + rand(-.3, .3), .5, Math.cos(a) * 2 + rand(-.3, .3), .35, -1); }
  if (k !== 'escopeta' && k !== 'franco' && fx.length < 60) { const c = new THREE.Mesh(unitBox, glow('#b98a3a')); c.position.set(p.x - Math.sin(a) * .5, p.y + .03, p.z - Math.cos(a) * .5); c.scale.set(.016, .016, .045); c.rotation.set(rand(0, 3), rand(0, 3), 0); scene.add(c); const r = rand(1.4, 2.4); fx.push({ m: c, vx: -Math.cos(a) * r, vy: rand(1.6, 2.6), vz: Math.sin(a) * r, life: .55, grav: 14 }); }
  who.kick = { pistola: .3, escopeta: .5, franco: .5, fusil: .13, metra: .1 }[k] || .2; return p;
}

export { muzzle, ponSilenciador, weaponIcon, weaponModel };
