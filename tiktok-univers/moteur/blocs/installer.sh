#!/usr/bin/env bash
# Prépare le moteur « blocs » (idempotent) : three.js, police, voix. SANS_CHATTERBOX=1 pour s'en tenir aux voix rapides.
set -euo pipefail
ICI="$(cd "$(dirname "$0")" && pwd)"; M="$(dirname "$ICI")/modeles"; mkdir -p "$M"
[ -f "$ICI/node_modules/three/package.json" ] && [ -f "$ICI/node_modules/@fontsource/special-elite/package.json" ] || ( cd "$ICI" && npm ci --no-audit --no-fund )
python3 -c "import piper, faster_whisper, scipy, numpy, PIL" 2>/dev/null || python3 -m pip install -q piper-tts faster-whisper scipy numpy pillow
HF=https://huggingface.co/rhasspy/piper-voices/resolve/main/fr/fr_FR
for v in upmc/medium/fr_FR-upmc-medium siwis/medium/fr_FR-siwis-medium gilles/low/fr_FR-gilles-low; do
  for x in onnx onnx.json; do f="$M/$(basename "$v").$x"; [ -s "$f" ] || curl -fsSL -o "$f" "$HF/$v.$x"; done
done
# voix de référence (timbres) pour Chatterbox : fabriquées avec Piper, aucune voix de personne réelle connue
ref() { [ -s "$M/reference-$1.wav" ] || echo "$4" | python3 -m piper -m "$M/$2.onnx" $3 -f "$M/reference-$1.wav" >/dev/null 2>&1; }
ref pierre fr_FR-upmc-medium "-s 1" "Le soir tombe sur la ville. Les lampadaires s'allument un par un, et dans les maisons, quelqu'un met la table. On entend la mer, au loin, qui respire doucement."
ref jessica fr_FR-upmc-medium "-s 0" "Mais enfin, qu'est-ce que tu racontes ? On se connaît depuis vingt ans ! Tu ne vas quand même pas me dire que tu as tout oublié depuis ce matin."
ref siwis fr_FR-siwis-medium "" "Bonjour mon petit. Viens t'asseoir près de moi, je vais te raconter une histoire. Tu sais, quand j'avais ton âge, on n'avait pas grand-chose, mais on riait tout le temps."
ref gilles fr_FR-gilles-low "" "Bonjour, et bienvenue dans mon magasin. Ici, vous trouverez tout ce que vous voulez, et surtout ce que vous ne cherchez pas. Prenez votre temps, je ne bouge pas d'ici."
if [ -z "${SANS_CHATTERBOX:-}" ] && [ ! -x "$HOME/.venvs/chatterbox/bin/python" ]; then
  python3 -m venv "$HOME/.venvs/chatterbox" && "$HOME/.venvs/chatterbox/bin/pip" install -q chatterbox-tts "setuptools<81"
fi
echo "moteur blocs prêt"
