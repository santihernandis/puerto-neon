// uso: node herramientas/museo/foto.js <dir> <out> <cal> <hora> <vistas> [modo: noble|sotano|sotano_gas]
const [, , dir, out, cal, hora, vistas, modo] = process.argv;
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
    const esSot = ${JSON.stringify(modo || 'noble')}.startsWith('sotano');
    if (esSot) {
      entraSotano(0, 12, Math.PI);
      paso(5);
      if (${JSON.stringify(modo || '')} === 'sotano_gas') {
        PRADO_S.gasActivo = 30; PRADO_S.gasNivel = .75; PRADO_S.mascara = true;
        PRADO_S.tunelPct = 100;
        for (let i = 0; i < 4; i++) { if (TUNEL_M.bloques[i]) TUNEL_M.bloques[i].visible = false; if (TUNEL_M.entibado[i]) TUNEL_M.entibado[i].visible = true; }
        if (TUNEL_M.archivador) TUNEL_M.archivador.position.z = -18.5;
        paso(4);
      }
    } else {
      for (const s of SAL_M) { P.x = OX_M + (s.x0 + s.x1) / 2; P.z = (s.z0 + s.z1) / 2; paso(2); }
      const tIni = performance.now();
      while (cuadrosCargados() < CUADROS_M.length && performance.now() - tIni < 10000) {
        await new Promise(res => setTimeout(res, 100));
      }
      // las esculturas bajan aparte: hay que esperarlas para que salgan en la foto
      while (Object.keys(EST_M.mallas).length < ESTATUAS_M.length && performance.now() - tIni < 12000) await new Promise(res => setTimeout(res, 100));
      paso(6);
    }
    const V = ${vistas}, R = [], I = [];
    const ox = esSot ? OX_S : OX_M;
    const salaObj = esSot ? PRADO_S : PRADO;
    const noche = esSot || S.time >= 21 || S.time < 8 ? 1 : 0;
    const sol = noche ? new THREE.Vector3(.2, -.3, .2) : new THREE.Vector3(.35, .82, .22);
    for (const [x, y, z, a, c, e, f] of V) {
      P.x = ox + x; P.z = z; P.mx = undefined; P.vx = P.vz = 0;
      paso(2);
      if (esSot) veSalasS(x, z); else veSalasM(x, z);
      if (P.mesh) P.mesh.visible = false;
      camera.near = .12; camera.fov = f || 64; camera.aspect = 1.6; camera.updateProjectionMatrix();
      camera.position.set(ox + x, y, z);
      camera.lookAt(ox + a, c, e);
      updateGfx(scene, camera, S.time, T, P.x, P.z, true);
      avisa('luces', camera, performance.now() / 1000, true);
      enciendeSala(salaObj, esSot ? 0 : noche, sol);
      renderer.setSize(960, 600, false);
      renderer.render(scene, camera);
      R.push(renderer.domElement.toDataURL('image/jpeg', .88));
      I.push(renderer.info.render.calls + ' dibujos ' + Math.round(renderer.info.render.triangles / 1000) + 'k tri');
    }
    return { R, I, crear: Math.round(t1 - t0) };
  })()`);
  console.log('crear', r.crear, 'ms\n' + r.I.join('\n'));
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
