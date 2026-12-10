"""O círculo azul "arc reactor" que aparece no canto da tela.

Usa AppKit (a biblioteca gráfica do macOS) via PyObjC. Tudo que mexe na tela
precisa rodar na thread principal; por isso os métodos públicos da classe
`Overlay` usam `AppHelper.callAfter`, que agenda o trabalho na thread principal.
"""
from __future__ import annotations

import math

import objc
from AppKit import (
    NSBackingStoreBuffered,
    NSBezierPath,
    NSColor,
    NSGradient,
    NSMakePoint,
    NSMakeRect,
    NSPanel,
    NSScreen,
    NSStatusWindowLevel,
    NSView,
    NSWindowCollectionBehaviorCanJoinAllSpaces,
    NSWindowCollectionBehaviorIgnoresCycle,
    NSWindowCollectionBehaviorStationary,
    NSWindowStyleMaskBorderless,
    NSWindowStyleMaskNonactivatingPanel,
)
from Foundation import NSRunLoop, NSRunLoopCommonModes, NSTimer
from PyObjCTools import AppHelper

TAMANHO = 220      # largura/altura da janelinha, em pontos
MARGEM = 28        # distância da borda da tela
FPS = 30.0

# Velocidade de rotação (graus por quadro) para cada estado
VELOCIDADE = {"ouvindo": 0.8, "pensando": 4.0, "falando": 1.4}


def _azul(alpha: float, claro: float = 0.0) -> NSColor:
    """Azul-ciano do reator. `claro` (0..1) puxa a cor para o branco."""
    r = 0.30 + 0.70 * claro
    g = 0.78 + 0.22 * claro
    return NSColor.colorWithCalibratedRed_green_blue_alpha_(r, g, 1.0, max(0.0, min(1.0, alpha)))


def _circulo(cx: float, cy: float, raio: float) -> NSBezierPath:
    return NSBezierPath.bezierPathWithOvalInRect_(NSMakeRect(cx - raio, cy - raio, 2 * raio, 2 * raio))


class ArcReactorView(NSView):
    def initWithFrame_(self, frame):
        self = objc.super(ArcReactorView, self).initWithFrame_(frame)
        if self is None:
            return None
        self.nivel = 0.0        # volume atual da voz (0..1), definido de fora
        self.suave = 0.0        # versão suavizada do nível (evita tremedeira)
        self.fase = 0.0         # ângulo de rotação dos segmentos
        self.tempo = 0.0
        self.estado = "ouvindo"
        self.alvo_alpha = 0.0   # 1 = visível, 0 = sumindo
        self.timer = None
        return self

    def isOpaque(self):
        return False

    # ---------- animação ----------
    @objc.python_method
    def iniciar_animacao(self):
        if self.timer is None:
            self.timer = NSTimer.timerWithTimeInterval_target_selector_userInfo_repeats_(
                1.0 / FPS, self, "tick:", None, True
            )
            NSRunLoop.currentRunLoop().addTimer_forMode_(self.timer, NSRunLoopCommonModes)

    def tick_(self, _timer):
        self.tempo += 1.0 / FPS
        alvo = self.nivel
        if self.estado == "pensando":
            alvo = 0.25 + 0.15 * math.sin(self.tempo * 5)
        self.suave += (alvo - self.suave) * 0.35
        self.fase = (self.fase + VELOCIDADE.get(self.estado, 1.0)) % 360

        janela = self.window()
        a = janela.alphaValue()
        a += (self.alvo_alpha - a) * 0.22
        if self.alvo_alpha == 0.0 and a < 0.02:
            janela.setAlphaValue_(0.0)
            janela.orderOut_(None)
            self.timer.invalidate()
            self.timer = None
            return
        janela.setAlphaValue_(a)
        self.setNeedsDisplay_(True)

    # ---------- desenho ----------
    def drawRect_(self, _rect):
        b = self.bounds()
        cx, cy = b.size.width / 2, b.size.height / 2
        R = min(b.size.width, b.size.height) / 2 - 4
        respira = 0.04 * math.sin(self.tempo * 2.2)       # "respiração" mesmo em silêncio
        pulso = max(0.0, min(1.0, self.suave)) + respira

        # 1) Brilho externo (gradiente radial que some nas bordas)
        brilho = NSGradient.alloc().initWithColors_([_azul(0.35 + 0.45 * pulso), _azul(0.0)])
        brilho.drawInBezierPath_relativeCenterPosition_(
            _circulo(cx, cy, R * (0.80 + 0.20 * pulso)), NSMakePoint(0, 0)
        )

        # 2) Anel externo
        anel = _circulo(cx, cy, R * 0.60 * (1 + 0.08 * pulso))
        anel.setLineWidth_(2.5)
        _azul(0.9, 0.2).setStroke()
        anel.stroke()

        # 3) Anel segmentado que gira (as "bobinas" do reator)
        segmentos = 10
        raio_seg = R * 0.47 * (1 + 0.06 * pulso)
        for i in range(segmentos):
            inicio = self.fase + i * (360 / segmentos)
            arco = NSBezierPath.bezierPath()
            arco.appendBezierPathWithArcWithCenter_radius_startAngle_endAngle_(
                NSMakePoint(cx, cy), raio_seg, inicio, inicio + 360 / segmentos * 0.62
            )
            arco.setLineWidth_(R * 0.10)
            _azul(0.55 + 0.45 * pulso, 0.1).setStroke()
            arco.stroke()

        # 4) Anel interno girando ao contrário (tracejado fino)
        interno = NSBezierPath.bezierPath()
        for i in range(24):
            ang = math.radians(-self.fase * 1.5 + i * 15)
            r1, r2 = R * 0.30, R * 0.35
            interno.moveToPoint_(NSMakePoint(cx + r1 * math.cos(ang), cy + r1 * math.sin(ang)))
            interno.lineToPoint_(NSMakePoint(cx + r2 * math.cos(ang), cy + r2 * math.sin(ang)))
        interno.setLineWidth_(2.0)
        _azul(0.7, 0.3).setStroke()
        interno.stroke()

        # 5) Núcleo branco-azulado que pulsa com a voz
        nucleo = NSGradient.alloc().initWithColors_([_azul(1.0, 1.0), _azul(0.95, 0.4), _azul(0.0)])
        nucleo.drawInBezierPath_relativeCenterPosition_(
            _circulo(cx, cy, R * (0.20 + 0.10 * pulso)), NSMakePoint(0, 0)
        )


class Overlay:
    """Controla a janelinha transparente. Pode ser chamado de qualquer thread."""

    def __init__(self):
        self._janela = None
        self._view = None

    def _criar(self):
        tela = NSScreen.mainScreen().visibleFrame()
        x = tela.origin.x + tela.size.width - TAMANHO - MARGEM
        y = tela.origin.y + MARGEM
        janela = NSPanel.alloc().initWithContentRect_styleMask_backing_defer_(
            NSMakeRect(x, y, TAMANHO, TAMANHO),
            NSWindowStyleMaskBorderless | NSWindowStyleMaskNonactivatingPanel,
            NSBackingStoreBuffered,
            False,
        )
        janela.setOpaque_(False)
        janela.setBackgroundColor_(NSColor.clearColor())
        janela.setHasShadow_(False)
        janela.setLevel_(NSStatusWindowLevel)        # fica por cima das outras janelas
        janela.setIgnoresMouseEvents_(True)           # cliques passam através dele
        janela.setCollectionBehavior_(
            NSWindowCollectionBehaviorCanJoinAllSpaces
            | NSWindowCollectionBehaviorStationary
            | NSWindowCollectionBehaviorIgnoresCycle
        )
        janela.setAlphaValue_(0.0)
        view = ArcReactorView.alloc().initWithFrame_(NSMakeRect(0, 0, TAMANHO, TAMANHO))
        janela.setContentView_(view)
        self._janela, self._view = janela, view

    # --- API pública (segura para chamar de outras threads) ---
    def mostrar(self, estado: str = "ouvindo"):
        AppHelper.callAfter(self._mostrar, estado)

    def definir_estado(self, estado: str):
        AppHelper.callAfter(self._definir_estado, estado)

    def definir_nivel(self, nivel: float):
        if self._view is not None:
            self._view.nivel = float(nivel)   # só um número; o timer lê na thread principal

    def esconder(self):
        AppHelper.callAfter(self._esconder)

    # --- execução na thread principal ---
    def _mostrar(self, estado):
        if self._janela is None:
            self._criar()
        self._view.estado = estado
        self._view.alvo_alpha = 1.0
        self._janela.orderFrontRegardless()
        self._view.iniciar_animacao()

    def _definir_estado(self, estado):
        if self._view is not None:
            self._view.estado = estado
            if estado != "falando":
                self._view.nivel = 0.0

    def _esconder(self):
        if self._view is not None:
            self._view.alvo_alpha = 0.0
            self._view.nivel = 0.0
