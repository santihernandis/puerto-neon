/* Comercios de calle que se abren: prueba que existen todos los tipos, que se cargan solo al entrar,
   que cada tipo tiene su interior y carta inventada, y que se descargan al salir. */
(async () => {
  const { b, p, errs } = await require('../navegador').abrir('minima', { width: 480, height: 270 });
  const r = await p.evaluate(`(() => {
    const L = [], ok = (c, t) => L.push((c ? 'OK    ' : 'FALLA ') + t);
    paused = true; autoQ = false; begin(true); skipTalk(); S.time = 12; clearWanted(); S.money = 500; S.hp = 50;
    const tipos = Object.keys(TIPOS_COMERCIO);
    const cuenta = {};
    for (const c of COMERCIOS) cuenta[c.tipo] = (cuenta[c.tipo] || 0) + 1;
    ok(COMERCIOS.length >= 20, 'comercios registrados en calle: ' + COMERCIOS.length);
    ok(tipos.every(t => cuenta[t] > 0), 'todos los tipos (' + tipos.length + ') presentes en la calle: ' + JSON.stringify(cuenta));

    const salasDin = () => scene.children.filter(o => o.userData && o.userData.comercio).length;
    ok(salasDin() === 0, 'al arrancar no hay ningún interior de comercio cargado (' + salasDin() + ')');

    for (const tipo of tipos) {
      const com = COMERCIOS.find(c => c.tipo === tipo);
      if (!com) { ok(false, 'falta comercio de tipo ' + tipo); continue; }
      if (P.car) exitCar(true);
      if (P.inside) leave();
      P.x = com.x; P.z = com.z; P.y = 0; P.speed = 0;
      const actFuera = context();
      const entraBien = actFuera && actFuera.label === 'Entrar: ' + com.name;
      if (actFuera) actFuera.run(); else enter(com);
      const dentro = P.inside && P.inside.tipo === tipo && salasDin() === 1 && P.inside.g.children.length > 10 && !!P.inside.clerk;
      // Acercarse al mostrador y abrir la carta
      P.x = P.inside.ox; P.z = -1.5;
      const actDentro = context();
      const tieneAccion = actDentro && actDentro.label === TIPOS_COMERCIO[tipo].accion;
      if (actDentro) actDentro.run();
      const btns = document.querySelectorAll('#panel .btn, #panel button').length;
      if (typeof closePanel === 'function') closePanel();
      // Salir a la calle y comprobar descarga
      P.x = P.inside.ox; P.z = P.inside.oz + P.inside.D / 2 - 1.2;
      const actSalir = context();
      if (actSalir && actSalir.label === 'Salir a la calle') actSalir.run(); else leave();
      const salio = !P.inside && salasDin() === 0 && Math.hypot(P.x - com.x, P.z - com.z) < 3;
      ok(entraBien && dentro && tieneAccion && btns > 0 && salio,
        tipo + ' (' + com.name + '): entra=' + !!entraBien + ' dentro=' + !!dentro + ' mostrador=' + !!tieneAccion + ' botones=' + btns + ' sale=' + !!salio);
    }

    return L.join('\\n');
  })()`);
  console.log(r);
  console.log('ERR', JSON.stringify(errs));
  await b.close();
  if (errs.length || /^FALLA/m.test(r)) process.exit(1);
})();
