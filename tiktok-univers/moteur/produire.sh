#!/usr/bin/env bash
# Produit un épisode complet à partir de son story.json.
#   moteur/produire.sh episodes/NNN-titre            -> episodes/NNN-titre/rendu/NNN-titre.mp4
# Étapes : voix -> rendu 3D (morceaux en parallèle) -> bruitages + musique + mixage -> assemblage final.
# Variables : ENGINE (dossier engine/ de 3d-video-studio), CHATTERBOX_PY, JOBS (rendus parallèles, défaut 3), FPS.
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
EP="$(cd "$1" && pwd)"
NAME="$(basename "$EP")"
ENGINE="${ENGINE:-}"
for c in "$ENGINE" "$HOME/3d-video-studio/engine" "/home/user/codewithsiddique-04/3d-video-studio/engine" "$HERE/../../../3d-video-studio/engine"; do
  [ -n "$c" ] && [ -f "$c/film.mjs" ] && ENGINE="$(cd "$c" && pwd)" && break
done
[ -f "$ENGINE/film.mjs" ] || { echo "moteur 3d-video-studio introuvable (ENGINE=...)"; exit 1; }
JOBS="${JOBS:-3}"
export GL="${GL:-swiftshader}" HF_HUB_DISABLE_XET=1
mkdir -p "$EP/audio" "$EP/rendu"
cp "$HERE/projet/video.js" "$EP/video.js"
cp "$HERE/projet/index.html" "$EP/index.html"

echo "== 1/4 voix"
[ -f "$EP/audio/vo.words.json" ] && [ "$EP/audio/vo.words.json" -nt "$EP/story.json" ] || python3 "$HERE/voix.py" "$EP"

echo "== 2/4 rendu 3D"
DUR=$(node -e "const w=require('$EP/audio/vo.words.json');const s=require('$EP/story.json');console.log((s.fin??(w[w.length-1].e+(s.carton?3.5:1.6))).toFixed(2))")
echo "durée ${DUR}s, ${JOBS} morceaux"
rm -f "$EP"/rendu/part*.mp4
pids=()
for ((k=0; k<JOBS; k++)); do
  t0=$(python3 -c "print(round($DUR*$k/$JOBS,3))"); t1=$(python3 -c "print(round($DUR*($k+1)/$JOBS,3))")
  ( cd "$ENGINE" && node film.mjs render "$EP" "$EP/rendu/part$k.mp4" "$t0" "$t1" > "$EP/rendu/part$k.log" 2>&1 ) &
  pids+=($!)
done
for p in "${pids[@]}"; do wait "$p"; done
: > "$EP/rendu/parts.txt"
for ((k=0; k<JOBS; k++)); do echo "file 'part$k.mp4'" >> "$EP/rendu/parts.txt"; done
ffmpeg -v error -y -f concat -safe 0 -i "$EP/rendu/parts.txt" -c copy "$EP/rendu/image.mp4"

echo "== 3/4 son"
( cd "$ENGINE" && node film.mjs cues "$EP" > "$EP/rendu/cues.log" 2>&1 )
python3 "$HERE/mixer.py" "$EP" "$ENGINE"

echo "== 4/4 assemblage"
OUT="$EP/rendu/$NAME.mp4"
ffmpeg -v error -y -i "$EP/rendu/image.mp4" -i "$EP/audio/mix.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart "$OUT"
ffprobe -v error -show_entries format=duration,size -of default=nw=1 "$OUT"
echo "OK $OUT"
