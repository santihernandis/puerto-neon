// Prueba de articulaciones: mide que codos, rodillas, tobillos y muñecas queden en rangos humanos en todas las animaciones
(async () => {
  const { b, p, errs } = await require('../navegador').abrir('minima');
  console.log(await p.evaluate(`(() => {
    paused = true;
    const L = [], dt = 1 / 60, DEG = 180 / Math.PI, LIM = 170;
    const paso = () => { paused = false; update(dt); paused = true; };
    S.time = 12;
    for (const q of peds.splice(0)) scene.remove(q.mesh);
    Q().peds = 0; Q().cars = 0;
    for (const c of [...cars]) if (!c.puesto) removeCar(c);
    SIGUE.libre = true;

    const X = -904, Z = 135;
    const reset = () => {
      if (P.car) exitCar(true);
      P.x = X; P.z = Z; P.a = P.wg = P.vx = P.vz = P.vy = P.y = P.stun = 0;
      P.salto = null; P.run = P.bWas = false;
      cambia.camYaw(0);
      input.x = input.y = 0; input.b = input.c = false;
      for (let i = 0; i < 5; i++) paso();
    };

    const mide = (anim, frame, fallos) => {
      const u = P.mesh && P.mesh.userData;
      if (!u) return;
      const chk = (art, val, minDeg, maxDeg) => {
        const deg = val * DEG;
        if (deg < minDeg || deg > maxDeg) {
          fallos.push(art + ' en t=' + (frame / 60).toFixed(2) + 's (' + deg.toFixed(1) + '°)');
        }
      };
      if (u.elbL) chk('codo_izq', -u.elbL.rotation.x, -5, LIM);
      if (u.elbR) chk('codo_der', -u.elbR.rotation.x, -5, LIM);
      if (u.kneeL) chk('rodilla_izq', u.kneeL.rotation.x, -5, LIM);
      if (u.kneeR) chk('rodilla_der', u.kneeR.rotation.x, -5, LIM);
      if (u.pieL) chk('tobillo_izq', u.pieL.rotation.x, -70, 70);
      if (u.pieR) chk('tobillo_der', u.pieR.rotation.x, -70, 70);
      if (u.hand) {
        const w = Math.min(1, Math.abs(u.hand.quaternion.w));
        const ang = 2 * Math.acos(w) * DEG;
        if (ang > 105) fallos.push('muneca_der en t=' + (frame / 60).toFixed(2) + 's (' + ang.toFixed(1) + '°)');
      }
    };

    const corre = (nombre, fn) => {
      reset();
      const fallos = [];
      fn(f => mide(nombre, f, fallos));
      if (fallos.length) L.push('FALLA ' + nombre + ': ' + fallos[0] + ' (total ' + fallos.length + ')');
      else L.push('OK    ' + nombre);
    };

    corre('andar', m => {
      input.y = -1; input.b = false;
      for (let i = 0; i < 90; i++) { paso(); m(i); }
    });

    corre('correr', m => {
      input.y = -1; input.b = true;
      for (let i = 0; i < 90; i++) { paso(); m(i); }
    });

    corre('sentarse', m => {
      if (typeof P.sentado !== 'undefined') P.sentado = true;
      else input.c = true;
      for (let i = 0; i < 60; i++) { paso(); m(i); }
      if (typeof P.sentado !== 'undefined') P.sentado = false;
      input.c = false;
    });

    for (const tipo of ['coche', 'moto', 'bici', 'lancha', 'heli']) {
      corre('subir_bajar_' + tipo, m => {
        const c = spawnCar(tipo, X + 2, Z, 0);
        if (!c) return;
        enterCar(c);
        for (let i = 0; i < 60; i++) { paso(); m(i); }
        if (P.car) exitCar();
        for (let i = 0; i < 60; i++) { paso(); m(60 + i); }
        removeCar(c);
      });
    }

    corre('robar', m => {
      const c = spawnCar('coche', X + 2, Z, 0);
      if (!c) return;
      if (!c.drv && typeof spawnPed === 'function') c.drv = spawnPed(c.x, c.z);
      enterCar(c);
      for (let i = 0; i < 90; i++) { paso(); m(i); }
      if (P.car) exitCar(true);
      removeCar(c);
    });

    corre('caer_levantarse', m => {
      P.y = 4; P.vy = 0; P.stun = 0.5;
      for (let i = 0; i < 120; i++) { paso(); m(i); }
    });

    return L.join('\\n');
  })()`));
  console.log('ERR', [...new Set(errs)].slice(0, 5));
  await b.close();
})();
