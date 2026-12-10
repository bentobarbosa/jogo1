"""JARVIS — ponto de partida. Rode com:  .venv/bin/python main.py"""
from __future__ import annotations

import logging
import subprocess
import sys
from pathlib import Path

import rumps
from AppKit import (
    NSApplication,
    NSApplicationActivationPolicyAccessory,
    NSEvent,
    NSEventMaskKeyDown,
    NSEventModifierFlagCommand,
    NSEventModifierFlagControl,
    NSEventModifierFlagOption,
    NSEventModifierFlagShift,
)
from PyObjCTools import AppHelper

from jarvis_app import config
from jarvis_app.nucleo import Assistente
from jarvis_app.overlay import Overlay

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(name)s: %(message)s",
    handlers=[logging.FileHandler(config.PASTA_LOGS / "jarvis.log", encoding="utf-8"),
              logging.StreamHandler(sys.stdout)],
)
log = logging.getLogger("jarvis")


class JarvisApp(rumps.App):
    def __init__(self):
        super().__init__("JARVIS", title="◉", quit_button=None)
        self.item_status = rumps.MenuItem("Iniciando…")
        self.item_pausa = rumps.MenuItem("Pausar escuta", callback=self.alternar_pausa)
        self.menu = [
            self.item_status,
            None,
            rumps.MenuItem("Falar com o JARVIS (⌘⇧J)", callback=lambda _: self.assistente.acionar_manual()),
            self.item_pausa,
            rumps.MenuItem("Nova conversa", callback=lambda _: self.assistente.nova_conversa()),
            rumps.MenuItem("Abrir memória e registros", callback=self.abrir_pastas),
            None,
            rumps.MenuItem("Sair", callback=rumps.quit_application),
        ]
        self.overlay = Overlay()
        self.assistente = Assistente(self.overlay, ao_status=self.status)
        self._monitor = None
        # Termina de configurar meio segundo depois que o app abrir
        self._inicio = rumps.Timer(self._depois_de_abrir, 0.5)
        self._inicio.start()

    def _depois_de_abrir(self, timer):
        timer.stop()
        # Sem ícone no Dock: só na barra de menu
        NSApplication.sharedApplication().setActivationPolicy_(NSApplicationActivationPolicyAccessory)
        # A Anthropic também aceita o login feito com "ant auth login" (fica em ~/.config/anthropic)
        tem_login_ant = (Path.home() / ".config" / "anthropic").exists()
        faltando = [n for n, v in (("ANTHROPIC_API_KEY", config.ANTHROPIC_API_KEY or tem_login_ant),
                                   ("PICOVOICE_ACCESS_KEY", config.PICOVOICE_ACCESS_KEY)) if not v]
        if faltando:
            self.status("Faltam chaves no .env")
            rumps.alert("JARVIS", "Faltam estas chaves no arquivo .env:\n" + "\n".join(faltando))
            return
        self._registrar_atalho()
        self.assistente.iniciar()

    def _registrar_atalho(self):
        """Cmd+Shift+J em qualquer app (precisa de permissão de Acessibilidade)."""
        def ao_teclar(evento):
            flags = evento.modifierFlags()
            exigidas = NSEventModifierFlagCommand | NSEventModifierFlagShift
            proibidas = NSEventModifierFlagControl | NSEventModifierFlagOption
            if (flags & exigidas) == exigidas and not (flags & proibidas) \
                    and (evento.charactersIgnoringModifiers() or "").lower() == "j":
                self.assistente.acionar_manual()
        self._monitor = NSEvent.addGlobalMonitorForEventsMatchingMask_handler_(NSEventMaskKeyDown, ao_teclar)

    def status(self, texto: str):
        # o menu só pode ser alterado na thread principal
        AppHelper.callAfter(setattr, self.item_status, "title", texto)

    def alternar_pausa(self, item):
        self.assistente.pausado = not self.assistente.pausado
        item.title = "Retomar escuta" if self.assistente.pausado else "Pausar escuta"
        self.title = "◎" if self.assistente.pausado else "◉"
        self.status("Escuta pausada" if self.assistente.pausado else "Ouvindo “Jarvis”")

    def abrir_pastas(self, _):
        subprocess.Popen(["open", str(config.PASTA_DADOS)])
        subprocess.Popen(["open", str(config.PASTA_LOGS)])


if __name__ == "__main__":
    JarvisApp().run()
