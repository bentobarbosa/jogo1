#!/bin/bash
# Instala o JARVIS: cria o ambiente Python (.venv) e baixa as bibliotecas.
set -e
cd "$(dirname "$0")/.."

PY=""
for c in python3.12 python3.13 python3.11 python3; do
  if command -v "$c" >/dev/null 2>&1; then PY="$c"; break; fi
done
if [ -z "$PY" ]; then
  echo "❌ Python 3 não encontrado. Rode: brew install python@3.12"; exit 1
fi
"$PY" -c 'import sys; assert sys.version_info >= (3, 10), "Preciso de Python 3.10 ou mais novo"' \
  || { echo "❌ Python antigo. Rode: brew install python@3.12"; exit 1; }

echo "➡️  Usando $($PY --version)"
[ -d .venv ] || "$PY" -m venv .venv
.venv/bin/pip install --upgrade pip >/dev/null
.venv/bin/pip install -r requirements.txt

if [ ! -f .env ]; then
  cp .env.exemplo .env
  echo "📝 Criei o arquivo .env — abra-o e cole suas chaves:  open -e .env"
fi
echo "✅ Instalação concluída. Teste com:  .venv/bin/python testar.py chaves"
