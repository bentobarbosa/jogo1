"""Registro das ferramentas ("poderes") do JARVIS.

Para criar um poder novo: escreva uma função em qualquer arquivo desta pasta e
decore com @ferramenta(...). Depois importe o arquivo no fim deste __init__.py.
"""
from __future__ import annotations

import json
import logging
from dataclasses import dataclass
from typing import Callable

log = logging.getLogger(__name__)


@dataclass
class Ferramenta:
    nome: str
    funcao: Callable[..., str]
    descricao: str
    esquema: dict
    sensivel: bool


REGISTRO: dict[str, Ferramenta] = {}


def ferramenta(descricao: str, parametros: dict | None = None,
               obrigatorios: list[str] | None = None, sensivel: bool = False):
    """Decorador que transforma uma função Python em ferramenta para o Claude.

    sensivel=True: ação irreversível. O Claude precisa mandar uma
    "frase_confirmacao", que o JARVIS fala em voz alta; só executa se você disser sim.
    """
    def decorar(funcao):
        props = dict(parametros or {})
        req = list(obrigatorios or [])
        if sensivel:
            props["frase_confirmacao"] = {
                "type": "string",
                "description": "Pergunta curta de confirmação, falada ao senhor antes de executar.",
            }
            req.append("frase_confirmacao")
        REGISTRO[funcao.__name__] = Ferramenta(
            nome=funcao.__name__, funcao=funcao, descricao=descricao,
            esquema={"type": "object", "properties": props, "required": req},
            sensivel=sensivel,
        )
        return funcao
    return decorar


def definicoes() -> list[dict]:
    """Lista no formato que a API do Claude espera (ordem fixa, bom para o cache)."""
    return [
        {"name": f.nome, "description": f.descricao, "input_schema": f.esquema}
        for f in REGISTRO.values()
    ]


def executar(nome: str, entrada: dict) -> str:
    f = REGISTRO.get(nome)
    if f is None:
        raise ValueError(f"Ferramenta desconhecida: {nome}")
    args = {k: v for k, v in (entrada or {}).items() if k != "frase_confirmacao"}
    log.info("Ferramenta %s(%s)", nome, json.dumps(args, ensure_ascii=False)[:300])
    resultado = f.funcao(**args)
    return resultado if isinstance(resultado, str) else json.dumps(resultado, ensure_ascii=False)


# Importa os módulos para registrar as ferramentas (a ordem define a lista)
from . import sistema, agenda, correio, arquivos, web, casa, memoria_ferramentas, bom_dia  # noqa: E402,F401
