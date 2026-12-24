#!/usr/bin/env bash
# One entry point for every production step of an episode (see serie/RUNBOOK.md).
#   bash tools/produce.sh voices [takes] [ids]   Chatterbox takes for sound/lines.json -> sound/cb/*.wav
#   bash tools/produce.sh guess                  temporary timeline (estimated times) to work on the pictures while the voices record
#   bash tools/produce.sh timeline               line files + word timings + lip-sync -> video/src/data/timeline.json
#   bash tools/produce.sh mix                    SFX (video/src/episode/beats.ts) + room tone, -14 LUFS -> video/public/audio/mix.wav
#   bash tools/produce.sh hear [file]            listens to the mix without the script: every line must be understood (40 s)
#   bash tools/produce.sh stills <dir> <t...>    check frames (seconds, or a range 45.1..45.4 = every image) as PNG + sheet.png
#   bash tools/produce.sh strip <mp4> <dir>      gestures: the scene at 10 images/s and the panel at 5, 56 images per sheet
#   bash tools/produce.sh draft <dir>            half-size render + sheets at 2 images/s and around every cut + automatic checks (tools/qa.py)
#   bash tools/produce.sh render <episode_dir>   full render + TikTok export + .srt + checks into <episode_dir> (FRAMES=0-119 for a quick test)
#   bash tools/produce.sh lock                   verify the locked mentor (look, voice, CTA) is unchanged
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
T="${SERIE_TOOLS:-/opt/serie}"
PY="$T/venv/bin/python"
cd "$ROOT"
step="${1:-}"; shift || true

case "$step" in
voices)
  HF_HUB_DISABLE_XET=1 "$PY" tools/cb_voice.py "${1:-3}" ${2:-} 2>&1 | grep -E "^(l|cta)[0-9a-z]* take|done|Error|Traceback" ;;
guess)
  python3 tools/guess_timeline.py ;;
timeline)
  "$PY" tools/voice.py 2>&1 | grep -vE "Warning|warn\(" ;;
mix)
  (cd video && node cues.mjs)
  python3 tools/sfx.py video
  A=video/public/audio
  ffmpeg -loglevel error -y -i $A/mix_raw.wav -af "volume=8dB,alimiter=limit=0.7:attack=1:release=50:level=disabled" -c:a pcm_s16le $A/lim.wav
  read -r i tp lra th off < <(ffmpeg -hide_banner -i $A/lim.wav -af loudnorm=I=-14:TP=-1.5:print_format=json -f null - 2>&1 | sed -n '/{/,/}/p' |
    python3 -c "import json,sys;j=json.load(sys.stdin);print(j['input_i'],j['input_tp'],j['input_lra'],j['input_thresh'],j['target_offset'])")
  ffmpeg -loglevel error -y -i $A/lim.wav -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$i:measured_TP=$tp:measured_LRA=$lra:measured_thresh=$th:offset=$off:linear=true,aresample=48000" -ac 2 -c:a pcm_s16le $A/mix.wav
  # loudnorm can stop short of its target (0.9 dB under it on an episode made of short lines): a plain gain does the rest
  read -r g < <(ffmpeg -hide_banner -i $A/mix.wav -af loudnorm=I=-14:TP=-1.5:print_format=json -f null - 2>&1 | sed -n '/{/,/}/p' |
    python3 -c "import json,sys;j=json.load(sys.stdin);print(round(min(-14-float(j['input_i']),-1.5-float(j['input_tp'])),2))")
  ffmpeg -loglevel error -y -i $A/mix.wav -af "volume=${g}dB" -c:a pcm_s16le $A/gain.wav && mv $A/gain.wav $A/mix.wav
  rm -f $A/lim.wav $A/mix_raw.wav
  ffmpeg -hide_banner -i $A/mix.wav -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|Peak):" ;;
hear)
  "$PY" tools/hear.py "$@" 2>/dev/null ;;
stills)
  mkdir -p "$1"; out="$(cd "$1" && pwd)"; shift
  (cd video && node stills.mjs "$out" "$@" 2>/dev/null | tail -1)
  ffmpeg -loglevel error -y -pattern_type glob -i "$out/t*.png" -vf "scale=270:-1,tile=6x2" -frames:v 1 "$out/sheet.png"
  echo "sheet: $out/sheet.png" ;;
strip)
  mkdir -p "$2"; out="$(cd "$2" && pwd)"; rm -f "$out"/scene_*.png "$out"/panel_*.png
  ffmpeg -loglevel error -y -i "$1" -vf "fps=10,crop=iw:ih*900/1920:0:0,scale=288:-1,tile=8x7:padding=3:color=white" "$out/scene_%02d.png" &
  ffmpeg -loglevel error -y -i "$1" -vf "fps=5,crop=iw:ih*760/1920:0:ih*760/1920,scale=288:-1,tile=8x7:padding=3:color=white" "$out/panel_%02d.png"
  wait; ls "$out"/*.png ;;
draft)
  mkdir -p "$1"; out="$(cd "$1" && pwd)"; rm -f "$out"/sheet_*.png "$out"/moments_*.png
  (cd video && npx tsc --noEmit && node cues.mjs && npx remotion render src/index.ts Episode "$out/draft.mp4" --codec h264 --crf 24 --scale 0.5 --concurrency 4 2>&1 | tail -1)
  ffmpeg -loglevel error -y -i "$out/draft.mp4" -vf "fps=2,scale=270:-1,tile=7x2" "$out/sheet_%d.png" &
  python3 tools/moments.py "$out/draft.mp4" "$out" &
  python3 tools/qa.py "$out/draft.mp4" "$out/qa.json" || true
  (cd video && node hands.mjs) || true
  wait; ls "$out"/sheet_*.png "$out"/moments_*.png ;;
render)
  ep="$1"; mkdir -p "$ep"
  # REUSE=1 keeps the last full render (video/out/episode.mp4) and only redoes the export and the checks
  [ -n "${REUSE:-}" ] || (cd video && npx tsc --noEmit && npx remotion render src/index.ts Episode out/episode.mp4 ${FRAMES:+--frames=$FRAMES} --codec h264 --jpeg-quality 100 --crf 12 --audio-codec aac --audio-bitrate 192k --concurrency 4 2>&1 | tail -1)
  name="$(basename "$ep")"
  # Remotion writes full-range BT.601: convert the values, not only the labels, or greens and reds shift
  ffmpeg -loglevel error -y -i video/out/episode.mp4 -vf "scale=in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int+full_chroma_inp,format=yuv420p" \
    -c:v libx264 -preset slow -crf 20 -profile:v high -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a copy -movflags +faststart "$ep/$name.mp4"
  python3 - "$ep/$name.srt" <<'EOF'
import json, sys
tl = json.load(open('video/src/data/timeline.json'))
f = lambda t: '%02d:%02d:%02d,%03d' % (t // 3600, t % 3600 // 60, int(t % 60), round(t % 1 * 1000) % 1000)
open(sys.argv[1], 'w').write('\n'.join(f"{i}\n{f(l['start'])} --> {f(l['end'])}\n{l['text']}\n" for i, l in enumerate(tl['lines'], 1)))
EOF
  dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$ep/$name.mp4")
  lufs=$(ffmpeg -hide_banner -i "$ep/$name.mp4" -af ebur128 -f null - 2>&1 | grep -E "^\s+I:" | awk '{print $2}')
  frz=$(ffmpeg -hide_banner -i "$ep/$name.mp4" -vf "freezedetect=n=0.001:d=2.5" -an -f null - 2>&1 | grep -c freeze_start || true)
  ffmpeg -loglevel error -y -i "$ep/$name.mp4" -vf "fps=12/$(printf '%.0f' "$dur"),scale=180:-1,tile=6x2" -frames:v 1 "$ep/contact.png"
  (cd video && node cues.mjs >/dev/null)
  python3 tools/qa.py "$ep/$name.mp4" "$ep/qa.json" || true
  python3 - "$ep" "$dur" "$lufs" "$frz" <<'EOF'
import json, os, sys
ep, dur, lufs, frz = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), int(sys.argv[4])
qa = json.load(open(f'{ep}/qa.json')); os.remove(f'{ep}/qa.json')
d = {'duration': round(dur, 2), 'lufs': lufs, 'freezes_over_2_5s': frz, 'qa': qa}
json.dump(d, open(f'{ep}/checks.json', 'w'), ensure_ascii=False, indent=1)
print(json.dumps({k: d[k] for k in ('duration', 'lufs', 'freezes_over_2_5s')}), '| qa ok' if qa['ok'] else '| QA EN ÉCHEC')
EOF
  # keep the episode's sources next to its video, so any episode can be rebuilt later
  mkdir -p "$ep/src"
  cp script.md sound/lines.json sound/sfx.json video/src/data/timeline.json video/src/episode/*.ts* "$ep/src/"
  [ -f facts.md ] && cp facts.md "$ep/src/" || true
  ls -la "$ep" ;;
lock)
  python3 tools/check_lock.py ;;
*)
  sed -n 2,12p "$0"; exit 1 ;;
esac
