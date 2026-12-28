/* Misiones 22 y 23: los tres finales (paga, lo guardado y la limpieza) y las maneras de fallar. */
'use strict';
(async () => {
  const { b, p, errs } = await require('../navegador').abrir('minima');
  const R = await p.evaluate(`(() => {
    const L = [], ok = (v, t) => L.push((v ? 'OK    ' : 'FALLA ') + t), dt = 1 / 30;
    paused = true; autoQ = false; S.vera = true;
    let fin = 0;
    const charla = () => { for (let i = 0; scene_ && i < 80; i++) { const l = scene_.lines[scene_.i]; if (l && l.choice) $('dlgChoices').children[fin].click(); else nextLine(); } };
    const paso = n => { for (let i = 0; i < n; i++) { charla(); if ($('panel').classList.contains('on')) closePanel(); S.hp = 100; P.invul = 9; paused = false; update(dt); } charla(); paused = true; };
    const pon = (x, z) => { P.x = x; P.z = z; P.mx = undefined; P.vx = P.vz = 0; };
    const empieza = n => { if (P.car) exitCar(true); if (P.inside) leave(); clearWanted(); S.mission = n; startMission(); paso(2); return mission; };
    const entra = () => { enter(place('carboneria')); paso(2); pon(CARBO.ox, 2); paso(3); };
    const sube = () => { pon(CARBO.ox + CARBO.maquina() + 1.3, TZ_CA + 1.1); paso(2); const c = context(); if (c) c.run(); paso(1); };
    const limpio = () => !ring.visible && $('rob').style.display === 'none' && !CARBO.sentado && !PRADO_S.boxes.some(q => q.h === 1.1 && q.x0 > 0 && Math.abs(q.z1 - q.z0 - 2.5) < .01) && PRADO_S.tunelPct === 0 && !PRADO_S.mision;

    // camioneta rota y plazo
    let m = empieza(21); entra(); leave(); paso(2); wreck(m.van); paso(3);
    ok(!mission && /reventado la camioneta/.test($('toast').textContent), 'camioneta rota: ' + $('toast').textContent.replace(/\\n/g, ' '));
    m = empieza(21); entra(); leave(); paso(2); m.viaje = 1; m.lleva = true; m.plazo = .5; paso(30);
    ok(!mission && /grúa/.test($('toast').textContent) && !ring.visible, 'sin tiempo: ' + $('toast').textContent.replace(/\\n/g, ' '));

    // el sismógrafo, apretando sin soltar
    m = empieza(22); entra(); sube(); input.a = true; let t = 0; while (mission && t < 60) { paso(3); t += .1; } input.a = false;
    ok(!mission && /sismógrafo/.test($('toast').textContent) && t < 25, 'apretando sin soltar falla a los ' + t.toFixed(0) + ' s: ' + $('toast').textContent.replace(/\\n/g, ' '));
    ok(S.carbo === 3 && cavaCarbo(0, 0).avance === 0 && limpio(), 'tras el fallo, túnel a cero y todo recogido');

    // abandonar dentro de la bóveda no deja a nadie encerrado
    const hasta_boveda = () => { m = empieza(22); entra(); sube(); for (let i = 0; i < 4000 && m.step === 2; i++) { input.a = m.fuerza < .66 && !(m.golpe > 0); paso(1); } input.a = false; paso(2); pon(CARBO.ox - 12.3, TZ_CA); paso(3); const c = context(); if (c && /Bóveda/.test(c.label)) c.run(); paso(2); };
    hasta_boveda(); const guardias = peds.filter(q => q.room === PRADO_S && q.agente && salaDeS(q.x - OX_S, q.z) && salaDeS(q.x - OX_S, q.z).id === 's_boveda').length;
    ok(P.inside === PRADO_S && m.step === 4 && guardias === 2, 'por el boquete se sale a la Bóveda Cero con ' + guardias + ' guardias');
    failMission('Abandonada'); paso(3);
    ok(!P.inside && limpio(), 'abandonar allí saca a la calle y lo deja limpio');

    // jugando con Vera: se sienta Nico, ella se queda donde estaba y no hay dos Nicos
    S.hero = 1; dressPlayer(); m = empieza(22); entra(); sube();
    ok(CARBO.sentado && P.mesh.visible && mate.mesh && !mate.mesh.visible && Math.hypot(P.x - CARBO.ox - CARBO.maquina(), P.z - TZ_CA) > .8, 'con Vera se sienta Nico y no se le ve dos veces');
    for (let i = 0; i < 4000 && m.step === 2; i++) { input.a = m.fuerza < .66 && !(m.golpe > 0); paso(1); } input.a = false; paso(2);
    ok(m.step === 3 && !CARBO.sentado && mate.mesh.visible, 'con Vera se perfora igual y Nico se levanta');
    failMission('Abandonada'); paso(2); S.hero = 0; dressPlayer();

    // los tres finales
    for (const [k, id, paga, debe] of [[0, 'quemar', 30000, false], [1, 'guardar', 18000, true], [2, 'oir', 0, false]]) {
      fin = k; S.finPrado = null; S.prado = 3; hasta_boveda(); const antes = S.money;
      pon(PRADO_S.ox + 12.9, -24.6); paso(100);
      const s = m.fin === 'oir' ? [11, -17] : [17.6, -25.2]; pon(PRADO_S.ox + s[0], s[1]); paso(270);
      pon(PRADO_S.ox + SITIOS_S.escape_calle[0], SITIOS_S.escape_calle[1]); paso(2); const c = context(); if (c) c.run(); paso(3);
      const policia = wanted; clearWanted(); enter(place('taberna')); paso(3);
      const aviso = $('toast').textContent.replace(/\\n/g, ' '), cobro = S.money - antes; paso(90);
      const dice = paga ? aviso.includes('+' + eur(paga)) : !/\\+/.test(aviso);
      ok(!mission && S.finPrado === id && !!S.inesDebe === debe && S.prado === 4 && cobro === paga && S.money - antes === paga && dice && policia >= (id === 'oir' ? 3 : 2) && limpio() && S.carbo === 4,
        'final ' + id + ': cobra ' + cobro + ' (aviso «' + aviso + '»), ' + policia + ' estrellas, Inés debe ' + !!S.inesDebe);
    }
    return L.join('\\n');
  })()`);
  console.log(R); console.log('ERR', JSON.stringify([...new Set(errs)].slice(0, 5))); await b.close();
})();
