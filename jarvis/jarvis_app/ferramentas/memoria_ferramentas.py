"""Ferramentas de memória de longo prazo."""
from __future__ import annotations

from .. import memoria
from . import ferramenta


@ferramenta("Guarda um fato de forma permanente (ex.: 'O aniversário da minha mãe é 3 de maio').",
            {"fato": {"type": "string"}}, ["fato"])
def lembrar_fato(fato: str) -> str:
    return memoria.lembrar(fato)


@ferramenta("Esquece os fatos guardados que contêm o trecho informado.",
            {"trecho": {"type": "string"}}, ["trecho"])
def esquecer_fato(trecho: str) -> str:
    return memoria.esquecer(trecho)


@ferramenta("Lista todos os fatos guardados (inclusive os aprendidos depois do início desta conversa).")
def listar_fatos() -> str:
    return memoria.como_texto()
