/* Comprueba que desde cada una de las tres bajadas al sótano del Prado (Rotonda,
   trampilla del Taller y montacargas) se llega con las puertas y acciones reales a:
   tarjeta (tarjeta_ofi), código (caja_dir), rueda del gas (valvula_gas) y esclusa (s_esclusa).
   NO coloca al jugador junto a los objetos. Hoy DEBE fallar en Rotonda, Montacargas y s_rej_gas. */
(async () => {
  const { b, p, errs } = await require('../navegador').abrir('minima', { width: 844, height: 390 });
  const R = [];
  const ok = (n, v, d) => { R.push([n, !!v, d]); console.log(v ? 'OK ' : 'MAL', n, d === undefined ? '' : JSON.stringify(d)); };
  const ev = (fn, arg) => p.evaluate(fn, arg);

  const res = await ev(() => {
    const busca = (nombre, x0, z0) => {
      const inicio = salaDeS(x0, z0);
      if (!inicio) return { nombre, inicio: null, error: 'Fuera de sala' };
      // Estado simulado fiel a las reglas de sotano.js (sin teletransportar junto a objetos)
      const st = { tarjeta: false, clave: false, rejDelf: false, rejGas: false, valvula: false };
      const visitadas = new Set([inicio.id]);
      const cola = [inicio.id];
      const cortes = [];
      let cambio = true;

      while (cambio) {
        cambio = false;
        // 1. Acciones alcanzables en las salas ya visitadas (de sotano.js:175-180)
        if (visitadas.has('s_oficinas') && !st.tarjeta) { st.tarjeta = true; cambio = true; }
        if (visitadas.has('s_direccion') && !st.clave) { st.clave = true; cambio = true; }
        if (visitadas.has('s_gas') && !st.valvula) { st.valvula = true; cambio = true; }
        if (visitadas.has('s_delfin') && !st.rejDelf) { st.rejDelf = true; cambio = true; }
        // Nota: nada en sotano.js abre s_rej_gas

        // 2. Puertas abribles desde cualquier sala visitada (de sotano.js:170-174)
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

      // Listar puertas bloqueadas en la frontera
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

    // Coordenadas reales de las tres bajadas (index.js:171-172 y sotano_plano/museo_sotano)
    return {
      rotonda: busca('Rotonda', 0, 14.5),
      taller: busca('Trampilla del Taller', -14.2, 2.2),
      montacargas: busca('Montacargas', 15.2, -8.2),
      sRejGasAbiertaPorCodigo: false,
    };
  });

  // Comprobar si alguna acción en sotano.js abre s_rej_gas
  const fs = require('fs');
  const path = require('path');
  const sot = fs.readFileSync(path.join(__dirname, '../../../src/juego/museo/sotano.js'), 'utf8');
  const abreRejGas = /puertaS\(['"]s_rej_gas['"]\)/.test(sot);

  for (const k of ['rotonda', 'taller', 'montacargas']) {
    const r = res[k];
    const todo = r.llega.tarjeta && r.llega.codigo && r.llega.gas && r.llega.esclusa;
    ok(`${r.nombre}: llega a tarjeta, código, rueda del gas y esclusa`, todo, {
      inicio: r.inicio,
      llega: r.llega,
      cortes: r.cortes,
    });
  }
  ok('Conducto del Delfín: existe acción que abre s_rej_gas', abreRejGas, { s_rej_gas: abreRejGas ? 'abrible' : 'nada la abre en sotano.js' });

  console.log('ERR', [...new Set(errs)].slice(0, 6));
  const fallos = R.filter(x => !x[1]).length;
  await b.close();
  process.exit(fallos ? 1 : 0);
})();
