#!/bin/bash
# Publica la versión de trabajo en https://santihernandis.github.io/puerto-neon/beta/ sin tocar el juego principal.
# La beta guarda su partida y abre sus salas aparte. Uso: herramientas/publicar-beta.sh "qué cambia"
set -euo pipefail
RAIZ=$(cd "$(dirname "$0")/.." && pwd); cd "$RAIZ"
[ -z "$(git status --porcelain)" ] || { echo "Hay cambios sin confirmar"; exit 1; }
node herramientas/analisis/importes.js --comprobar
REV=$(git rev-parse --short HEAD); TMP=$(mktemp -d); trap 'git worktree remove --force "$TMP/main" 2>/dev/null || true; rm -rf "$TMP"' EXIT
git fetch -q origin main; git worktree add -q --detach "$TMP/main" FETCH_HEAD
D="$TMP/main/beta"; rm -rf "$D"; mkdir "$D"; cp -r index.html src librerias estilos "$D/"; [ -d voces ] && cp -r voces "$D/voces"; cp -r gente "$D/gente"; cp -r coches "$D/coches"; [ -d museo ] && cp -r museo "$D/museo"; [ -d panaderia ] && cp -r panaderia "$D/panaderia"; [ -d revision ] && cp -r revision "$D/revision"
# si el código pide una carpeta de la raíz que no va en la copia, no se publica
for c in $(git ls-files | grep / | cut -d/ -f1 | sort -u); do [ -d "$D/$c" ] && continue; if grep -rqE "['\"\`](\.\./)*(\./)?$c/" src index.html; then echo "FALTA la carpeta $c en la beta: añádela a publicar-beta.sh"; exit 1; fi; done
python3 - "$D/index.html" "$REV" <<'PY'
import re, sys
p, rev = sys.argv[1:]; s = open(p).read()
aparte = "<script>window.BETA='%s';(p=>{for(const k of ['getItem','setItem','removeItem']){const f=p[k];p[k]=function(n,...a){return f.call(this,'beta:'+n,...a)}}})(Storage.prototype)</script>" % rev
s = s.replace('<title>', aparte + '\n<title>BETA · ', 1)
s = s.replace('</body>', '<div style="position:fixed;left:50%%;top:0;transform:translateX(-50%%);z-index:99;background:#ffd166;color:#140f2a;font:700 10px system-ui;padding:1px 8px;border-radius:0 0 6px 6px;pointer-events:none">BETA %s</div>\n</body>' % rev, 1)
assert "beta:" in s and 'BETA ' + rev in s; open(p, 'w').write(s)
PY
cd "$TMP/main"; git add -A beta; git commit -qm "Beta $REV: ${1:-versión de trabajo}

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_019BqKdwgHXaeinNn9x1VZnH"; git push origin HEAD:main; echo "Beta $REV enviada"
