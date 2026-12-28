/* Museo del Prado completo (23 salas en 2 plantas):
   Planta Noble (11 salas, 25 obras PD-Art, tríptico 3D de El Bosco, peine móvil, Anselmo, modo noche),
   Sótano Acorazado (12 salas, Seguridad x2, Gas Halón, máscara antigás, 4 Secretos de Estado, Túnel 3D y escape),
   presupuesto de render y liberación estricta de memoria al salir. */
(async () => {
  const { b, p, errs } = await require('../navegador').abrir('alta');
  console.log(await p.evaluate(`(async () => {
    paused = true;
    const L = [], ok = (c, t) => L.push((c ? 'OK ' : 'FALLA ') + t), dt = 1 / 30;
    const paso = n => { for (let i = 0; i < n; i++) { S.hp = 100; P.stun = 0; paused = false; update(dt); } paused = true; };
    const pon = (x, z, a) => { P.x = OX_M + x; P.z = z; P.mx = undefined; P.vx = P.vz = 0; P.speed = 0; if (a !== undefined) P.a = camYaw = a; paso(2); };
    const ponS = (x, z, a) => { P.x = OX_S + x; P.z = z; P.mx = undefined; P.vx = P.vz = 0; P.speed = 0; if (a !== undefined) P.a = camYaw = a; paso(2); };
    if (P.car) exitCar(true);
    if (P.inside) leave();
    clearWanted(); S.time = 13; S.ammo = {}; S.weapon = 'punos';

    // 1. Entrar y recorrer las 11 salas de Planta Noble cargando las 25 obras WebP
    const t0 = performance.now();
    enter(place('prado'));
    const tCrear = Math.round(performance.now() - t0);
    for (const s of SAL_M) { pon((s.x0 + s.x1) / 2, (s.z0 + s.z1) / 2, Math.PI); }
    const tEsp = performance.now();
    while (cuadrosCargados() < CUADROS_M.length && performance.now() - tEsp < 10000) {
      await new Promise(res => setTimeout(res, 100));
    }
    ok(PRADO.vivo && SAL_M.length === 11 && cuadrosCargados() === CUADROS_M.length, 'Planta Noble (11 salas, ' + tCrear + ' ms) carga ' + cuadrosCargados() + '/' + CUADROS_M.length + ' obras PD-Art');

    // 2. 10 segundos sin pausa en Galería Central y 10 s en Sala de Las Meninas
    let fuera = 0;
    for (const [sx, sz] of [[0, 10], [9.5, 0]]) {
      pon(sx, sz, Math.PI);
      for (let i = 0; i < 300; i++) {
        paused = false; input.y = i % 100 < 50 ? -.7 : .7; input.x = Math.sin(i * .07) * .4;
        update(dt);
        if (!seguroM(P.x - OX_M, P.z)) fuera++;
      }
      input.x = input.y = 0; paused = true;
    }
    ok(fuera === 0 && P.inside === PRADO, '10 s sin pausa por sala sin atravesar paredes (' + fuera + ' fuera)');

    // 3. Acciones Planta Noble: Tríptico 3D de El Bosco, Peine móvil, Anselmo, Sentarse en Las Meninas
    const fallosP = [];
    // Tríptico de El Bosco
    pon(-8.4, -4.0, -Math.PI / 2);
    const cBos = context();
    if (!cBos || !cBos.label.includes('jardín')) fallosP.push('sin Bosco: ' + (cBos && cBos.label));
    else {
      cBos.run(); paso(2);
      const btn = [...$('panel').querySelectorAll('button')].find(q => q.textContent.includes('Cerrar alas'));
      if (!btn) fallosP.push('sin botón tríptico'); else { btn.click(); paso(35); const it = LIENZOS.find(q => q.def.triptico); if (it.abierto || it.ang < 2.0) fallosP.push('alas no cierran'); }
      closePanel();
    }
    // Peine corredero en Almacén
    pon(.5, -29.2, Math.PI);
    const cPei = context();
    if (!cPei || !cPei.label.includes('peine')) fallosP.push('sin peine: ' + (cPei && cPei.label));
    else { cPei.run(); paso(25); if (!PEINE_M.abierto || PEINE_M.k < .5) fallosP.push('peine no corre'); }
    // Cuadro torcido de Anselmo
    pon(-3.4, 3.4, -Math.PI / 2);
    const cAn = context();
    if (!cAn || !cAn.label.includes('caballero')) fallosP.push('sin Anselmo');
    else { cAn.run(); paso(2); const b2 = [...$('panel').querySelectorAll('button')].find(q => q.textContent.includes('Enderezar')); if (b2) { b2.click(); paso(25); } closePanel(); }
    ok(!fallosP.length, 'acciones Planta Noble (Tríptico 3D El Bosco, peine móvil, Anselmo): ' + (fallosP.length ? fallosP.join(' | ') : 'todas OK'));

    // 4. Turno de noche en Planta Noble
    S.time = 23; paso(5);
    ok(LS.corte < .3 && PRADO.noche && !!PRADO.linterna, 'modo noche Planta Noble (corte=' + LS.corte + ', linterna=' + !!PRADO.linterna + ')');
    S.time = 13; paso(4);

    // 5. Bajar al Sótano Acorazado (12 salas, Seguridad x2: 13 cámaras, 6 guardias con metralleta)
    pon(0, -16.5, Math.PI);
    const cBaj = context();
    if (cBaj && cBaj.label.includes('Sótano')) cBaj.run();
    paso(5);
    const nGuardias = peds.filter(q => q.room === PRADO_S && q.tactico).length;
    ok(P.inside === PRADO_S && SAL_S.length === 12 && OBS.camaras.length === 13 && nGuardias === 6, 'Sótano (12 salas): ' + OBS.camaras.length + ' cámaras en esquinas y ' + nGuardias + ' guardias con metralleta');

    // 6. Recorrido de golpe en Sótano: tarjeta S3, caja fuerte S4, máscara S6, consola S7, excavar Túnel 100 % en S12, gas + 4 Secretos en S10 y escape con botín
    const m0 = S.money, fallosS = [];
    const hazS = (x, z, txt) => { ponS(x, z); const c = context(); if (!c || !c.label.includes(txt)) { fallosS.push('esperaba ' + txt + ' y sale ' + (c && c.label)); return; } c.run(); paso(3); };
    hazS(-2.2, -2.2, 'tarjeta');
    hazS(-14.2, -3.5, 'caja fuerte');
    hazS(15.5, 2.2, 'Máscara');
    // Consola S7: desconectar geófonos sísmicos
    ponS(12.0, -12.6);
    const cS7 = context();
    if (cS7 && cS7.label.includes('Consola')) { cS7.run(); paso(2); const bg = [...$('panel').querySelectorAll('button')].find(q => q.textContent.includes('geófonos')); if (bg) bg.click(); closePanel(); }
    // Excavar el túnel en 4 tramos en S12 (0 -> 100 %) -> dispara Gas Halón al abrir Bóveda Cero
    for (let k = 0; k < 4; k++) hazS(21.6, -21.0, 'Perforar');
    paso(10);
    const gasDisparado = PRADO_S.gasActivo > 0 && PRADO_S.mascara;
    // Robar los 4 Secretos de Estado en Bóveda Cero S10
    for (const sec of SECRETOS_S) hazS(sec.x, sec.z + 1.2, 'Robar');
    // Purgar gas en S5
    hazS(-11.5, -13.0, 'Purga');
    // Escapar a la calle por el Metro Fantasma S12 cobrando los 240.000 €
    hazS(28.4, -21.0, 'Escapar');
    paso(5);
    const cobrado = S.money - m0;
    ok(!fallosS.length && PRADO_S.tunelPct === 100 && gasDisparado && PRADO_S.gasPurgado && cobrado === 240000 && !P.inside,
      'golpe Sótano (túnel 100 %, gas Halón + máscara + purga S5, 4 secretos, escape Metro Fantasma +' + cobrado + ' €) ' + fallosS.join(' | '));

    // 7. Presupuesto en alta en ambas plantas + liberación de memoria al salir
    enter(place('prado')); paso(4);
    let maxCalls = 0, maxTri = 0;
    for (const [x, z] of [[0, 10], [11, 0], [0, -18], [14, -15]]) {
      pon(x, z, Math.PI); PRADO.camara(); renderer.render(scene, camera);
      maxCalls = Math.max(maxCalls, renderer.info.render.calls); maxTri = Math.max(maxTri, renderer.info.render.triangles);
    }
    entraSotano(13, -21, 0); paso(4); PRADO_S.camara(); renderer.render(scene, camera);
    maxCalls = Math.max(maxCalls, renderer.info.render.calls); maxTri = Math.max(maxTri, renderer.info.render.triangles);
    leave(); paso(5);
    ok(maxCalls <= 150 && maxTri <= 200000 && cuadrosCargados() === 0 && !PRADO.vivo && !PRADO_S.vivo,
      'presupuesto máx ' + maxCalls + ' dibujos / ' + Math.round(maxTri / 1000) + 'k tri y memoria liberada (tex=' + cuadrosCargados() + ')');

    return L.join('\\n');
  })()`));
  console.log('ERR', [...new Set(errs)].slice(0, 5));
  await b.close();
})();
