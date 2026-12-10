"""Cérebro do JARVIS: conversa com o Claude e executa as ferramentas pedidas.

Fluxo de cada pedido (o "loop de ferramentas"):
  1. manda a conversa para o Claude;
  2. se ele responder com texto, o JARVIS fala;
  3. se ele pedir ferramentas, executamos (pedindo confirmação nas sensíveis)
     e devolvemos os resultados;
  4. repete até o Claude terminar.
"""
from __future__ import annotations

import logging
import time
from datetime import datetime

import anthropic

from . import config, ferramentas, memoria, prompts

log = logging.getLogger(__name__)

DIAS = ["segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado", "domingo"]

# Ferramentas que rodam nos servidores da Anthropic (não precisamos programar)
FERRAMENTAS_SERVIDOR = [
    {"type": "web_search_20260318", "name": "web_search", "max_uses": 5,
     "user_location": {"type": "approximate", "city": config.CIDADE}},
    {"type": "web_fetch_20260318", "name": "web_fetch", "max_uses": 3},
]


class Cerebro:
    def __init__(self):
        self.cliente = anthropic.Anthropic()
        self.ferramentas = ferramentas.definicoes() + FERRAMENTAS_SERVIDOR
        self.nova_conversa()

    def nova_conversa(self):
        """Começa do zero (mantém só os fatos da memória de longo prazo)."""
        self.mensagens: list[dict] = []
        self.container: str | None = None
        self.system = prompts.montar_system(memoria.como_texto())
        self.ultima_vez = time.time()
        log.info("Nova conversa iniciada.")

    def _chamar(self):
        extras = {"container": self.container} if self.container else {}
        resposta = self.cliente.beta.messages.create(
            model=config.CLAUDE_MODEL,
            max_tokens=16000,
            system=self.system,
            tools=self.ferramentas,
            messages=self.mensagens,
            output_config={"effort": config.CLAUDE_EFFORT},
            cache_control={"type": "ephemeral"},        # reaproveita o início da conversa: mais barato
            betas=["server-side-fallback-2026-07-01"],
            fallbacks="default",                        # se o modelo recusar, tenta outro automaticamente
            **extras,
        )
        container = getattr(resposta, "container", None)
        if container is not None and getattr(container, "id", None):
            self.container = container.id
        return resposta

    def responder(self, texto: str, idioma: str, falar, confirmar) -> str:
        """Processa um pedido. `falar(t)` fala um texto; `confirmar(frase)` -> bool.

        Retorna o último texto falado (usado para saber se ele fez uma pergunta).
        """
        if time.time() - self.ultima_vez > config.MINUTOS_PARA_NOVA_CONVERSA * 60:
            self.nova_conversa()
        self.ultima_vez = time.time()

        agora = datetime.now()
        cabecalho = f"[{DIAS[agora.weekday()]}, {agora:%d/%m/%Y %H:%M} | idioma: {idioma}]"
        self.mensagens.append({"role": "user", "content": f"{cabecalho}\n{texto}"})

        ultimo_texto = ""
        try:
            for _ in range(15):   # limite de voltas para nunca ficar preso
                resposta = self._chamar()

                if resposta.stop_reason == "refusal":
                    self.nova_conversa()
                    ultimo_texto = ("Receio que isso esteja além do que posso fazer, senhor."
                                    if idioma == "pt" else "I'm afraid that's beyond me, sir.")
                    falar(ultimo_texto)
                    return ultimo_texto

                # Guarda a resposta inteira (texto, pensamento, ferramentas) no histórico
                self.mensagens.append({"role": "assistant", "content": resposta.content})

                falado = " ".join(b.text for b in resposta.content if b.type == "text").strip()
                if falado:
                    ultimo_texto = falado
                    falar(falado)

                if resposta.stop_reason == "pause_turn":   # busca na web ainda trabalhando
                    continue
                if resposta.stop_reason == "max_tokens":   # resposta cortada: recomeça limpo
                    self.nova_conversa()
                    break
                if resposta.stop_reason != "tool_use":     # end_turn: terminou
                    break

                resultados = []
                for bloco in resposta.content:
                    if bloco.type == "tool_use":
                        resultados.append(self._executar(bloco, confirmar))
                self.mensagens.append({"role": "user", "content": resultados})
            else:
                self.nova_conversa()   # passou do limite de voltas
            return ultimo_texto

        except anthropic.AuthenticationError:
            msg = "Minha chave da Anthropic parece inválida, senhor. Verifique o arquivo .env."
        except anthropic.RateLimitError:
            msg = "Estou sendo racionado pela Anthropic no momento, senhor. Tente em instantes."
        except anthropic.APIConnectionError:
            msg = "Perdi a conexão com o meu cérebro na nuvem, senhor. A internet está funcionando?"
        except anthropic.APIStatusError as e:
            log.exception("Erro da API")
            msg = f"A Anthropic devolveu um erro {e.status_code}, senhor. Os detalhes estão no registro."
        # Em caso de erro o histórico pode ter ficado pela metade: recomeça limpo
        self.nova_conversa()
        falar(msg)
        return msg

    def _executar(self, bloco, confirmar) -> dict:
        nome, entrada = bloco.name, dict(bloco.input or {})
        f = ferramentas.REGISTRO.get(nome)
        if f is not None and f.sensivel:
            frase = entrada.get("frase_confirmacao") or f"Posso executar {nome}, senhor?"
            if not confirmar(frase):
                return {"type": "tool_result", "tool_use_id": bloco.id,
                        "content": "O senhor NÃO confirmou. Ação cancelada; nada foi feito."}
        try:
            saida = ferramentas.executar(nome, entrada)
            return {"type": "tool_result", "tool_use_id": bloco.id, "content": saida[:20000]}
        except Exception as e:   # o erro volta para o Claude, que explica ou tenta outro caminho
            log.exception("Ferramenta %s falhou", nome)
            return {"type": "tool_result", "tool_use_id": bloco.id, "is_error": True,
                    "content": f"Erro: {e}"}
