"""Núcleo: junta microfone, palavra "Jarvis", círculo, transcrição, cérebro e voz.

Roda numa thread separada para não travar a barra de menu.
"""
from __future__ import annotations

import logging
import threading
import time

import numpy as np
import pvporcupine

from . import config
from .audio import Microfone, som
from .cerebro import Cerebro
from .stt import Transcritor, eh_sim, sem_palavra_jarvis
from .tts import Voz

log = logging.getLogger(__name__)


class Assistente:
    def __init__(self, overlay, ao_status=lambda _t: None):
        self.overlay = overlay
        self.ao_status = ao_status
        self.voz = Voz(ao_nivel=overlay.definir_nivel)
        self.acionar = threading.Event()   # atalho de teclado / menu
        self.pausado = False
        self.ocupado = False
        self.cerebro: Cerebro | None = None

    # ------------------------------------------------------------ controles
    def iniciar(self):
        threading.Thread(target=self._rodar, name="jarvis", daemon=True).start()

    def acionar_manual(self):
        """Cmd+Shift+J: começa a ouvir; se ele estiver falando, interrompe."""
        if self.ocupado:
            self.voz.parar.set()
        else:
            self.acionar.set()

    def nova_conversa(self):
        if self.cerebro:
            self.cerebro.nova_conversa()

    # ------------------------------------------------------------ laço principal
    def _rodar(self):
        try:
            self.ao_status("Carregando modelos…")
            self.cerebro = Cerebro()
            self.transcritor = Transcritor()
            porcupine = pvporcupine.create(
                access_key=config.PICOVOICE_ACCESS_KEY,
                keywords=["jarvis"],
                sensitivities=[config.SENSIBILIDADE_JARVIS],
            )
            self.mic = Microfone(porcupine.frame_length)
        except Exception as e:
            log.exception("Falha ao iniciar")
            self.ao_status(f"Erro ao iniciar: {e}")
            return

        self.ao_status("Ouvindo “Jarvis”")
        log.info("Pronto. Diga 'Jarvis'.")
        while True:
            try:
                if self.pausado:
                    self.mic.desligar()           # microfone realmente desligado
                    if self.acionar.wait(0.3):
                        self.acionar.clear()
                        self.mic.ligar()
                        self._interagir(pre_buffer=False)
                    continue
                self.mic.ligar()
                quadro = self.mic.ler()
                if porcupine.process(quadro) >= 0:
                    log.info("Palavra 'Jarvis' detectada")
                    self._interagir(pre_buffer=True)
                elif self.acionar.is_set():
                    self.acionar.clear()
                    self._interagir(pre_buffer=False)
                else:
                    self.mic.atualizar_ruido(quadro)
            except Exception:
                log.exception("Erro no laço principal")
                self.overlay.esconder()
                time.sleep(1)

    # ------------------------------------------------------------ uma conversa
    def _interagir(self, pre_buffer: bool):
        self.ocupado = True
        antes = self.mic.pre_buffer() if pre_buffer else None
        try:
            self.overlay.mostrar("ouvindo")
            som("Tink")
            for turno in range(5):   # até 5 trocas seguidas sem repetir "Jarvis"
                audio, falou = self.mic.gravar_fala(ao_nivel=self.overlay.definir_nivel)
                self.mic.desligar()
                self.overlay.definir_estado("pensando")

                if turno == 0 and antes is not None and antes.size:
                    audio = np.concatenate([antes, audio])
                    if not falou:
                        # Talvez o pedido veio antes do nome: "Bom dia, Jarvis"
                        texto, idioma = self.transcritor.transcrever(antes)
                        if len(sem_palavra_jarvis(texto)) < 3:
                            return
                        falou = True
                if not falou:
                    return

                texto, idioma = self.transcritor.transcrever(audio)
                if not sem_palavra_jarvis(texto):
                    return
                self.ao_status(f"Você: {texto[:40]}")

                resposta = self.cerebro.responder(
                    texto, idioma,
                    falar=lambda t, i=idioma: self._falar(t, i),
                    confirmar=lambda f, i=idioma: self._confirmar(f, i),
                )
                if not resposta.rstrip().endswith("?") or self.voz.parar.is_set():
                    return
                # Ele fez uma pergunta: reabre o microfone sem precisar dizer "Jarvis"
                self.mic.ligar()
                self.overlay.definir_estado("ouvindo")
                som("Pop")
        finally:
            self.overlay.esconder()
            self.mic.ligar()
            self.ocupado = False
            self.ao_status("Ouvindo “Jarvis”" if not self.pausado else "Escuta pausada")

    def _falar(self, texto: str, idioma: str):
        self.overlay.definir_estado("falando")
        self.voz.falar(texto, idioma)
        self.overlay.definir_estado("pensando")

    def _confirmar(self, frase: str, idioma: str) -> bool:
        self._falar(frase, idioma)
        self.mic.ligar()
        self.overlay.definir_estado("ouvindo")
        audio, falou = self.mic.gravar_fala(ao_nivel=self.overlay.definir_nivel, espera_max=5.0)
        self.mic.desligar()
        self.overlay.definir_estado("pensando")
        if not falou:
            return False
        texto, _ = self.transcritor.transcrever(audio)
        ok = eh_sim(texto)
        log.info("Confirmação '%s' -> %s", texto, ok)
        return ok
