/* Comprueba los caminos del sótano del Prado en DOS partes separadas:
   1. Grafo de puertas/acciones: desde cada bajada (Rotonda, trampilla del Taller y montacargas)
      busca si se llega a tarjeta (tarjeta_ofi), código (caja_dir), rueda del gas (valvula_gas)
      y esclusa (s_esclusa). No coloca al jugador junto a los objetos.
   2. Caminata real (input + update(1/30)) desde cada bajada y a través de la rejilla agachado,
      para comprobar que no se atasca ni se bloquea en las puertas o en el conducto.
   Hoy DEBE fallar en Rotonda, Montacargas y s_rej_gas. */
const fs = require('fs');
const path = require('path');

(async () => {
  const { b, p, errs } = await require('../navegador').abrir('minima', { width: 844, height: 390 });
  const R = [];
  const ok = (n, v, d) => { R.push([n, !!v, d]); console.log(v ? 'OK ' : 'MAL', n, d === undefined ? '' : JSON.stringify(d)); };
  const ev = (fn, arg) => p.evaluate(fn, arg);

  /* ==================== PARTE 1: GRAFO DE PUERTAS Y ACCIONES ==================== */
  console.log('--- PARTE 1: GRAFO ---');
  const resGrafo = await ev(() => {
    const busca = (nombre, x0, z0) => {
      const inicio = salaDeS(x0, z0);
      if (!inicio) return { nombre, inicio: null, error: 'Fuera de sala' };
      const st = { tarjeta: false, clave: false, rejDelf: false, rejGas: false, valvula: false };
      const visitadas = new Set([inicio.id]);
      const cola = [inicio.id];
      const cortes = [];
      let cambio = true;

      while (cambio) {
        cambio = false;
        if (visitadas.has('s_oficinas') && !st.tarjeta) { st.tarjeta = true; cambio = true; }
        if (visitadas.has('s_direccion') && !st.clave) { st.clave = true; cambio = true; }
        if (visitadas.has('s_gas') && !st.valvula) { st.valvula = true; cambio = true; }
        if (visitadas.has('s_delfin') && !st.rejDelf) { st.rejDelf = true; cambio = true; }

        for (let i = 0; i < cola.length; i++) {
          const s = salaS(cola[i]);
          for (const q of s.px) {
            const otra = q.a.id === s.id ? q.b.id : q.a.id;
            if (visitadas.has(otra)) continue;
            let puede = false;
            if (q.tipo === 'hueco' || q.tipo === 'libre') puede = true;
            else if (q.tipo === 'tarjeta') puede = st.tarjeta;
            else if (q.tipo === 'clave') puede = st.clave;
            else if (q.id === 's_rej_delf') puede = st.rejDelf;
            else if (q.id === 's_rej_gas') puede = st.rejGas;
            else if (q.tipo === 'boveda') puede = true;
            if (puede) { visitadas.add(otra); cola.push(otra); cambio = true; }
          }
        }
      }

      for (const id of visitadas) {
        const s = salaS(id);
        for (const q of s.px) {
          const otra = q.a.id === id ? q.b.id : q.a.id;
          if (!visitadas.has(otra)) cortes.push(`${q.id} (${id} -> ${otra}, tipo: ${q.tipo})`);
        }
      }

      return {
        nombre,
        inicio: inicio.id,
        visitadas: [...visitadas].sort(),
        llega: {
          tarjeta: st.tarjeta,
          codigo: st.clave,
          gas: st.valvula,
          esclusa: visitadas.has('s_esclusa'),
        },
        cortes: [...new Set(cortes)],
      };
    };

    return {
      rotonda: busca('Rotonda', 0, 14.5),
      taller: busca('Trampilla del Taller', -14.2, 2.2),
      montacargas: busca('Montacargas', 15.2, -8.2),
    };
  });

  const sot = fs.readFileSync(path.join(__dirname, '../../../src/juego/museo/sotano.js'), 'utf8');
  const abreRejGas = /puertaS\(['"]s_rej_gas['"]\)/.test(sot);

  for (const k of ['rotonda', 'taller', 'montacargas']) {
    const r = resGrafo[k];
    const todo = r.llega.tarjeta && r.llega.codigo && r.llega.gas && r.llega.esclusa;
    ok(`[grafo] ${r.nombre}: llega a tarjeta, código, rueda del gas y esclusa`, todo, {
      inicio: r.inicio,
      llega: r.llega,
      cortes: r.cortes,
    });
  }
  ok('[grafo] Conducto del Delfín: existe acción que abre s_rej_gas', abreRejGas, {
    s_rej_gas: abreRejGas ? 'abrible' : 'nada la abre en sotano.js',
  });

  /* ==================== PARTE 2: CAMINATA REAL (input + update(1/30)) ==================== */
  console.log('--- PARTE 2: CAMINATA ---');
  const resCamina = await ev(() => {
    const andaHacia = (tx, tz, agachado = false, maxPasos = 180) => {
      P.agachado = agachado;
      input.y = -1; input.x = 0; input.a = false; input.b = false;
      let mejor = 1e9;
      for (let i = 0; i < maxPasos; i++) {
        const dx = tx - (P.x - OX_S), dz = tz - P.z;
        const d = Math.hypot(dx, dz);
        if (d < mejor) mejor = d;
        if (d < 0.7) { input.y = 0; P.agachado = false; return { ok: true, dist: +d.toFixed(2), pasos: i }; }
        P.a = Math.atan2(dx, dz);
        if (typeof camYaw !== 'undefined') camYaw = P.a;
        update(1 / 30);
      }
      input.y = 0; P.agachado = false;
      return { ok: false, dist: +mejor.toFixed(2), pasos: maxPasos };
    };

    const pruebaTramo = (nombre, x0, z0, waypoints, salaEsperada = null) => {
      paused = false;
      P.inside = PRADO_S;
      P.car = null; P.dead = 0;
      P.x = OX_S + x0; P.z = z0; P.y = 0; P.vx = 0; P.vz = 0; P.vy = 0;
      const inicio = salaDeS(x0, z0);
      const tramos = [];
      let todoOk = true;
      for (const [tx, tz, agachado] of waypoints) {
        const r = andaHacia(tx, tz, !!agachado);
        tramos.push({ a: [tx, tz], agachado: !!agachado, ...r });
        if (!r.ok) { todoOk = false; break; }
      }
      paused = true;
      const sFin = salaDeS(P.x - OX_S, P.z);
      const fin = sFin ? sFin.id : null;
      if (salaEsperada && fin !== salaEsperada) todoOk = false;
      return { nombre, inicio: inicio ? inicio.id : null, fin, salaEsperada, ok: todoOk, tramos };
    };

    // Reinicia estado de puertas/objetos antes de caminar
    PRADO_S.tarjeta = false; PRADO_S.clave = null; PRADO_S.gasPurgado = false;
    const pDelf = puertaS('s_rej_delf');
    if (pDelf) { pDelf.abierta = true; pDelf.k = 1; }
    const pGas = puertaS('s_rej_gas');
    if (pGas) { pGas.abierta = false; pGas.k = 0; }

    return [
      // Rotonda -> s_egipto -> s_delfin -> agachado por s_rej_delf -> dentro de s_ducto
      pruebaTramo('Rotonda a conducto (agachado por s_rej_delf)', 0, 14.5, [
        [-6, 11, false],
        [-15.5, 6.2, false],
        [-18.1, 6.2, true],
        [-18.1, 2, true],
      ], 's_ducto'),
      // Conducto (s_ducto) -> intenta salir por s_rej_gas hacia s_gas (hoy debe dar MAL)
      pruebaTramo('Conducto: salida por s_rej_gas a s_gas', -18.1, 2, [
        [-18.1, -10.5, true],
        [-15.5, -10.5, true],
      ], 's_gas'),
      // Trampilla del Taller (s_direccion) -> caja_dir -> s_gas (valvula) -> s_oficinas (tarjeta)
      pruebaTramo('Taller: S4 -> S5 -> S3', -14.2, 2.2, [
        [-14.5, -3.5, false],
        [-11.5, -6, false],
        [-11.5, -12.5, false],
        [-11.5, -6, false],
        [-6, -1, false],
        [-2.2, -2.5, false],
      ]),
      // Montacargas (s_control) -> intenta cruzar s_ctrl (cerrada por clave)
      pruebaTramo('Montacargas: salida por s_ctrl', 15.2, -8.2, [
        [12, -6, false],
        [12, -3.5, false],
      ]),
    ];
  });

  for (const r of resCamina) {
    ok(`[caminata] ${r.nombre}`, r.ok, {
      inicio: r.inicio,
      fin: r.fin,
      ...(r.salaEsperada ? { salaEsperada: r.salaEsperada } : {}),
      tramos: r.tramos,
    });
  }

  console.log('ERR', [...new Set(errs)].slice(0, 6));
  const fallos = R.filter(x => !x[1]).length;
  await b.close();
  process.exit(fallos ? 1 : 0);
})();
