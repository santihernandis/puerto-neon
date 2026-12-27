/* Prueba de articulaciones: recorre todas las animaciones (andar, correr, subir y bajar de cada tipo de vehículo, robar, sentarse, caer y levantarse)
   y mide en el esqueleto que codos y rodillas no doblen más de 170° ni al revés, y que tobillos y muñecas queden en rangos humanos. */
(async () => {
  const { b, p, errs } = await require('../navegador').abrir('minima', { width: 480, height: 270 });
  const r = await p.evaluate(`(() => {
    const L = [], dt = 1 / 30, DEG = 180 / Math.PI, LIM = 170;
    paused = true; autoQ = false; begin(true); skipTalk(); S.time = 12;
    const X = -904, Z = 135;

    const limpia = () => {
      if (P.car) exitCar(true);
      P.ocio = null;
      for (const c of [...cars]) removeCar(c);
      for (const q of peds.splice(0)) scene.remove(q.mesh);
      for (const k of cops.splice(0)) scene.remove(k.mesh);
      S.hp = 100; S.wanted = 0; P.dead = 0; P.stun = 0; P.salto = null;
      P.x = X; P.z = Z; P.y = 0; P.a = P.wg = P.vx = P.vz = P.vy = 0;
      P.run = P.bWas = false;
      cambia.camYaw(0);
      input.x = input.y = 0; input.a = input.b = input.c = false;
    };

    const paso = (n, fn) => {
      for (let i = 0; i < n; i++) {
        cambia.T(T + dt); S.hp = 100;
        updatePlayer(dt);
        for (const c of [...cars]) {
          if (!cars.includes(c)) continue;
          if (c.ai) trafficAI(c, dt);
          if (cars.includes(c)) moveCar(c, dt);
        }
        updatePeds(dt);
        updateRags(dt);
        if (fn && fn(i)) return i;
      }
      return n;
    };

    // Mide ángulos locales de codos, rodillas, tobillos y muñecas en el esqueleto
    const mideMesh = (mesh, quien, tSeg, fallos) => {
      if (!mesh || !mesh.visible || !mesh.userData) return;
      const u = mesh.userData;
      const chk = (art, rad, minDeg, maxDeg) => {
        if (!Number.isFinite(rad)) {
          fallos.push(quien + ' ' + art + ' en t=' + tSeg.toFixed(2) + 's (NaN)');
          return;
        }
        const deg = rad * DEG;
        if (deg < minDeg || deg > maxDeg) {
          fallos.push(quien + ' ' + art + ' en t=' + tSeg.toFixed(2) + 's (' + deg.toFixed(1) + '°, rango [' + minDeg + '°, ' + maxDeg + '°])');
        }
      };
      // Codos: doblan hacia delante (rotation.x negativa => flexión = -rotation.x entre 0° y 170°, tolerancia -5°)
      if (u.elbL) {
        chk('codo_izq', -u.elbL.rotation.x, -5, LIM);
        chk('codo_izq_lat', u.elbL.rotation.z, -25, 25);
      }
      if (u.elbR) {
        chk('codo_der', -u.elbR.rotation.x, -5, LIM);
        chk('codo_der_lat', u.elbR.rotation.z, -25, 25);
      }
      // Rodillas: doblan hacia atrás (rotation.x positiva => flexión = rotation.x entre 0° y 170°, tolerancia -5°)
      if (u.kneeL) {
        chk('rodilla_izq', u.kneeL.rotation.x, -5, LIM);
        chk('rodilla_izq_lat', u.kneeL.rotation.z, -20, 20);
      }
      if (u.kneeR) {
        chk('rodilla_der', u.kneeR.rotation.x, -5, LIM);
        chk('rodilla_der_lat', u.kneeR.rotation.z, -20, 20);
      }
      // Tobillos: flexión plantar/dorsal humana (-70° a 70°) y lateral (-40° a 40°)
      if (u.pieL) {
        chk('tobillo_izq', u.pieL.rotation.x, -70, 70);
        chk('tobillo_izq_lat', u.pieL.rotation.z, -40, 40);
      }
      if (u.pieR) {
        chk('tobillo_der', u.pieR.rotation.x, -70, 70);
        chk('tobillo_der_lat', u.pieR.rotation.z, -40, 40);
      }
      // Muñeca derecha (hand): desviación total respecto a antebrazo <= 105°
      if (u.hand) {
        const w = Math.min(1, Math.abs(u.hand.quaternion.w));
        const ang = 2 * Math.acos(w) * DEG;
        if (!Number.isFinite(ang) || ang > 105) {
          fallos.push(quien + ' muneca_der en t=' + tSeg.toFixed(2) + 's (' + ang.toFixed(1) + '°, max 105°)');
        }
      }
    };

    const corre = (nombre, fn) => {
      limpia();
      const fallos = [];
      let muestras = 0;
      try {
        fn((i, extra) => {
          muestras++;
          mideMesh(P.mesh, 'jugador', i * dt, fallos);
          if (extra) mideMesh(extra, 'npc', i * dt, fallos);
        });
      } catch (e) {
        fallos.push('EXCEPCION: ' + e.message);
      }
      if (fallos.length) L.push('FALLA ' + nombre + ' — ' + fallos[0] + ' (total ' + fallos.length + ' muestras fuera de rango)');
      else L.push('OK    ' + nombre + ' (' + muestras + ' muestras)');
    };

    // 1. Andar
    corre('andar', m => {
      input.y = -1; input.b = false;
      paso(90, i => { m(i); });
    });

    // 2. Correr
    corre('correr', m => {
      input.y = -1; input.b = true;
      paso(90, i => { m(i); });
    });

    // 3. Subir y bajar de cada tipo de vehículo
    for (const tipo of ['sedan', 'deportivo', 'furgo', 'moto', 'heli', 'jeep', 'tanque', 'avioneta']) {
      corre('subir_bajar_' + tipo, m => {
        const c = spawnCar(tipo, X, Z + 5, 0);
        c.driver = null; c.traffic = false; c.ai = null;
        if (c.rider) { scene.remove(c.rider); c.rider = null; }
        P.x = c.x + 3; P.z = c.z - 1;
        subeA(c);
        let t = 0;
        paso(240, i => { m(t++); return P.car === c; });
        paso(15, () => { m(t++); });
        if (P.car === c) exitCar();
        paso(90, () => { m(t++); return !P.car && !P.ocio; });
      });
    }

    // 4. Robar coche y moto
    for (const tipo of ['sedan', 'moto']) {
      corre('robar_' + tipo, m => {
        const c = spawnCar(tipo, X, Z + 5, 0);
        c.driver = 'npc'; c.traffic = true;
        if (tipo === 'moto') addRider(c);
        c.ai = { e: ROADS[0], dir: 1, k: 0, q: [], stuck: 0 };
        P.x = c.x + 3; P.z = c.z - 1;
        subeA(c);
        paso(300, i => {
          m(i, ASALTO.k ? ASALTO.k.mesh : null);
          return P.car === c;
        });
      });
    }

    // 5. Sentarse y levantarse en un banco
    corre('sentarse', m => {
      const b = BANCOS[0];
      P.x = b[0] + Math.sin(b[2]) * .95; P.z = b[1] + Math.cos(b[2]) * .95; P.y = 0; P.speed = 0;
      paso(3);
      const act = context();
      if (act && act.label === 'Sentarse') act.run();
      let t = 0;
      paso(45, () => { m(t++); });
      input.y = -1; cambia.camYaw(b[2]);
      paso(30, () => { m(t++); });
      input.y = 0;
    });

    // 6. Caer y levantarse (ragdoll y recuperación en NPC)
    corre('caer_levantarse', m => {
      const k = makeNPC(X, Z + 2, '#333', '#222');
      peds.push(k);
      derriba(k, { x: 3, y: 1, z: 0, kind: 'shot' });
      paso(180, i => { m(i, k.mesh); });
    });

    return L.join('\\n');
  })()`);
  console.log(r);
  console.log('ERR', JSON.stringify(errs));
  await b.close();
  if (errs.length || /^FALLA/m.test(r)) process.exit(1);
})();
