#!/bin/bash
# Etapa 8: faz o JARVIS abrir sozinho quando você entra no Mac (LaunchAgent).
set -e
cd "$(dirname "$0")/.."
PASTA="$(pwd)"
ROTULO="com.jarvis.assistente"
PLIST="$HOME/Library/LaunchAgents/$ROTULO.plist"
mkdir -p "$HOME/Library/LaunchAgents" "$HOME/Library/Logs/Jarvis"

cat > "$PLIST" <<PL
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key><string>$ROTULO</string>
  <key>ProgramArguments</key>
  <array>
    <string>$PASTA/.venv/bin/python</string>
    <string>$PASTA/main.py</string>
  </array>
  <key>WorkingDirectory</key><string>$PASTA</string>
  <key>RunAtLoad</key><true/>
  <key>KeepAlive</key><dict><key>SuccessfulExit</key><false/></dict>
  <key>ProcessType</key><string>Interactive</string>
  <key>StandardOutPath</key><string>$HOME/Library/Logs/Jarvis/saida.log</string>
  <key>StandardErrorPath</key><string>$HOME/Library/Logs/Jarvis/erros.log</string>
</dict>
</plist>
PL

launchctl bootout "gui/$(id -u)/$ROTULO" 2>/dev/null || true
launchctl bootstrap "gui/$(id -u)" "$PLIST"
echo "✅ JARVIS vai iniciar junto com o Mac (e já foi iniciado agora)."
echo "   Para desfazer: ./scripts/remover_inicio.sh"
