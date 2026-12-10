#!/bin/bash
# Opcional: guarda as chaves no Keychain do macOS em vez do arquivo .env.
# Ele pergunta cada chave (o que você digita não aparece na tela).
for NOME in ANTHROPIC_API_KEY PICOVOICE_ACCESS_KEY ELEVENLABS_API_KEY; do
  read -r -s -p "Cole a $NOME (Enter para pular): " VALOR; echo
  if [ -n "$VALOR" ]; then
    security add-generic-password -U -s jarvis -a "$NOME" -w "$VALOR"
    echo "  ✅ $NOME guardada no Keychain."
  fi
done
echo "Pronto. Pode apagar essas linhas do .env (deixe-as vazias)."
