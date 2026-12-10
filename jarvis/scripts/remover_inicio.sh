#!/bin/bash
# Desfaz a Etapa 8: o JARVIS deixa de abrir sozinho.
ROTULO="com.jarvis.assistente"
launchctl bootout "gui/$(id -u)/$ROTULO" 2>/dev/null || true
rm -f "$HOME/Library/LaunchAgents/$ROTULO.plist"
echo "✅ Removido do início automático."
