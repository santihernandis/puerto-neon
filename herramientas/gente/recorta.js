/* Deja en gente/ solo las grabaciones que el juego nombra. Todas (433) están en herramientas/gente/todas.
   Uso: node herramientas/gente/recorta.js        con «todas», las pone todas, para probar */
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '../..'), T = path.join(__dirname, 'todas');
let src = ''; const lee = d => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) lee(p); else if (f.name.endsWith('.js')) src += fs.readFileSync(p, 'utf8'); } }; lee(path.join(R, 'src'));
const clips = JSON.parse(fs.readFileSync(T + '/clips.json')), datos = fs.readFileSync(T + '/clips.bin'), orden = Object.keys(clips).sort((a, b) => clips[a].o - clips[b].o), sale = {}, trozos = []; let o = 0;
orden.forEach((n, i) => { if (process.argv[2] !== 'todas' && !src.includes(`'${n.slice(2)}'`)) return; const fin = i + 1 < orden.length ? clips[orden[i + 1]].o : datos.length, t = datos.subarray(clips[n].o, fin); sale[n] = { ...clips[n], o }; trozos.push(t); o += t.length; });
const g = JSON.parse(fs.readFileSync(R + '/gente/gente.json')); g.clips = sale; fs.writeFileSync(R + '/gente/gente.json', JSON.stringify(g)); fs.writeFileSync(R + '/gente/clips.bin', Buffer.concat(trozos)); console.log(trozos.length, 'grabaciones,', o >> 10, 'KB');
