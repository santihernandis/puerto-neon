/* La carbonería: puerta cerrada hasta comprarla, las cinco fases, recorrido sin atravesar nada, el túnel entero con su
   temblor, las dos sorpresas y el presupuesto. */
'use strict';

(async () => {
  const { b, p, errs } = await require('../navegador').abrir('alta');
  const linea = (bien, t) => console.log((bien ? 'OK ' : 'FALLA ') + t);
  const R = await p.evaluate(`(() => {
    const L = [], ok = (v, t) => L.push([!!v, t]);
    paused = true; autoQ = false;
    const paso = n => { for (let i = 0; i < n; i++) { S.hp = 100; paused = false; update(1 / 30); } paused = true; };
    const pinta = () => { camera.updateMatrixWorld(); avisa('luces', camera, performance.now() / 1000, true); enciendeSala(CARBO, 0, new THREE.Vector3(.3, .8, .2)); renderer.render(scene, camera); return renderer.info.render; };
    clearWanted();
    const pl = place('carboneria'), museo = place('prado');
    ok(pl && museo && Math.hypot(pl.x - museo.x, pl.z - museo.z) < 60, 'puerta de calle a ' + Math.round(Math.hypot(pl.x - museo.x, pl.z - museo.z)) + ' m del museo (' + pl.x.toFixed(1) + ', ' + pl.z.toFixed(1) + ')');
    ok(places.every(q => q === pl || Math.hypot(q.x - pl.x, q.z - pl.z) > 3.5), 'no tapa otra puerta');
    S.carbo = 0; P.x = pl.x; P.z = pl.z; paso(3);
    const acc = context(); if (acc) acc.run(); enter(pl); paso(1);
    ok(acc && acc.label === 'Carbonería cerrada' && !P.inside, 'sin comprarla no se entra');
    ponCarbo(1); P.x = pl.x; P.z = pl.z; paso(2);
    ok(context() && context().label.startsWith('Entrar'), 'comprada, la puerta ofrece entrar');
    const t0 = performance.now(); enter(pl); const ms = performance.now() - t0; paso(3);
    ok(P.inside === CARBO && ms < 600, 'se entra y se construye en ' + Math.round(ms) + ' ms');

    // las cinco fases
    const h = CARBO.hecha, ve = () => [h.O.sucio, h.O.limpio, h.O.obra, h.O.piezas, h.O.tapon].map(G => +G.g.visible).join('') + (h.excav.g.visible ? 1 : 0) + (h.tunel.g.visible ? 1 : 0);
    const esperado = ['1000100', '0100100', '0111100', '0110011', '0110011'];
    for (let f = 0; f < 5; f++) { ponCarbo(f); paso(2); ok(S.carbo === f && ve() === esperado[f], 'fase ' + f + ' enseña lo suyo (' + ve() + ')'); }
    S.carboP = 0; ponCarbo(2); const piezas = [];
    for (let n = 0; n <= 3; n++) { CARBO.traidas = n; paso(1); const X = h.excav; piezas.push(X.g.visible ? +X.B.pluma.visible + +X.torreta.visible + +X.O.g.visible : 0); }
    ok(piezas.join() === '0,1,2,3', 'las piezas llegan una a una: ' + piezas.join());

    // recorrido: desde la puerta se llega andando a todos los rincones sin meterse en nada
    const H = -2.6, dentro = (x, z) => CARBO.boxes.some(q => x > q.x0 + .02 && x < q.x1 - .02 && z > q.z0 + .02 && z < q.z1 - .02);
    const libre = (x, z) => { const o = { x, z }; collide(o, .4, undefined, CARBO.boxes); CARBO.paso(o); return Math.hypot(o.x - x, o.z - z) < .02; };
    for (const f of [0, 1, 2, 3, 4]) {
      S.carboP = 3; ponCarbo(f); paso(2);
      const vis = new Set(), cola = [[CARBO.ox + 5.4, 9.4]], k = (x, z) => Math.round(x * 5) + ',' + Math.round(z * 5); vis.add(k(...cola[0]));
      while (cola.length) { const [x, z] = cola.pop(); for (const [dx, dz] of [[.2, 0], [-.2, 0], [0, .2], [0, -.2]]) { const a = x + dx, c = z + dz, q = k(a, c); if (!vis.has(q) && libre(a, c)) { vis.add(q); cola.push([a, c]); } } }
      const llega = (x, z) => [...vis].some(q => { const [i, j] = q.split(',').map(Number); return Math.hypot(i / 5 - CARBO.ox - x, j / 5 - z) < .75; });
      const metas = { tubo: [-6.3, 1.5], ladrillo: [-1.05, -5.4], oficina: [4.9, -3.9], tolva: [-3.9, 2.0], mesa: [.5, 2.4] };
      if (f === 3) metas.maquina = [CARBO.maquina() + 1.6, -3.3 + 1.1]; if (f === 4) metas.escala = [-12.2, -3.3];
      const faltan = Object.keys(metas).filter(n => !llega(...metas[n]));
      ok(!faltan.length, 'fase ' + f + ': se llega andando a todo' + (faltan.length ? ' menos ' + faltan : ''));
    }
    // andando de verdad hacia delante contra muros y trastos no se atraviesa nada
    ponCarbo(1); let mal = 0;
    for (let i = 0; i < 14; i++) {
      P.x = CARBO.ox + [5.4, -1, -4, 2, 0, -5][i % 6]; P.z = [3.5, 2.5, 0, 2, -2.5, -3][i % 6]; const a = i * 2.39;
      cambia.camYaw(a); input.y = -1; input.x = 0; for (let j = 0; j < 45; j++) { paso(1); const x = P.x - CARBO.ox; if (dentro(P.x, P.z) || x < -6.7 || x > 6.7 || P.z < -5.7 || P.z > 9.95) mal++; } input.y = 0;
    }
    ok(!mal, 'andando 14 veces contra las cosas no atraviesa ninguna (' + mal + ')');

    // cavar entero con temblor razonable, y repetir
    const cava = (fuerza) => { let t = 0, max = 0, capas = new Set(), r; for (; t < 120; t += 1 / 30) { r = cavaCarbo(1 / 30, fuerza); paso(1); capas.add(r.capa); max = Math.max(max, r.temblor); if (r.avance >= 1) break; } return { t, max, capas: [...capas], r }; };
    ponCarbo(3); reiniciaCarbo(); P.x = CARBO.ox - 2.6; P.z = -2.2; paso(2);
    ok(context() && context().label === 'Subir a la excavadora', 'junto a la máquina se ofrece subir');
    ok(subeExcavadora() && CARBO.sentado && h.nico.visible && context().label === 'Bajar de la máquina', 'Nico se sienta a los mandos');
    const u = h.nico.userData, doblez = [u.elbL, u.elbR, u.kneeL, u.kneeR].map(q => Math.round(180 - Math.abs(q.rotation.x) * 180 / Math.PI));
    ok(doblez.every(g => g <= 170 && g >= 30), 'codos y rodillas doblados, ángulos ' + doblez.join(' '));
    for (let i = 0; i < 60; i++) { cavaCarbo(1 / 30, .15); paso(1); }
    ok(cavaCarbo(0, 0).avance === 0, 'con poca fuerza no avanza');
    const a = cava(.7);
    ok(a.r.avance >= 1 && a.t > 30 && a.t < 100, 'a media fuerza se abre el túnel en ' + Math.round(a.t) + ' s');
    ok(a.capas.join() === 'tierra,ladrillo,hormigon', 'pasa las tres capas: ' + a.capas.join());
    ok(a.max > 30 && a.max < 60, 'a media fuerza el temblor queda en ' + a.max);
    paso(40); ok(cavaCarbo(0, 0).temblor < 8, 'al soltar, el temblor se apaga');
    reiniciaCarbo(); paso(2);
    const z = cavaCarbo(0, 0); ok(z.avance === 0 && z.capa === 'tierra' && z.temblor === 0, 'reiniciaCarbo lo deja como al empezar');
    const c = cava(1);
    ok(c.r.avance >= 1 && c.t < a.t && c.max > 80 && c.max <= 100, 'a tope va más deprisa (' + Math.round(c.t) + ' s) y tiembla ' + c.max);
    ok(bajaExcavadora() && !CARBO.sentado && !h.nico.visible && libre(P.x, P.z), 'se baja a un sitio libre');

    // las dos sorpresas
    ponCarbo(1); S.carboLata = false; const antes = S.money;
    P.x = CARBO.ox - 1.05; P.z = -5.5; let c1 = context(); if (c1) c1.run(); closePanel(); paso(20);
    ok(c1 && c1.label === 'Tirar del ladrillo suelto' && S.money === antes + 1240 && h.sorpresas.lata.visible, 'el ladrillo suelto esconde la lata');
    context().run(); closePanel(); ok(S.money === antes + 1240, 'el dinero solo sale una vez');
    P.x = CARBO.ox - 6.4; P.z = 1.5; c1 = context(); if (c1) c1.run(); paso(2);
    ok(c1 && c1.label === 'Escuchar por el tubo del museo' && h.sorpresas.cono.visible, 'por el tubo se oye el museo');

    // presupuesto desde varios sitios, también cavando
    let dib = 0, tri = 0; renderer.info.autoReset = true;
    for (const f of [0, 1, 2, 3, 4]) {
      S.carboP = 3; ponCarbo(f);
      for (const [x, z, yaw] of [[5.4, 9.3, Math.PI], [5.4, 3.5, -2.2], [0, 1, -1.6], [-4, -3.3, -1.57], [-4, 2, 1.2], [3, -2, .3]]) { P.x = CARBO.ox + x; P.z = z; cambia.camYaw(yaw); paso(2); const r = pinta(); dib = Math.max(dib, r.calls); tri = Math.max(tri, r.triangles); }
    }
    ponCarbo(3); reiniciaCarbo(); subeExcavadora();
    for (let i = 0; i < 1500; i++) { cavaCarbo(1 / 30, .9); paso(1); if (i % 100 === 0) { const r = pinta(); dib = Math.max(dib, r.calls); tri = Math.max(tri, r.triangles); } }
    ok(dib < 110 && tri < 80000, 'presupuesto en alta: ' + dib + ' dibujos, ' + tri + ' triángulos');
    bajaExcavadora(); leave(); paso(3);
    ok(!P.inside && Math.hypot(P.x - pl.x, P.z - pl.z) < 3 && !CARBO.g.visible && camera.near === .5, 'se sale a la calle y queda todo como estaba');
    return L;
  })()`);
  for (const [bien, t] of R) linea(bien, t);
  console.log('ERR', JSON.stringify(errs.slice(0, 4)));
  await b.close();
})();
