"""Voz do JARVIS.

1ª opção: ElevenLabs (voz britânica masculina pré-pronta — não é clone de ator).
Reserva: comando "say" do macOS com a voz "Daniel" (inglês britânico).

Nos dois casos o áudio é tocado aqui mesmo, em pedacinhos, para medirmos o
volume e fazer o círculo pulsar junto com a voz.
"""
from __future__ import annotations

import logging
import re
import subprocess
import tempfile
import threading
import wave
from pathlib import Path

import numpy as np
import requests
import sounddevice as sd

from . import config
from .audio import rms

log = logging.getLogger(__name__)


def limpar_para_fala(texto: str) -> str:
    """Tira marcações de texto (markdown) que soariam estranhas em voz alta."""
    t = re.sub(r"```.*?```", " ", texto, flags=re.DOTALL)
    t = re.sub(r"[*_#`>|]", "", t)
    t = re.sub(r"^\s*[-•]\s+", "", t, flags=re.MULTILINE)
    t = re.sub(r"\[(.*?)\]\((.*?)\)", r"\1", t)   # [texto](link) -> texto
    t = re.sub(r"https?://\S+", "o link", t)
    return re.sub(r"\s+", " ", t).strip()


class Voz:
    def __init__(self, ao_nivel=None):
        self.ao_nivel = ao_nivel or (lambda _n: None)
        self.parar = threading.Event()   # sinaliza para interromper a fala no meio

    def falar(self, texto: str, idioma: str = "pt"):
        texto = limpar_para_fala(texto)
        if not texto:
            return
        self.parar.clear()
        audio = self._elevenlabs(texto) or self._say(texto, idioma)
        if audio is not None:
            self._tocar(*audio)
        self.ao_nivel(0.0)

    def _elevenlabs(self, texto: str):
        if not config.ELEVENLABS_API_KEY:
            return None
        try:
            r = requests.post(
                f"https://api.elevenlabs.io/v1/text-to-speech/{config.ELEVENLABS_VOICE_ID}",
                params={"output_format": "pcm_22050"},   # áudio "cru" 16-bit, 22.050 Hz
                headers={"xi-api-key": config.ELEVENLABS_API_KEY, "Content-Type": "application/json"},
                json={
                    "text": texto,
                    "model_id": config.ELEVENLABS_MODEL,
                    "voice_settings": {"stability": 0.55, "similarity_boost": 0.75, "style": 0.15},
                },
                timeout=30,
            )
            if r.status_code != 200:
                log.warning("ElevenLabs falhou (%s): %s — usando voz do Mac", r.status_code, r.text[:200])
                return None
            return np.frombuffer(r.content, dtype=np.int16), 22050
        except requests.RequestException as e:
            log.warning("ElevenLabs indisponível (%s) — usando voz do Mac", e)
            return None

    def _say(self, texto: str, idioma: str):
        voz = config.VOZ_MAC_PT if idioma == "pt" else config.VOZ_MAC_EN
        with tempfile.TemporaryDirectory() as pasta:
            entrada = Path(pasta) / "texto.txt"
            saida = Path(pasta) / "fala.wav"
            entrada.write_text(texto, encoding="utf-8")
            try:
                subprocess.run(
                    ["say", "-v", voz, "-f", str(entrada), "-o", str(saida), "--data-format=LEI16@22050"],
                    check=True, capture_output=True, timeout=60,
                )
            except subprocess.CalledProcessError:
                # voz não instalada? tenta a voz padrão do sistema
                subprocess.run(["say", "-f", str(entrada), "-o", str(saida), "--data-format=LEI16@22050"],
                               check=True, capture_output=True, timeout=60)
            with wave.open(str(saida), "rb") as w:
                dados = w.readframes(w.getnframes())
                taxa, canais = w.getframerate(), w.getnchannels()
        audio = np.frombuffer(dados, dtype=np.int16)
        if canais > 1:
            audio = audio.reshape(-1, canais)[:, 0]
        return audio, taxa

    def _tocar(self, audio: np.ndarray, taxa: int):
        bloco = taxa // 30   # ~33 ms por pedaço = 30 atualizações do círculo por segundo
        with sd.OutputStream(samplerate=taxa, channels=1, dtype="int16") as saida:
            for i in range(0, len(audio), bloco):
                if self.parar.is_set():
                    break
                pedaco = audio[i:i + bloco]
                self.ao_nivel(min(1.0, rms(pedaco) / 5000.0))
                saida.write(pedaco.reshape(-1, 1))
