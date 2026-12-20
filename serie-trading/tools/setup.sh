#!/usr/bin/env bash
# Installs everything a fresh cloud container needs to produce an episode. Idempotent.
# Tools go to $SERIE_TOOLS (default /opt/serie). Needs network: pypi, npm, github.com, huggingface.co.
#   bash serie-trading/tools/setup.sh
set -euo pipefail
HERE="$(cd "$(dirname "$0")/.." && pwd)"
T="${SERIE_TOOLS:-/opt/serie}"
mkdir -p "$T"

# 1. Remotion project deps
if [ ! -d "$HERE/video/node_modules/remotion" ]; then
  (cd "$HERE/video" && npm ci --no-audit --no-fund)
fi

# 2. Python venv: Chatterbox (voices), faster-whisper (word timings), librosa (checks)
if [ ! -x "$T/venv/bin/python" ] || ! "$T/venv/bin/python" -c "import chatterbox, faster_whisper" 2>/dev/null; then
  python3 -m venv "$T/venv"
  "$T/venv/bin/pip" install -q --upgrade pip
  "$T/venv/bin/pip" install -q chatterbox-tts faster-whisper "setuptools<81"
fi

# 3. Rhubarb Lip Sync (mouth shapes)
if [ ! -x "$T/rhubarb/rhubarb" ]; then
  curl -fsSL -o "$T/rhubarb.zip" https://github.com/DanielSWolf/rhubarb-lip-sync/releases/download/v1.13.0/Rhubarb-Lip-Sync-1.13.0-Linux.zip
  (cd "$T" && python3 -c "import zipfile;zipfile.ZipFile('rhubarb.zip').extractall('.')" && rm -rf rhubarb && mv Rhubarb-Lip-Sync-1.13.0-Linux rhubarb && chmod +x rhubarb/rhubarb && rm rhubarb.zip)
fi

# 4. faster-whisper "small" model (plain HTTPS from the HF CDN; the xet client is blocked)
W="$T/fw-small"
mkdir -p "$W"
for f in config.json model.bin tokenizer.json vocabulary.txt; do
  [ -s "$W/$f" ] || curl -fsSL -o "$W/$f" "https://huggingface.co/Systran/faster-whisper-small/resolve/main/$f"
done

# 5. Chatterbox weights (downloaded once into the HF cache)
HF_HUB_DISABLE_XET=1 "$T/venv/bin/python" - <<'EOF'
from huggingface_hub import snapshot_download
snapshot_download('ResembleAI/chatterbox', allow_patterns=['ve.pt', 't3_mtl23ls_v2.safetensors', 's3gen.pt', 'grapheme_mtl_merged_expanded_v1.json', 'conds.pt', 'Cangjie5_TC.json'])
print('chatterbox weights ok')
EOF

echo "setup ok -> $T"
