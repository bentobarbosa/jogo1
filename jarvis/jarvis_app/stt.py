"""Transcrição de fala para texto com Whisper (roda no seu Mac, sem internet).

Usamos o "faster-whisper": é gratuito, entende português e inglês e detecta
sozinho qual dos dois você falou. Na primeira execução ele baixa o modelo
(~500 MB para o "small").
"""
from __future__ import annotations

import logging
import re

import numpy as np
from faster_whisper import WhisperModel

from . import config

log = logging.getLogger(__name__)

# Frases que o Whisper às vezes "inventa" quando só há silêncio ou ruído
ALUCINACOES = {
    "obrigado.", "obrigada.", "legendas pela comunidade amara.org",
    "thank you.", "thanks for watching!", "you", "tchau.", "...",
}


class Transcritor:
    def __init__(self):
        log.info("Carregando Whisper (%s)...", config.WHISPER_MODEL)
        self.modelo = WhisperModel(config.WHISPER_MODEL, device="cpu", compute_type="int8")

    def _rodar(self, audio: np.ndarray, idioma: str | None):
        segmentos, info = self.modelo.transcribe(
            audio, language=idioma, beam_size=1, vad_filter=True,
            initial_prompt="Jarvis.",
        )
        texto = " ".join(s.text.strip() for s in segmentos).strip()
        return texto, info.language

    def transcrever(self, audio_int16: np.ndarray) -> tuple[str, str]:
        """Retorna (texto, idioma) com idioma "pt" ou "en"."""
        audio = audio_int16.astype(np.float32) / 32768.0
        texto, idioma = self._rodar(audio, None)
        if idioma not in ("pt", "en"):          # só aceitamos português ou inglês
            texto, _ = self._rodar(audio, "pt")
            idioma = "pt"
        if texto.lower().strip() in ALUCINACOES:
            texto = ""
        log.info("Transcrito [%s]: %s", idioma, texto)
        return texto, idioma


def sem_palavra_jarvis(texto: str) -> str:
    """Remove 'Jarvis' e pontuação para ver se sobrou algum pedido."""
    t = re.sub(r"\bjarvis\b", " ", texto, flags=re.IGNORECASE)
    return re.sub(r"[^\w\s]", " ", t).strip()


SIM = re.compile(
    r"\b(sim|pode|claro|manda|envia|enviar|confirmo|confirmado|ok|okay|isso|positivo|"
    r"com certeza|faz|faça|pode sim|yes|yeah|yep|sure|go ahead|do it|confirm)\b",
    re.IGNORECASE,
)
NAO = re.compile(r"\b(n[ãa]o|cancela|cancelar|espera|pare|no|nope|don'?t|cancel|stop)\b", re.IGNORECASE)


def eh_sim(texto: str) -> bool:
    """Interpreta a resposta a uma confirmação. Na dúvida, é NÃO."""
    return bool(SIM.search(texto)) and not NAO.search(texto)
