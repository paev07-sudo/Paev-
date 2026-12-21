#!/bin/bash
# Produit un épisode « style Roblox » de bout en bout.
#   bash tiktok-univers/moteur/roblox/produire-roblox.sh tiktok-univers/roblox/NNN-titre [02|04]
# Entrée : <épisode>/plan.src.json (plan du moteur ; "at": "@mot" accepté, voir plan_outils.py)
# Sortie : <épisode>/rendu/NNN-titre.mp4 (1080x1920, voix, sous-titres mot à mot, bruitages)
# Musique : aucune dans le fichier (MUSIQUE_DB=80) ; la musique « Numbers » (TEMPOREX) s'ajoute dans l'app TikTok.
#   MUSIQUE_DB=21 remet le petit fond automatique.
# Durée : environ 1 h 30 pour 60 s sur 4 cœurs sans carte graphique (720p, 4 échantillons, agrandi en 1080p).
set -e
ICI="$(cd "$(dirname "$0")" && pwd)"
EP="$(cd "$1" && pwd)"; NOM="$(basename "$EP")"; VOIX="${2:-}"
TSE="${TSE:-$HOME/cocajolaoffical/town-story-engine}"
PY=/opt/tse311/bin/python
CLIP="$TSE/bounce/clips/$NOM"
[ -x "$PY" ] && [ -d "$TSE" ] || bash "$ICI/installer-roblox.sh"

mkdir -p "$CLIP/audio"
[ -f "$CLIP/story.py" ] || (cd "$TSE" && PATH=/opt/tse311/bin:$PATH $PY make_video.py new "$NOM" --text "x." >/dev/null)
python3 "$ICI/plan_outils.py" "$EP/plan.src.json" "$CLIP/plan.json"
[ -z "$VOIX" ] && VOIX=$(python3 -c "import json,sys;print(json.load(open(sys.argv[1])).get('voix','04'))" "$EP/plan.src.json")

# voix (refaite seulement si le plan a changé de texte)
SIG=$(python3 -c "import json,sys,hashlib;p=json.load(open(sys.argv[1]));print(hashlib.md5((' '.join(b['text'] for b in p['beats'])+sys.argv[2]).encode()).hexdigest())" "$EP/plan.src.json" "$VOIX")
if [ "$(cat "$CLIP/fr/.sig" 2>/dev/null)" != "$SIG" ]; then
  rm -rf "$CLIP/fr"
  python3 "$ICI/voix_town.py" "$CLIP" "$VOIX"
  echo "$SIG" > "$CLIP/fr/.sig"
fi

cd "$TSE"
export PATH=/opt/tse311/bin:$PATH
python make_video.py check "$NOM" | tee "$EP/check.txt" | tail -1
grep -q "^0 problem" "$EP/check.txt" || { echo "corrige plan.src.json (voir $EP/check.txt)"; exit 1; }

rm -rf "$CLIP/segs"
python bounce/tools/story_render.py "$CLIP" --res 720x1280 --samples 4 --quality preview --jobs 2 --music-db "${MUSIQUE_DB:-80}"

mkdir -p "$EP/rendu"
ffmpeg -v error -y -i "$CLIP/out.mp4" -vf "scale=1080:1920:flags=lanczos" -c:v libx264 -preset slow -crf 18 \
  -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart "$EP/rendu/$NOM.mp4"
cp "$CLIP/plan.json" "$EP/plan.json"
echo "prêt : $EP/rendu/$NOM.mp4"
