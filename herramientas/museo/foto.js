// uso: node herramientas/museo/foto.js <carpeta del juego> <salida sin extensión> <calidad> <hora> '[[x,y,z, xm,ym,zm, fov?],...]'
// x,z en metros de la planta del museo; y e ym desde el suelo. Espera a que carguen los cuadros WebP y guarda <salida>0..N.jpg + mosaico <salida>.jpg
const [, , dir, out, cal, hora, vistas] = process.argv;
process.env.JUEGO = dir;
process.env.DIBUJA_CADA = '9999';

(async () => {
  const { b, p, errs } = await require(dir + '/herramientas/pruebas/navegador').abrir(cal || 'alta');
  const r = await p.evaluate(`(async () => {
    paused = true; autoQ = false;
    const dt = 1 / 30;
    const paso = n => { for (let i = 0; i < n; i++) { S.hp = 100; paused = false; update(dt); } paused = true; };
    if (P.inside) leave();
    clearWanted(); S.ammo = {}; S.weapon = 'punos';
    S.time = ${Number(hora || 13)};
    const t0 = performance.now();
    enter(place('prado'));
    const t1 = performance.now();
    // fuerza carga de ambas salas y espera a que lleguen las texturas WebP
    P.x = OX_M + 3; P.z = 0; paso(5);
    const tIni = performance.now();
    while (cuadrosCargados() < CUADROS_M.length && performance.now() - tIni < 8000) {
      await new Promise(res => setTimeout(res, 100));
    }
    paso(10);
    const V = ${vistas}, R = [], I = [];
    const noche = S.time >= 21 || S.time < 8 ? 1 : 0;
    const sol = noche ? new THREE.Vector3(.2, -.3, .2) : new THREE.Vector3(.35, .82, .22);
    for (const [x, y, z, a, c, e, f] of V) {
      P.x = OX_M + x; P.z = z; P.mx = undefined; P.vx = P.vz = 0;
      paso(2);
      veSalasM(x, z);
      if (P.mesh) P.mesh.visible = false;
      camera.near = .12; camera.fov = f || 62; camera.aspect = 1.6; camera.updateProjectionMatrix();
      camera.position.set(OX_M + x, y, z);
      camera.lookAt(OX_M + a, c, e);
      updateGfx(scene, camera, S.time, T, P.x, P.z, true);
      avisa('luces', camera, performance.now() / 1000, true);
      enciendeSala(PRADO, noche, sol);
      renderer.setSize(960, 600, false);
      renderer.render(scene, camera);
      R.push(renderer.domElement.toDataURL('image/jpeg', .88));
      I.push(renderer.info.render.calls + ' dibujos ' + Math.round(renderer.info.render.triangles / 1000) + 'k tri');
    }
    return { R, I, crear: Math.round(t1 - t0), focos: OBM.focos.length, cargados: cuadrosCargados() };
  })()`);
  console.log('crear', r.crear, 'ms · focos', r.focos, '· cuadros', r.cargados, '\n' + r.I.join('\n'));
  r.R.forEach((u, i) => require('fs').writeFileSync(out + i + '.jpg', Buffer.from(u.split(',')[1], 'base64')));
  require('child_process').execFileSync('python3', ['-c', `
from PIL import Image, ImageDraw
import sys
L = [Image.open(sys.argv[1] + str(i) + '.jpg') for i in range(int(sys.argv[2]))]
n = 1 if len(L) < 2 else 2
w, h = (960, 600) if len(L) < 3 else (800, 500)
M = Image.new('RGB', (w * n, h * ((len(L) + n - 1) // n)))
for i, a in enumerate(L):
  a = a.resize((w, h))
  ImageDraw.Draw(a).text((10, 8), str(i), fill=(255, 60, 60))
  M.paste(a, (i % n * w, i // n * h))
M.save(sys.argv[1] + '.jpg', quality=88)
`, out, String(r.R.length)]);
  console.log('errores', errs.slice(0, 5));
  await b.close();
  process.exit(0);
})().catch(e => { console.log('FALLO', e.message.slice(0, 900)); process.exit(1); });
