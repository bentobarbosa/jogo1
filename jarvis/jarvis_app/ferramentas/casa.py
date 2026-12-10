"""Etapas 7 e 9 — Casa inteligente e Atalhos (Shortcuts).

O macOS não deixa programas comuns falarem direto com o HomeKit. O caminho
oficial é o app Atalhos: você cria atalhos como "Ligar luz da sala" (com a
ação "Controlar Casa") e o JARVIS os executa pelo nome. Isso também vale para
qualquer poder novo que você quiser dar a ele, sem programar.
"""
from __future__ import annotations

import tempfile
from pathlib import Path

from . import ferramenta
from .mac import comando


@ferramenta("Lista os Atalhos (Shortcuts) do Mac. Use pasta='Casa' para os atalhos da casa inteligente.",
            {"pasta": {"type": "string", "description": "Nome da pasta no app Atalhos (opcional)"}})
def listar_atalhos(pasta: str = "") -> str:
    args = ["shortcuts", "list"] + (["--folder-name", pasta] if pasta else [])
    return comando(*args) or "Nenhum atalho encontrado."


@ferramenta("Executa um Atalho (Shortcut) do Mac pelo nome exato — inclusive os de casa "
            "inteligente (luzes, tomadas, cenas). Pode receber um texto de entrada.",
            {"nome": {"type": "string"}, "entrada": {"type": "string"}}, ["nome"])
def rodar_atalho(nome: str, entrada: str = "") -> str:
    with tempfile.TemporaryDirectory() as pasta:
        saida = Path(pasta) / "saida.txt"
        args = ["shortcuts", "run", nome, "--output-path", str(saida)]
        if entrada:
            arq = Path(pasta) / "entrada.txt"
            arq.write_text(entrada, encoding="utf-8")
            args += ["--input-path", str(arq)]
        comando(*args, timeout=120)
        resultado = saida.read_text(encoding="utf-8", errors="ignore").strip() if saida.exists() else ""
    return f"Atalho '{nome}' executado." + (f" Resultado: {resultado[:1500]}" if resultado else "")
