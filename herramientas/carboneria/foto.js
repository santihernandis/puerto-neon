// Fotos de la carbonería.  uso: node herramientas/carboneria/foto.js <prefijo de salida> <escenas.json> [alta|minima] [hora]
// Cada escena: { fase, traidas, d (0..1 excavado), sentado, fuerza, cam: [x,y,z, ax,ay,az, fov], juego: [x,z,rumbo,inclinacion], calle: true }
//   sinMaquina: la esconde para ver el frente del túnel.
// Las coordenadas de dentro son de la planta (x, z) y absolutas en y; las de la calle, del mundo, con y sobre el suelo.
const fs = require('fs'), path = require('path');
const [, , out, escenas, cal, hora] = process.argv;
process.env.DIBUJA_CADA = '9999';

(async () => {
  const { b, p, errs } = await require(path.resolve(__dirname, '../pruebas/navegador')).abrir(cal || 'alta');
  const r = await p.evaluate(`(async () => {
    paused = true; autoQ = false;
    const E = ${fs.readFileSync(escenas, 'utf8')}, R = [], I = [];
    const paso = n => { for (let i = 0; i < n; i++) { S.hp = 100; paused = false; update(1 / 30); } paused = true; };
    clearWanted(); S.ammo = {}; S.weapon = 'punos'; S.time = ${Number(hora || 13)};
    const sol = new THREE.Vector3(.35, .82, .22);
    let crear = 0;
    for (const e of E) {
      if (e.calle) {
        if (P.inside) leave();
        ponCarbo(e.fase || 0);
        const [x, y, z, ax, ay, az, f] = e.cam; P.x = x; P.z = z; paso(20);
        if (P.mesh) P.mesh.visible = false;
        camera.near = .5; camera.fov = f || 55; camera.aspect = 1.6; camera.updateProjectionMatrix();
        camera.position.set(x, y + alturaDe(x, z), z); camera.lookAt(ax, ay + alturaDe(ax, az), az);
      } else {
        if (CARBO.sentado) bajaExcavadora();
        S.carboP = e.traidas === undefined ? (e.fase >= 2 ? 3 : 0) : e.traidas;
        ponCarbo(Math.max(1, e.fase));
        if (P.inside !== CARBO) { if (P.inside) leave(); const t0 = performance.now(); enter(place('carboneria')); if (!crear) crear = performance.now() - t0; }
        ponCarbo(e.fase); if (e.fase === 3) reiniciaCarbo();
        if (e.sentado) subeExcavadora();
        if (e.d !== undefined && e.fase === 3) { for (let i = 0; i < 4000 && cavaCarbo(1 / 30, e.fuerza || .8).avance < e.d; i++) paso(1); }
        if (e.sentado || e.cava) for (let i = 0; i < (e.cava || 20); i++) { cavaCarbo(1 / 30, e.quieto ? 0 : e.fuerza || .55); paso(1); }
        else paso(20);
        if (e.juego) { const [x, z, rumbo, inc] = e.juego; if (!CARBO.sentado) { P.x = CARBO.ox + x; P.z = z; P.a = rumbo; } }
        if (e.juego) { cambia.camYaw(e.juego[2]); cambia.camPitch(e.juego[3]); P.mesh.position.set(P.x, sueloCA(P.x - CARBO.ox, P.z), P.z); P.mesh.rotation.y = P.a; camera.aspect = 1.6; camera.updateProjectionMatrix(); camaraCA(CARBO); }
        else {
          const [x, y, z, ax, ay, az, f] = e.cam;
          if (P.mesh && !e.yo) P.mesh.visible = false;
          camera.near = .1; camera.fov = f || 64; camera.aspect = 1.6; camera.updateProjectionMatrix();
          camera.position.set(CARBO.ox + x, y, z); camera.lookAt(CARBO.ox + ax, ay, az);
        }
      }
      if (CARBO.hecha) CARBO.hecha.excav.torreta.parent.visible = e.sinMaquina ? false : CARBO.hecha.excav.g.visible;
      updateGfx(scene, camera, S.time, T, P.x, P.z, true);
      avisa('luces', camera, performance.now() / 1000, true);
      if (!e.calle) enciendeSala(CARBO, 0, sol);
      renderer.setSize(960, 600, false); renderer.render(scene, camera);
      R.push(renderer.domElement.toDataURL('image/jpeg', .88));
      I.push((e.nombre || '') + ' ' + renderer.info.render.calls + ' dibujos ' + Math.round(renderer.info.render.triangles / 1000) + 'k tri');
    }
    return { R, I, crear: Math.round(crear) };
  })()`);
  console.log('crear', r.crear, 'ms\n' + r.I.join('\n'));
  r.R.forEach((u, i) => fs.writeFileSync(out + i + '.jpg', Buffer.from(u.split(',')[1], 'base64')));
  require('child_process').execFileSync('python3', ['-c', `
from PIL import Image, ImageDraw
import sys
L = [Image.open(sys.argv[1] + str(i) + '.jpg') for i in range(int(sys.argv[2]))]
n = 1 if len(L) < 2 else 2
w, h = (960, 600) if len(L) < 3 else (640, 400)
M = Image.new('RGB', (w * n, h * ((len(L) + n - 1) // n)))
for i, a in enumerate(L):
  a = a.resize((w, h))
  ImageDraw.Draw(a).text((10, 8), str(i), fill=(255, 60, 60))
  M.paste(a, (i % n * w, i // n * h))
M.save(sys.argv[1] + 'hoja.jpg', quality=88)
`, out, String(r.R.length)]);
  console.log('errores', errs.slice(0, 6));
  await b.close();
  process.exit(0);
})().catch(e => { console.log('FALLO', e.message.slice(0, 900)); process.exit(1); });
