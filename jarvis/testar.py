"""Testes por etapa. Rode da pasta do projeto, com o ambiente ativado:

  python testar.py chaves             -> confere se as chaves foram encontradas
  python testar.py circulo            -> Etapa 1a: mostra o círculo por 8 s
  python testar.py jarvis             -> Etapa 1b: avisa toda vez que ouvir "Jarvis"
  python testar.py ouvir              -> Etapa 2a: grava uma frase e transcreve
  python testar.py voz "Olá, senhor"  -> Etapa 2b: fala o texto (ElevenLabs ou Daniel)
  python testar.py conversar          -> Etapa 2c: conversa por texto no terminal
  python testar.py ferramentas        -> lista os poderes disponíveis
  python testar.py ferramenta abrir_app '{"nome": "Calculator"}'   -> Etapas 3-7
"""
from __future__ import annotations

import json
import logging
import math
import sys

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(name)s: %(message)s")


def chaves():
    from pathlib import Path
    from jarvis_app import config
    for nome in ("ANTHROPIC_API_KEY", "PICOVOICE_ACCESS_KEY", "ELEVENLABS_API_KEY"):
        valor = getattr(config, nome)
        situacao = "OK (…" + valor[-4:] + ")" if valor else "FALTANDO"
        if nome == "ANTHROPIC_API_KEY" and not valor and (Path.home() / ".config" / "anthropic").exists():
            situacao = "OK (login pelo navegador: ant auth login)"
        print(f"{nome:22} {situacao}")
    print("ElevenLabs é opcional: sem ela, uso a voz Daniel do macOS.")


def circulo():
    from AppKit import NSApplication, NSApplicationActivationPolicyAccessory
    from Foundation import NSTimer
    from PyObjCTools import AppHelper
    from jarvis_app.overlay import Overlay

    app = NSApplication.sharedApplication()
    app.setActivationPolicy_(NSApplicationActivationPolicyAccessory)
    ov = Overlay()
    estado = {"t": 0.0}

    def passo(_timer):
        estado["t"] += 0.05
        t = estado["t"]
        if t < 0.1:
            ov.mostrar("ouvindo")
        if t < 3:
            ov.definir_nivel(abs(math.sin(t * 6)) * 0.8)
        elif t < 5:
            ov.definir_estado("pensando")
        elif t < 7.5:
            ov.definir_estado("falando")
            ov.definir_nivel(abs(math.sin(t * 9)) * abs(math.sin(t * 2.3)))
        elif t < 8:
            ov.esconder()
        else:
            AppHelper.stopEventLoop()

    NSTimer.scheduledTimerWithTimeInterval_repeats_block_(0.05, True, passo)
    print("Olhe para o canto inferior direito da tela…")
    AppHelper.runEventLoop()


def jarvis():
    import pvporcupine
    from pvrecorder import PvRecorder
    from jarvis_app import config
    p = pvporcupine.create(access_key=config.PICOVOICE_ACCESS_KEY, keywords=["jarvis"],
                           sensitivities=[config.SENSIBILIDADE_JARVIS])
    rec = PvRecorder(frame_length=p.frame_length)
    rec.start()
    print(f"Microfone: {rec.selected_device}. Diga 'Jarvis' (Ctrl+C para sair).")
    try:
        while True:
            if p.process(rec.read()) >= 0:
                print("✅ Ouvi 'Jarvis'!")
    except KeyboardInterrupt:
        pass
    finally:
        rec.delete()
        p.delete()


def ouvir():
    from jarvis_app.audio import Microfone
    from jarvis_app.stt import Transcritor
    t = Transcritor()
    mic = Microfone(512)
    mic.ligar()
    print("Calibrando ruído (fique em silêncio 1 s)…")
    for _ in range(30):
        mic.atualizar_ruido(mic.ler())
    print("Fale agora (português ou inglês)…")
    audio, falou = mic.gravar_fala()
    mic.fechar()
    print("Você não disse nada." if not falou else "Transcrição: %s [%s]" % t.transcrever(audio))


def voz(texto="Às suas ordens, senhor. Todos os sistemas operacionais."):
    from jarvis_app.tts import Voz
    idioma = "en" if texto.isascii() and " the " in f" {texto.lower()} " else "pt"
    Voz().falar(texto, idioma)


def conversar():
    from jarvis_app.cerebro import Cerebro
    c = Cerebro()
    print("Converse por texto (Ctrl+C para sair). As confirmações são pedidas aqui no terminal.")
    while True:
        try:
            texto = input("\nVocê: ").strip()
        except (KeyboardInterrupt, EOFError):
            break
        if texto:
            c.responder(texto, "pt",
                        falar=lambda t: print("JARVIS:", t),
                        confirmar=lambda f: input(f"JARVIS: {f} [s/n] ").lower().startswith(("s", "y")))


def listar_ferramentas():
    from jarvis_app import ferramentas
    for f in ferramentas.REGISTRO.values():
        print(f"{'⚠️ ' if f.sensivel else '   '}{f.nome:20} {f.descricao[:80]}")


def ferramenta(nome, entrada="{}"):
    from jarvis_app import ferramentas
    print(ferramentas.executar(nome, json.loads(entrada)))


if __name__ == "__main__":
    comandos = {"chaves": chaves, "circulo": circulo, "jarvis": jarvis, "ouvir": ouvir, "voz": voz,
                "conversar": conversar, "ferramentas": listar_ferramentas, "ferramenta": ferramenta}
    if len(sys.argv) < 2 or sys.argv[1] not in comandos:
        print(__doc__)
        sys.exit(1)
    comandos[sys.argv[1]](*sys.argv[2:])
