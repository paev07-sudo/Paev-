#!/usr/bin/env bash
# Installs the trading engines used by .claude/skills, at reviewed commits, outside the repository.
set -euo pipefail
V="${TRADING_VENV:-$HOME/.venvs/trading}"; HV="${HYPERVIEW_VENV:-$HOME/.venvs/hyperview}"
gh() { echo "https://github.com/$1/archive/$2.tar.gz"; }
DB=758bf5c03b02af33832c2c58384a7a6c6a2c9e54
LOB=50b9583e2beb1856786fc8d674bd5ec72a92f65d
[ -x "$V/bin/python" ] || uv venv -q --python 3.13 "$V"
[ -x "$HV/bin/python" ] || uv venv -q --python 3.13 "$HV"
uv pip install -q --python "$V/bin/python" \
  "trading-skills @ $(gh staskh/trading_skills 2d4a8efac70fedc5d7242a3072be25a3400dfaaf)" \
  "defeatbeta-api @ $(gh defeat-beta/defeatbeta-api $DB)" \
  "defeatbeta-mcp @ $(gh defeat-beta/defeatbeta-api $DB)#subdirectory=mcp" \
  "finvizfinance @ $(gh lit26/finvizfinance 881674582fd8a61bb688e2eb5fa90bac9803a285)" \
  "fast-trade @ $(gh jrmeier/fast-trade 49ae761633e43be8735c3b05dfbdd47bca55d701)" \
  "qis @ $(gh ArturSepp/QuantInvestStrats c88c2be61fe92c413b0f36c63160c33e4895f10f)"
uv pip install -q --python "$HV/bin/python" \
  "hyperview-backtest @ $(gh TreborNamor/TradingView-Machine-Learning-GUI feb2021b600d4655941a8f48ee04af24f48d9414)"
curl -fsSL "https://raw.githubusercontent.com/Crypto-toolbox/HFT-Orderbook/$LOB/lob.py" \
  -o "$("$V/bin/python" -c 'import site; print(site.getsitepackages()[0])')/lob.py"
if command -v go >/dev/null; then
  D=$(mktemp -d); trap 'rm -rf "$D"' EXIT
  curl -fsSL "$(gh cinar/indicator b818d8d76136c8dff9842fd972a3d9e0802bf45e)" | tar xz -C "$D" --strip-components=1
  (cd "$D" && go build -o "$V/bin/" ./cmd/...)
else echo "go not found: indicator-backtest skipped" >&2; fi
echo "Trading environment ready: $V"
