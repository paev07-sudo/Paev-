#!/bin/bash
# Installe le moteur « style Roblox » (town-story-engine, licence MIT) dans un conteneur Linux sans GPU.
#   bash tiktok-univers/moteur/roblox/installer-roblox.sh
# Idempotent : relancer ne refait que ce qui manque.
#  - moteur cloné hors du dépôt : ~/cocajolaoffical/town-story-engine (version figée ci-dessous)
#  - Blender 5.0 en module Python (bpy, PyPI) dans /opt/tse311 + une commande « blender » qui l'appelle
#  - rendu EEVEE logiciel (Mesa) : lent mais sans carte graphique
#  - nos ajouts : gestes de tendances (tendances.py) + verbes dans plan_story.py (plan_story.patch)
# Les avatars fournis avec le moteur appartiennent à Roblox et à leurs créateurs : ne jamais les copier dans ce dépôt.
set -e
ICI="$(cd "$(dirname "$0")" && pwd)"
TSE="${TSE:-$HOME/cocajolaoffical/town-story-engine}"
VERSION=709befbdfc002d8065014fffa1e86fe174f5b930
VENV=/opt/tse311

if [ ! -d "$TSE/.git" ]; then
  mkdir -p "$(dirname "$TSE")"
  git clone -q https://github.com/CocajolaOffical/town-story-engine "$TSE"
fi
( cd "$TSE" && (git cat-file -e $VERSION 2>/dev/null || git fetch -q origin $VERSION) && git checkout -q $VERSION 2>/dev/null || true )

if ! ldconfig -p | grep -q libEGL.so.1; then
  (apt-get install -y -q libegl1 libgl1-mesa-dri libegl-mesa0 libxkbcommon0 libsm6 libxi6 libxxf86vm1 libxfixes3 libxrender1 >/dev/null 2>&1) || \
  (apt-get update -q >/dev/null && apt-get install -y -q libegl1 libgl1-mesa-dri libegl-mesa0 libxkbcommon0 libsm6 libxi6 libxxf86vm1 libxfixes3 libxrender1 >/dev/null)
fi

if [ ! -x "$VENV/bin/python" ] || ! "$VENV/bin/python" -c "import bpy" 2>/dev/null; then
  command -v uv >/dev/null || pip install -q uv
  uv venv -q -p 3.11 "$VENV"
  VIRTUAL_ENV="$VENV" uv pip install -q "bpy==5.0.1" numpy scipy pillow opencv-python-headless soundfile pocketsphinx edge-tts
fi

mkdir -p "$VENV/shim"
cp "$ICI/blender_shim.py" "$VENV/shim/blender_shim.py"
printf '#!/bin/bash\nexec %s/bin/python %s/shim/blender_shim.py "$@"\n' "$VENV" "$VENV" > "$VENV/shim/blender"
chmod +x "$VENV/shim/blender"

cp "$ICI/tendances.py" "$TSE/bounce/moves/tendances.py"
( cd "$TSE" && (git apply --check "$ICI/plan_story.patch" 2>/dev/null && git apply "$ICI/plan_story.patch") || grep -q '"six_seven"' bounce/tools/plan_story.py )

"$VENV/bin/python" - "$TSE" <<'EOF'
import json, os, sys
d = sys.argv[1]
s = json.load(open(os.path.join(d, "settings.example.json")))
s["blender"] = "/opt/tse311/shim/blender"
s["render_jobs"] = 2
json.dump(s, open(os.path.join(d, "settings.json"), "w"), indent=2)
EOF
( cd "$TSE" && "$VENV/bin/python" setup_check.py | grep -E "OK|READY|MISSING|NOT" || true )
echo "moteur Roblox prêt : $TSE"
