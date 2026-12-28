/* Museo del Prado: entra, recorre cada sala 10 segundos sin pausa, usa las acciones,
   comprueba presupuesto de render, turno de noche, Anselmo y liberación de memoria al salir. */
(async () => {
  const { b, p, errs } = await require('../navegador').abrir('alta');
  console.log(await p.evaluate(`(async () => {
    paused = true;
    const L = [], ok = (c, t) => L.push((c ? 'OK ' : 'FALLA ') + t), dt = 1 / 30;
    const paso = n => { for (let i = 0; i < n; i++) { S.hp = 100; P.stun = 0; paused = false; update(dt); } paused = true; };
    const pon = (x, z, a) => { P.x = OX_M + x; P.z = z; P.mx = undefined; P.vx = P.vz = 0; P.speed = 0; if (a !== undefined) P.a = camYaw = a; paso(2); };
    if (P.car) exitCar(true);
    if (P.inside) leave();
    clearWanted(); S.time = 13; S.ammo = {}; S.weapon = 'punos';

    // 1. Entrar y cargar cuadros WebP
    const t0 = performance.now();
    enter(place('prado'));
    const tCrear = Math.round(performance.now() - t0);
    pon(2.5, 0, Math.PI / 2); // dispara carga de Meninas también
    const tEsp = performance.now();
    while (cuadrosCargados() < CUADROS_M.length && performance.now() - tEsp < 8000) {
      await new Promise(res => setTimeout(res, 100));
    }
    ok(PRADO.vivo && cuadrosCargados() === CUADROS_M.length, 'entra en el Prado (' + tCrear + ' ms) y carga ' + cuadrosCargados() + '/' + CUADROS_M.length + ' cuadros WebP');

    // 2. Recorrer Galería Central 10 segundos sin pausa (300 pasos)
    pon(0, 10, Math.PI);
    let fueraG = 0;
    for (let i = 0; i < 300; i++) {
      paused = false;
      input.y = i < 150 ? -1 : 1; input.x = Math.sin(i * .08) * .35;
      update(dt);
      if (!seguroM(P.x - OX_M, P.z)) fueraG++;
    }
    input.x = input.y = 0; paused = true;
    ok(fueraG === 0 && P.inside === PRADO, '10 s sin pausa en Galería Central sin salir de límites (' + fueraG + ' fuera)');

    // 3. Recorrer Sala de Las Meninas 10 segundos sin pausa (300 pasos)
    pon(9.5, 0, Math.PI / 2);
    let fueraM = 0;
    for (let i = 0; i < 300; i++) {
      paused = false;
      input.y = i % 100 < 50 ? -.5 : .5; input.x = Math.cos(i * .07) * .6;
      update(dt);
      if (!seguroM(P.x - OX_M, P.z)) fueraM++;
    }
    input.x = input.y = 0; paused = true;
    ok(fueraM === 0 && P.inside === PRADO, '10 s sin pausa en Sala de Las Meninas sin salir de límites (' + fueraM + ' fuera)');

    // 4. Acciones: folletos, plano, caballete, sentarse en Las Meninas y cuadro torcido de Anselmo
    const act = (x, z, busca) => { pon(x, z); const c = context(); if (!c || !c.label.includes(busca)) return 'esperaba «' + busca + '» y sale «' + (c && c.label) + '»'; c.run(); paso(3); return ''; };
    const fallosAct = [];
    for (const [x, z, b_] of [
      [3.2, 11.4, 'folleto'],
      [4.0, 7.0, 'plano'],
      [12.6, 3.6, 'caballete'],
    ]) { const e = act(x, z, b_); if (e) fallosAct.push(e); }
    // Sentarse y levantarse frente a Las Meninas
    let e = act(10.0, 0, 'Sentarse'); if (e) fallosAct.push(e);
    if (!PRADO.sentado) fallosAct.push('no se sienta');
    const lev = context(); if (!lev || !lev.label.includes('Levantarse')) fallosAct.push('no deja levantarse'); else { lev.run(); paso(2); }
    if (PRADO.sentado) fallosAct.push('sigue sentado');
    // Cuadro torcido de Anselmo (El Greco)
    pon(-3.4, 3.4, -Math.PI / 2);
    const cG = context();
    if (!cG || !cG.label.includes('caballero')) fallosAct.push('sin cuadro de Anselmo: ' + (cG && cG.label));
    else {
      cG.run(); paso(2);
      const btn = [...$('panel').querySelectorAll('button')].find(q => q.textContent.includes('Enderezar'));
      if (!btn) fallosAct.push('sin botón enderezar');
      else { btn.click(); paso(30); const item = LIENZOS.find(q => q.def.anselmo); if (Math.abs(item.ang) > .01) fallosAct.push('no endereza'); }
      closePanel();
    }
    ok(!fallosAct.length, 'acciones (folletos, plano, caballete, sentarse, Anselmo): ' + (fallosAct.length ? fallosAct.join(' | ') : 'todas OK'));

    // 5. Turno de noche: penumbra y vigilante nocturno con linterna
    S.time = 23; paso(5);
    const vigNoche = peds.some(q => q.room === PRADO && q.rolM === 'vigilanteNoche');
    ok(LS.corte < .3 && PRADO.noche && vigNoche && !!PRADO.linterna, 'modo noche: penumbra (corte=' + LS.corte + '), vigilante nocturno con linterna y caballete tapado (fase=' + CAB_M.fase + ')');
    S.time = 13; paso(4);

    // 6. Presupuesto en alta: < 150 dibujos y < 200k triángulos
    let maxCalls = 0, maxTri = 0;
    for (const [x, z, a] of [[0, 10, Math.PI], [0, -2, Math.PI / 2], [9, 0, Math.PI / 2]]) {
      pon(x, z, a);
      PRADO.camara();
      renderer.render(scene, camera);
      maxCalls = Math.max(maxCalls, renderer.info.render.calls);
      maxTri = Math.max(maxTri, renderer.info.render.triangles);
    }
    ok(maxCalls <= 150 && maxTri <= 200000, 'presupuesto en alta: máx ' + maxCalls + ' dibujos y ' + Math.round(maxTri / 1000) + 'k tri (límite 150 / 200k)');

    // 7. Salir y verificar liberación de memoria y texturas
    leave(); paso(4);
    const quedanPeds = peds.some(q => q.room === PRADO);
    const quedanTex = cuadrosCargados();
    ok(!PRADO.vivo && !quedanPeds && quedanTex === 0 && LS.corte === 1, 'al salir libera texturas (' + quedanTex + '), retira personal y restaura luz');

    return L.join('\\n');
  })()`));
  console.log('ERR', [...new Set(errs)].slice(0, 5));
  await b.close();
})();
