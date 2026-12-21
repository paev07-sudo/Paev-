#!/usr/bin/env bash
# Produit un épisode du moteur « blocs » de bout en bout. Relançable : chaque étape déjà faite est sautée.
#   bash tiktok-univers/moteur/blocs/produire.sh <dossier episode> [jobs]
# Étapes : voix (voix.py) -> images (rendu.mjs, reprend où il s'était arrêté) -> bande-son (son.py) -> vidéo 1080x1920 30 i/s.
set -euo pipefail
ICI="$(cd "$(dirname "$0")" && pwd)"; EP="$(cd "$1" && pwd)"; J="${2:-3}"; NOM="$(basename "$EP")"; R="$EP/rendu"; mkdir -p "$R"
if [ ! -f "$EP/voix.wav" ] || [ "$EP/texte.txt" -nt "$EP/voix.wav" ]; then python3 "$ICI/voix.py" "$EP"; fi
# les images dépendent de la mise en scène et du calage : si l'un change, on repart de zéro
# (la liste « sons » n'y change rien ; GARDER=1 garde les images existantes : utile après avoir effacé à la main celles d'un plan corrigé)
CLE="$({ awk '/^  sons: \{/{x=1} !x{print} x&&/^  \},?$/{x=0}' "$EP/episode.js"; cat "$EP/timings.json" "$ICI"/src/*.js; } | md5sum | cut -c1-12)"
if [ -n "${GARDER:-}" ]; then echo "$CLE" > "$R/images.cle"; fi
if [ "$(cat "$R/images.cle" 2>/dev/null || true)" != "$CLE" ]; then rm -rf "$R/images"; echo "$CLE" > "$R/images.cle"; fi
for essai in 1 2 3; do node "$ICI/rendu.mjs" "$EP" rendu --jobs "$J" && break; [ "$essai" = 3 ] && exit 1; sleep 3; done
python3 "$ICI/son.py" "$EP"
ffmpeg -v error -y -framerate 30 -i "$R/images/%05d.jpg" -i "$R/son.wav" -vf "scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p" -c:v libx264 -profile:v high -preset slow -crf 17 -maxrate 16M -bufsize 32M -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv -c:a aac -b:a 192k -shortest -movflags +faststart "$R/$NOM.mp4"
ffmpeg -v error -y -i "$R/$NOM.mp4" -c:v libx264 -profile:v high -preset slow -crf 23 -maxrate 6M -bufsize 12M -c:a copy -movflags +faststart "$R/$NOM-leger.mp4"
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames,duration -of csv=p=0 "$R/$NOM.mp4"; ls -la "$R/$NOM.mp4" "$R/$NOM-leger.mp4" | awk '{print $5, $9}'
echo "TERMINE $NOM"
