"""Memória de longo prazo: fatos que você pede para o JARVIS guardar.

Fica em ~/Library/Application Support/Jarvis/memoria.json (fora do Git).
"""
from __future__ import annotations

import json
import threading
from datetime import datetime

from . import config

ARQUIVO = config.PASTA_DADOS / "memoria.json"
_trava = threading.Lock()


def _ler() -> list[dict]:
    if not ARQUIVO.exists():
        return []
    try:
        return json.loads(ARQUIVO.read_text(encoding="utf-8"))
    except json.JSONDecodeError:
        return []


def _salvar(fatos: list[dict]):
    ARQUIVO.write_text(json.dumps(fatos, ensure_ascii=False, indent=2), encoding="utf-8")


def listar() -> list[dict]:
    with _trava:
        return _ler()


def lembrar(fato: str) -> str:
    with _trava:
        fatos = _ler()
        fatos.append({"fato": fato.strip(), "desde": datetime.now().strftime("%Y-%m-%d")})
        _salvar(fatos)
    return f"Guardado: {fato}"


def esquecer(trecho: str) -> str:
    with _trava:
        fatos = _ler()
        restantes = [f for f in fatos if trecho.lower() not in f["fato"].lower()]
        _salvar(restantes)
    removidos = len(fatos) - len(restantes)
    return f"{removidos} fato(s) esquecido(s)." if removidos else "Nenhum fato correspondente encontrado."


def como_texto() -> str:
    fatos = listar()
    if not fatos:
        return "(nenhum ainda)"
    return "\n".join(f"- {f['fato']} (desde {f['desde']})" for f in fatos)
