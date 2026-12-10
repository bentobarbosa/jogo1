"""Utilitários para conversar com o macOS (AppleScript e comandos)."""
from __future__ import annotations

import shutil
import subprocess
from datetime import datetime


def applescript(script: str, *args: str, timeout: int = 60) -> str:
    """Roda um AppleScript. Os valores vão em `args` (lidos com `on run argv`),
    nunca colados no texto do script — assim aspas no texto não quebram nada."""
    r = subprocess.run(
        ["osascript", "-", *[str(a) for a in args]],
        input=script, capture_output=True, text=True, timeout=timeout,
    )
    if r.returncode != 0:
        erro = r.stderr.strip()
        if "-1743" in erro or "Not authorized" in erro:
            erro += (" | Falta permissão de Automação: Ajustes do Sistema > Privacidade e "
                     "Segurança > Automação.")
        raise RuntimeError(erro)
    return r.stdout.strip()


def comando(*partes: str, timeout: int = 60) -> str:
    r = subprocess.run(list(partes), capture_output=True, text=True, timeout=timeout)
    if r.returncode != 0:
        raise RuntimeError((r.stderr or r.stdout).strip() or f"falhou: {partes[0]}")
    return r.stdout.strip()


def existe(programa: str) -> bool:
    return shutil.which(programa) is not None


def ler_data(texto: str) -> datetime:
    """Aceita '2026-12-10T15:30', '2026-12-10 15:30' ou '2026-12-10'."""
    texto = texto.strip().replace(" ", "T")
    for formato in ("%Y-%m-%dT%H:%M:%S", "%Y-%m-%dT%H:%M", "%Y-%m-%d"):
        try:
            return datetime.strptime(texto[:19], formato)
        except ValueError:
            continue
    raise ValueError(f"Data inválida: {texto!r}. Use AAAA-MM-DDTHH:MM.")


def partes_data(d: datetime) -> list[str]:
    """Data em pedaços (ano, mês, dia, hora, minuto) para montar no AppleScript
    sem depender do idioma/formato de data do sistema."""
    return [str(d.year), str(d.month), str(d.day), str(d.hour), str(d.minute)]


# Função AppleScript que monta uma data a partir dos pedaços acima
AS_FAZER_DATA = """
on fazerData(a, m, d, h, mi)
    set dt to current date
    set day of dt to 1
    set year of dt to (a as integer)
    set month of dt to (m as integer)
    set day of dt to (d as integer)
    set hours of dt to (h as integer)
    set minutes of dt to (mi as integer)
    set seconds of dt to 0
    return dt
end fazerData
"""
