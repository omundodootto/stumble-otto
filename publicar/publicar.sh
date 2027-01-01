#!/usr/bin/env bash
# Publica o jogo no link público: bash publicar/publicar.sh <clone do repositório omundodootto/stumble-otto> "o que mudou"
# Rode na pasta-fonte do projeto. main = código; gh-pages = site no ar.
set -euo pipefail
fonte=$(cd "$(dirname "$0")/.." && pwd); repo=$(cd "$1" && pwd); msg=$2; site=$(mktemp -d)
cd "$repo"; [ -z "$(git status --porcelain)" ] || { echo "O clone tem mudanças não salvas"; exit 1; }
git fetch -q origin +main:refs/remotes/origin/main +gh-pages:refs/remotes/origin/gh-pages
enviar() { # ramo, pasta de origem
  git checkout -q -B "$1" "origin/$1"; git rm -rfq .; cp -r "$2"/. .; git add -A
  git diff --cached --quiet && { echo "$1: nada mudou"; return; }
  git commit -qm "$msg"; git push -q origin "$1"; echo "$1: enviado"
}
enviar main "$fonte"
node "$fonte/publicar/montar.js" "$site" https://omundodootto.github.io/stumble-otto/
enviar gh-pages "$site"; git checkout -q main
