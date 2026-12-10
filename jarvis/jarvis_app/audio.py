"""Microfone: escuta contínua e gravação da sua frase até você parar de falar."""
from __future__ import annotations

import collections
import subprocess

import numpy as np
from pvrecorder import PvRecorder

TAXA = 16000  # amostras por segundo (o que o Porcupine e o Whisper esperam)


def rms(frame: np.ndarray) -> float:
    """Volume de um pedaço de áudio (raiz da média dos quadrados)."""
    if frame.size == 0:
        return 0.0
    return float(np.sqrt(np.mean(frame.astype(np.float32) ** 2)))


def som(nome: str = "Tink"):
    """Toca um som do sistema sem travar (Tink, Pop, Glass, Morse...)."""
    subprocess.Popen(["afplay", f"/System/Library/Sounds/{nome}.aiff"])


class Microfone:
    """Envolve o PvRecorder e guarda os últimos ~1,5 s de áudio.

    Esse "pré-buffer" permite entender frases como "Bom dia, Jarvis", em que
    o pedido vem ANTES da palavra de ativação.
    """

    def __init__(self, tamanho_quadro: int, segundos_antes: float = 1.5):
        self.tamanho_quadro = tamanho_quadro
        self._rec = PvRecorder(frame_length=tamanho_quadro)
        self._ligado = False
        n = int(segundos_antes * TAXA / tamanho_quadro)
        self.antes = collections.deque(maxlen=n)
        self.ruido = 300.0  # estimativa do barulho de fundo do ambiente

    def ligar(self):
        if not self._ligado:
            self._rec.start()
            self._ligado = True

    def desligar(self):
        if self._ligado:
            self._rec.stop()
            self._ligado = False
            self.antes.clear()

    def ler(self) -> np.ndarray:
        quadro = np.array(self._rec.read(), dtype=np.int16)
        self.antes.append(quadro)
        return quadro

    def atualizar_ruido(self, quadro: np.ndarray):
        # média móvel lenta: só aprende o ruído quando ninguém está falando
        self.ruido = 0.98 * self.ruido + 0.02 * rms(quadro)

    def pre_buffer(self) -> np.ndarray:
        return np.concatenate(list(self.antes)) if self.antes else np.zeros(0, np.int16)

    def gravar_fala(self, ao_nivel=None, espera_max=6.0, silencio_fim=1.2, duracao_max=30.0):
        """Grava até detectar ~1,2 s de silêncio depois que você começou a falar.

        Retorna (audio, falou). `falou` é False se você não disse nada a tempo.
        """
        limiar = max(450.0, self.ruido * 2.8)
        seg_por_quadro = self.tamanho_quadro / TAXA
        quadros, falou, silencio, decorrido = [], False, 0.0, 0.0
        while True:
            q = self.ler()
            quadros.append(q)
            v = rms(q)
            if ao_nivel:
                ao_nivel(min(1.0, v / 4000.0))
            decorrido += seg_por_quadro
            if v > limiar:
                falou, silencio = True, 0.0
            elif falou:
                silencio += seg_por_quadro
            if falou and silencio >= silencio_fim:
                break
            if not falou and decorrido >= espera_max:
                break
            if decorrido >= duracao_max:
                break
        return np.concatenate(quadros), falou

    def fechar(self):
        self.desligar()
        self._rec.delete()

