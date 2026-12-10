"""Configurações e segredos.

As chaves são lidas, nesta ordem:
  1. do arquivo .env (na pasta do projeto) ou de variáveis de ambiente;
  2. do Keychain do macOS (serviço "jarvis"), se não estiverem no .env.
Nenhuma chave fica escrita no código.
"""
from __future__ import annotations

import os
import subprocess
from pathlib import Path

from dotenv import load_dotenv

PASTA_PROJETO = Path(__file__).resolve().parent.parent
load_dotenv(PASTA_PROJETO / ".env", override=True)  # o .env tem prioridade

# Onde o JARVIS guarda memória e registros (fora do repositório Git)
PASTA_DADOS = Path.home() / "Library" / "Application Support" / "Jarvis"
PASTA_DADOS.mkdir(parents=True, exist_ok=True)
PASTA_LOGS = Path.home() / "Library" / "Logs" / "Jarvis"
PASTA_LOGS.mkdir(parents=True, exist_ok=True)


def _do_keychain(nome: str) -> str | None:
    """Lê um segredo do Keychain: security add-generic-password -s jarvis -a NOME -w VALOR"""
    try:
        r = subprocess.run(
            ["security", "find-generic-password", "-s", "jarvis", "-a", nome, "-w"],
            capture_output=True, text=True, timeout=5,
        )
        valor = r.stdout.strip()
        return valor or None
    except (OSError, subprocess.SubprocessError):
        return None


def segredo(nome: str) -> str | None:
    valor = os.environ.get(nome, "").strip()
    return valor or _do_keychain(nome)


def opcao(nome: str, padrao: str) -> str:
    return os.environ.get(nome, "").strip() or padrao


ANTHROPIC_API_KEY = segredo("ANTHROPIC_API_KEY")
PICOVOICE_ACCESS_KEY = segredo("PICOVOICE_ACCESS_KEY")
ELEVENLABS_API_KEY = segredo("ELEVENLABS_API_KEY")

# Disponibiliza a chave para o SDK da Anthropic, que a lê do ambiente.
# Sem chave, removemos a variável: um valor VAZIO impediria o SDK de usar o
# login feito com "ant auth login".
if ANTHROPIC_API_KEY:
    os.environ["ANTHROPIC_API_KEY"] = ANTHROPIC_API_KEY
else:
    os.environ.pop("ANTHROPIC_API_KEY", None)

ELEVENLABS_VOICE_ID = opcao("ELEVENLABS_VOICE_ID", "onwK4e9ZLuTAKqWW03F9")
ELEVENLABS_MODEL = opcao("ELEVENLABS_MODEL", "eleven_multilingual_v2")
VOZ_MAC_EN = opcao("VOZ_MAC_EN", "Daniel")
VOZ_MAC_PT = opcao("VOZ_MAC_PT", "Luciana")

CLAUDE_MODEL = opcao("JARVIS_MODELO", "claude-opus-5-5")
CLAUDE_EFFORT = opcao("JARVIS_ESFORCO", "low")
WHISPER_MODEL = opcao("WHISPER_MODEL", "small")
CIDADE = opcao("CIDADE", "São Paulo")
SENSIBILIDADE_JARVIS = float(opcao("SENSIBILIDADE_JARVIS", "0.6"))

# Depois de quantos minutos parado o JARVIS começa uma conversa nova
MINUTOS_PARA_NOVA_CONVERSA = int(opcao("MINUTOS_PARA_NOVA_CONVERSA", "15"))
