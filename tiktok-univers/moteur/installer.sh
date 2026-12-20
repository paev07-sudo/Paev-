#!/usr/bin/env bash
# Installe tout ce qu'il faut pour produire un épisode (idempotent).
#   bash tiktok-univers/moteur/installer.sh            (depuis la racine du dépôt ou d'ailleurs)
# - moteur 3D : 3d-video-studio (cloné à côté du dépôt), dépendances npm, Playwright préinstallé relié
# - voix : piper-tts + faster-whisper + scipy ; modèle Piper « upmc » ; voix de référence « Pierre »
# - Chatterbox (voix 02) dans ~/.venvs/chatterbox (long : torch). Passer SANS_CHATTERBOX=1 pour l'ignorer (voix 04 seule).
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "$HERE/../../.." && pwd)"          # dossier qui contient le dépôt
STUDIO="${STUDIO:-$ROOT/3d-video-studio}"
[ -f /home/user/codewithsiddique-04/3d-video-studio/engine/film.mjs ] && STUDIO=/home/user/codewithsiddique-04/3d-video-studio

if [ ! -f "$STUDIO/engine/film.mjs" ]; then
  git clone --depth 1 https://github.com/codewithsiddique-04/3d-video-studio "$STUDIO"
fi
( cd "$STUDIO/engine" && [ -d node_modules/three ] || npm install --no-audit --no-fund )
PW="$(npm root -g)/playwright"
mkdir -p "$STUDIO/kit/node_modules"
[ -e "$STUDIO/kit/node_modules/playwright" ] || ln -s "$PW" "$STUDIO/kit/node_modules/playwright"
# rendu lent sur CPU : laisser le temps à la page de construire les décors
sed -i 's#await page.goto(`http://127.0.0.1:${srv.address().port}/${pageFile}`);#await page.goto(`http://127.0.0.1:${srv.address().port}/${pageFile}`, { waitUntil: "commit" });#; s#{ timeout: 180000 }#{ timeout: 900000 }#' "$STUDIO/engine/film.mjs"

python3 -m pip install -q piper-tts faster-whisper scipy numpy

M="$HERE/modeles"; mkdir -p "$M"
HF=https://huggingface.co/rhasspy/piper-voices/resolve/main/fr/fr_FR/upmc/medium
for f in fr_FR-upmc-medium.onnx fr_FR-upmc-medium.onnx.json; do
  [ -s "$M/$f" ] || curl -sSL -o "$M/$f" "$HF/$f"
done
if [ ! -s "$M/reference-pierre.wav" ]; then
  echo "Le soir tombe sur la ville. Les lampadaires s'allument un par un, et dans les maisons, quelqu'un met la table. On entend la mer, au loin, qui respire doucement." \
    | python3 -m piper -m "$M/fr_FR-upmc-medium.onnx" -s 1 -f "$M/reference-pierre.wav"
fi

if [ -z "${SANS_CHATTERBOX:-}" ] && [ ! -x "$HOME/.venvs/chatterbox/bin/python" ]; then
  python3 -m venv "$HOME/.venvs/chatterbox"
  "$HOME/.venvs/chatterbox/bin/pip" install -q chatterbox-tts "setuptools<81"
fi
echo "ENGINE=$STUDIO/engine"
